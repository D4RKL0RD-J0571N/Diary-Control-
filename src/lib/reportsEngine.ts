import {
  AuditLogEntry,
  ContainerRecord,
  EstadoMaestro,
  RadarEstado,
  Stage6CierreDespacho,
} from '../types/operations';
import {
  AuditEventCategory,
  ClassifiedAuditEvent,
  ContainerLifecycleAnalysis,
  CoverageMetric,
  CycleExclusionReason,
  EventDedupStatus,
  HuValidationSummary,
  MovementClosureLifecycle,
  ParsedLocalDate,
  PeriodComparisonPreset,
  PeriodComparisonResult,
  PeriodComparisonRow,
  PeriodWindow,
  ReportColumnDef,
  ReportDataset,
  ReportGroupId,
  ReportRow,
  ReportScopePreset,
  ReportSummaryItem,
  ReportTabId,
  ReportsBundle,
  ReportsEngineOverview,
} from '../types/reports';
import {
  computeDashboardMetrics,
  computeEstadoMaestro,
  extractEwmTokens,
  extractHuTokens,
  extractPedido41Tokens,
  extractPoTokens,
  extractVl31nTokens,
  getRadarEstado,
  getTodayIso,
  hasPendingRadarBalance,
  isRadarEtaOverdue,
  isUnshippedShortage,
} from './workflowEngine';

/**
 * Audited cap from App.tsx (`[logEntry, ...c.historial].slice(0, 25)`).
 * Containers at or above this count may have lost older history entries.
 */
export const HISTORY_TRUNCATION_CAP = 25;

const STAGE5_FIELD_LABEL = '5. Cierre Recepción (101)';
const STAGE5_CLOSED_VALUE = 'Cuadrado (0 Diferencias)';
const STAGE6_FIELD_LABEL = '6. Cierre Despacho (641)';
const STAGE6_CLOSED_VALUE = 'Cierre Despacho Listo';

export const REPORT_GROUP_META: Record<
  ReportGroupId,
  { id: ReportGroupId; label: string; description: string }
> = {
  gestion_operativa: {
    id: 'gestion_operativa',
    label: 'Gestión Operativa',
    description: 'Bloqueos en muelle, SLA de envejecimiento y brechas documentales SAP',
  },
  conciliacion_cierres: {
    id: 'conciliacion_cierres',
    label: 'Conciliación y Cierres',
    description: 'Saldos RADAR Parte B, reclamos NCR y cierres Mov 101 / Mov 641',
  },
  resumen_administrativo: {
    id: 'resumen_administrativo',
    label: 'Resumen Administrativo',
    description: 'Actividad registrada, ciclo verificable y comparación entre períodos',
  },
};

export interface ReportTabMeta {
  tabId: ReportTabId;
  groupId: ReportGroupId;
  groupLabel: string;
  codeLabel: string;
  shortTitle: string;
  title: string;
}

export const REPORT_TABS_ORDER: ReportTabMeta[] = [
  {
    tabId: 'sin_cc',
    groupId: 'gestion_operativa',
    groupLabel: REPORT_GROUP_META.gestion_operativa.label,
    codeLabel: '01',
    shortTitle: 'Sin Control Calidad',
    title: '01. Contenedores sin Control de Calidad',
  },
  {
    tabId: 'envejecimiento',
    groupId: 'gestion_operativa',
    groupLabel: REPORT_GROUP_META.gestion_operativa.label,
    codeLabel: '02',
    shortTitle: 'Envejecimiento Muelle',
    title: '02. Envejecimiento en Muelle (7–14d y >14d)',
  },
  {
    tabId: 'docs_sap_faltantes',
    groupId: 'gestion_operativa',
    groupLabel: REPORT_GROUP_META.gestion_operativa.label,
    codeLabel: '03',
    shortTitle: 'Docs SAP Faltantes',
    title: '03. Documentos SAP / EWM Faltantes',
  },
  {
    tabId: 'radar_ncr',
    groupId: 'conciliacion_cierres',
    groupLabel: REPORT_GROUP_META.conciliacion_cierres.label,
    codeLabel: '04',
    shortTitle: 'Saldos RADAR y NCR',
    title: '04. Saldos RADAR (Parte B) y Reclamos NCR',
  },
  {
    tabId: 'cierres_101_641',
    groupId: 'conciliacion_cierres',
    groupLabel: REPORT_GROUP_META.conciliacion_cierres.label,
    codeLabel: '05',
    shortTitle: 'Cierres 101 y 641',
    title: '05. Cierres Mov 101 y Cola Mov 641',
  },
  {
    tabId: 'resumen_operativo',
    groupId: 'resumen_administrativo',
    groupLabel: REPORT_GROUP_META.resumen_administrativo.label,
    codeLabel: '06',
    shortTitle: 'Resumen y Períodos',
    title: '06. Resumen Operativo, Duración y Períodos',
  },
];

// ---------------------------------------------------------------------------
// 1. Strict Local Calendar Date Utilities (No silent coercion)
// ---------------------------------------------------------------------------

/**
 * Converts a valid YYYY-MM-DD string into an integer day number (UTC epoch-days
 * on pure calendar Y/M/D components, guaranteeing zero DST or local-midnight drift).
 */
function calendarToEpochDay(year: number, month: number, day: number): number | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return Math.floor(check.getTime() / 86400000);
}

export function epochDayToIso(epochDay: number): string {
  const d = new Date(epochDay * 86400000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addCalendarDays(isoDate: string, deltaDays: number): string | null {
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const epoch = calendarToEpochDay(
    Number(match[1]),
    Number(match[2]),
    Number(match[3])
  );
  if (epoch === null) return null;
  return epochDayToIso(epoch + deltaDays);
}

export function classifyTimestampKind(
  raw: string | undefined | null
): 'date_only' | 'datetime' | 'invalid' {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed === '-') return 'invalid';
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return 'date_only';
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?/.test(trimmed)) {
    return 'datetime';
  }
  return 'invalid';
}

/**
 * Strictly parses a calendar date string (date-only YYYY-MM-DD, or leading date
 * segment of an ISO datetime when explicitly extracted) against referenceDate.
 * Never coerces missing, malformed, or future dates into valid dates.
 */
export function parseStrictCalendarDate(
  raw: string | undefined | null,
  referenceDate: string,
  allowDatetimePrefix = false
): ParsedLocalDate {
  const rawStr = (raw ?? '').trim();
  if (!rawStr || rawStr === '-') {
    return { status: 'missing', iso: null, epochDay: null, raw: rawStr };
  }

  const refMatch = referenceDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const refEpoch = refMatch
    ? calendarToEpochDay(Number(refMatch[1]), Number(refMatch[2]), Number(refMatch[3]))
    : null;

  const datePartMatch = allowDatetimePrefix
    ? rawStr.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T ]\d{2}:\d{2})/)
    : rawStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!datePartMatch) {
    return { status: 'invalid', iso: null, epochDay: null, raw: rawStr };
  }

  const year = Number(datePartMatch[1]);
  const month = Number(datePartMatch[2]);
  const day = Number(datePartMatch[3]);
  const epochDay = calendarToEpochDay(year, month, day);
  if (epochDay === null) {
    return { status: 'invalid', iso: null, epochDay: null, raw: rawStr };
  }

  const iso = `${datePartMatch[1]}-${datePartMatch[2]}-${datePartMatch[3]}`;
  if (refEpoch !== null && epochDay > refEpoch) {
    return { status: 'future', iso, epochDay, raw: rawStr };
  }

  return { status: 'valid', iso, epochDay, raw: rawStr };
}

export function diffValidCalendarDays(
  from: ParsedLocalDate,
  to: ParsedLocalDate
): number | null {
  if (
    from.status !== 'valid' ||
    to.status !== 'valid' ||
    from.epochDay === null ||
    to.epochDay === null
  ) {
    return null;
  }
  return to.epochDay - from.epochDay;
}

// ---------------------------------------------------------------------------
// 2. Audit Event Classification & Conservative Deduplication
// ---------------------------------------------------------------------------

function classifyAuditCategory(entry: AuditLogEntry): AuditEventCategory {
  const actionLower = (entry.action || '').trim().toLowerCase();
  const hasIntakeChange = (entry.changes || []).some(
    (ch) =>
      ch.field === 'Contenedor' &&
      (ch.from || '').trim().toLowerCase() === 'nuevo'
  );
  if (
    hasIntakeChange ||
    actionLower.startsWith('alta:') ||
    actionLower.startsWith('alta automática')
  ) {
    return 'intake';
  }
  if (actionLower.startsWith('corrección higiene:')) {
    return 'hygiene_fix';
  }
  if (actionLower.startsWith('fusión de')) {
    return 'duplicate_merge';
  }
  return 'operational_update';
}

function buildChangeSignature(entry: AuditLogEntry): string {
  const normalized = [...(entry.changes || [])]
    .map((c) => `${c.field}|${c.from}|${c.to}`)
    .sort()
    .join(';;');
  return `${(entry.timestamp || '').trim()}::${entry.action || ''}::${normalized}`;
}

export function classifyContainerAuditHistory(
  historial: AuditLogEntry[] | undefined,
  referenceDate: string
): ClassifiedAuditEvent[] {
  const list = Array.isArray(historial) ? historial : [];
  const seenIds = new Set<string>();
  const seenSignatures = new Set<string>();

  return list.map((entry, idx) => {
    const rawId = typeof entry.id === 'string' ? entry.id.trim() : '';
    let dedupStatus: EventDedupStatus;
    if (!rawId) {
      dedupStatus = 'unverifiable_no_id';
    } else if (seenIds.has(rawId)) {
      dedupStatus = 'duplicate_id';
    } else {
      seenIds.add(rawId);
      dedupStatus = 'unique_id';
    }

    const sig = buildChangeSignature(entry);
    const isSuspiciousSameDayRepeat =
      dedupStatus !== 'duplicate_id' && seenSignatures.has(sig);
    seenSignatures.add(sig);

    const timestampRaw = (entry.timestamp || '').trim();
    const timestampKind = classifyTimestampKind(timestampRaw);
    const parsedDate = parseStrictCalendarDate(timestampRaw, referenceDate, true);

    const rawActor = typeof entry.actor === 'string' ? entry.actor.trim() : '';
    const hasRecordedActor = Boolean(rawActor);

    return {
      entryId: rawId || null,
      originalIndex: idx,
      category: classifyAuditCategory(entry),
      timestampRaw,
      timestampKind,
      parsedDate,
      dedupStatus,
      isSuspiciousSameDayRepeat,
      actor: rawActor || 'Sin atribución',
      hasRecordedActor,
      action: entry.action || '',
      changes: Array.isArray(entry.changes) ? entry.changes : [],
    };
  });
}

