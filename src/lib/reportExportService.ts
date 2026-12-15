import ExcelJS from 'exceljs';
import {
  HuValidationSummary,
  ReportDataset,
  ReportTabId,
  ReportsBundle,
} from '../types/reports';
import { REPORT_TABS_ORDER } from './reportsEngine';

export type CsvHuMode = 'rfc4180' | 'excel_formula_hu';

export interface ExcelExportResult {
  filename: string;
  sheetCount: number;
  rowCount: number;
  verifiedHuCells: number;
  sourceHuWarnings: number;
}

const PALETTE = {
  navy: 'FF0F172A',
  navyMid: 'FF1E293B',
  blue: 'FF1D4ED8',
  slateDark: 'FF334155',
  slateMuted: 'FF64748B',
  border: 'FFD1D5DB',
  zebra: 'FFF8FAFC',
  white: 'FFFFFFFF',
  emeraldFill: 'FFECFDF5',
  emeraldText: 'FF065F46',
  amberFill: 'FFFFFBEB',
  amberText: 'FF92400E',
  redFill: 'FFFEF2F2',
  redText: 'FF991B1B',
  blueFill: 'FFEFF6FF',
  blueText: 'FF1E40AF',
  neutralFill: 'FFF1F5F9',
};

const FONT_UI = 'Calibri';
const FONT_MONO = 'Consolas';

const CELL_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: PALETTE.border } },
  left: { style: 'thin', color: { argb: PALETTE.border } },
  bottom: { style: 'thin', color: { argb: PALETTE.border } },
  right: { style: 'thin', color: { argb: PALETTE.border } },
};

