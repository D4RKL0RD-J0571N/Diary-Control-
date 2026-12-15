import ExcelJS from 'exceljs';
import { ContainerRecord } from '../src/types/operations';
import {
  analyzeContainerLifecycle,
  classifyContainerAuditHistory,
  computeDisjointPeriodWindows,
  formatReportAsPlainText,
  generateReportsBundle,
  HISTORY_TRUNCATION_CAP,
  parseStrictCalendarDate,
} from '../src/lib/reportsEngine';
import {
  buildConsolidatedWorkbookBuffer,
  buildSingleReportWorkbookBuffer,
  generateReportCsvContent,
} from '../src/lib/reportExportService';

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string): void {
  if (!condition) {
    failed++;
    throw new Error(`FAIL: ${message}`);
  }
}

function assertEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    failed++;
    throw new Error(
      `FAIL: ${message} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
    );
  }
}

function test(name: string, fn: () => void | Promise<void>): Promise<void> {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`  [PASS] ${name}`);
    })
    .catch((err) => {
      failed++;
      console.error(`  [FAIL] ${name}: ${err instanceof Error ? err.message : String(err)}`);
    });
}

function makeContainer(overrides: Partial<ContainerRecord>): ContainerRecord {
  return {
    id: overrides.id || 'cnt-base',
    numero: overrides.numero ?? 1,
    contenedor: overrides.contenedor || 'IMP-100',
    fechaCreacion: overrides.fechaCreacion ?? '2026-12-01',
    fechaAct: overrides.fechaAct ?? '2026-12-10',
    po: overrides.po ?? '4300001001',
    pedidoNac: overrides.pedidoNac ?? '4100002001',
    entregaVl31n: overrides.entregaVl31n ?? '1800003001',
    docEntregaEwm: overrides.docEntregaEwm ?? '41740',
    hu: overrides.hu ?? '112345678901234567',
    s1Aduana: overrides.s1Aduana ?? 'DUA y Docs Listos',
    s2IngresoSap: overrides.s2IngresoSap ?? 'Listo y Notificado',
    s3MontajeCiegas: overrides.s3MontajeCiegas ?? 'Listo (Completo)',
    s4ControlCalidad: overrides.s4ControlCalidad ?? 'CC Aprobado (ZDescarga)',
    s5CierreRecepcion: overrides.s5CierreRecepcion ?? 'Pendiente Cierre',
    s6CierreDespacho: overrides.s6CierreDespacho ?? 'Bloqueado por Recepción',
    observaciones: overrides.observaciones ?? '',
    saludo: overrides.saludo ?? 'Buenos días',
    notas: overrides.notas ?? '',
    historial: overrides.historial ?? [],
    ...overrides,
  };
}

async function runSuite() {
  console.log('=== FASE 1.3: SUITE DE VALIDACIÓN DETERMINISTA DEL MOTOR DE REPORTES ===');
  const REF_DATE = '2026-12-14'; // Lunes 14 dic 2026

  await test('1. Fechas estrictas: calendario local, inválidas, faltantes, futuras y separación datetime', () => {
    const valid = parseStrictCalendarDate('2026-12-01', REF_DATE);
    assertEqual(valid.status, 'valid', 'Fecha válida');

    const leapInvalid = parseStrictCalendarDate('2026-02-30', REF_DATE);
    assertEqual(leapInvalid.status, 'invalid', '30 de febrero rechazado');

    const future = parseStrictCalendarDate('2026-12-20', REF_DATE);
    assertEqual(future.status, 'future', 'Fecha futura detectada sin coerción');

    const missing = parseStrictCalendarDate('', REF_DATE);
    assertEqual(missing.status, 'missing', 'Fecha vacía marcada missing');

    const cBadDates = makeContainer({
      id: 'bad-dates',
      contenedor: 'IMP-901',
      fechaCreacion: '2026-12-25', // futura
      fechaAct: '2026-02-30', // inválida
    });
    const analysis = analyzeContainerLifecycle(cBadDates, REF_DATE);
    assertEqual(analysis.antiguedadTotalDays, null, 'Fecha creación futura -> antigüedad null');
    assertEqual(analysis.diasSinActualizacion, null, 'FechaAct inválida -> lag null');
  });

  await test('2. Deduplicación conservadora: ID único vs duplicado vs sin ID (sin fabricar IDs)', () => {
    const events = classifyContainerAuditHistory(
      [
        {
          id: 'ev-2',
          timestamp: '2026-12-10',
          actor: 'Jostin',
          action: 'Edición notas',
          changes: [{ field: 'Observaciones', from: 'A', to: 'B' }],
        },
        {
          id: 'ev-1', // distinto ID, mismo día y mismo diff -> LEGÍTIMO, NO eliminar
          timestamp: '2026-12-10',
          actor: 'Jostin',
          action: 'Edición notas',
          changes: [{ field: 'Observaciones', from: 'A', to: 'B' }],
        },
        {
          id: 'ev-1', // mismo ID repetido -> duplicado real
          timestamp: '2026-12-10',
          actor: 'Jostin',
          action: 'Edición notas',
          changes: [{ field: 'Observaciones', from: 'A', to: 'B' }],
        },
        {
          id: '', // sin ID -> conservar como unverifiable_no_id
          timestamp: '2026-12-09',
          actor: '',
          action: 'Legado sin ID',
          changes: [{ field: 'PO (43...)', from: '-', to: '4300001001' }],
        },
      ],
      REF_DATE
    );

    assertEqual(events[0].dedupStatus, 'unique_id', 'ev-2 único');
    assertEqual(events[1].dedupStatus, 'unique_id', 'ev-1 conservado aunque diff idéntico');
    assertEqual(events[1].isSuspiciousSameDayRepeat, true, 'Marcado sospechoso sin borrar');
    assertEqual(events[2].dedupStatus, 'duplicate_id', 'ev-1 repetido marcado duplicate_id');
    assertEqual(events[3].dedupStatus, 'unverifiable_no_id', 'Sin ID conservado sin fabricar');
    assertEqual(events[3].entryId, null, 'entryId nulo preservado');
    assertEqual(events[3].hasRecordedActor, false, 'Sin actor registrado');
  });

  await test('3. Independencia Mov 101 vs Mov 641, ediciones no relacionadas y reaperturas', () => {
    const cReopen = makeContainer({
      id: 'reopen-1',
      contenedor: 'IMP-245-1',
      fechaCreacion: '2026-12-01',
      fechaAct: '2026-12-12',
      s5CierreRecepcion: 'Cuadrado (0 Diferencias)',
      s6CierreDespacho: 'Pre-Cableado 80% (Listo Mov 641)', // Mov 641 todavía abierto
      // Orden historial App.tsx: más reciente en índice 0
      historial: [
        {
          id: 'log-5',
          timestamp: '2026-12-12',
          actor: 'Jostin',
          action: 'Ajuste manual en ficha 360°',
          changes: [
            { field: 'Observaciones', from: 'OK', to: 'Carpeta lista' },
            { field: 'PO (43...)', from: '4300001001', to: '4300001001 / 4300001002' },
          ],
        },
        {
          id: 'log-4',
          timestamp: '2026-12-10',
          actor: 'Jostin',
          action: 'Cierre recepción definitivo',
          changes: [
            {
              field: '5. Cierre Recepción (101)',
              from: 'Discrepancia / NCR (40...)',
              to: 'Cuadrado (0 Diferencias)',
            },
          ],
        },
        {
          id: 'log-3',
          timestamp: '2026-12-07',
          actor: 'Jostin',
          action: 'Reapertura por reclamo NCR',
          changes: [
            {
              field: '5. Cierre Recepción (101)',
              from: 'Cuadrado (0 Diferencias)',
              to: 'Discrepancia / NCR (40...)',
            },
          ],
        },
        {
          id: 'log-2',
          timestamp: '2026-12-04',
          actor: 'Jostin',
          action: 'Primer cierre 101',
          changes: [
            {
              field: '5. Cierre Recepción (101)',
              from: 'Pendiente Cierre',
              to: 'Cuadrado (0 Diferencias)',
            },
          ],
        },
      ],
    });

    const a = analyzeContainerLifecycle(cReopen, REF_DATE);
    assertEqual(a.antiguedadTotalDays, 13, 'Antigüedad total 14-01 = 13 días');
    assertEqual(a.diasSinActualizacion, 2, 'Sin actualización 14-12 = 2 días');
    assertEqual(a.mov101.firstClosureInAvailableHistory, '2026-12-04', 'Primer cierre 101');
    assertEqual(a.mov101.lastClosureInAvailableHistory, '2026-12-10', 'Último cierre 101');
    assertEqual(a.mov101.cycleToFirstDays, 3, 'Ciclo al primer cierre = 3 días');
    assertEqual(a.mov101.cycleToLastDays, 9, 'Ciclo al último cierre = 9 días (no usó fechaAct 12 dic)');
    assertEqual(a.mov101.reopenedAfterClosure, true, 'Reapertura detectada');
    assertEqual(a.mov641.isCurrentlyClosed, false, 'Mov 641 independiente sigue pendiente');
    assertEqual(a.mov641.cycleToLastDays, null, 'Ciclo 641 es null mientras esté pendiente');

    // Caso adicional: edición no relacionada NO invalida cierre previo si etapa no cambia
    const cClosedUnrelatedEdit = makeContainer({
      id: 'closed-unrelated',
      contenedor: 'IMP-246',
      fechaCreacion: '2026-12-01',
      fechaAct: '2026-12-13',
      s5CierreRecepcion: 'Cuadrado (0 Diferencias)',
      s6CierreDespacho: 'Cierre Despacho Listo',
      historial: [
        {
          id: 'u-3',
          timestamp: '2026-12-13',
          actor: 'Jostin',
          action: 'Actualización notas tras cierre',
          changes: [{ field: 'Notas', from: '', to: 'Archivo entregado' }],
        },
        {
          id: 'u-2',
          timestamp: '2026-12-08',
          actor: 'Jostin',
          action: 'Cierre Mov 641',
          changes: [
            {
              field: '6. Cierre Despacho (641)',
              from: 'Pre-Cableado 80% (Listo Mov 641)',
              to: 'Cierre Despacho Listo',
            },
          ],
        },
        {
          id: 'u-1',
          timestamp: '2026-12-05',
          actor: 'Jostin',
          action: 'Cierre Mov 101',
          changes: [
            {
              field: '5. Cierre Recepción (101)',
              from: 'Pendiente Cierre',
              to: 'Cuadrado (0 Diferencias)',
            },
          ],
        },
      ],
    });
    const b = analyzeContainerLifecycle(cClosedUnrelatedEdit, REF_DATE);
    assertEqual(b.mov101.reopenedAfterClosure, false, 'Notas no invalidan cierre 101');
    assertEqual(b.mov101.cycleToLastDays, 4, 'Ciclo 101 preservado en 4 días');
    assertEqual(b.mov641.cycleToLastDays, 7, 'Ciclo 641 independiente en 7 días');
  });

  await test('4. Visibilidad de truncamiento (>=25 entradas) y registros importados sin historial', () => {
    const truncatedHistory = Array.from({ length: HISTORY_TRUNCATION_CAP }, (_, i) => ({
      id: `t-${i}`,
      timestamp: '2026-12-10',
      actor: 'Jostin',
      action: 'Edición menor',
      changes: [{ field: 'Notas', from: `${i}`, to: `${i + 1}` }],
    }));

    const cTruncated = makeContainer({
      id: 'trunc-1',
      contenedor: 'IMP-300',
      s5CierreRecepcion: 'Cuadrado (0 Diferencias)',
      historial: truncatedHistory,
    });
    const cImported = makeContainer({
      id: 'imp-sheet',
      contenedor: 'IMP-301',
      s5CierreRecepcion: 'Cuadrado (0 Diferencias)',
      s6CierreDespacho: 'Cierre Despacho Listo',
      historial: [],
    });

    const bundle = generateReportsBundle([cTruncated, cImported], {
      referenceDate: REF_DATE,
    });

    assertEqual(bundle.overview.possiblyTruncatedCount, 1, 'Detectado 1 historial posiblemente truncado');
    assertEqual(bundle.overview.withHistoryCount, 1, 'Cobertura historial 1/2');
    assertEqual(bundle.overview.mov101CycleToLastAvg.eligibleTotal, 0, '0/2 cierres 101 verificables');
    assertEqual(bundle.overview.mov101CycleToLastAvg.universeTotal, 2, 'Universo cerrados 101 = 2');
    assertEqual(bundle.overview.mov101CycleToLastAvg.value, null, 'Sin fabricación de ciclo si no hay log de cierre');
    assert(
      bundle.datasets.cierres_101_641.coverageNotices.some((n) => n.includes('tope de 25')),
      'Aviso explícito de truncamiento en dataset'
    );
  });

  await test('5. Ventanas disjuntas entre períodos y datos en límites exactos', () => {
    const win7 = computeDisjointPeriodWindows('7d_vs_prev', REF_DATE);
    assertEqual(win7.previousWindow.startIso, '2026-12-01', '7d previos inicio 01 dic');
    assertEqual(win7.previousWindow.endIso, '2026-12-07', '7d previos fin 07 dic');
    assertEqual(win7.currentWindow.startIso, '2026-12-08', '7d actual inicio 08 dic');
    assertEqual(win7.currentWindow.endIso, '2026-12-14', '7d actual fin 14 dic (hoy incluido)');
    assertEqual(
      win7.previousWindow.endEpochDay + 1,
      win7.currentWindow.startEpochDay,
      'Cero solapamiento entre ventana previa y actual'
    );

    const cPrevBoundary = makeContainer({
      id: 'p-bound',
      contenedor: 'IMP-401',
      fechaCreacion: '2026-12-07', // límite superior ventana anterior
      fechaAct: '2026-12-07',
      historial: [],
    });
    const cCurrBoundary = makeContainer({
      id: 'c-bound',
      contenedor: 'IMP-402',
      fechaCreacion: '2026-12-08', // límite inferior ventana actual
      fechaAct: '2026-12-08',
      historial: [],
    });

    const bundle = generateReportsBundle([cPrevBoundary, cCurrBoundary], {
      referenceDate: REF_DATE,
      comparisonPreset: '7d_vs_prev',
    });
    const createdRow = bundle.periodComparison.rows.find((r) => r.id === 'created')!;
    assertEqual(createdRow.previousValue, 1, 'Registro del 2026-12-07 solo en período anterior');
    assertEqual(createdRow.currentValue, 1, 'Registro del 2026-12-08 solo en período actual');
    assertEqual(createdRow.delta, 0, 'Delta = 0');

    // Si ninguno tiene historial, op_events debe reportar previousValue = null (no 0 engañoso)
    const opRow = bundle.periodComparison.rows.find((r) => r.id === 'op_events')!;
    assertEqual(opRow.previousValue, null, 'Sin historial -> previousValue null en lugar de 0 engañoso');
  });

  await test('6. Cartera anonimizada mixta (Sin CC, Aging SLA, SAP faltante, RADAR vs NCR, 0 filas)', () => {
    const portfolio: ContainerRecord[] = [
      makeContainer({
        id: 'r1',
        contenedor: 'IMP-291-1',
        fechaCreacion: '2026-11-20',
        fechaAct: '2026-11-25', // 19 días sin act (>14d)
        s4ControlCalidad: 'Sin CC (Espera Muelle)',
        s5CierreRecepcion: 'Pausa sin Control Calidad',
        hu: '1.12346E+17', // notación científica corrupta
        observaciones: 'Esperando inspección ZDescarga en muelle 2',
      }),
      makeContainer({
        id: 'r2',
        contenedor: 'IMP-291-2',
        fechaCreacion: '2026-12-02',
        fechaAct: '2026-12-05', // 9 días sin act (7-14d)
        s5CierreRecepcion: 'Parcial / Pendiente Parte B',
        radarEstado: 'Pendiente Arribo Parte B',
        radarUnidadesPendientes: 120,
        radarBultosPendientes: 8,
        radarEta: '2026-12-10', // vencida vs 2026-12-14
        radarRelacionados: 'IMP-291-1',
        radarReferencia: 'BL-PARTE-B-99',
      }),
      makeContainer({
        id: 'r3',
        contenedor: 'IMP-295',
        fechaCreacion: '2026-12-04',
        fechaAct: '2026-12-12',
        s5CierreRecepcion: 'Discrepancia / NCR (40...)',
        radarEstado: 'Faltante No Entregado (NCR / Reclamo)',
        radarUnidadesPendientes: 45,
        radarBultosPendientes: 3,
        radarReferencia: 'NCR-40001882',
      }),
    ];

    const bundle = generateReportsBundle(portfolio, { referenceDate: REF_DATE });
    assertEqual(bundle.datasets.sin_cc.rowCount, 1, '1 contenedor sin CC');
    assertEqual(bundle.datasets.envejecimiento.rowCount, 2, '2 en envejecimiento (>=7d: 19d y 9d)');
    assertEqual(bundle.datasets.docs_sap_faltantes.rowCount, 1, '1 con HU científica corrupta');
    assertEqual(bundle.datasets.radar_ncr.rowCount, 2, '2 casos RADAR/NCR');
    assertEqual(bundle.radarSnapshot.parteBCount, 1, '1 Parte B');
    assertEqual(bundle.radarSnapshot.parteBOverdueCount, 1, '1 Parte B ETA vencida');
    assertEqual(bundle.radarSnapshot.ncrCount, 1, '1 NCR');

    const textDigest = formatReportAsPlainText(bundle, 'sin_cc');
    assert(textDigest.includes('IMP-291-1'), 'Texto incluye código afectado');
    assert(textDigest.includes('19d'), 'Texto incluye días de espera');

    // Baseline limpio de 0 contenedores
    const emptyBundle = generateReportsBundle([], { referenceDate: REF_DATE });
    assertEqual(emptyBundle.overview.totalInUniverse, 0, '0 contenedores sin fallos');
    assertEqual(emptyBundle.datasets.sin_cc.rowCount, 0, '0 filas sin CC en baseline vacío');
  });

  await test('7. Integridad real XLSX: preservación exacta de HU de 18 dígitos ida y vuelta con ExcelJS', async () => {
    const hu18 = '112345678901234567';
    const hu18Multi = '112345678901234567 / 199999999999999998';

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Validacion_HU');
    ws.getCell('A1').value = 'Contenedor';
    ws.getCell('B1').value = 'HU';

    const c1 = ws.getCell('B2');
    c1.value = hu18;
    c1.numFmt = '@';

    const c2 = ws.getCell('B3');
    c2.value = hu18Multi;
    c2.numFmt = '@';

    const buf = await wb.xlsx.writeBuffer();
    const wbRead = new ExcelJS.Workbook();
    await wbRead.xlsx.load(buf);
    const wsRead = wbRead.getWorksheet('Validacion_HU')!;

    const read1 = wsRead.getCell('B2').value;
    const read2 = wsRead.getCell('B3').value;

    assertEqual(typeof read1, 'string', 'HU 18 dígitos leída como string');
    assertEqual(read1, hu18, 'HU 18 dígitos idéntica tras serialización XLSX (sin notación científica)');
    assertEqual(read2, hu18Multi, 'HU múltiple idéntica tras serialización XLSX');
  });

  await test('8. Exportadores reales Fase 2: XLSX individual, Libro Consolidado 7 hojas y CSV RFC-4180 vs Fórmula HU', async () => {
    const hu18 = '112345678901234567';
    const sample = makeContainer({
      id: 'exp-1',
      contenedor: 'IMP-510',
      s4ControlCalidad: 'Sin CC (Espera Muelle)',
      s5CierreRecepcion: 'Pausa sin Control Calidad',
      hu: hu18,
      observaciones: 'Esperando ZDescarga',
    });
    const bundle = generateReportsBundle([sample], { referenceDate: REF_DATE });

    const single = await buildSingleReportWorkbookBuffer(bundle, 'sin_cc');
    assertEqual(single.verifiedHuCells, 1, '1 celda HU verificada en reporte individual');

    const pack = await buildConsolidatedWorkbookBuffer(bundle);
    assertEqual(pack.sheetCount, 7, 'Libro consolidado contiene 7 hojas (00 Resumen + 01..06)');
    assert(pack.verifiedHuCells >= 1, 'Verificación HU ejecutada en libro consolidado');

    const wbCheck = new ExcelJS.Workbook();
    await wbCheck.xlsx.load(pack.buffer);
    assertEqual(wbCheck.worksheets.length, 7, '7 hojas legibles en Workbook consolidado');
    const wsSinCc = wbCheck.getWorksheet('01_Sin_Control_Calidad')!;
    const huFound = wsSinCc
      .getSheetValues()
      .flat()
      .some((v) => v === hu18);
    assert(huFound, 'HU de 18 dígitos presente exactamente como string en hoja 01');

    const csvRaw = generateReportCsvContent(bundle.datasets.sin_cc, 'rfc4180');
    assert(csvRaw.startsWith('\uFEFF'), 'CSV incluye BOM UTF-8');
    assert(csvRaw.includes(hu18), 'CSV RFC-4180 conserva HU crudo');
    assert(!csvRaw.includes(`="${hu18}"`), 'CSV RFC-4180 no altera sintaxis a fórmula');

    const csvFormula = generateReportCsvContent(bundle.datasets.sin_cc, 'excel_formula_hu');
    assert(csvFormula.includes(`"=""${hu18}"""`), 'CSV fórmula envuelve HU con =""..."" correctamente escapado');
  });

  console.log(`\nResumen pruebas Fase 1.3 + 2.2: ${passed} aprobadas, ${failed} fallidas.`);
  if (failed > 0) {
    throw new Error(`Fallaron ${failed} pruebas de Fase 1.3.`);
  }
}

runSuite().catch((err) => {
  console.error(err);
  process.exit(1);
});