// ---------------------------------------------------------------------------
// 3. Independent Mov 101 & Mov 641 Lifecycle Tracking
// ---------------------------------------------------------------------------

function computeCycleDaysStrict(
  creationDate: ParsedLocalDate,
  closureDate: ParsedLocalDate
): { days: number | null; reason: CycleExclusionReason | null } {
  if (creationDate.status !== 'valid') {
    return { days: null, reason: 'fecha_creacion_invalida_o_futura' };
  }
  if (closureDate.status !== 'valid') {
    return { days: null, reason: 'fecha_cierre_invalida_o_futura' };
  }
  const diff = diffValidCalendarDays(creationDate, closureDate);
  if (diff === null) {
    return { days: null, reason: 'fecha_cierre_invalida_o_futura' };
  }
  if (diff < 0) {
    return { days: null, reason: 'fecha_cierre_anterior_a_creacion' };
  }
  return { days: diff, reason: null };
}

function analyzeMovementLifecycle(
  movement: 'mov101' | 'mov641',
  isCurrentlyClosed: boolean,
  classifiedEvents: ClassifiedAuditEvent[],
  creationDate: ParsedLocalDate,
  referenceDate: string
): MovementClosureLifecycle {
  const targetField =
    movement === 'mov101' ? STAGE5_FIELD_LABEL : STAGE6_FIELD_LABEL;
  const closedValue =
    movement === 'mov101' ? STAGE5_CLOSED_VALUE : STAGE6_CLOSED_VALUE;

  const hasAvailableHistory = classifiedEvents.length > 0;
  const historyPossiblyTruncated =
    classifiedEvents.length >= HISTORY_TRUNCATION_CAP;

  // Consider deduplicated valid-date entries sorted chronologically:
  // earlier calendar day first; on same calendar day, higher originalIndex is older
  // because App.tsx prepends new logs at index 0.
  const chronological = classifiedEvents
    .filter(
      (ev) =>
        ev.dedupStatus !== 'duplicate_id' &&
        ev.parsedDate.status === 'valid' &&
        ev.parsedDate.epochDay !== null
    )
    .sort((a, b) => {
      const dayDiff =
        (a.parsedDate.epochDay as number) - (b.parsedDate.epochDay as number);
      if (dayDiff !== 0) return dayDiff;
      return b.originalIndex - a.originalIndex;
    });

  let firstClosure: ParsedLocalDate | null = null;
  let lastClosure: ParsedLocalDate | null = null;
  let closureTransitionsCount = 0;
  let reopenEventsCount = 0;

  for (const ev of chronological) {
    for (const ch of ev.changes) {
      if (ch.field !== targetField) continue;
      const fromVal = (ch.from || '').trim();
      const toVal = (ch.to || '').trim();

      if (toVal === closedValue && fromVal !== closedValue) {
        closureTransitionsCount++;
        if (!firstClosure) {
          firstClosure = ev.parsedDate;
        }
        lastClosure = ev.parsedDate;
      } else if (fromVal === closedValue && toVal !== closedValue) {
        reopenEventsCount++;
      }
    }
  }

  const reopenedAfterClosure =
    reopenEventsCount > 0 || (lastClosure !== null && !isCurrentlyClosed);

  let cycleToFirstDays: number | null = null;
  let cycleToLastDays: number | null = null;
  let cycleExclusionReason: CycleExclusionReason | null = null;

  if (firstClosure) {
    const firstCheck = computeCycleDaysStrict(creationDate, firstClosure);
    cycleToFirstDays = firstCheck.days;
    if (firstCheck.reason) {
      cycleExclusionReason = firstCheck.reason;
    }
  }

  if (!isCurrentlyClosed) {
    cycleToLastDays = null;
    cycleExclusionReason = reopenedAfterClosure
      ? 'reabierto_pendiente'
      : 'pendiente_de_cierre';
  } else if (!lastClosure) {
    cycleToLastDays = null;
    if (!hasAvailableHistory) {
      cycleExclusionReason = 'sin_historial_importado';
    } else if (historyPossiblyTruncated) {
      cycleExclusionReason = 'historial_truncado_sin_cierre';
    } else {
      cycleExclusionReason = 'alta_ya_cerrada_sin_transicion';
    }
  } else {
    const lastCheck = computeCycleDaysStrict(creationDate, lastClosure);
    cycleToLastDays = lastCheck.days;
    cycleExclusionReason = lastCheck.reason;
  }

  // Keep referenceDate explicitly referenced for future-closure safety verification
  if (lastClosure && lastClosure.iso && lastClosure.iso > referenceDate) {
    cycleToLastDays = null;
    cycleExclusionReason = 'fecha_cierre_invalida_o_futura';
  }

  return {
    movement,
    isCurrentlyClosed,
    hasAvailableHistory,
    historyPossiblyTruncated,
    firstClosureInAvailableHistory: firstClosure?.iso ?? null,
    lastClosureInAvailableHistory: lastClosure?.iso ?? null,
    reopenedAfterClosure,
    reopenEventsCount,
    closureTransitionsCount,
    cycleToFirstDays,
    cycleToLastDays,
    cycleExclusionReason,
  };
}

// ---------------------------------------------------------------------------
// 4. Per-Container SAP & Lifecycle Analysis
// ---------------------------------------------------------------------------

export function getMissingSapDiagnostics(c: ContainerRecord): {
  missingFields: string[];
  huIssue: 'missing' | 'scientific' | 'invalid_length' | null;
  huTokens: string[];
} {
  const missingFields: string[] = [];
  if (extractPoTokens(c.po).length === 0) {
    missingFields.push('PO (43...)');
  }
  if (extractPedido41Tokens(c.pedidoNac).length === 0) {
    missingFields.push('Pedido Nac. (41...)');
  }
  if (extractVl31nTokens(c.entregaVl31n).length === 0) {
    missingFields.push('Entrega VL31N (18...)');
  }
  if (extractEwmTokens(c.docEntregaEwm).length === 0) {
    missingFields.push('Doc. EWM');
  }

  const huParsed = extractHuTokens(c.hu);
  let huIssue: 'missing' | 'scientific' | 'invalid_length' | null = null;
  if (huParsed.scientificWarning) {
    huIssue = 'scientific';
    missingFields.push('HU dañada (notación científica)');
  } else if (huParsed.tokens.length === 0) {
    huIssue = 'missing';
    missingFields.push('HU (18 díg.)');
  } else if (!huParsed.tokens.every((t) => /^\d{18}$/.test(t))) {
    huIssue = 'invalid_length';
    missingFields.push('HU (formato ≠ 18 díg.)');
  }

  return { missingFields, huIssue, huTokens: huParsed.tokens };
}

export function analyzeContainerLifecycle(
  c: ContainerRecord,
  referenceDate: string
): ContainerLifecycleAnalysis {
  const refParsed = parseStrictCalendarDate(referenceDate, referenceDate);
  const creationDate = parseStrictCalendarDate(c.fechaCreacion, referenceDate);
  const actDate = parseStrictCalendarDate(c.fechaAct, referenceDate);

  const rawAge = diffValidCalendarDays(creationDate, refParsed);
  const antiguedadTotalDays = rawAge !== null && rawAge >= 0 ? rawAge : null;

  const rawActLag = diffValidCalendarDays(actDate, refParsed);
  const diasSinActualizacion =
    rawActLag !== null && rawActLag >= 0 ? rawActLag : null;

  const classifiedEvents = classifyContainerAuditHistory(
    c.historial,
    referenceDate
  );
  const historyPossiblyTruncated =
    classifiedEvents.length >= HISTORY_TRUNCATION_CAP;

  const mov101 = analyzeMovementLifecycle(
    'mov101',
    c.s5CierreRecepcion === STAGE5_CLOSED_VALUE,
    classifiedEvents,
    creationDate,
    referenceDate
  );
  const mov641 = analyzeMovementLifecycle(
    'mov641',
    c.s6CierreDespacho === STAGE6_CLOSED_VALUE,
    classifiedEvents,
    creationDate,
    referenceDate
  );

  const operationalEventCount = classifiedEvents.filter(
    (e) => e.category === 'operational_update' && e.dedupStatus !== 'duplicate_id'
  ).length;
  const hygieneOrMergeEventCount = classifiedEvents.filter(
    (e) =>
      (e.category === 'hygiene_fix' || e.category === 'duplicate_merge') &&
      e.dedupStatus !== 'duplicate_id'
  ).length;
  const intakeEventCount = classifiedEvents.filter(
    (e) => e.category === 'intake' && e.dedupStatus !== 'duplicate_id'
  ).length;
  const unverifiableIdCount = classifiedEvents.filter(
    (e) => e.dedupStatus === 'unverifiable_no_id'
  ).length;
  const duplicateIdCount = classifiedEvents.filter(
    (e) => e.dedupStatus === 'duplicate_id'
  ).length;
  const suspiciousRepeatCount = classifiedEvents.filter(
    (e) => e.isSuspiciousSameDayRepeat
  ).length;

  const sapDiag = getMissingSapDiagnostics(c);

  return {
    containerId: c.id,
    contenedor: c.contenedor,
    estadoMaestro: computeEstadoMaestro(c),
    creationDate,
    actDate,
    antiguedadTotalDays,
    diasSinActualizacion,
    mov101,
    mov641,
    classifiedEvents,
    historyPossiblyTruncated,
    operationalEventCount,
    hygieneOrMergeEventCount,
    intakeEventCount,
    unverifiableIdCount,
    duplicateIdCount,
    suspiciousRepeatCount,
    missingSapFields: sapDiag.missingFields,
    huIssue: sapDiag.huIssue,
    huTokens: sapDiag.huTokens,
  };
}

// ---------------------------------------------------------------------------
// 5. Scope Filtering & Disjoint Period Windows
// ---------------------------------------------------------------------------

