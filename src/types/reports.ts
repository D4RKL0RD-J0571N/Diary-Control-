import { EstadoMaestro, RadarEstado, Stage6CierreDespacho } from './operations';

export type ReportGroupId =
  | 'gestion_operativa'
  | 'conciliacion_cierres'
  | 'resumen_administrativo';

export type ReportTabId =
  | 'sin_cc'
  | 'envejecimiento'
  | 'docs_sap_faltantes'
  | 'radar_ncr'
  | 'cierres_101_641'
  | 'resumen_operativo';

export type ReportScopePreset =
  | 'all'
  | 'active'
  | 'today'
  | '7d'
  | '30d'
  | 'custom';

export type PeriodComparisonPreset =
  | '7d_vs_prev'
  | '30d_vs_prev'
  | 'calendar_week';

export type DateValidityStatus = 'valid' | 'missing' | 'invalid' | 'future';

export interface ParsedLocalDate {
  status: DateValidityStatus;
  iso: string | null;
  epochDay: number | null;
  raw: string;
}

export interface CoverageMetric<T> {
  value: T;
  eligibleTotal: number;
  universeTotal: number;
  denominatorLabel: string;
  coverageNote: string;
}

export type AuditEventCategory =
  | 'intake'
  | 'operational_update'
  | 'hygiene_fix'
  | 'duplicate_merge';

export type EventDedupStatus =
  | 'unique_id'
  | 'duplicate_id'
  | 'unverifiable_no_id';

export interface ClassifiedAuditEvent {
  entryId: string | null;
  originalIndex: number;
  category: AuditEventCategory;
  timestampRaw: string;
  timestampKind: 'date_only' | 'datetime' | 'invalid';
  parsedDate: ParsedLocalDate;
  dedupStatus: EventDedupStatus;
  isSuspiciousSameDayRepeat: boolean;
  actor: string;
  hasRecordedActor: boolean;
  action: string;
  changes: Array<{ field: string; from: string; to: string }>;
}

export type CycleExclusionReason =
  | 'sin_historial_importado'
  | 'historial_truncado_sin_cierre'
  | 'alta_ya_cerrada_sin_transicion'
  | 'reabierto_pendiente'
  | 'fecha_creacion_invalida_o_futura'
  | 'fecha_cierre_invalida_o_futura'
  | 'fecha_cierre_anterior_a_creacion'
  | 'pendiente_de_cierre';

export interface MovementClosureLifecycle {
  movement: 'mov101' | 'mov641';
  isCurrentlyClosed: boolean;
  hasAvailableHistory: boolean;
  historyPossiblyTruncated: boolean;
  firstClosureInAvailableHistory: string | null;
  lastClosureInAvailableHistory: string | null;
  reopenedAfterClosure: boolean;
  reopenEventsCount: number;
  closureTransitionsCount: number;
  cycleToFirstDays: number | null;
  cycleToLastDays: number | null;
  cycleExclusionReason: CycleExclusionReason | null;
}

export interface ContainerLifecycleAnalysis {
  containerId: string;
  contenedor: string;
  estadoMaestro: EstadoMaestro;
  creationDate: ParsedLocalDate;
  actDate: ParsedLocalDate;
  antiguedadTotalDays: number | null;
  diasSinActualizacion: number | null;
  mov101: MovementClosureLifecycle;
  mov641: MovementClosureLifecycle;
  classifiedEvents: ClassifiedAuditEvent[];
  historyPossiblyTruncated: boolean;
  operationalEventCount: number;
  hygieneOrMergeEventCount: number;
  intakeEventCount: number;
  unverifiableIdCount: number;
  duplicateIdCount: number;
  suspiciousRepeatCount: number;
  missingSapFields: string[];
  huIssue: 'missing' | 'scientific' | 'invalid_length' | null;
  huTokens: string[];
}