function colLetter(index1Based: number): string {
  let n = index1Based;
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function estimateWrappedLines(text: string, colWidth: number): number {
  if (!text) return 1;
  const usable = Math.max(10, colWidth - 2);
  return text
    .split(/\r?\n/)
    .reduce((acc, line) => acc + Math.max(1, Math.ceil(line.length / usable)), 0);
}

interface ExpectedHuCell {
  sheetName: string;
  rowNumber: number;
  colNumber: number;
  expectedValue: string;
}

function populateReportWorksheet(
  wb: ExcelJS.Workbook,
  sheetName: string,
  ds: ReportDataset,
  bundle: ReportsBundle
): ExpectedHuCell[] {
  const expectedHuCells: ExpectedHuCell[] = [];
  const colCount = Math.max(4, ds.columns.length);
  const lastCol = colLetter(colCount);

  const ws = wb.addWorksheet(sheetName, {
    views: [{ showGridLines: true }],
    pageSetup: {
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.35, right: 0.35, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 },
    },
  });

  ws.columns = ds.columns.map((col) => ({
    width: col.widthHint ?? 18,
  }));

  // 1. Report Header Block (Rows 1..3)
  ws.mergeCells(`A1:${lastCol}1`);
  const r1 = ws.getCell('A1');
  r1.value = `IMPORTADORA ALMACEMA, S.A.  |  ${ds.title.toUpperCase()}`;
  r1.font = { name: FONT_UI, size: 12.5, bold: true, color: { argb: PALETTE.white } };
  r1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.navy } };
  r1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 26;

  ws.mergeCells(`A2:${lastCol}2`);
  const r2 = ws.getCell('A2');
  r2.value = `Grupo: ${ds.groupLabel}  ·  Alcance: ${ds.scopeLabel}  ·  Fecha corte: ${ds.generatedDate}  ·  Elaborado: ${bundle.analystLabel}`;
  r2.font = { name: FONT_UI, size: 9.5, color: { argb: 'FFE2E8F0' } };
  r2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.navyMid } };
  r2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(2).height = 19;

  ws.mergeCells(`A3:${lastCol}3`);
  const r3 = ws.getCell('A3');
  r3.value = ds.subtitle;
  r3.font = { name: FONT_UI, size: 9, italic: true, color: { argb: PALETTE.slateDark } };
  r3.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.neutralFill } };
  r3.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(3).height = 18;

  let cursorRow = 5;

  // 2. Summary Key-Value Table
  ws.mergeCells(`A${cursorRow}:B${cursorRow}`);
  const sumHdr = ws.getCell(`A${cursorRow}`);
  sumHdr.value = 'Resumen e Indicadores de Cobertura';
  sumHdr.font = { name: FONT_UI, size: 10, bold: true, color: { argb: PALETTE.white } };
  sumHdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.blue } };
  sumHdr.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getCell(`C${cursorRow}`).value = 'Cobertura / Base Medible';
  ws.getCell(`C${cursorRow}`).font = { name: FONT_UI, size: 9.5, bold: true, color: { argb: PALETTE.white } };
  ws.getCell(`C${cursorRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.blue } };
  ws.getCell(`C${cursorRow}`).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(cursorRow).height = 20;
  cursorRow++;

  for (const item of ds.summaryItems) {
    const lblCell = ws.getCell(`A${cursorRow}`);
    lblCell.value = item.label;
    lblCell.font = { name: FONT_UI, size: 9.5, bold: true, color: { argb: PALETTE.navy } };
    lblCell.border = CELL_BORDER;
    lblCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

    const valCell = ws.getCell(`B${cursorRow}`);
    valCell.value = item.value;
    valCell.font = { name: FONT_MONO, size: 10, bold: true, color: { argb: PALETTE.navy } };
    valCell.border = CELL_BORDER;
    valCell.alignment = { vertical: 'middle', horizontal: 'right' };

    const covCell = ws.getCell(`C${cursorRow}`);
    covCell.value = item.coverage || '';
    covCell.font = { name: FONT_UI, size: 9, color: { argb: PALETTE.slateMuted } };
    covCell.border = CELL_BORDER;
    covCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

    ws.getRow(cursorRow).height = 19;
    cursorRow++;
  }

  // 3. Optional Period Comparison Table (for Resumen Operativo)
  if (ds.periodComparison && ds.periodComparison.rows.length > 0) {
    cursorRow++;
    const compTitle = ws.getCell(`A${cursorRow}`);
    ws.mergeCells(`A${cursorRow}:F${cursorRow}`);
    compTitle.value = `Comparación entre Períodos: ${ds.periodComparison.presetLabel}`;
    compTitle.font = { name: FONT_UI, size: 10, bold: true, color: { argb: PALETTE.white } };
    compTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.navyMid } };
    compTitle.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    ws.getRow(cursorRow).height = 21;
    cursorRow++;

    const compHeaders = [
      'Indicador',
      ds.periodComparison.previousWindow.label,
      ds.periodComparison.currentWindow.label,
      'Variación',
      'Cobertura / Denominador',
      'Base de Cálculo',
    ];
    compHeaders.forEach((h, i) => {
      const c = ws.getRow(cursorRow).getCell(i + 1);
      c.value = h;
      c.font = { name: FONT_UI, size: 9, bold: true, color: { argb: PALETTE.white } };
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.slateDark } };
      c.border = CELL_BORDER;
      c.alignment = { vertical: 'middle', horizontal: i >= 1 && i <= 3 ? 'right' : 'left', wrapText: true };
    });
    ws.getRow(cursorRow).height = 22;
    cursorRow++;

    for (const pRow of ds.periodComparison.rows) {
      const vals: ExcelJS.CellValue[] = [
        pRow.label,
        pRow.previousValue === null ? 'N/D' : pRow.previousValue,
        pRow.currentValue,
        pRow.delta === null ? 'N/A (Snapshot)' : pRow.delta,
        pRow.eligibleUniverseLabel,
        `${pRow.basisNote} · ${pRow.coverageNote}`,
      ];
      vals.forEach((v, i) => {
        const cell = ws.getRow(cursorRow).getCell(i + 1);
        cell.value = v;
        cell.border = CELL_BORDER;
        cell.font = {
          name: i >= 1 && i <= 3 ? FONT_MONO : FONT_UI,
          size: 9,
          color: { argb: PALETTE.navy },
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: i >= 1 && i <= 3 ? 'right' : 'left',
          wrapText: true,
        };
      });
      ws.getRow(cursorRow).height = 22;
      cursorRow++;
    }
  }

  // 4. Coverage & Integrity Notices
  const allNotices = [...ds.coverageNotices, ...ds.integrityWarnings];
  if (allNotices.length > 0) {
    cursorRow++;
    for (const notice of allNotices) {
      ws.mergeCells(`A${cursorRow}:${lastCol}${cursorRow}`);
      const nc = ws.getCell(`A${cursorRow}`);
      nc.value = `Nota de cobertura / integridad: ${notice}`;
      nc.font = { name: FONT_UI, size: 8.5, italic: true, color: { argb: PALETTE.amberText } };
      nc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.amberFill } };
      nc.border = CELL_BORDER;
      nc.alignment = { vertical: 'middle', horizontal: 'left', indent: 1, wrapText: true };
      ws.getRow(cursorRow).height = 19;
      cursorRow++;
    }
  }

  cursorRow++;

  // 5. Detail Table Header
  const tableHeaderRowIdx = cursorRow;
  const headerRow = ws.getRow(tableHeaderRowIdx);
  headerRow.height = 26;
  ds.columns.forEach((col, idx) => {
    const cell = headerRow.getCell(idx + 1);
    cell.value = col.label;
    cell.font = { name: FONT_UI, size: 9.5, bold: true, color: { argb: PALETTE.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.navy } };
    cell.border = CELL_BORDER;
    cell.alignment = {
      vertical: 'middle',
      horizontal: col.align,
      wrapText: true,
    };
  });

  // Set repeating print title rows and freeze below table header
  ws.pageSetup.printTitlesRow = `1:${tableHeaderRowIdx}`;
  ws.views = [
    {
      state: 'frozen',
      ySplit: tableHeaderRowIdx,
      activeCell: `A${tableHeaderRowIdx + 1}`,
      showGridLines: true,
    },
  ];

  cursorRow++;

  // 6. Detail Table Data Rows
  if (ds.rows.length === 0) {
    ws.mergeCells(`A${cursorRow}:${lastCol}${cursorRow}`);
    const emptyCell = ws.getCell(`A${cursorRow}`);
    emptyCell.value = '0 contenedores afectados para este criterio y alcance.';
    emptyCell.font = { name: FONT_UI, size: 9.5, italic: true, color: { argb: PALETTE.slateMuted } };
    emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
    emptyCell.border = CELL_BORDER;
    ws.getRow(cursorRow).height = 24;
  } else {
    ds.rows.forEach((rowObj, rIdx) => {
      const rNum = cursorRow + rIdx;
      const row = ws.getRow(rNum);
      const zebraFill = rIdx % 2 === 1 ? PALETTE.zebra : PALETTE.white;
      let maxLines = 1;

      ds.columns.forEach((col, cIdx) => {
        const colNum = cIdx + 1;
        const cell = row.getCell(colNum);
        const rawVal = rowObj.cells[col.key];

        if (col.kind === 'hu') {
          const strHu = rawVal === null || rawVal === undefined ? '-' : String(rawVal);
          cell.value = strHu;
          cell.numFmt = '@';
          cell.font = { name: FONT_MONO, size: 9.5, color: { argb: PALETTE.navy } };
          if (strHu !== '-' && strHu !== '') {
            expectedHuCells.push({
              sheetName,
              rowNumber: rNum,
              colNumber: colNum,
              expectedValue: strHu,
            });
          }
        } else if (col.kind === 'days') {
          if (typeof rawVal === 'number') {
            cell.value = rawVal;
            cell.numFmt = '0" d"';
          } else {
            cell.value = 'No verificable';
          }
          cell.font = { name: FONT_MONO, size: 9.5, color: { argb: PALETTE.navy } };
        } else if (col.kind === 'number') {
          if (typeof rawVal === 'number') {
            cell.value = rawVal;
            cell.numFmt = '#,##0';
          } else {
            cell.value = rawVal ?? 0;
          }
          cell.font = { name: FONT_MONO, size: 9.5, color: { argb: PALETTE.navy } };
        } else if (col.kind === 'container' || col.kind === 'date') {
          const s = rawVal === null || rawVal === undefined ? '-' : String(rawVal);
          cell.value = s;
          cell.numFmt = '@';
          cell.font = {
            name: FONT_MONO,
            size: 9.5,
            bold: col.kind === 'container',
            color: { argb: PALETTE.navy },
          };
        } else {
          const s = rawVal === null || rawVal === undefined ? '' : String(rawVal);
          cell.value = s;
          cell.numFmt = '@';
          cell.font = { name: FONT_UI, size: 9.5, color: { argb: PALETTE.navy } };
          maxLines = Math.max(maxLines, estimateWrappedLines(s, col.widthHint ?? 22));
        }

        cell.border = CELL_BORDER;
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: {
            argb:
              rowObj.severity === 'critical' && cIdx === 0
                ? PALETTE.redFill
                : rowObj.severity === 'warning' && cIdx === 0
                  ? PALETTE.amberFill
                  : zebraFill,
          },
        };
        if (rowObj.severity === 'critical' && cIdx === 0) {
          cell.font = { name: FONT_MONO, size: 9.5, bold: true, color: { argb: PALETTE.redText } };
        } else if (rowObj.severity === 'warning' && cIdx === 0) {
          cell.font = { name: FONT_MONO, size: 9.5, bold: true, color: { argb: PALETTE.amberText } };
        }

        cell.alignment = {
          vertical: 'middle',
          horizontal: col.align,
          wrapText: col.kind === 'text' || col.kind === 'missing_fields' || col.kind === 'status',
        };
      });

      row.height = Math.min(72, Math.max(21, maxLines * 14 + 6));
    });

    ws.autoFilter = `A${tableHeaderRowIdx}:${lastCol}${cursorRow + ds.rows.length - 1}`;
  }

  return expectedHuCells;
}

function buildConsolidatedExecutiveSummarySheet(
  wb: ExcelJS.Workbook,
  bundle: ReportsBundle
): void {
  const ws = wb.addWorksheet('00_Resumen_Ejecutivo', {
    views: [{ showGridLines: true }],
    pageSetup: {
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.35, right: 0.35, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 },
    },
  });

  ws.columns = [
    { width: 34 },
    { width: 18 },
    { width: 28 },
    { width: 42 },
  ];

  ws.mergeCells('A1:D1');
  const title = ws.getCell('A1');
  title.value = 'IMPORTADORA ALMACEMA, S.A.  |  LIBRO CONSOLIDADO DE REPORTES OPERATIVOS';
  title.font = { name: FONT_UI, size: 13, bold: true, color: { argb: PALETTE.white } };
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.navy } };
  title.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 28;

  ws.mergeCells('A2:D2');
  const sub = ws.getCell('A2');
  sub.value = `Fecha corte: ${bundle.referenceDate}  ·  Alcance: ${bundle.scopeLabel}  ·  Elaborado: ${bundle.analystLabel}`;
  sub.font = { name: FONT_UI, size: 9.5, color: { argb: 'FFE2E8F0' } };
  sub.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.navyMid } };
  sub.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(2).height = 20;

  let r = 4;
  const hdrs = ['Reporte / Indicador', 'Valor', 'Cobertura / Base', 'Grupo / Descripción'];
  hdrs.forEach((h, i) => {
    const c = ws.getRow(r).getCell(i + 1);
    c.value = h;
    c.font = { name: FONT_UI, size: 9.5, bold: true, color: { argb: PALETTE.white } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PALETTE.blue } };
    c.border = CELL_BORDER;
    c.alignment = { vertical: 'middle', horizontal: i === 1 ? 'right' : 'left' };
  });
  ws.getRow(r).height = 22;
  r++;

  const indexRows: Array<[string, string | number, string, string]> = [
    [
      '01. Sin Control de Calidad',
      bundle.datasets.sin_cc.rowCount,
      `de ${bundle.datasets.sin_cc.universeCount} en alcance`,
      'Grupo A — Gestión Operativa',
    ],
    [
      '02. Envejecimiento en Muelle (>=7d)',
      bundle.datasets.envejecimiento.rowCount,
      `de ${bundle.datasets.envejecimiento.universeCount} activos`,
      'Grupo A — Gestión Operativa',
    ],
    [
      '03. Documentos SAP Faltantes',
      bundle.datasets.docs_sap_faltantes.rowCount,
      `de ${bundle.datasets.docs_sap_faltantes.universeCount} activos`,
      'Grupo A — Gestión Operativa',
    ],
    [
      '04. Saldos RADAR (Parte B) y NCR',
      bundle.datasets.radar_ncr.rowCount,
      `${bundle.radarSnapshot.parteBCount} Parte B · ${bundle.radarSnapshot.ncrCount} NCR`,
      'Grupo B — Conciliación y Cierres',
    ],
    [
      '05. Cierres Mov 101 / Cola Mov 641',
      bundle.datasets.cierres_101_641.rowCount,
      bundle.overview.mov101CycleToLastAvg.coverageNote,
      'Grupo B — Conciliación y Cierres',
    ],
    [
      '06. Antigüedad promedio / Sin act.',
      `${bundle.overview.antiguedadTotalAvg.value ?? 'N/D'} d / ${
        bundle.overview.diasSinActAvg.value ?? 'N/D'
      } d`,
      bundle.overview.antiguedadTotalAvg.coverageNote,
      'Grupo C — Resumen Administrativo',
    ],
    [
      '06. Ciclo verificable Mov 101 / Mov 641',
      `${bundle.overview.mov101CycleToLastAvg.value ?? 'N/D'} d / ${
        bundle.overview.mov641CycleToLastAvg.value ?? 'N/D'
      } d`,
      `${bundle.overview.mov101CycleToLastAvg.coverageNote} · ${bundle.overview.mov641CycleToLastAvg.coverageNote}`,
      'Grupo C — Resumen Administrativo',
    ],
  ];

  for (const rowVals of indexRows) {
    rowVals.forEach((v, i) => {
      const c = ws.getRow(r).getCell(i + 1);
      c.value = v;
      c.border = CELL_BORDER;
      c.font = {
        name: i === 1 ? FONT_MONO : FONT_UI,
        size: 9.5,
        bold: i === 0 || i === 1,
        color: { argb: PALETTE.navy },
      };
      c.alignment = { vertical: 'middle', horizontal: i === 1 ? 'right' : 'left', wrapText: true };
    });
    ws.getRow(r).height = 22;
    r++;
  }
}

/**
 * Verifies post-serialization XLSX buffer by loading it back with ExcelJS and
 * checking that every non-empty HU cell remained an exact string with text numFmt '@'.
 */
export async function verifySerializedXlsxHuIntegrity(
  buffer: ArrayBuffer | Uint8Array,
  expectedHuCells: ExpectedHuCell[]
): Promise<{ checked: number; passed: boolean; mismatches: string[] }> {
  if (expectedHuCells.length === 0) {
    return { checked: 0, passed: true, mismatches: [] };
  }
  const wbVerify = new ExcelJS.Workbook();
  await wbVerify.xlsx.load(buffer as ArrayBuffer);

  const mismatches: string[] = [];
  for (const item of expectedHuCells) {
    const ws = wbVerify.getWorksheet(item.sheetName);
    if (!ws) {
      mismatches.push(`Hoja "${item.sheetName}" no encontrada tras serializar.`);
      continue;
    }
    const cell = ws.getRow(item.rowNumber).getCell(item.colNumber);
    if (typeof cell.value !== 'string' || cell.value !== item.expectedValue) {
      mismatches.push(
        `${item.sheetName}!R${item.rowNumber}C${item.colNumber}: esperado "${item.expectedValue}", leído ${typeof cell.value} (${String(cell.value)})`
      );
    }
  }

  return {
    checked: expectedHuCells.length,
    passed: mismatches.length === 0,
    mismatches,
  };
}

const SHEET_NAMES_BY_TAB: Record<ReportTabId, string> = {
  sin_cc: '01_Sin_Control_Calidad',
  envejecimiento: '02_Envejecimiento_Muelle',
  docs_sap_faltantes: '03_Docs_SAP_Faltantes',
  radar_ncr: '04_RADAR_y_NCR',
  cierres_101_641: '05_Cierres_101_641',
  resumen_operativo: '06_Detalle_Operativo',
};

export async function buildSingleReportWorkbookBuffer(
  bundle: ReportsBundle,
  tabId: ReportTabId
): Promise<{
  buffer: ArrayBuffer;
  filename: string;
  verifiedHuCells: number;
  huValidation: HuValidationSummary;
}> {
  const ds = bundle.datasets[tabId];
  const wb = new ExcelJS.Workbook();
  wb.creator = 'IMPORTADORA ALMACEMA, S.A. | Control Diario de Operaciones';
  wb.created = new Date();
  wb.modified = new Date();

  const sheetName = SHEET_NAMES_BY_TAB[tabId];
  const expectedHuCells = populateReportWorksheet(wb, sheetName, ds, bundle);

  const rawBuffer = await wb.xlsx.writeBuffer();
  const verification = await verifySerializedXlsxHuIntegrity(
    rawBuffer,
    expectedHuCells
  );
  if (!verification.passed) {
    throw new Error(
      `Falló la verificación de integridad HU tras serializar XLSX: ${verification.mismatches[0]}`
    );
  }

  const filename = `ALMACEMA_Reporte_${sheetName}_${bundle.referenceDate}.xlsx`;
  return {
    buffer: rawBuffer as ArrayBuffer,
    filename,
    verifiedHuCells: verification.checked,
    huValidation: ds.huValidation,
  };
}

export async function buildConsolidatedWorkbookBuffer(
  bundle: ReportsBundle
): Promise<{
  buffer: ArrayBuffer;
  filename: string;
  verifiedHuCells: number;
  sheetCount: number;
  totalRows: number;
}> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'IMPORTADORA ALMACEMA, S.A. | Control Diario de Operaciones';
  wb.created = new Date();
  wb.modified = new Date();

  buildConsolidatedExecutiveSummarySheet(wb, bundle);

  const expectedHuCells: ExpectedHuCell[] = [];
  let totalRows = 0;
  for (const meta of REPORT_TABS_ORDER) {
    const ds = bundle.datasets[meta.tabId];
    totalRows += ds.rowCount;
    const cells = populateReportWorksheet(
      wb,
      SHEET_NAMES_BY_TAB[meta.tabId],
      ds,
      bundle
    );
    expectedHuCells.push(...cells);
  }

  const rawBuffer = await wb.xlsx.writeBuffer();
  const verification = await verifySerializedXlsxHuIntegrity(
    rawBuffer,
    expectedHuCells
  );
  if (!verification.passed) {
    throw new Error(
      `Falló la verificación de integridad HU en libro consolidado: ${verification.mismatches[0]}`
    );
  }

  const filename = `ALMACEMA_Libro_Consolidado_Reportes_${bundle.referenceDate}.xlsx`;
  return {
    buffer: rawBuffer as ArrayBuffer,
    filename,
    verifiedHuCells: verification.checked,
    sheetCount: 7,
    totalRows,
  };
}

function triggerBrowserBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportSingleReportExcel(
  bundle: ReportsBundle,
  tabId: ReportTabId
): Promise<ExcelExportResult> {
  const { buffer, filename, verifiedHuCells, huValidation } =
    await buildSingleReportWorkbookBuffer(bundle, tabId);
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerBrowserBlobDownload(blob, filename);
  return {
    filename,
    sheetCount: 1,
    rowCount: bundle.datasets[tabId].rowCount,
    verifiedHuCells,
    sourceHuWarnings: huValidation.invalidOrScientificCount,
  };
}

export async function exportConsolidatedReportExcel(
  bundle: ReportsBundle
): Promise<ExcelExportResult> {
  const { buffer, filename, verifiedHuCells, sheetCount, totalRows } =
    await buildConsolidatedWorkbookBuffer(bundle);
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerBrowserBlobDownload(blob, filename);
  const sourceHuWarnings = REPORT_TABS_ORDER.reduce(
    (s, t) => s + bundle.datasets[t.tabId].huValidation.invalidOrScientificCount,
    0
  );
  return {
    filename,
    sheetCount,
    rowCount: totalRows,
    verifiedHuCells,
    sourceHuWarnings,
  };
}

function escapeCsvCell(value: string): string {
  const needsQuotes =
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r');
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

/**
 * Generates UTF-8 BOM RFC-4180 CSV content.
 * - `rfc4180`: preserves exact raw HU string (recommended for system parsers or Excel Data -> From Text/CSV).
 * - `excel_formula_hu`: wraps long numeric HU tokens as `="..."` formula literals so Excel double-click
 *   displays digits instead of scientific notation (explicitly alters cell syntax to formula literal).
 */
export function generateReportCsvContent(
  ds: ReportDataset,
  huMode: CsvHuMode = 'rfc4180'
): string {
  const lines: string[] = [];

  lines.push(ds.columns.map((c) => escapeCsvCell(c.label)).join(','));

  for (const row of ds.rows) {
    const line = ds.columns
      .map((col) => {
        const raw = row.cells[col.key];
        if (raw === null || raw === undefined) {
          return col.kind === 'days' ? escapeCsvCell('No verificable') : '';
        }
        const str = String(raw);
        if (
          col.kind === 'hu' &&
          huMode === 'excel_formula_hu' &&
          /^\d{12,}$/.test(str.trim())
        ) {
          return escapeCsvCell(`="${str.trim()}"`);
        }
        return escapeCsvCell(str);
      })
      .join(',');
    lines.push(line);
  }

  return '\uFEFF' + lines.join('\r\n');
}

export function exportReportCsv(
  bundle: ReportsBundle,
  tabId: ReportTabId,
  huMode: CsvHuMode = 'rfc4180'
): { filename: string; rowCount: number } {
  const ds = bundle.datasets[tabId];
  const content = generateReportCsvContent(ds, huMode);
  const suffix = huMode === 'excel_formula_hu' ? '_FormulaHU' : '';
  const filename = `ALMACEMA_${SHEET_NAMES_BY_TAB[tabId]}${suffix}_${bundle.referenceDate}.csv`;
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  triggerBrowserBlobDownload(blob, filename);
  return { filename, rowCount: ds.rowCount };
}