export function filterContainersByReportScope(
  containers: ContainerRecord[],
  scope: ReportScopePreset,
  referenceDate: string,
  customStart?: string,
  customEnd?: string
): { scoped: ContainerRecord[]; scopeLabel: string; exclusionsNote?: string } {
  const refParsed = parseStrictCalendarDate(referenceDate, referenceDate);
  const refEpoch = refParsed.epochDay;

  if (scope === 'all') {
    return { scoped: containers, scopeLabel: 'Todo el portafolio' };
  }
  if (scope === 'active') {
    return {
      scoped: containers.filter(
        (c) => c.s6CierreDespacho !== STAGE6_CLOSED_VALUE
      ),
      scopeLabel: 'Solo en curso (Mov 641 pendiente)',
    };
  }
  if (scope === 'today') {
    return {
      scoped: containers.filter((c) => {
        const d = parseStrictCalendarDate(c.fechaAct, referenceDate);
        return d.status === 'valid' && d.iso === referenceDate;
      }),
      scopeLabel: `Actualizados hoy (${referenceDate})`,
    };
  }
  if (scope === '7d' || scope === '30d') {
    const days = scope === '7d' ? 7 : 30;
    const minEpoch = refEpoch !== null ? refEpoch - (days - 1) : null;
    const startIso =
      minEpoch !== null ? epochDayToIso(minEpoch) : referenceDate;
    return {
      scoped: containers.filter((c) => {
        const d = parseStrictCalendarDate(c.fechaAct, referenceDate);
        return (
          d.status === 'valid' &&
          d.epochDay !== null &&
          minEpoch !== null &&
          refEpoch !== null &&
          d.epochDay >= minEpoch &&
          d.epochDay <= refEpoch
        );
      }),
      scopeLabel: `Últimos ${days} días por Fecha Act. (${startIso} al ${referenceDate})`,
    };
  }

  // Custom range on fechaAct (strictly inclusive YYYY-MM-DD)
  const startP = parseStrictCalendarDate(customStart, referenceDate);
  const endP = parseStrictCalendarDate(customEnd, referenceDate);
  if (
    startP.status === 'valid' &&
    endP.status === 'valid' &&
    startP.epochDay !== null &&
    endP.epochDay !== null &&
    startP.epochDay <= endP.epochDay
  ) {
    return {
      scoped: containers.filter((c) => {
        const d = parseStrictCalendarDate(c.fechaAct, referenceDate);
        return (
          d.status === 'valid' &&
          d.epochDay !== null &&
          d.epochDay >= (startP.epochDay as number) &&
          d.epochDay <= (endP.epochDay as number)
        );
      }),
      scopeLabel: `Rango ${startP.iso} al ${endP.iso}`,
    };
  }

  return {
    scoped: containers,
    scopeLabel: 'Rango personalizado inválido (mostrando todo)',
    exclusionsNote: 'Rango personalizado incompleto o invertido; se muestra el portafolio completo.',
  };
}

export function computeDisjointPeriodWindows(
  preset: PeriodComparisonPreset,
  referenceDate: string
): { previousWindow: PeriodWindow; currentWindow: PeriodWindow; presetLabel: string } {
  const refParsed = parseStrictCalendarDate(referenceDate, referenceDate);
  const refEpoch =
    refParsed.epochDay ??
    (parseStrictCalendarDate(getTodayIso(), getTodayIso()).epochDay as number);

  if (preset === '30d_vs_prev') {
    const currStart = refEpoch - 29;
    const currEnd = refEpoch;
    const prevStart = refEpoch - 59;
    const prevEnd = refEpoch - 30;
    return {
      presetLabel: 'Últimos 30 días vs. 30 días previos',
      currentWindow: {
        key: 'current',
        label: 'Últimos 30d',
        startIso: epochDayToIso(currStart),
        endIso: epochDayToIso(currEnd),
        startEpochDay: currStart,
        endEpochDay: currEnd,
        dayCount: 30,
      },
      previousWindow: {
        key: 'previous',
        label: '30d previos',
        startIso: epochDayToIso(prevStart),
        endIso: epochDayToIso(prevEnd),
        startEpochDay: prevStart,
        endEpochDay: prevEnd,
        dayCount: 30,
      },
    };
  }

  if (preset === 'calendar_week') {
    // UTC day-of-week on pure epochDay (1970-01-01 was Thursday = 4)
    const dayOfWeek = (((refEpoch + 4) % 7) + 7) % 7; // 0=Sun..6=Sat
    const diffFromMon = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const currStart = refEpoch - diffFromMon;
    const currEnd = refEpoch;
    const prevStart = currStart - 7;
    const prevEnd = currStart - 1;
    const currDayCount = currEnd - currStart + 1;
    return {
      presetLabel: 'Semana calendario actual vs. semana anterior',
      currentWindow: {
        key: 'current',
        label: currDayCount < 7 ? `Semana actual (${currDayCount}d)` : 'Semana actual',
        startIso: epochDayToIso(currStart),
        endIso: epochDayToIso(currEnd),
        startEpochDay: currStart,
        endEpochDay: currEnd,
        dayCount: currDayCount,
        isPartialWeek: currDayCount < 7,
      },
      previousWindow: {
        key: 'previous',
        label: 'Semana anterior (7d)',
        startIso: epochDayToIso(prevStart),
        endIso: epochDayToIso(prevEnd),
        startEpochDay: prevStart,
        endEpochDay: prevEnd,
        dayCount: 7,
      },
    };
  }

  // Default: 7d_vs_prev
  const currStart = refEpoch - 6;
  const currEnd = refEpoch;
  const prevStart = refEpoch - 13;
  const prevEnd = refEpoch - 7;
  return {
    presetLabel: 'Últimos 7 días vs. 7 días previos',
    currentWindow: {
      key: 'current',
      label: 'Últimos 7d',
      startIso: epochDayToIso(currStart),
      endIso: epochDayToIso(currEnd),
      startEpochDay: currStart,
      endEpochDay: currEnd,
      dayCount: 7,
    },
    previousWindow: {
      key: 'previous',
      label: '7d previos',
      startIso: epochDayToIso(prevStart),
      endIso: epochDayToIso(prevEnd),
      startEpochDay: prevStart,
      endEpochDay: prevEnd,
      dayCount: 7,
    },
  };
}

function isInWindow(date: ParsedLocalDate, win: PeriodWindow): boolean {
  return (
    date.status === 'valid' &&
    date.epochDay !== null &&
    date.epochDay >= win.startEpochDay &&
    date.epochDay <= win.endEpochDay
  );
}

export function computePeriodComparison(
  allContainers: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>,
  preset: PeriodComparisonPreset,
  referenceDate: string
): PeriodComparisonResult {
  const { presetLabel, previousWindow, currentWindow } =
    computeDisjointPeriodWindows(preset, referenceDate);

  const universe = allContainers.length;
  let validCreationTotal = 0;
  let validActTotal = 0;
  let withHistoryTotal = 0;

  let createdPrev = 0;
  let createdCurr = 0;
  let touchedActPrev = 0;
  let touchedActCurr = 0;
  let opEventsPrev = 0;
  let opEventsCurr = 0;
  let closures101Prev = 0;
  let closures101Curr = 0;
  let closures641Prev = 0;
  let closures641Curr = 0;

  for (const c of allContainers) {
    const a = analysesById.get(c.id);
    if (!a) continue;

    if (a.creationDate.status === 'valid') {
      validCreationTotal++;
      if (isInWindow(a.creationDate, previousWindow)) createdPrev++;
      if (isInWindow(a.creationDate, currentWindow)) createdCurr++;
    }

    if (a.actDate.status === 'valid') {
      validActTotal++;
      if (isInWindow(a.actDate, previousWindow)) touchedActPrev++;
      if (isInWindow(a.actDate, currentWindow)) touchedActCurr++;
    }

    if (a.classifiedEvents.length > 0) {
      withHistoryTotal++;
      for (const ev of a.classifiedEvents) {
        if (ev.dedupStatus === 'duplicate_id') continue;
        if (ev.category === 'operational_update') {
          if (isInWindow(ev.parsedDate, previousWindow)) opEventsPrev++;
          if (isInWindow(ev.parsedDate, currentWindow)) opEventsCurr++;
        }
        for (const ch of ev.changes) {
          if (
            ch.field === STAGE5_FIELD_LABEL &&
            ch.to.trim() === STAGE5_CLOSED_VALUE &&
            ch.from.trim() !== STAGE5_CLOSED_VALUE
          ) {
            if (isInWindow(ev.parsedDate, previousWindow)) closures101Prev++;
            if (isInWindow(ev.parsedDate, currentWindow)) closures101Curr++;
          }
          if (
            ch.field === STAGE6_FIELD_LABEL &&
            ch.to.trim() === STAGE6_CLOSED_VALUE &&
            ch.from.trim() !== STAGE6_CLOSED_VALUE
          ) {
            if (isInWindow(ev.parsedDate, previousWindow)) closures641Prev++;
            if (isInWindow(ev.parsedDate, currentWindow)) closures641Curr++;
          }
        }
      }
    }
  }

  // Current snapshots (never back-constructed for prior periods)
  const currentNoCc = allContainers.filter(
    (c) =>
      c.s5CierreRecepcion === 'Pausa sin Control Calidad' ||
      (c.s4ControlCalidad === 'Sin CC (Espera Muelle)' &&
        c.s5CierreRecepcion !== STAGE5_CLOSED_VALUE)
  ).length;
  const currentMissingSap = allContainers.filter((c) => {
    if (c.s6CierreDespacho === STAGE6_CLOSED_VALUE) return false;
    const a = analysesById.get(c.id);
    return (a?.missingSapFields.length ?? 0) > 0;
  }).length;

  const hasHistoryCoverage = withHistoryTotal > 0;

  const rows: PeriodComparisonRow[] = [
    {
      id: 'created',
      label: 'Contenedores ingresados (Col. AA)',
      kind: 'flow',
      previousValue: validCreationTotal > 0 ? createdPrev : null,
      currentValue: createdCurr,
      delta: validCreationTotal > 0 ? createdCurr - createdPrev : null,
      eligibleUniverseLabel: `${validCreationTotal}/${universe} con fecha creación válida`,
      coverageNote:
        validCreationTotal === universe
          ? 'Cobertura completa de fechas'
          : `${universe - validCreationTotal} sin fecha creación válida`,
      basisNote: 'fechaCreacion estricta',
    },
    {
      id: 'touched_act',
      label: 'Contenedores con última act. en ventana (Col. C)',
      kind: 'flow',
      previousValue: validActTotal > 0 ? touchedActPrev : null,
      currentValue: touchedActCurr,
      delta: validActTotal > 0 ? touchedActCurr - touchedActPrev : null,
      eligibleUniverseLabel: `${validActTotal}/${universe} con fechaAct válida`,
      coverageNote: 'Mide solo fecha más reciente por contenedor (no historial completo)',
      basisNote: 'fechaAct única por fila',
    },
    {
      id: 'op_events',
      label: 'Eventos operativos registrados (historial)',
      kind: 'flow',
      previousValue: hasHistoryCoverage ? opEventsPrev : null,
      currentValue: opEventsCurr,
      delta: hasHistoryCoverage ? opEventsCurr - opEventsPrev : null,
      eligibleUniverseLabel: `${withHistoryTotal}/${universe} registros con historial`,
      coverageNote: hasHistoryCoverage
        ? '1 evento por AuditLogEntry operativo'
        : 'Sin cobertura de historial (registros importados)',
      basisNote: 'historial[] (sin duplicados de ID)',
    },
    {
      id: 'closures_101',
      label: 'Transiciones de cierre Mov 101',
      kind: 'flow',
      previousValue: hasHistoryCoverage ? closures101Prev : null,
      currentValue: closures101Curr,
      delta: hasHistoryCoverage ? closures101Curr - closures101Prev : null,
      eligibleUniverseLabel: `${withHistoryTotal}/${universe} registros con historial`,
      coverageNote: hasHistoryCoverage
        ? 'Solo cierres con transición verificada en historial'
        : 'Sin historial para fechar cierres',
      basisNote: 'Etapa 5 -> Cuadrado (0 Diferencias)',
    },
    {
      id: 'closures_641',
      label: 'Transiciones de cierre Mov 641',
      kind: 'flow',
      previousValue: hasHistoryCoverage ? closures641Prev : null,
      currentValue: closures641Curr,
      delta: hasHistoryCoverage ? closures641Curr - closures641Prev : null,
      eligibleUniverseLabel: `${withHistoryTotal}/${universe} registros con historial`,
      coverageNote: hasHistoryCoverage
        ? 'Solo cierres con transición verificada en historial'
        : 'Sin historial para fechar despachos',
      basisNote: 'Etapa 6 -> Cierre Despacho Listo',
    },
    {
      id: 'snapshot_no_cc',
      label: 'Cola actual sin Control de Calidad',
      kind: 'snapshot',
      previousValue: null,
      currentValue: currentNoCc,
      delta: null,
      eligibleUniverseLabel: `${universe}/${universe} estado actual`,
      coverageNote: 'Snapshot actual únicamente (no se reconstruyen colas pasadas)',
      basisNote: 'Estado vigente Etapa 4 / 5',
    },
    {
      id: 'snapshot_missing_sap',
      label: 'Activos con documentación SAP incompleta',
      kind: 'snapshot',
      previousValue: null,
      currentValue: currentMissingSap,
      delta: null,
      eligibleUniverseLabel: `${universe}/${universe} estado actual`,
      coverageNote: 'Snapshot actual únicamente (no se reconstruyen colas pasadas)',
      basisNote: 'PO / Ped. 41 / VL31N / EWM / HU vigentes',
    },
  ];

  const notes: string[] = [
    `Ventanas disjuntas (zona local): Anterior ${previousWindow.startIso} al ${previousWindow.endIso} (${previousWindow.dayCount}d) vs. Actual ${currentWindow.startIso} al ${currentWindow.endIso} (${currentWindow.dayCount}d).`,
  ];
  if (currentWindow.isPartialWeek) {
    notes.push(
      `Nota de corte: la semana calendario actual lleva ${currentWindow.dayCount} día(s) frente a 7 días de la semana anterior.`
    );
  }
  notes.push(
    'Los saldos de cola pasados (Sin CC o Docs faltantes de semanas previas) no se reconstruyen si no existen snapshots históricos.'
  );

  return {
    preset,
    presetLabel,
    previousWindow,
    currentWindow,
    rows,
    notes,
  };
}

