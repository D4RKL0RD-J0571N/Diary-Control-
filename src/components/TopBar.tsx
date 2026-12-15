import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  PanelLeft,
  PanelLeftClose,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { ActiveView, SearchScope } from '../types/operations';
import { SidebarMode } from './Sidebar';
import { TableQuickFilter } from './ContainerTableView';

interface TopBarProps {
  activeView: ActiveView;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchScope: SearchScope;
  onSearchScopeChange: (scope: SearchScope) => void;
  quickFilter: TableQuickFilter;
  onQuickFilterChange: (filter: TableQuickFilter) => void;
  onSearchSubmit?: () => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  onOpenWizard: () => void;
  sidebarMode: SidebarMode;
  onToggleSidebarHidden: () => void;
}

const VIEW_TITLES: Record<ActiveView, string> = {
  dashboard: 'Panel Maestro',
  bitacora: 'Bitácora Contenedores',
  reportes: 'Reportes Operativos',
  notificaciones: 'Notificaciones SAP',
  higiene: 'Higiene y Excel',
};

export const SEARCH_SCOPE_OPTIONS: Array<{
  id: SearchScope;
  shortTag: string;
  label: string;
  placeholder: string;
}> = [
  {
    id: 'all',
    shortTag: '',
    label: 'Todo',
    placeholder: 'Buscar IMP, 41, 43, 18, HU...',
  },
  {
    id: 'imp',
    shortTag: 'IMP',
    label: 'IMP Contenedor',
    placeholder: 'Contenedor IMP-...',
  },
  {
    id: '41',
    shortTag: '41',
    label: '41 Nacionaliz.',
    placeholder: 'Pedido Nac. 41...',
  },
  {
    id: '43',
    shortTag: '43',
    label: '43 Orden Compra',
    placeholder: 'Orden de Compra PO 43...',
  },
  {
    id: '18',
    shortTag: '18',
    label: '18 VL31N',
    placeholder: 'Entrega VL31N 18...',
  },
  {
    id: 'ewm',
    shortTag: 'EWM',
    label: 'Doc. EWM',
    placeholder: 'Doc. Entrega EWM...',
  },
  {
    id: 'hu',
    shortTag: 'HU',
    label: 'Matrícula HU',
    placeholder: 'Matrícula HU (18 díg.)...',
  },
];