export interface PeriodWindow {
  key: 'current' | 'previous';
  label: string;
  startIso: string;
  endIso: string;
  startEpochDay: number;
  endEpochDay: number;
  dayCount: number;
  isPartialWeek?: boolean;
}

export interface PeriodComparisonRow {
  id: string;
  label: string;
  kind: 'flow' | 'snapshot';
  previousValue: number | null;
  currentValue: number;
  delta: number | null;
  eligibleUniverseLabel: string;
  coverageNote: string;
  basisNote: string;
}

export interface PeriodComparisonResult {
  preset: PeriodComparisonPreset;
  presetLabel: string;
  previousWindow: PeriodWindow;
  currentWindow: PeriodWindow;
  rows: PeriodComparisonRow[];
  notes: string[];
}

export interface ReportSummaryItem {
  label: string;
  value: string | number;
  coverage?: string;
  tone?: 'neutral' | 'emerald' | 'amber' | 'red' | 'blue';
}

export interface ReportColumnDef {
  key: string;
  label: string;
  align: 'left' | 'center' | 'right';
  kind:
    | 'container'
    | 'text'
    | 'number'
    | 'days'
    | 'date'
    | 'hu'
    | 'status'
    | 'missing_fields';
  widthHint?: number;
}

export interface ReportRow {
  id: string;
  containerId?: string;
  containerCode?: string;
  cells: Record<string, string | number | null>;
  severity?: 'normal' | 'warning' | 'critical';
}

export interface HuValidationSummary {
  totalContainersWithHu: number;
  valid18Count: number;
  invalidOrScientificCount: number;
  affectedContainers: string[];
}

export interface ReportDataset {
  tabId: ReportTabId;
  groupId: ReportGroupId;
  groupLabel: string;
  codeLabel: string;
  title: string;
  subtitle: string;
  generatedDate: string;
  scopeLabel: string;
  universeCount: number;
  rowCount: number;
  coverageNotices: string[];
  integrityWarnings: string[];
  summaryItems: ReportSummaryItem[];
  columns: ReportColumnDef[];
  rows: ReportRow[];
  periodComparison?: PeriodComparisonResult;
  huValidation: HuValidationSummary;
}

export interface ReportsEngineOverview {
  totalInUniverse: number;
  scopedCount: number;
  withHistoryCount: number;
  possiblyTruncatedCount: number;
  unverifiableIdEventsTotal: number;
  duplicateIdEventsTotal: number;
  suspiciousRepeatEventsTotal: number;
  invalidOrFutureDateContainers: string[];
  antiguedadTotalAvg: CoverageMetric<number | null>;
  diasSinActAvg: CoverageMetric<number | null>;
  mov101CycleToLastAvg: CoverageMetric<number | null>;
  mov101CycleToFirstAvg: CoverageMetric<number | null>;
  mov641CycleToLastAvg: CoverageMetric<number | null>;
  operationalUpdatesTotal: CoverageMetric<number>;
  intakeCountInScope: CoverageMetric<number>;
  mov101VerifiedClosures: CoverageMetric<number>;
  mov641VerifiedClosures: CoverageMetric<number>;
}

export interface ReportsBundle {
  referenceDate: string;
  scopePreset: ReportScopePreset;
  scopeLabel: string;
  comparisonPreset: PeriodComparisonPreset;
  analystLabel: string;
  overview: ReportsEngineOverview;
  periodComparison: PeriodComparisonResult;
  datasets: Record<ReportTabId, ReportDataset>;
  stageBreakdown: Array<{ label: string; completed: number; total: number; percent: number }>;
  estadoDistribution: Array<{ estado: EstadoMaestro; count: number; percent: number }>;
  radarSnapshot: {
    parteBCount: number;
    parteBUnits: number;
    parteBOverdueCount: number;
    ncrCount: number;
    ncrUnits: number;
    ncrBultos: number;
    reconciledCount: number;
  };
  mov641Breakdown: Record<Stage6CierreDespacho, number>;
  radarEstadosPresent: RadarEstado[];
}