// ---------------------------------------------------------------------------
// 6. Pure Helpers for Coverage & HU Summary
// ---------------------------------------------------------------------------

function averageOrNull(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const sum = nums.reduce((acc, n) => acc + n, 0);
  return Math.round((sum / nums.length) * 10) / 10;
}

function formatDaysLabel(days: number | null): string {
  return days === null ? 'No verificable' : `${days} d`;
}

function summarizeHuValidation(
  records: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>
): HuValidationSummary {
  let totalContainersWithHu = 0;
  let valid18Count = 0;
  let invalidOrScientificCount = 0;
  const affectedContainers: string[] = [];

  for (const c of records) {
    const a = analysesById.get(c.id);
    if (!a) continue;
    if (a.huTokens.length > 0 || a.huIssue === 'scientific') {
      totalContainersWithHu++;
      if (a.huIssue === null) {
        valid18Count++;
      } else {
        invalidOrScientificCount++;
        affectedContainers.push(c.contenedor);
      }
    }
  }

  return {
    totalContainersWithHu,
    valid18Count,
    invalidOrScientificCount,
    affectedContainers,
  };
}

// ---------------------------------------------------------------------------
// 7. Six Diagnostic Report Dataset Builders
// ---------------------------------------------------------------------------

function buildIntegrityNotices(
  scoped: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>
): { coverageNotices: string[]; integrityWarnings: string[] } {
  const coverageNotices: string[] = [];
  const integrityWarnings: string[] = [];

  const withHistory = scoped.filter(
    (c) => (analysesById.get(c.id)?.classifiedEvents.length ?? 0) > 0
  ).length;
  const truncated = scoped.filter(
    (c) => analysesById.get(c.id)?.historyPossiblyTruncated
  ).length;
  const unvIds = scoped.reduce(
    (s, c) => s + (analysesById.get(c.id)?.unverifiableIdCount ?? 0),
    0
  );
  const dupIds = scoped.reduce(
    (s, c) => s + (analysesById.get(c.id)?.duplicateIdCount ?? 0),
    0
  );
  const badDates = scoped.filter((c) => {
    const a = analysesById.get(c.id);
    return (
      a &&
      (a.creationDate.status === 'invalid' ||
        a.creationDate.status === 'future' ||
        a.actDate.status === 'invalid' ||
        a.actDate.status === 'future')
    );
  });

  if (scoped.length > 0 && withHistory < scoped.length) {
    coverageNotices.push(
      `Cobertura de historial: ${withHistory} de ${scoped.length} registros poseen historial[] local; los demás provienen de importación/hoja sin bitácora de eventos.`
    );
  }
  if (truncated > 0) {
    coverageNotices.push(
      `${truncated} contenedor(es) alcanzan el tope de ${HISTORY_TRUNCATION_CAP} entradas en historial; el primer cierre mostrado corresponde solo al historial disponible.`
    );
  }
  if (unvIds > 0) {
    integrityWarnings.push(
      `${unvIds} entrada(s) de historial carecen de AuditLogEntry.id y se conservan con deduplicación no verificable.`
    );
  }
  if (dupIds > 0) {
    integrityWarnings.push(
      `Detectadas ${dupIds} entrada(s) con AuditLogEntry.id duplicado; excluidas del conteo operativo.`
    );
  }
  if (badDates.length > 0) {
    integrityWarnings.push(
      `${badDates.length} contenedor(es) presentan fechas faltantes, inválidas o futuras (${badDates
        .slice(0, 5)
        .map((c) => c.contenedor)
        .join(', ')}${badDates.length > 5 ? '...' : ''}); excluidas de promedios de días.`
    );
  }

  return { coverageNotices, integrityWarnings };
}

function buildSinCcDataset(
  scoped: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>,
  referenceDate: string,
  scopeLabel: string
): ReportDataset {
  const affected = scoped
    .filter(
      (c) =>
        c.s5CierreRecepcion === 'Pausa sin Control Calidad' ||
        (c.s4ControlCalidad === 'Sin CC (Espera Muelle)' &&
          c.s5CierreRecepcion !== STAGE5_CLOSED_VALUE)
    )
    .sort((a, b) => {
      const lagA = analysesById.get(a.id)?.diasSinActualizacion ?? -1;
      const lagB = analysesById.get(b.id)?.diasSinActualizacion ?? -1;
      return lagB - lagA || a.contenedor.localeCompare(b.contenedor);
    });

  const validLags = affected
    .map((c) => analysesById.get(c.id)?.diasSinActualizacion)
    .filter((d): d is number => d !== null && d !== undefined);
  const maxLag = validLags.length > 0 ? Math.max(...validLags) : null;
  const avgLag = averageOrNull(validLags);
  const pausedStage5 = affected.filter(
    (c) => c.s5CierreRecepcion === 'Pausa sin Control Calidad'
  ).length;
  const critical14 = validLags.filter((d) => d > 14).length;

  const columns: ReportColumnDef[] = [
    { key: 'contenedor', label: 'Contenedor', align: 'left', kind: 'container', widthHint: 16 },
    { key: 'diasSinAct', label: 'Espera (Sin Act.)', align: 'right', kind: 'days', widthHint: 14 },
    { key: 'antiguedad', label: 'Antigüedad Total', align: 'right', kind: 'days', widthHint: 15 },
    { key: 'etapaPendiente', label: 'Etapa / Estado Bloqueo', align: 'left', kind: 'status', widthHint: 28 },
    { key: 'docsSap', label: 'Documentación SAP Disponible', align: 'left', kind: 'text', widthHint: 36 },
    { key: 'hu', label: 'HU (18 díg.)', align: 'center', kind: 'hu', widthHint: 22 },
    { key: 'observaciones', label: 'Observaciones Operativas', align: 'left', kind: 'text', widthHint: 40 },
  ];

  const rows: ReportRow[] = affected.map((c) => {
    const a = analysesById.get(c.id)!;
    const docsSummary = [
      `PO:${c.po && c.po !== '-' ? c.po : '—'}`,
      `41:${c.pedidoNac && c.pedidoNac !== '-' ? c.pedidoNac : '—'}`,
      `VL31N:${c.entregaVl31n && c.entregaVl31n !== '-' ? c.entregaVl31n : '—'}`,
      `EWM:${c.docEntregaEwm && c.docEntregaEwm !== '-' ? c.docEntregaEwm : '—'}`,
    ].join(' · ');

    const lag = a.diasSinActualizacion;
    return {
      id: c.id,
      containerId: c.id,
      containerCode: c.contenedor,
      severity:
        lag !== null && lag > 14
          ? 'critical'
          : lag !== null && lag >= 7
            ? 'warning'
            : 'normal',
      cells: {
        contenedor: c.contenedor,
        diasSinAct: lag,
        antiguedad: a.antiguedadTotalDays,
        etapaPendiente: `${c.s4ControlCalidad} / ${c.s5CierreRecepcion}`,
        docsSap: docsSummary,
        hu: c.hu || '-',
        observaciones: c.observaciones || c.notas || 'Sin observación registrada',
      },
    };
  });

  const { coverageNotices, integrityWarnings } = buildIntegrityNotices(
    affected,
    analysesById
  );

  return {
    tabId: 'sin_cc',
    groupId: 'gestion_operativa',
    groupLabel: REPORT_GROUP_META.gestion_operativa.label,
    codeLabel: '01',
    title: '01. Contenedores sin Control de Calidad',
    subtitle:
      'Detalle accionable de contenedores detenidos sin ZDescarga aprobado, ordenados del más antiguo al más reciente.',
    generatedDate: referenceDate,
    scopeLabel,
    universeCount: scoped.length,
    rowCount: rows.length,
    coverageNotices,
    integrityWarnings,
    summaryItems: [
      {
        label: 'Total sin Control Calidad',
        value: affected.length,
        coverage: `de ${scoped.length} en alcance`,
        tone: affected.length > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'En Pausa Etapa 5 / Espera Muelle',
        value: `${pausedStage5} / ${affected.length - pausedStage5}`,
        coverage: 'Pausa 101 vs Sin CC Etapa 4',
        tone: 'neutral',
      },
      {
        label: 'Críticos >14 días sin act.',
        value: critical14,
        coverage: `${validLags.length}/${affected.length} con fechaAct válida`,
        tone: critical14 > 0 ? 'red' : 'emerald',
      },
      {
        label: 'Mayor espera / Promedio',
        value:
          maxLag !== null
            ? `${maxLag} d / ${avgLag ?? 0} d`
            : 'Sin fechas válidas',
        coverage: affected[0] ? `Más antiguo: ${affected[0].contenedor}` : 'Sin registros',
        tone: 'blue',
      },
    ],
    columns,
    rows,
    huValidation: summarizeHuValidation(affected, analysesById),
  };
}