const GROUP_FILTER_OPTIONS: Array<{
  id: TableQuickFilter;
  shortTag: string;
  label: string;
}> = [
  { id: 'all', shortTag: '', label: 'Todos' },
  { id: 'paused_cc', shortTag: 'Sin CC', label: 'Pausa sin CC' },
  { id: 'review_cc', shortTag: 'Rev. CC', label: 'Revisión CC' },
  { id: 'closed_101', shortTag: '101', label: 'Cerrados 101' },
  { id: 'ready_641', shortTag: '641', label: 'Cola Mov 641' },
  { id: 'radar_pending', shortTag: 'Radar', label: 'Saldos Radar' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  searchQuery,
  onSearchChange,
  searchScope,
  onSearchScopeChange,
  quickFilter,
  onQuickFilterChange,
  onSearchSubmit,
  searchInputRef,
  onOpenWizard,
  sidebarMode,
  onToggleSidebarHidden,
}) => {
  const isHidden = sidebarMode === 'hidden';
  const [scopeMenuOpen, setScopeMenuOpen] = useState(false);
  const scopeContainerRef = useRef<HTMLDivElement>(null);

  const activeScopeMeta =
    SEARCH_SCOPE_OPTIONS.find((opt) => opt.id === searchScope) ??
    SEARCH_SCOPE_OPTIONS[0];
  const activeGroupMeta =
    GROUP_FILTER_OPTIONS.find((opt) => opt.id === quickFilter) ??
    GROUP_FILTER_OPTIONS[0];

  useEffect(() => {
    if (!scopeMenuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        scopeContainerRef.current &&
        !scopeContainerRef.current.contains(e.target as Node)
      ) {
        setScopeMenuOpen(false);
      }
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setScopeMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [scopeMenuOpen]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (searchQuery) {
        onSearchChange('');
      } else if (searchScope !== 'all') {
        onSearchScopeChange('all');
      } else {
        e.currentTarget.blur();
      }
      return;
    }
    if (e.key === 'Enter' && (searchQuery.trim() || searchScope !== 'all')) {
      onSearchSubmit?.();
    }
  };

  const handleSelectScope = (nextScope: SearchScope) => {
    onSearchScopeChange(nextScope);
    setScopeMenuOpen(false);
    setTimeout(() => {
      searchInputRef?.current?.focus();
    }, 0);
  };

  const handleSelectGroup = (nextGroup: TableQuickFilter) => {
    onQuickFilterChange(nextGroup);
    setScopeMenuOpen(false);
  };

  const hasFilterActive = searchScope !== 'all' || quickFilter !== 'all';
  const hasClearable = Boolean(searchQuery) || hasFilterActive;

  // Compact badge text shown next to chevron only when a filter is active
  const compactTriggerLabel = [activeScopeMeta.shortTag, activeGroupMeta.shortTag]
    .filter(Boolean)
    .join('·');

  return (
    <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-200 bg-white px-3 py-2 sm:px-6 md:h-16 md:flex-nowrap md:gap-6 md:py-0 lg:static dark:border-slate-800 dark:bg-slate-900 print:hidden">
      {/* Zone 1: Sidebar toggle + contextual breadcrumb */}
      <div className="flex min-w-0 items-center gap-1.5 text-sm whitespace-nowrap shrink-0 sm:gap-2">
        <button
          type="button"
          onClick={onToggleSidebarHidden}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label={isHidden ? 'Mostrar navegación' : 'Ocultar navegación'}
          title={
            isHidden
              ? 'Mostrar navegación (Ctrl+B)'
              : 'Ocultar navegación para más espacio (Ctrl+B)'
          }
        >
          {isHidden ? (
            <PanelLeft className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span className="hidden text-slate-500 sm:inline dark:text-slate-400">
            Operaciones
          </span>
          <span
            className="hidden text-slate-300 sm:inline dark:text-slate-600"
            aria-hidden="true"
          >
            /
          </span>
          <h1 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {VIEW_TITLES[activeView]}
          </h1>
        </div>
      </div>

      {/* Zone 3 (rendered 2nd on <md so CTA stays on row 1, ordered 3rd on md+) */}
      <div className="shrink-0 md:order-3">
        <button
          type="button"
          onClick={onOpenWizard}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-blue-700 px-2.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0 sm:h-9 sm:gap-2 sm:px-4 sm:text-sm"
        >
          <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <span className="sm:hidden">Actualizar</span>
          <span className="hidden sm:inline">Actualizar Contenedor</span>
        </button>
      </div>

      {/* Zone 2: Compact global search + minimal dropdown trigger opening grouped filters */}
      <div
        ref={scopeContainerRef}
        className="relative order-3 flex w-full basis-full items-center rounded-md border border-slate-300 bg-slate-50 focus-within:border-blue-600 focus-within:bg-white md:order-2 md:w-auto md:max-w-xl md:flex-1 md:basis-auto dark:border-slate-700 dark:bg-slate-950 dark:focus-within:border-blue-500 dark:focus-within:bg-slate-900"
      >
        {/* Ultra-compact dropdown button (just chevron when All, tiny tag + chevron when active) */}
        <button
          type="button"
          onClick={() => setScopeMenuOpen((v) => !v)}
          aria-haspopup="dialog"
          aria-expanded={scopeMenuOpen}
          aria-label="Seleccionar grupo de filtros"
          title="Filtrar por documento o grupo (IMP, 41, 43, VL31N, EWM, HU, colas)"
          className={`inline-flex h-8 shrink-0 items-center justify-center rounded-l-[5px] border-r border-slate-200 transition-colors sm:h-9 dark:border-slate-800 ${
            hasFilterActive
              ? 'gap-0.5 bg-blue-50 px-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/70 dark:text-blue-300 dark:hover:bg-blue-900/60'
              : 'w-7 text-slate-500 hover:bg-slate-100 hover:text-slate-900 sm:w-8 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
          }`}
        >
          {compactTriggerLabel && <span>{compactTriggerLabel}</span>}
          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        </button>

        {/* Grouped Filters Popover View */}
        {scopeMenuOpen && (
          <div
            role="dialog"
            aria-label="Seleccionar grupo de filtros"
            className="absolute left-0 top-full z-40 mt-1.5 w-[min(19.5rem,calc(100vw-1.5rem))] rounded-lg border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Filtros por grupo
              </span>
              {hasFilterActive && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchScopeChange('all');
                    onQuickFilterChange('all');
                    setScopeMenuOpen(false);
                  }}
                  className="text-[11px] font-medium text-blue-700 hover:underline dark:text-blue-400"
                >
                  Restablecer
                </button>
              )}
            </div>

            {/* Group 1: Document / Code Field */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Documento / Código
              </div>
              <div className="grid grid-cols-2 gap-1">
                {SEARCH_SCOPE_OPTIONS.map((opt) => {
                  const active = opt.id === searchScope;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectScope(opt.id)}
                      className={`flex items-center justify-between gap-1 rounded-md border px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {active && (
                        <Check className="h-3 w-3 shrink-0 text-blue-700 dark:text-blue-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group 2: Operational State Queue */}
            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Estado operativo
              </div>
              <div className="grid grid-cols-2 gap-1">
                {GROUP_FILTER_OPTIONS.map((opt) => {
                  const active = opt.id === quickFilter;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectGroup(opt.id)}
                      className={`flex items-center justify-between gap-1 rounded-md border px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {active && <Check className="h-3 w-3 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Compact search input */}
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 sm:left-2.5 sm:h-4 sm:w-4 dark:text-slate-500" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder={activeScopeMeta.placeholder}
            aria-label={`Buscar (${activeScopeMeta.label})`}
            className="h-8 w-full rounded-r-md bg-transparent pl-7 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:h-9 sm:pl-8 sm:pr-14 sm:text-sm dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {hasClearable ? (
            <button
              type="button"
              onClick={() => {
                if (searchQuery) {
                  onSearchChange('');
                } else {
                  onSearchScopeChange('all');
                  onQuickFilterChange('all');
                }
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              aria-label={
                searchQuery ? 'Limpiar búsqueda' : 'Restablecer filtros'
              }
              title={
                searchQuery ? 'Limpiar texto' : 'Restablecer filtros'
              }
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 sm:inline-block dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              Ctrl+K
            </kbd>
          )}
        </div>
      </div>
    </header>
  );
};
