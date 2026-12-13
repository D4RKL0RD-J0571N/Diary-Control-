# Control Diario de Operaciones

[Version en Espanol](README.es.md) | [Technical Architecture (EN)](docs/ARCHITECTURE.md) | [Arquitectura Tecnica (ES)](docs/ARCHITECTURE.es.md)

Operational web application and offline portable bundle for 3-way import container control across Customs (DUA), SAP/EWM receiving (VL31N, PRDI/RFUI, HU), blind count staging, dock Quality Control (ZDescarga), reception closure (Movement 101), and store dispatch (Movement 641).

## Overview

This application tracks active import containers from arrival through final dispatch while maintaining direct compatibility with the operational workbook (`Maestro Contenedores`, columns `A:AA`) in both Google Sheets and Microsoft Excel (`.xlsx`).

It runs in three modes:

1. **Web / PWA**: Installable React + Vite Progressive Web App with offline caching and live Google Sheets synchronization.
2. **Standalone Portable HTML**: Single self-contained HTML file (`Control_Diario_ALMACEMA_Portable.html`) with all scripts and styles inlined for offline use via USB, network share, or email.
3. **Portable Local Mode (Windows)**: Lightweight local HTTP launcher (`Abrir_Con_Google_Sheets.bat`) that serves the portable HTML over `http://localhost:4173` without requiring Node.js so browser OAuth popups for Google Sheets remain functional.

## Core Modules

- **Control Dashboard (`DashboardView`)**: Portfolio scope selector (`All`, `Active`, `30 days`, `7 days`), container topology breakdown (single, split `-1`, double), Control Quality blockade and SLA aging metrics (0-6d, 7-14d, >14d), automatic stage-to-stage bottleneck detection, 6-stage operational funnel, `Estado Maestro` distribution (Levels 1-7), SAP/EWM document completeness (`PO 43...`, `Order 41...`, `VL31N 18...`, `EWM`, 18-digit `HU`), weekly activity chart, Parte B vs. NCR (`40...`) exposure summary, and interactive drill-downs into the container ledger.
- **Container Ledger (`ContainerTableView`)**: Searchable, sortable operational grid with multi-facet filters (date ranges on update date, creation date, or Radar ETA; `Estado Maestro`; aging bucket; document completeness; and quick operational tabs).
- **Guided Milestone Wizard & Inspector (`MilestoneWizardModal`, `ContainerDrawer`)**: Step-by-step updates across all six lifecycle stages plus Radar/NCR balances, with smart SAP token extraction (multi-PO `43...`, order `41...`, linked `VL31N` / `EWM` / 18-digit `HU` rows, scientific-notation guard) and per-container audit log.
- **Radar Cross-Check (`RadarCrossCheckModal`, `radarMatcher`)**: Imports Excel/CSV Radar reports, maps columns automatically or manually, matches rows by container code, base import ID, PO, or Order 41, aggregates pending units/packages, and applies batch updates.
- **SAP Notification Queue (`SapNotificationsView`)**: Generates standardized VL31N receipt notifications matching the spreadsheet formula format with one-click clipboard copy and sent-state tracking.
- **Data Hygiene & Sync (`HygieneAndSyncView`)**: Detects duplicate container IDs, closed Mov 101 containers still blocked for Mov 641, stage/observation conflicts, missing SAP references, closed containers with open Radar balances, overdue ETAs, and unverified split containers. Provides one-click fixes alongside Google Sheets pull/push, formatted `.xlsx` import/export, and `.json` backup/restore.

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Build & Packaging**: Vite 8, `vite-plugin-pwa`, `vite-plugin-singlefile`
- **Spreadsheets & Sync**: `exceljs` (formatted `.xlsx` export with live formulas), `xlsx` (workbook and Radar import), Google Sheets API v4, Firebase Authentication (client-side Google OAuth popup)

## Prerequisites

- Node.js 20 or later (for development and building)
- npm (or Bun)
- A Google account with read/write access to the target operational spreadsheet (required only for live Google Sheets synchronization)

## Local Development

```bash
npm install
npm run dev
```

The development server runs on `http://localhost:3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `3000`. |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`). |
| `npm run build` | Builds the production PWA bundle into `dist/`. |
| `npm run build:portable` | Builds the single-file offline HTML into `dist-portable/index.html` and copies it to `portable/` and `public/portable/`. |
| `npm run preview` | Serves the production build locally for verification. |
| `npm run clean` | Removes `dist/`, `dist-portable/`, and temporary build artifacts. |

## Portable Packaging

To update the standalone portable HTML and downloadable ZIP package:

- **Windows**: Run `empaquetar_portable.bat` from the repository root. It executes `npm run build:portable`, compresses `portable/` into `ALMACEMA_Control_Diario_Portable.zip`, and copies the archive to `public/portable/`.
- **Linux / macOS**: Run `npm run build:portable` and archive the contents of `portable/` (`Control_Diario_ALMACEMA_Portable.html`, `Abrir_Con_Google_Sheets.bat`, `LEEME_PORTABLE.txt`) into `public/portable/ALMACEMA_Control_Diario_Portable.zip`.

The PWA service worker explicitly excludes `/portable/` and `.zip` paths from SPA navigation fallbacks so in-app downloads always fetch fresh, verified binary archives.

## Google Sheets and Excel Compatibility

Synchronization targets the `Maestro Contenedores` tab starting at row 6 across columns `A:AA`.

- Columns `O` (`Estado Maestro`) and `R` (`Notificacion Automatica SAP`) are written as live spreadsheet formulas.
- 18-digit Handling Units (`HU`, column `H`) are stored as explicit text to prevent Excel and Sheets scientific-notation truncation.
- All Google Sheets write operations require explicit user confirmation via modal dialog showing the target spreadsheet title, tab name, range, and affected container count.

For the full column-by-column specification, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Configuration and Data Privacy

- **Local Persistence**: Working state, theme preference, sidebar layout, and active spreadsheet ID are persisted locally in browser `localStorage`.
- **OAuth Tokens**: Google Sheets access tokens obtained via Firebase Auth (`https://www.googleapis.com/auth/spreadsheets`) are held strictly in memory and cleared on sign-out or page reload. They are never written to `localStorage` or `sessionStorage`.
- **Environment & Private Files**: Use `.env.example` as a template for local environment variables. Do not commit `.env` files, personal OAuth credentials, or exported operational spreadsheets to public version control.
- **Authorized Domains**: When hosting the web app or running the portable local server (`localhost`), ensure the active hostname is registered under Firebase Console -> Authentication -> Settings -> Authorized domains.

## Repository Structure

```text
.
├── docs/                        Technical architecture documentation (EN / ES)
├── portable/                    Standalone HTML bundle, Windows launcher, portable guide
├── public/
│   └── portable/                Downloadable HTML and ZIP artifacts served by the web app
├── src/
│   ├── components/              Views, modals, drawers, and table/dashboard components
│   ├── data/                    Initial local seed dataset and default configuration
│   ├── hooks/                   PWA install and offline status hooks
│   ├── lib/                     Workflow engine, Radar matcher, Excel, Sheets, and Auth services
│   └── types/                   Canonical domain types, catalogs, and field labels
├── empaquetar_portable.bat      Windows script to build and zip the portable bundle
├── vite.config.ts               Production PWA build configuration
└── vite.portable.config.ts      Single-file portable HTML build configuration
```