function buildEnvejecimientoDataset(
  scoped: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>,
  referenceDate: string,
  scopeLabel: string
): ReportDataset {
  const active = scoped.filter((c) => c.s6CierreDespacho !== STAGE6_CLOSED_VALUE);
  const aged = active
    .filter((c) => {
      const a = analysesById.get(c.id);
      const lag = a?.diasSinActualizacion;
      const dateProblem =
        a && (a.actDate.status !== 'valid' || a.creationDate.status !== 'valid');
      return (lag !== null && lag !== undefined && lag >= 7) || dateProblem;
    })
    .sort((a, b) => {
      const lagA = analysesById.get(a.id)?.diasSinActualizacion ?? -1;
      const lagB = analysesById.get(b.id)?.diasSinActualizacion ?? -1;
      return lagB - lagA || a.contenedor.localeCompare(b.contenedor);
    });

  const validLags = active
    .map((c) => analysesById.get(c.id)?.diasSinActualizacion)
    .filter((d): d is number => d !== null && d !== undefined);
  const bucket7_14 = validLags.filter((d) => d >= 7 && d <= 14).length;
  const bucketGt14 = validLags.filter((d) => d > 14).length;

  const columns: ReportColumnDef[] = [
    { key: 'contenedor', label: 'Contenedor', align: 'left', kind: 'container', widthHint: 16 },
    { key: 'tramoSla', label: 'Tramo SLA', align: 'center', kind: 'status', widthHint: 20 },
    { key: 'diasSinAct', label: 'Tiempo sin Act.', align: 'right', kind: 'days', widthHint: 14 },
    { key: 'antiguedad', label: 'Antigüedad Total', align: 'right', kind: 'days', widthHint: 15 },
    { key: 'fechaAct', label: 'Últ. Act. (Col C)', align: 'center', kind: 'date', widthHint: 13 },
    { key: 'fechaCreacion', label: 'Ingreso (Col AA)', align: 'center', kind: 'date', widthHint: 13 },
    { key: 'estadoMaestro', label: 'Estado Maestro', align: 'left', kind: 'status', widthHint: 30 },
    { key: 'observaciones', label: 'Observaciones', align: 'left', kind: 'text', widthHint: 38 },
  ];

  const rows: ReportRow[] = aged.map((c) => {
    const a = analysesById.get(c.id)!;
    const lag = a.diasSinActualizacion;
    let tramo = 'Sin fecha válida';
    let severity: ReportRow['severity'] = 'warning';

    if (a.actDate.status !== 'valid') {
      tramo = `Fecha Act. ${a.actDate.status}`;
      severity = 'critical';
    } else if (lag !== null && lag > 14) {
      tramo = '>14 días (Crítico)';
      severity = 'critical';
    } else if (lag !== null && lag >= 7) {
      tramo = '7–14 días (Alerta)';
      severity = 'warning';
    } else if (a.creationDate.status !== 'valid') {
      tramo = `Creación ${a.creationDate.status}`;
      severity = 'warning';
    }

    return {
      id: c.id,
      containerId: c.id,
      containerCode: c.contenedor,
      severity,
      cells: {
        contenedor: c.contenedor,
        tramoSla: tramo,
        diasSinAct: lag,
        antiguedad: a.antiguedadTotalDays,
        fechaAct: c.fechaAct || '-',
        fechaCreacion: c.fechaCreacion || '-',
        estadoMaestro: a.estadoMaestro,
        observaciones: c.observaciones || c.notas || '—',
      },
    };
  });

  const { coverageNotices, integrityWarnings } = buildIntegrityNotices(
    active,
    analysesById
  );

  return {
    tabId: 'envejecimiento',
    groupId: 'gestion_operativa',
    groupLabel: REPORT_GROUP_META.gestion_operativa.label,
    codeLabel: '02',
    title: '02. Envejecimiento en Muelle (7–14d y >14d)',
    subtitle:
      'Contenedores activos (Mov 641 pendiente) con 7 o más días sin actualización, separando inactividad de antigüedad total.',
    generatedDate: referenceDate,
    scopeLabel,
    universeCount: active.length,
    rowCount: rows.length,
    coverageNotices,
    integrityWarnings,
    summaryItems: [
      {
        label: 'Críticos >14 días',
        value: bucketGt14,
        coverage: `de ${validLags.length}/${active.length} activos con fechaAct válida`,
        tone: bucketGt14 > 0 ? 'red' : 'emerald',
      },
      {
        label: 'Alerta 7–14 días',
        value: bucket7_14,
        coverage: `de ${validLags.length}/${active.length} activos medibles`,
        tone: bucket7_14 > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'Total en envejecimiento (>=7d)',
        value: bucketGt14 + bucket7_14,
        coverage: `sobre ${active.length} activos en curso`,
        tone: bucketGt14 + bucket7_14 > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'Promedio sin act. (activos)',
        value: formatDaysLabel(averageOrNull(validLags)),
        coverage: `${validLags.length}/${active.length} activos medibles`,
        tone: 'blue',
      },
    ],
    columns,
    rows,
    huValidation: summarizeHuValidation(aged, analysesById),
  };
}

function buildDocsSapFaltantesDataset(
  scoped: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>,
  referenceDate: string,
  scopeLabel: string
): ReportDataset {
  const active = scoped.filter((c) => c.s6CierreDespacho !== STAGE6_CLOSED_VALUE);
  const incomplete = active
    .filter((c) => (analysesById.get(c.id)?.missingSapFields.length ?? 0) > 0)
    .sort((a, b) => {
      const mA = analysesById.get(a.id)?.missingSapFields.length ?? 0;
      const mB = analysesById.get(b.id)?.missingSapFields.length ?? 0;
      return mB - mA || a.contenedor.localeCompare(b.contenedor);
    });

  const missingPo = incomplete.filter((c) => extractPoTokens(c.po).length === 0).length;
  const missing41 = incomplete.filter((c) => extractPedido41Tokens(c.pedidoNac).length === 0).length;
  const missingVl31n = incomplete.filter((c) => extractVl31nTokens(c.entregaVl31n).length === 0).length;
  const huProblems = incomplete.filter((c) => analysesById.get(c.id)?.huIssue !== null).length;

  const columns: ReportColumnDef[] = [
    { key: 'contenedor', label: 'Contenedor', align: 'left', kind: 'container', widthHint: 16 },
    { key: 'faltantes', label: 'Documentos Faltantes / Con Error', align: 'left', kind: 'missing_fields', widthHint: 36 },
    { key: 'po', label: 'PO (43...)', align: 'left', kind: 'text', widthHint: 18 },
    { key: 'pedido41', label: 'Ped. 41...', align: 'center', kind: 'text', widthHint: 15 },
    { key: 'vl31n', label: 'VL31N (18...)', align: 'center', kind: 'text', widthHint: 15 },
    { key: 'ewm', label: 'Doc. EWM', align: 'center', kind: 'text', widthHint: 12 },
    { key: 'hu', label: 'HU (18 díg.)', align: 'center', kind: 'hu', widthHint: 22 },
    { key: 'etapaActual', label: 'Estado Maestro', align: 'left', kind: 'status', widthHint: 28 },
  ];

  const rows: ReportRow[] = incomplete.map((c) => {
    const a = analysesById.get(c.id)!;
    return {
      id: c.id,
      containerId: c.id,
      containerCode: c.contenedor,
      severity: a.huIssue === 'scientific' || a.missingSapFields.length >= 3 ? 'critical' : 'warning',
      cells: {
        contenedor: c.contenedor,
        faltantes: a.missingSapFields.join(', '),
        po: c.po || '-',
        pedido41: c.pedidoNac || '-',
        vl31n: c.entregaVl31n || '-',
        ewm: c.docEntregaEwm || '-',
        hu: c.hu || '-',
        etapaActual: a.estadoMaestro,
      },
    };
  });

  const { coverageNotices, integrityWarnings } = buildIntegrityNotices(
    incomplete,
    analysesById
  );

  return {
    tabId: 'docs_sap_faltantes',
    groupId: 'gestion_operativa',
    groupLabel: REPORT_GROUP_META.gestion_operativa.label,
    codeLabel: '03',
    title: '03. Documentos SAP / EWM Faltantes',
    subtitle:
      'Contenedores activos con brechas en cadena documental (PO 43..., Pedido 41..., VL31N 18..., EWM o HU de 18 dígitos).',
    generatedDate: referenceDate,
    scopeLabel,
    universeCount: active.length,
    rowCount: rows.length,
    coverageNotices,
    integrityWarnings,
    summaryItems: [
      {
        label: 'Activos con brecha SAP',
        value: incomplete.length,
        coverage: `de ${active.length} activos en alcance`,
        tone: incomplete.length > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'Sin PO (43...) / Sin Ped. 41',
        value: `${missingPo} / ${missing41}`,
        coverage: 'faltantes por campo',
        tone: missingPo + missing41 > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'Sin VL31N (18...)',
        value: missingVl31n,
        coverage: 'impide notificación SAP',
        tone: missingVl31n > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'HU faltante o dañada',
        value: huProblems,
        coverage: 'incluye notación científica',
        tone: huProblems > 0 ? 'red' : 'emerald',
      },
    ],
    columns,
    rows,
    huValidation: summarizeHuValidation(incomplete, analysesById),
  };
}

