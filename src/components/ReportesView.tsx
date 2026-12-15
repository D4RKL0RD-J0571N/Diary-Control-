import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Info,
  Printer,
} from 'lucide-react';
import { ContainerRecord } from '../types/operations';
import {
  PeriodComparisonPreset,
  ReportGroupId,
  ReportRow,
  ReportScopePreset,
  ReportTabId,
} from '../types/reports';
import {
  formatReportAsPlainText,
  generateReportsBundle,
  REPORT_GROUP_META,
  REPORT_TABS_ORDER,
} from '../lib/reportsEngine';
import {
  CsvHuMode,
  exportConsolidatedReportExcel,
  exportReportCsv,
  exportSingleReportExcel,
} from '../lib/reportExportService';
import { getTodayIso } from '../lib/workflowEngine';

interface ReportesViewProps {
  containers: ContainerRecord[];
  defaultAnalystName?: string;
  onSelectContainer: (container: ContainerRecord) => void;
  onNotify: (msg: string) => void;
}

const SCOPE_OPTIONS: Array<{ id: ReportScopePreset; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'active', label: 'En curso' },
  { id: 'today', label: 'Hoy' },
  { id: '7d', label: '7 días' },
  { id: '30d', label: '30 días' },
  { id: 'custom', label: 'Personalizado' },
];

const COMPARISON_OPTIONS: Array<{ id: PeriodComparisonPreset; label: string }> = [
  { id: '7d_vs_prev', label: '7d vs. 7d previos' },
  { id: '30d_vs_prev', label: '30d vs. 30d previos' },
  { id: 'calendar_week', label: 'Semana actual vs. anterior' },
];

const GROUP_ORDER: ReportGroupId[] = [
  'gestion_operativa',
  'conciliacion_cierres',
  'resumen_administrativo',
];