function buildRadarNcrDataset(
  scoped: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>,
  referenceDate: string,
  scopeLabel: string
): ReportDataset {
  const cases = scoped
    .filter((c) => {
      const st = getRadarEstado(c);
      return (
        hasPendingRadarBalance(c) ||
        isUnshippedShortage(c) ||
        c.s5CierreRecepcion === 'Parcial / Pendiente Parte B' ||
        c.s5CierreRecepcion === 'Discrepancia / NCR (40...)' ||
        st === 'NCR / Nota de Crédito Aplicada'
      );
    })
    .sort((a, b) => (b.radarUnidadesPendientes ?? 0) - (a.radarUnidadesPendientes ?? 0));

  const ncrCases = cases.filter(
    (c) =>
      isUnshippedShortage(c) ||
      c.s5CierreRecepcion === 'Discrepancia / NCR (40...)' ||
      getRadarEstado(c) === 'NCR / Nota de Crédito Aplicada'
  );
  const parteBCases = cases.filter((c) => !ncrCases.includes(c));
  const parteBUnits = parteBCases.reduce(
    (s, c) => s + Math.max(0, c.radarUnidadesPendientes ?? 0),
    0
  );
  const ncrUnits = ncrCases.reduce(
    (s, c) =>
      s +
      (getRadarEstado(c) === 'NCR / Nota de Crédito Aplicada'
        ? 0
        : Math.max(0, c.radarUnidadesPendientes ?? 0)),
    0
  );
  const overdueCount = parteBCases.filter((c) =>
    isRadarEtaOverdue(c, referenceDate)
  ).length;

  const columns: ReportColumnDef[] = [
    { key: 'contenedor', label: 'Contenedor', align: 'left', kind: 'container', widthHint: 16 },
    { key: 'tipo', label: 'Clasificación', align: 'center', kind: 'status', widthHint: 22 },
    { key: 'radarEstado', label: 'Estado RADAR / NCR', align: 'left', kind: 'status', widthHint: 28 },
    { key: 'undsPend', label: 'Unds. Pend.', align: 'right', kind: 'number', widthHint: 13 },
    { key: 'bultosPend', label: 'Bultos Pend.', align: 'right', kind: 'number', widthHint: 13 },
    { key: 'eta', label: 'ETA Radar', align: 'center', kind: 'date', widthHint: 13 },
    { key: 'relacionados', label: 'Cont. Relacionados', align: 'center', kind: 'text', widthHint: 20 },
    { key: 'referencia', label: 'Referencia / Reclamo NCR', align: 'left', kind: 'text', widthHint: 30 },
  ];

  const rows: ReportRow[] = cases.map((c) => {
    const isNcr = ncrCases.includes(c);
    const overdue = !isNcr && isRadarEtaOverdue(c, referenceDate);
    return {
      id: c.id,
      containerId: c.id,
      containerCode: c.contenedor,
      severity: isNcr || overdue ? 'critical' : 'warning',
      cells: {
        contenedor: c.contenedor,
        tipo: isNcr ? 'Reclamo / NCR (40...)' : 'Saldo RADAR (Parte B)',
        radarEstado: getRadarEstado(c),
        undsPend: c.radarUnidadesPendientes ?? 0,
        bultosPend: c.radarBultosPendientes ?? 0,
        eta: c.radarEta ? `${c.radarEta}${overdue ? ' (Vencida)' : ''}` : '-',
        relacionados: c.radarRelacionados || '-',
        referencia: c.radarReferencia || c.observaciones || '-',
      },
    };
  });

  const { coverageNotices, integrityWarnings } = buildIntegrityNotices(
    cases,
    analysesById
  );

  return {
    tabId: 'radar_ncr',
    groupId: 'conciliacion_cierres',
    groupLabel: REPORT_GROUP_META.conciliacion_cierres.label,
    codeLabel: '04',
    title: '04. Saldos RADAR (Parte B) y Reclamos NCR',
    subtitle:
      'Separación de saldos en tránsito (Parte B) frente a faltantes físicos con gestión NCR / Nota de Crédito.',
    generatedDate: referenceDate,
    scopeLabel,
    universeCount: scoped.length,
    rowCount: rows.length,
    coverageNotices,
    integrityWarnings,
    summaryItems: [
      {
        label: 'Saldos RADAR (Parte B)',
        value: `${parteBCases.length} (${parteBUnits.toLocaleString('es-CR')} unds)`,
        coverage: `${overdueCount} con ETA vencida`,
        tone: parteBCases.length > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'Reclamos NCR (40...)',
        value: `${ncrCases.length} (${ncrUnits.toLocaleString('es-CR')} unds)`,
        coverage: 'faltante no entregado / nota crédito',
        tone: ncrCases.length > 0 ? 'red' : 'emerald',
      },
      {
        label: 'Conciliados 0 Dif (Radar)',
        value: scoped.filter(
          (c) => getRadarEstado(c) === 'Conciliado 0 Dif (Radar)'
        ).length,
        coverage: `de ${scoped.length} en alcance`,
        tone: 'emerald',
      },
    ],
    columns,
    rows,
    huValidation: summarizeHuValidation(cases, analysesById),
  };
}

function formatExclusionReason(reason: CycleExclusionReason | null): string {
  switch (reason) {
    case 'sin_historial_importado':
      return 'Sin historial[] (importado)';
    case 'historial_truncado_sin_cierre':
      return `Historial truncado (>=${HISTORY_TRUNCATION_CAP})`;
    case 'alta_ya_cerrada_sin_transicion':
      return 'Alta ya cerrada sin transición';
    case 'reabierto_pendiente':
      return 'Reabierto tras cierre previo';
    case 'fecha_creacion_invalida_o_futura':
      return 'Fecha creación inválida/futura';
    case 'fecha_cierre_invalida_o_futura':
      return 'Fecha cierre inválida/futura';
    case 'fecha_cierre_anterior_a_creacion':
      return 'Cierre anterior a creación';
    case 'pendiente_de_cierre':
      return 'Pendiente';
    default:
      return 'Verificado';
  }
}

function buildCierres101641Dataset(
  scoped: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>,
  referenceDate: string,
  scopeLabel: string
): ReportDataset {
  const closed101 = scoped.filter(
    (c) =>
      c.s5CierreRecepcion === STAGE5_CLOSED_VALUE ||
      c.s6CierreDespacho === STAGE6_CLOSED_VALUE ||
      (analysesById.get(c.id)?.mov101.reopenedAfterClosure ?? false) ||
      (analysesById.get(c.id)?.mov641.reopenedAfterClosure ?? false)
  );

  const mov101ClosedCount = scoped.filter(
    (c) => c.s5CierreRecepcion === STAGE5_CLOSED_VALUE
  ).length;
  const mov641ClosedCount = scoped.filter(
    (c) => c.s6CierreDespacho === STAGE6_CLOSED_VALUE
  ).length;
  const ready641Queue = scoped.filter(
    (c) =>
      c.s5CierreRecepcion === STAGE5_CLOSED_VALUE &&
      c.s6CierreDespacho !== STAGE6_CLOSED_VALUE
  ).length;

  const verified101Last = closed101
    .map((c) => analysesById.get(c.id)?.mov101.cycleToLastDays)
    .filter((d): d is number => d !== null && d !== undefined);
  const verified641Last = closed101
    .map((c) => analysesById.get(c.id)?.mov641.cycleToLastDays)
    .filter((d): d is number => d !== null && d !== undefined);

  const columns: ReportColumnDef[] = [
    { key: 'contenedor', label: 'Contenedor', align: 'left', kind: 'container', widthHint: 16 },
    { key: 'estado101', label: 'Mov 101 (Recepción)', align: 'left', kind: 'status', widthHint: 24 },
    { key: 'ultimoCierre101', label: 'Últ. Cierre 101 (Hist.)', align: 'center', kind: 'date', widthHint: 16 },
    { key: 'ciclo101', label: 'Ciclo 101 Verif.', align: 'right', kind: 'days', widthHint: 14 },
    { key: 'estado641', label: 'Mov 641 (Despacho)', align: 'left', kind: 'status', widthHint: 26 },
    { key: 'ultimoCierre641', label: 'Últ. Cierre 641 (Hist.)', align: 'center', kind: 'date', widthHint: 16 },
    { key: 'ciclo641', label: 'Ciclo 641 Verif.', align: 'right', kind: 'days', widthHint: 14 },
    { key: 'observacionCiclo', label: 'Trazabilidad / Reapertura', align: 'left', kind: 'text', widthHint: 32 },
  ];

  const rows: ReportRow[] = closed101.map((c) => {
    const a = analysesById.get(c.id)!;
    const notes: string[] = [];
    if (a.mov101.reopenedAfterClosure) notes.push('Mov 101 reabierto');
    if (a.mov641.reopenedAfterClosure) notes.push('Mov 641 reabierto');
    if (a.mov101.isCurrentlyClosed && a.mov101.cycleToLastDays === null) {
      notes.push(`101: ${formatExclusionReason(a.mov101.cycleExclusionReason)}`);
    }
    if (a.mov641.isCurrentlyClosed && a.mov641.cycleToLastDays === null) {
      notes.push(`641: ${formatExclusionReason(a.mov641.cycleExclusionReason)}`);
    }
    if (a.mov101.firstClosureInAvailableHistory && a.mov101.firstClosureInAvailableHistory !== a.mov101.lastClosureInAvailableHistory) {
      notes.push(`1er cierre 101 disp.: ${a.mov101.firstClosureInAvailableHistory}`);
    }

    return {
      id: c.id,
      containerId: c.id,
      containerCode: c.contenedor,
      severity:
        a.mov101.reopenedAfterClosure || a.mov641.reopenedAfterClosure
          ? 'warning'
          : 'normal',
      cells: {
        contenedor: c.contenedor,
        estado101: c.s5CierreRecepcion,
        ultimoCierre101: a.mov101.lastClosureInAvailableHistory || 'No verificable',
        ciclo101: a.mov101.cycleToLastDays,
        estado641: c.s6CierreDespacho,
        ultimoCierre641: a.mov641.lastClosureInAvailableHistory || 'No verificable',
        ciclo641: a.mov641.cycleToLastDays,
        observacionCiclo: notes.join(' · ') || 'Cierre trazado en historial',
      },
    };
  });

  const { coverageNotices, integrityWarnings } = buildIntegrityNotices(
    closed101,
    analysesById
  );

  return {
    tabId: 'cierres_101_641',
    groupId: 'conciliacion_cierres',
    groupLabel: REPORT_GROUP_META.conciliacion_cierres.label,
    codeLabel: '05',
    title: '05. Cierres Mov 101 y Cola Mov 641',
    subtitle:
      'Ciclo independiente de recepción (Mov 101) y despacho (Mov 641), con cierre verificable en historial y control de reaperturas.',
    generatedDate: referenceDate,
    scopeLabel,
    universeCount: scoped.length,
    rowCount: rows.length,
    coverageNotices,
    integrityWarnings,
    summaryItems: [
      {
        label: 'Recepción cerrada (Mov 101)',
        value: mov101ClosedCount,
        coverage: `${verified101Last.length}/${mov101ClosedCount} con ciclo 101 verificable`,
        tone: 'blue',
      },
      {
        label: 'Cola Mov 641 pendiente (tras 101)',
        value: ready641Queue,
        coverage: '101 cuadrado con despacho pendiente',
        tone: ready641Queue > 0 ? 'amber' : 'emerald',
      },
      {
        label: 'Despacho cerrado (Mov 641)',
        value: mov641ClosedCount,
        coverage: `${verified641Last.length}/${mov641ClosedCount} con ciclo 641 verificable`,
        tone: 'emerald',
      },
      {
        label: 'Ciclo promedio Mov 101 / 641',
        value: `${formatDaysLabel(averageOrNull(verified101Last))} / ${formatDaysLabel(
          averageOrNull(verified641Last)
        )}`,
        coverage: 'Solo sobre cierres con log + creación válida',
        tone: 'neutral',
      },
    ],
    columns,
    rows,
    huValidation: summarizeHuValidation(closed101, analysesById),
  };
}

function buildResumenOperativoDataset(
  scoped: ContainerRecord[],
  analysesById: Map<string, ContainerLifecycleAnalysis>,
  overview: ReportsEngineOverview,
  periodComparison: PeriodComparisonResult,
  referenceDate: string,
  scopeLabel: string,
  analystLabel: string
): ReportDataset {
  const columns: ReportColumnDef[] = [
    { key: 'contenedor', label: 'Contenedor', align: 'left', kind: 'container', widthHint: 16 },
    { key: 'fechaCreacion', label: 'Ingreso (Col AA)', align: 'center', kind: 'date', widthHint: 13 },
    { key: 'fechaAct', label: 'Últ. Act. (Col C)', align: 'center', kind: 'date', widthHint: 13 },
    { key: 'antiguedad', label: 'Antigüedad Total', align: 'right', kind: 'days', widthHint: 14 },
    { key: 'diasSinAct', label: 'Sin Act.', align: 'right', kind: 'days', widthHint: 11 },
    { key: 'ciclo101', label: 'Ciclo 101 Verif.', align: 'right', kind: 'days', widthHint: 14 },
    { key: 'ciclo641', label: 'Ciclo 641 Verif.', align: 'right', kind: 'days', widthHint: 14 },
    { key: 'eventosOp', label: 'Eventos Hist.', align: 'right', kind: 'number', widthHint: 12 },
    { key: 'estadoMaestro', label: 'Estado Maestro', align: 'left', kind: 'status', widthHint: 28 },
  ];

  const rows: ReportRow[] = scoped.map((c) => {
    const a = analysesById.get(c.id)!;
    return {
      id: c.id,
      containerId: c.id,
      containerCode: c.contenedor,
      severity:
        a.diasSinActualizacion !== null &&
        a.diasSinActualizacion > 14 &&
        c.s6CierreDespacho !== STAGE6_CLOSED_VALUE
          ? 'critical'
          : 'normal',
      cells: {
        contenedor: c.contenedor,
        fechaCreacion: c.fechaCreacion || '-',
        fechaAct: c.fechaAct || '-',
        antiguedad: a.antiguedadTotalDays,
        diasSinAct: a.diasSinActualizacion,
        ciclo101: a.mov101.cycleToLastDays,
        ciclo641: a.mov641.cycleToLastDays,
        eventosOp: a.operationalEventCount,
        estadoMaestro: a.estadoMaestro,
      },
    };
  });

  const { coverageNotices, integrityWarnings } = buildIntegrityNotices(
    scoped,
    analysesById
  );

  return {
    tabId: 'resumen_operativo',
    groupId: 'resumen_administrativo',
    groupLabel: REPORT_GROUP_META.resumen_administrativo.label,
    codeLabel: '06',
    title: '06. Resumen Operativo, Duración y Períodos',
    subtitle: `Actividad registrada (${analystLabel}), métricas de duración separadas por cobertura verificable y comparación entre períodos.`,
    generatedDate: referenceDate,
    scopeLabel,
    universeCount: scoped.length,
    rowCount: rows.length,
    coverageNotices,
    integrityWarnings,
    summaryItems: [
      {
        label: 'Contenedores en alcance',
        value: scoped.length,
        coverage: `${overview.withHistoryCount}/${scoped.length} con historial local`,
        tone: 'blue',
      },
      {
        label: 'Eventos operativos registrados',
        value: overview.operationalUpdatesTotal.value,
        coverage: overview.operationalUpdatesTotal.coverageNote,
        tone: 'neutral',
      },
      {
        label: 'Antigüedad promedio / Sin act.',
        value: `${formatDaysLabel(overview.antiguedadTotalAvg.value)} / ${formatDaysLabel(
          overview.diasSinActAvg.value
        )}`,
        coverage: overview.antiguedadTotalAvg.coverageNote,
        tone: 'neutral',
      },
      {
        label: 'Ciclo verificable 101 / 641',
        value: `${formatDaysLabel(overview.mov101CycleToLastAvg.value)} / ${formatDaysLabel(
          overview.mov641CycleToLastAvg.value
        )}`,
        coverage: `${overview.mov101CycleToLastAvg.eligibleTotal} cierres 101 · ${overview.mov641CycleToLastAvg.eligibleTotal} cierres 641`,
        tone: 'emerald',
      },
    ],
    columns,
    rows,
    periodComparison,
    huValidation: summarizeHuValidation(scoped, analysesById),
  };
}

// ---------------------------------------------------------------------------
// 8. Public Deterministic Entry Point (Zero DOM / React / Sheets)
// ---------------------------------------------------------------------------

export interface GenerateReportsOptions {
  referenceDate?: string;
  scopePreset?: ReportScopePreset;
  customStart?: string;
  customEnd?: string;
  comparisonPreset?: PeriodComparisonPreset;
  analystLabel?: string;
}