export const ReportesView: React.FC<ReportesViewProps> = ({
  containers,
  defaultAnalystName,
  onSelectContainer,
  onNotify,
}) => {
  const todayIso = getTodayIso();
  const [activeTab, setActiveTab] = useState<ReportTabId>('sin_cc');
  const [scopePreset, setScopePreset] = useState<ReportScopePreset>('all');
  const [customStart, setCustomStart] = useState<string>(todayIso);
  const [customEnd, setCustomEnd] = useState<string>(todayIso);
  const [comparisonPreset, setComparisonPreset] =
    useState<PeriodComparisonPreset>('7d_vs_prev');
  const [analystLabel, setAnalystLabel] = useState<string>(
    defaultAnalystName || 'Jostin (según historial local)'
  );
  const [csvMode, setCsvMode] = useState<CsvHuMode>('rfc4180');
  const [isExporting, setIsExporting] = useState(false);
  const [copiedDigest, setCopiedDigest] = useState(false);

  const bundle = useMemo(
    () =>
      generateReportsBundle(containers, {
        referenceDate: todayIso,
        scopePreset,
        customStart: scopePreset === 'custom' ? customStart : undefined,
        customEnd: scopePreset === 'custom' ? customEnd : undefined,
        comparisonPreset,
        analystLabel,
      }),
    [
      containers,
      todayIso,
      scopePreset,
      customStart,
      customEnd,
      comparisonPreset,
      analystLabel,
    ]
  );

  const dataset = bundle.datasets[activeTab];
  const containerById = useMemo(
    () => new Map(containers.map((c) => [c.id, c])),
    [containers]
  );

  const handleRowInspect = (row: ReportRow) => {
    if (!row.containerId) return;
    const found = containerById.get(row.containerId);
    if (found) onSelectContainer(found);
  };

  const handleExportSingleXlsx = async () => {
    setIsExporting(true);
    try {
      const res = await exportSingleReportExcel(bundle, activeTab);
      const huNote =
        res.verifiedHuCells > 0
          ? ` · ${res.verifiedHuCells} HU(s) verificadas como texto`
          : '';
      onNotify(`Excel generado: ${res.filename} (${res.rowCount} filas${huNote}).`);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? `Error al exportar Excel: ${err.message}`
          : 'Error al exportar Excel.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportConsolidatedXlsx = async () => {
    setIsExporting(true);
    try {
      const res = await exportConsolidatedReportExcel(bundle);
      const huNote =
        res.verifiedHuCells > 0
          ? ` · ${res.verifiedHuCells} celdas HU verificadas`
          : '';
      onNotify(
        `Libro consolidado generado: ${res.filename} (${res.sheetCount} hojas${huNote}).`
      );
    } catch (err) {
      onNotify(
        err instanceof Error
          ? `Error al generar libro consolidado: ${err.message}`
          : 'Error al generar libro consolidado.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCsv = () => {
    try {
      const res = exportReportCsv(bundle, activeTab, csvMode);
      const modeDesc =
        csvMode === 'excel_formula_hu'
          ? 'modo fórmula texto Excel'
          : 'RFC-4180 texto crudo';
      onNotify(`CSV descargado (${modeDesc}): ${res.filename} (${res.rowCount} filas).`);
    } catch (err) {
      onNotify(
        err instanceof Error ? `Error al exportar CSV: ${err.message}` : 'Error CSV.'
      );
    }
  };

  const handleCopyDigest = async () => {
    try {
      const text = formatReportAsPlainText(bundle, activeTab);
      await navigator.clipboard.writeText(text);
      setCopiedDigest(true);
      setTimeout(() => setCopiedDigest(false), 1800);
      onNotify(`Resumen en texto plano de "${dataset.title}" copiado.`);
    } catch {
      onNotify('No se pudo copiar al portapapeles del navegador.');
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-5">
      {/* Screen Toolbar: Scope, Period Comparison & Export Controls (Hidden in Print/PDF) */}
      <section
        aria-label="Controles de reporte y exportación"
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 print:hidden"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Reportes Operativos y Resumen de Actividad
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tablas simples auditables desde el estado canónico ({bundle.overview.totalInUniverse}{' '}
              contenedores totales · fecha corte{' '}
              <span className="font-mono tabular-nums">{bundle.referenceDate}</span>). Haz clic en cualquier fila para abrir el Inspector 360°.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportSingleXlsx}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Excel (.xlsx) — Recomendado</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportConsolidatedXlsx}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Libro Consolidado (7 hojas)</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCopyDigest}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {copiedDigest ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedDigest ? 'Copiado' : 'Copiar resumen'}</span>
            </button>
          </div>
        </div>

        {/* Scope, Period, Author & CSV HU Option Controls */}
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 dark:border-slate-800 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Alcance de filas (por Fecha Act.)
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {SCOPE_OPTIONS.map((opt) => {
                const active = scopePreset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScopePreset(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {scopePreset === 'custom' && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span>Desde</span>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="h-7 rounded border border-slate-300 bg-white px-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span>Hasta</span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="h-7 rounded border border-slate-300 bg-white px-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="report-comparison-preset"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Comparación de períodos
            </label>
            <select
              id="report-comparison-preset"
              value={comparisonPreset}
              onChange={(e) =>
                setComparisonPreset(e.target.value as PeriodComparisonPreset)
              }
              className="h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {COMPARISON_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="report-analyst-input"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Encabezado / Elaborado por
            </label>
            <input
              id="report-analyst-input"
              type="text"
              value={analystLabel}
              onChange={(e) => setAnalystLabel(e.target.value)}
              placeholder="Ej. Jostin"
              className="h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="report-csv-hu-mode"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Formato HU en CSV
            </label>
            <select
              id="report-csv-hu-mode"
              value={csvMode}
              onChange={(e) => setCsvMode(e.target.value as CsvHuMode)}
              className="h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="rfc4180">RFC-4180 (Texto original)</option>
              <option value="excel_formula_hu">Fórmula ="HU" (doble clic Excel)</option>
            </select>
          </div>
        </div>

        {/* Honest CSV vs XLSX HU limitation note */}
        <div className="flex items-start gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700 dark:text-blue-400" />
          <span>
            <strong>Preservación de HU (18 dígitos):</strong> Usa{' '}
            <strong>Excel (.xlsx)</strong> para garantizar celdas de texto exactas (validadas tras serializar).{' '}
            {csvMode === 'rfc4180'
              ? 'El CSV RFC-4180 conserva los 18 dígitos crudos, pero al abrirlo con doble clic Excel puede convertirlos a notación científica salvo que importes desde Datos -> Desde texto/CSV como Texto.'
              : 'La variante CSV con fórmula texto (="...") evita la notación científica al abrir con doble clic en Excel, pero cambia el valor del archivo a sintaxis de fórmula literal.'}
          </span>
        </div>
      </section>

      {/* 3 Conceptual Groups / 6 Tabs Strip (Hidden in Print/PDF) */}
      <nav
        aria-label="Categorías y reportes disponibles"
        className="grid grid-cols-1 gap-3 lg:grid-cols-3 print:hidden"
      >
        {GROUP_ORDER.map((groupId) => {
          const groupMeta = REPORT_GROUP_META[groupId];
          const groupTabs = REPORT_TABS_ORDER.filter(
            (t) => t.groupId === groupId
          );
          return (
            <div
              key={groupId}
              className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {groupMeta.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {groupTabs.map((tab) => {
                  const active = activeTab === tab.tabId;
                  const count = bundle.datasets[tab.tabId].rowCount;
                  return (
                    <button
                      key={tab.tabId}
                      type="button"
                      onClick={() => setActiveTab(tab.tabId)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-blue-700 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                          : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="font-mono text-[11px] opacity-70">
                        {tab.codeLabel}
                      </span>
                      <span>{tab.shortTitle}</span>
                      <span className="font-mono text-[11px] font-semibold tabular-nums opacity-80">
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Printable Report Surface */}
      <article className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 print:border-0 print:bg-white print:p-0 print:text-black">
        {/* Report Title Header (Compact on screen, crisp letterhead on Print/PDF) */}
        <header className="border-b border-slate-200 pb-3 dark:border-slate-800 print:border-slate-400">
          <div className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-600 print:block">
            IMPORTADORA ALMACEMA, S.A. · CONTROL DIARIO DE OPERACIONES · {dataset.groupLabel}
          </div>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 print:text-black">
                {dataset.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 print:text-slate-700">
                {dataset.subtitle}
              </p>
            </div>
            <div className="shrink-0 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums print:text-black">
              Corte: {dataset.generatedDate} · {dataset.scopeLabel} · Elaborado: {bundle.analystLabel}
            </div>
          </div>
        </header>

        {/* Summary KPI Strip with Explicit Coverage Denominators */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {dataset.summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-md border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60 print:border-slate-300 print:bg-white"
            >
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 print:text-slate-700">
                {item.label}
              </div>
              <div
                className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                  item.tone === 'red'
                    ? 'text-red-700 dark:text-red-400 print:text-red-800'
                    : item.tone === 'amber'
                      ? 'text-amber-700 dark:text-amber-400 print:text-amber-800'
                      : item.tone === 'emerald'
                        ? 'text-emerald-700 dark:text-emerald-400 print:text-emerald-800'
                        : item.tone === 'blue'
                          ? 'text-blue-700 dark:text-blue-400 print:text-blue-800'
                          : 'text-slate-900 dark:text-slate-100 print:text-black'
                }`}
              >
                {item.value}
              </div>
              {item.coverage && (
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-600">
                  {item.coverage}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Coverage & Data Integrity Disclosures */}
        {(dataset.coverageNotices.length > 0 ||
          dataset.integrityWarnings.length > 0) && (
          <div className="space-y-1.5 rounded-md border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 print:border-slate-300 print:bg-slate-50 print:text-black">
            {dataset.coverageNotices.map((msg, i) => (
              <div key={`cov-${i}`} className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{msg}</span>
              </div>
            ))}
            {dataset.integrityWarnings.map((msg, i) => (
              <div key={`warn-${i}`} className="flex items-start gap-2 font-medium">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{msg}</span>
              </div>
            ))}
          </div>
        )}

        {/* Tab 06 Extra Executive Sections: Period Comparison + Stage/Estado Breakdown */}
        {activeTab === 'resumen_operativo' && dataset.periodComparison && (
          <div className="space-y-4">
            <section className="space-y-2">
              <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-black">
                  Comparación entre Períodos ({dataset.periodComparison.presetLabel})
                </h4>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums print:text-slate-700">
                  Anterior: {dataset.periodComparison.previousWindow.startIso} al{' '}
                  {dataset.periodComparison.previousWindow.endIso} · Actual:{' '}
                  {dataset.periodComparison.currentWindow.startIso} al{' '}
                  {dataset.periodComparison.currentWindow.endIso}
                </span>
              </div>
              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 print:border-slate-400">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-950 dark:text-slate-300 print:bg-slate-100 print:text-black">
                    <tr className="border-b border-slate-200 dark:border-slate-800 print:border-slate-400">
                      <th className="px-3 py-2">Indicador</th>
                      <th className="px-3 py-2 text-right">
                        {dataset.periodComparison.previousWindow.label}
                      </th>
                      <th className="px-3 py-2 text-right">
                        {dataset.periodComparison.currentWindow.label}
                      </th>
                      <th className="px-3 py-2 text-right">Variación</th>
                      <th className="px-3 py-2">Cobertura / Base</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-300">
                    {dataset.periodComparison.rows.map((pRow) => (
                      <tr key={pRow.id}>
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200 print:text-black">
                          {pRow.label}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300 print:text-black">
                          {pRow.previousValue === null ? 'N/D' : pRow.previousValue}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 print:text-black">
                          {pRow.currentValue}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 print:text-black">
                          {pRow.delta === null
                            ? 'Snapshot'
                            : pRow.delta > 0
                              ? `+${pRow.delta}`
                              : pRow.delta}
                        </td>
                        <td className="px-3 py-2 text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-700">
                          <span className="font-mono">{pRow.eligibleUniverseLabel}</span> ·{' '}
                          {pRow.coverageNote}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-700">
                {dataset.periodComparison.notes.map((n, i) => (
                  <div key={i}>• {n}</div>
                ))}
              </div>
            </section>

            {/* Simple Etapas & Estado Maestro Summary Tables */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 print:border-slate-400">
                <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 print:bg-slate-100 print:text-black">
                  Resumen por Etapas (6 Etapas)
                </div>
                <table className="w-full border-collapse text-xs">
                  <thead className="border-b border-slate-200 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-1.5 text-left font-medium">Etapa</th>
                      <th className="px-3 py-1.5 text-right font-medium">Completos</th>
                      <th className="px-3 py-1.5 text-right font-medium">%</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {bundle.stageBreakdown.map((st) => (
                      <tr key={st.label}>
                        <td className="px-3 py-1.5 text-slate-700 dark:text-slate-300 print:text-black">
                          {st.label}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                          {st.completed}/{st.total}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono font-semibold tabular-nums">
                          {st.percent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 print:border-slate-400">
                <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 print:bg-slate-100 print:text-black">
                  Distribución por Estado Maestro
                </div>
                {bundle.estadoDistribution.length === 0 ? (
                  <div className="px-3 py-4 text-xs text-slate-500">
                    0 contenedores en el alcance seleccionado.
                  </div>
                ) : (
                  <table className="w-full border-collapse text-xs">
                    <thead className="border-b border-slate-200 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-1.5 text-left font-medium">Estado Maestro</th>
                        <th className="px-3 py-1.5 text-right font-medium">Cont.</th>
                        <th className="px-3 py-1.5 text-right font-medium">%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {bundle.estadoDistribution.map((est) => (
                        <tr key={est.estado}>
                          <td className="px-3 py-1.5 text-slate-700 dark:text-slate-300 print:text-black">
                            {est.estado}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                            {est.count}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono font-semibold tabular-nums">
                            {est.percent}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Primary Diagnostic Data Table */}
        <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 print:overflow-visible print:border-slate-400">
          {dataset.rows.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400 print:text-black">
              0 contenedores coinciden con el criterio "{dataset.title}" dentro del alcance{' '}
              <strong>{dataset.scopeLabel}</strong>.
            </div>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-950 dark:text-slate-300 print:bg-slate-100 print:text-black">
                <tr className="border-b border-slate-200 dark:border-slate-800 print:border-slate-400">
                  {dataset.columns.map((col) => (
                    <th
                      key={col.key}
                      className={`px-3 py-2.5 whitespace-nowrap ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                      }`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-300">
                {dataset.rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => handleRowInspect(row)}
                    className={`transition-colors ${
                      row.containerId
                        ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        : ''
                    }`}
                  >
                    {dataset.columns.map((col) => {
                      const val = row.cells[col.key];
                      const alignClass =
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left';

                      if (col.kind === 'container') {
                        return (
                          <td
                            key={col.key}
                            className={`px-3 py-2.5 font-mono font-semibold whitespace-nowrap ${alignClass} ${
                              row.severity === 'critical'
                                ? 'text-red-700 dark:text-red-400 print:text-red-800'
                                : row.severity === 'warning'
                                  ? 'text-amber-700 dark:text-amber-400 print:text-amber-800'
                                  : 'text-blue-700 dark:text-blue-400 print:text-black'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      }

                      if (col.kind === 'hu') {
                        return (
                          <td
                            key={col.key}
                            className={`px-3 py-2.5 font-mono text-[11px] whitespace-nowrap tabular-nums text-slate-800 dark:text-slate-200 print:text-black ${alignClass}`}
                          >
                            {val || '-'}
                          </td>
                        );
                      }

                      if (col.kind === 'days') {
                        return (
                          <td
                            key={col.key}
                            className={`px-3 py-2.5 font-mono whitespace-nowrap tabular-nums ${alignClass} ${
                              val === null
                                ? 'text-slate-400 dark:text-slate-500'
                                : 'font-medium text-slate-800 dark:text-slate-200 print:text-black'
                            }`}
                          >
                            {typeof val === 'number' ? `${val} d` : 'No verif.'}
                          </td>
                        );
                      }

                      if (col.kind === 'number' || col.kind === 'date') {
                        return (
                          <td
                            key={col.key}
                            className={`px-3 py-2.5 font-mono whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-300 print:text-black ${alignClass}`}
                          >
                            {val ?? '-'}
                          </td>
                        );
                      }

                      if (col.kind === 'missing_fields') {
                        return (
                          <td
                            key={col.key}
                            className={`px-3 py-2.5 font-medium text-red-700 dark:text-red-400 print:text-red-800 ${alignClass}`}
                          >
                            {val || '-'}
                          </td>
                        );
                      }

                      return (
                        <td
                          key={col.key}
                          className={`px-3 py-2.5 text-slate-700 dark:text-slate-300 print:text-black ${alignClass}`}
                        >
                          {val ?? ''}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </article>
    </div>
  );
};