export function generateReportsBundle(
  containers: ContainerRecord[],
  options: GenerateReportsOptions = {}
): ReportsBundle {
  const referenceDate = options.referenceDate || getTodayIso();
  const scopePreset = options.scopePreset || 'all';
  const comparisonPreset = options.comparisonPreset || '7d_vs_prev';
  const analystLabel =
    options.analystLabel?.trim() || 'Registro según historial disponible';

  // Analyze full canonical container array deterministically once
  const allAnalyses = containers.map((c) =>
    analyzeContainerLifecycle(c, referenceDate)
  );
  const analysesById = new Map<string, ContainerLifecycleAnalysis>(
    allAnalyses.map((a) => [a.containerId, a])
  );

  const { scoped, scopeLabel } = filterContainersByReportScope(
    containers,
    scopePreset,
    referenceDate,
    options.customStart,
    options.customEnd
  );

  const scopedAnalyses = scoped
    .map((c) => analysesById.get(c.id)!)
    .filter(Boolean);

  const universeTotal = scoped.length;
  const withHistoryCount = scopedAnalyses.filter(
    (a) => a.classifiedEvents.length > 0
  ).length;
  const possiblyTruncatedCount = scopedAnalyses.filter(
    (a) => a.historyPossiblyTruncated
  ).length;
  const unverifiableIdEventsTotal = scopedAnalyses.reduce(
    (s, a) => s + a.unverifiableIdCount,
    0
  );
  const duplicateIdEventsTotal = scopedAnalyses.reduce(
    (s, a) => s + a.duplicateIdCount,
    0
  );
  const suspiciousRepeatEventsTotal = scopedAnalyses.reduce(
    (s, a) => s + a.suspiciousRepeatCount,
    0
  );
  const invalidOrFutureDateContainers = scopedAnalyses
    .filter(
      (a) =>
        a.creationDate.status === 'invalid' ||
        a.creationDate.status === 'future' ||
        a.actDate.status === 'invalid' ||
        a.actDate.status === 'future'
    )
    .map((a) => a.contenedor);

  const validAges = scopedAnalyses
    .map((a) => a.antiguedadTotalDays)
    .filter((d): d is number => d !== null);
  const validActLags = scopedAnalyses
    .map((a) => a.diasSinActualizacion)
    .filter((d): d is number => d !== null);
  const valid101Last = scopedAnalyses
    .map((a) => a.mov101.cycleToLastDays)
    .filter((d): d is number => d !== null);
  const valid101First = scopedAnalyses
    .map((a) => a.mov101.cycleToFirstDays)
    .filter((d): d is number => d !== null);
  const valid641Last = scopedAnalyses
    .map((a) => a.mov641.cycleToLastDays)
    .filter((d): d is number => d !== null);

  const operationalUpdatesSum = scopedAnalyses.reduce(
    (s, a) => s + a.operationalEventCount,
    0
  );
  const intakeWithValidDateCount = scopedAnalyses.filter(
    (a) => a.creationDate.status === 'valid'
  ).length;
  const mov101ClosedCurrently = scopedAnalyses.filter(
    (a) => a.mov101.isCurrentlyClosed
  ).length;
  const mov101VerifiedClosedCount = scopedAnalyses.filter(
    (a) => a.mov101.isCurrentlyClosed && a.mov101.lastClosureInAvailableHistory !== null
  ).length;
  const mov641ClosedCurrently = scopedAnalyses.filter(
    (a) => a.mov641.isCurrentlyClosed
  ).length;
  const mov641VerifiedClosedCount = scopedAnalyses.filter(
    (a) => a.mov641.isCurrentlyClosed && a.mov641.lastClosureInAvailableHistory !== null
  ).length;

  const overview: ReportsEngineOverview = {
    totalInUniverse: containers.length,
    scopedCount: universeTotal,
    withHistoryCount,
    possiblyTruncatedCount,
    unverifiableIdEventsTotal,
    duplicateIdEventsTotal,
    suspiciousRepeatEventsTotal,
    invalidOrFutureDateContainers,
    antiguedadTotalAvg: {
      value: averageOrNull(validAges),
      eligibleTotal: validAges.length,
      universeTotal,
      denominatorLabel: 'Contenedores con fechaCreacion válida',
      coverageNote: `${validAges.length}/${universeTotal} con fecha creación válida`,
    },
    diasSinActAvg: {
      value: averageOrNull(validActLags),
      eligibleTotal: validActLags.length,
      universeTotal,
      denominatorLabel: 'Contenedores con fechaAct válida',
      coverageNote: `${validActLags.length}/${universeTotal} con fechaAct válida`,
    },
    mov101CycleToLastAvg: {
      value: averageOrNull(valid101Last),
      eligibleTotal: valid101Last.length,
      universeTotal: mov101ClosedCurrently,
      denominatorLabel: 'Cierres Mov 101 con fecha cierre en historial + fecha creación válida',
      coverageNote: `${valid101Last.length}/${mov101ClosedCurrently} cierres Mov 101 verificables`,
    },
    mov101CycleToFirstAvg: {
      value: averageOrNull(valid101First),
      eligibleTotal: valid101First.length,
      universeTotal: scopedAnalyses.filter(
        (a) => a.mov101.firstClosureInAvailableHistory !== null
      ).length,
      denominatorLabel: 'Contenedores con primer cierre en historial disponible',
      coverageNote: `${valid101First.length}/${withHistoryCount} con primer cierre en historial disponible`,
    },
    mov641CycleToLastAvg: {
      value: averageOrNull(valid641Last),
      eligibleTotal: valid641Last.length,
      universeTotal: mov641ClosedCurrently,
      denominatorLabel: 'Cierres Mov 641 con fecha cierre en historial + fecha creación válida',
      coverageNote: `${valid641Last.length}/${mov641ClosedCurrently} cierres Mov 641 verificables`,
    },
    operationalUpdatesTotal: {
      value: operationalUpdatesSum,
      eligibleTotal: withHistoryCount,
      universeTotal,
      denominatorLabel: 'Registros con historial[] disponible',
      coverageNote:
        withHistoryCount > 0
          ? `${withHistoryCount}/${universeTotal} registros con historial`
          : `0/${universeTotal} con historial (sin cobertura)`,
    },
    intakeCountInScope: {
      value: intakeWithValidDateCount,
      eligibleTotal: intakeWithValidDateCount,
      universeTotal,
      denominatorLabel: 'Registros con fechaCreacion válida',
      coverageNote: `${intakeWithValidDateCount}/${universeTotal} con fecha creación válida`,
    },
    mov101VerifiedClosures: {
      value: mov101VerifiedClosedCount,
      eligibleTotal: mov101ClosedCurrently,
      universeTotal,
      denominatorLabel: 'Cerrados Mov 101 actuales',
      coverageNote: `${mov101VerifiedClosedCount}/${mov101ClosedCurrently} cerrados 101 con fecha en historial`,
    },
    mov641VerifiedClosures: {
      value: mov641VerifiedClosedCount,
      eligibleTotal: mov641ClosedCurrently,
      universeTotal,
      denominatorLabel: 'Cerrados Mov 641 actuales',
      coverageNote: `${mov641VerifiedClosedCount}/${mov641ClosedCurrently} cerrados 641 con fecha en historial`,
    },
  };

  const periodComparison = computePeriodComparison(
    containers,
    analysesById,
    comparisonPreset,
    referenceDate
  );

  const datasets: Record<ReportTabId, ReportDataset> = {
    sin_cc: buildSinCcDataset(scoped, analysesById, referenceDate, scopeLabel),
    envejecimiento: buildEnvejecimientoDataset(
      scoped,
      analysesById,
      referenceDate,
      scopeLabel
    ),
    docs_sap_faltantes: buildDocsSapFaltantesDataset(
      scoped,
      analysesById,
      referenceDate,
      scopeLabel
    ),
    radar_ncr: buildRadarNcrDataset(
      scoped,
      analysesById,
      referenceDate,
      scopeLabel
    ),
    cierres_101_641: buildCierres101641Dataset(
      scoped,
      analysesById,
      referenceDate,
      scopeLabel
    ),
    resumen_operativo: buildResumenOperativoDataset(
      scoped,
      analysesById,
      overview,
      periodComparison,
      referenceDate,
      scopeLabel,
      analystLabel
    ),
  };

  const dashMetrics = computeDashboardMetrics(scoped);
  const stageBreakdown = dashMetrics.funnel.map((f) => ({
    label: f.label,
    completed: f.completed,
    total: f.total,
    percent: f.percent,
  }));

  const estadoMap = new Map<EstadoMaestro, number>();
  for (const a of scopedAnalyses) {
    estadoMap.set(a.estadoMaestro, (estadoMap.get(a.estadoMaestro) || 0) + 1);
  }
  const estadoDistribution = Array.from(estadoMap.entries())
    .map(([estado, count]) => ({
      estado,
      count,
      percent: universeTotal > 0 ? Math.round((count / universeTotal) * 100) : 0,
    }))
    .sort((a, b) => b.estado.localeCompare(a.estado));

  const ncrList = scoped.filter(
    (c) =>
      isUnshippedShortage(c) ||
      c.s5CierreRecepcion === 'Discrepancia / NCR (40...)' ||
      getRadarEstado(c) === 'NCR / Nota de Crédito Aplicada'
  );
  const parteBList = scoped.filter((c) => {
    const st = getRadarEstado(c);
    return (
      !ncrList.includes(c) &&
      (st === 'Con Saldo Pendiente (Radar)' ||
        st === 'Pendiente Arribo Parte B' ||
        st === 'En Muelle / Descarga Parte B' ||
        c.s5CierreRecepcion === 'Parcial / Pendiente Parte B')
    );
  });

  const mov641Breakdown: Record<Stage6CierreDespacho, number> = {
    'Cierre Despacho Listo': 0,
    'Pre-Cableado 80% (Listo Mov 641)': 0,
    'En Distribución Tiendas': 0,
    'Bloqueado por Recepción': 0,
  };
  for (const c of scoped) {
    mov641Breakdown[c.s6CierreDespacho] =
      (mov641Breakdown[c.s6CierreDespacho] || 0) + 1;
  }

  const radarEstadosPresent = Array.from(
    new Set(scoped.map((c) => getRadarEstado(c)))
  ) as RadarEstado[];

  return {
    referenceDate,
    scopePreset,
    scopeLabel,
    comparisonPreset,
    analystLabel,
    overview,
    periodComparison,
    datasets,
    stageBreakdown,
    estadoDistribution,
    radarSnapshot: {
      parteBCount: parteBList.length,
      parteBUnits: parteBList.reduce(
        (s, c) => s + Math.max(0, c.radarUnidadesPendientes ?? 0),
        0
      ),
      parteBOverdueCount: parteBList.filter((c) =>
        isRadarEtaOverdue(c, referenceDate)
      ).length,
      ncrCount: ncrList.length,
      ncrUnits: ncrList.reduce(
        (s, c) =>
          s +
          (getRadarEstado(c) === 'NCR / Nota de Crédito Aplicada'
            ? 0
            : Math.max(0, c.radarUnidadesPendientes ?? 0)),
        0
      ),
      ncrBultos: ncrList.reduce(
        (s, c) =>
          s +
          (getRadarEstado(c) === 'NCR / Nota de Crédito Aplicada'
            ? 0
            : Math.max(0, c.radarBultosPendientes ?? 0)),
        0
      ),
      reconciledCount: scoped.filter(
        (c) => getRadarEstado(c) === 'Conciliado 0 Dif (Radar)'
      ).length,
    },
    mov641Breakdown,
    radarEstadosPresent,
  };
}

/**
 * Generates a clean plain-text digest of either an active report dataset or
 * the full executive summary for Teams, WhatsApp, or email.
 */
export function formatReportAsPlainText(
  bundle: ReportsBundle,
  tabId: ReportTabId
): string {
  const ds = bundle.datasets[tabId];
  const lines: string[] = [
    `ALMACEMA | ${ds.title}`,
    `Fecha corte: ${ds.generatedDate} | Alcance: ${ds.scopeLabel} | Elaborado: ${bundle.analystLabel}`,
    `--------------------------------------------------`,
    ...ds.summaryItems.map(
      (s) => `- ${s.label}: ${s.value}${s.coverage ? ` (${s.coverage})` : ''}`
    ),
  ];

  if (ds.periodComparison) {
    lines.push('');
    lines.push(`Comparación: ${ds.periodComparison.presetLabel}`);
    for (const r of ds.periodComparison.rows) {
      const prevStr = r.previousValue === null ? 'N/D' : String(r.previousValue);
      const deltaStr =
        r.delta === null ? '' : ` (Δ ${r.delta >= 0 ? `+${r.delta}` : r.delta})`;
      lines.push(
        `  * ${r.label}: Actual ${r.currentValue} vs Anterior ${prevStr}${deltaStr} [${r.eligibleUniverseLabel}]`
      );
    }
  }

  if (ds.rows.length > 0) {
    lines.push('');
    lines.push(`Detalle (${ds.rows.length} filas):`);
    const preview = ds.rows.slice(0, 25);
    for (const r of preview) {
      const colsText = ds.columns
        .slice(1, 5)
        .map((c) => {
          const val = r.cells[c.key];
          if (val === null || val === undefined || val === '') return null;
          return `${c.label}: ${c.kind === 'days' && typeof val === 'number' ? `${val}d` : val}`;
        })
        .filter(Boolean)
        .join(' | ');
      lines.push(`  • ${r.containerCode || r.id}: ${colsText}`);
    }
    if (ds.rows.length > preview.length) {
      lines.push(`  ... y ${ds.rows.length - preview.length} fila(s) adicionales.`);
    }
  } else {
    lines.push('');
    lines.push('Detalle: 0 contenedores afectados en este criterio.');
  }

  if (ds.coverageNotices.length > 0 || ds.integrityWarnings.length > 0) {
    lines.push('');
    lines.push('Notas de cobertura e integridad:');
    for (const n of [...ds.coverageNotices, ...ds.integrityWarnings]) {
      lines.push(`  ! ${n}`);
    }
  }

  return lines.join('\n');
}
