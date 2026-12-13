<div align="center">

  <img src="docs/images/banner.jpg" alt="Control Diario de Operaciones — 3-Way SAP/EWM Logistics Platform" width="100%" />

  <br /><br />

  # Control Diario de Operaciones

  **3-Way Import Container Control, SAP/EWM Traceability, Dock Quality Gates, RADAR Reconciliation & Offline Portable Ledger**

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-7.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Sync-Google_Sheets_%26_ExcelJS-10B981?style=for-the-badge&logo=googlesheets&logoColor=white" alt="Google Sheets & ExcelJS" />
    <img src="https://img.shields.io/badge/Runtime-PWA_%2B_Single--File_HTML-0F172A?style=for-the-badge" alt="PWA + Single-File HTML" />
  </p>

  <p>
    <a href="#key-capabilities">Capabilities</a> •
    <a href="#operational-pipeline">Pipeline</a> •
    <a href="#system-architecture">Architecture</a> •
    <a href="#data-hygiene-engine">Hygiene</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#portable-distribution">Portable</a> •
    <a href="README.es.md"><strong>Version en Espanol</strong></a>
  </p>

</div>

---

## Overview

**Control Diario de Operaciones** is an operational web application and single-file offline ledger built for 3-way import container control in SAP/EWM warehouse workflows. It tracks every shipment from Customs clearance (`DUA`) through SAP inbound delivery (`VL31N` / `EWM` / 18-digit `HU`), blind count staging, dock Quality Control (`ZDescarga`), reception closure (`Mov 101`), and store dispatch (`Mov 641`).

The application stays synchronized with the `Maestro Contenedores` schema (`A:AA`) across both **Google Sheets** and **Microsoft Excel (`.xlsx`)**, preserving live spreadsheet formulas in `Estado Maestro` (`Col O`) and `Notificacion Automatica SAP` (`Col R`) while protecting 18-digit Handling Units from scientific-notation truncation.

---

## Key Capabilities

| Module | What It Does |
| :--- | :--- |
| **Executive Control Dashboard** | Scope-filtered KPI strip (`All`, `Active`, `30d`, `7d`), automatic stage-to-stage bottleneck detection, 6-stage lifecycle funnel, `Estado Maestro` distribution (Levels 1-7), dock SLA aging matrix (`0-6d`, `7-14d`, `>14d`), SAP/EWM document coverage (`43` / `41` / `18` / `EWM` / `HU`), weekly throughput chart, and separated Parte B vs. NCR (`40...`) exposure. |
| **Container Ledger (`Bitacora`)** | High-density searchable and sortable grid with multi-facet filtering by date field (`fechaAct`, `fechaCreacion`, `radarEta`), `Estado Maestro`, aging bucket, document completeness, and direct drill-downs from any dashboard KPI. |
| **Guided Milestone Wizard & 360 Inspector** | Step-by-step milestone updates across all 6 stages plus Radar/NCR balances, smart SAP token extraction from pasted emails/tables, linked 1-to-1 `VL31N` / `EWM` / `HU` row editing, and per-container audit trail. |
| **RADAR Cross-Check Engine** | Imports Excel/CSV Radar reports, infers or maps columns, matches lines by container ID, base import root, PO (`43...`), or Order `41...`, aggregates open units/packages, and applies batch reconciliations. |
| **SAP Notification Queue** | Generates standardized `VL31N` receipt notices matching the spreadsheet formula format with greeting selector, one-click clipboard copy, and sent-status tracking. |
| **Data Hygiene & Sync Center** | Runs 7 deterministic integrity checks with one-click fixes (duplicate merging, Mov 641 unlocking, stage alignment), live Google Sheets pull/push with explicit confirmation dialogs, formatted 3-tab `.xlsx` export, and `.json` backup/restore. |

---

## Operational Pipeline

```mermaid
flowchart LR
    S1["1. Customs & DUA\nSOP-IMP-01"] --> S2["2. SAP / EWM Receipt\nVL31N 18... & 18-digit HU"]
    S2 --> S3["3. Blind Count\nSupplier Docs"]
    S3 --> S4["4. Dock Quality Control\nZDescarga Gate"]
    S4 --> S5["5. Reception Closure\n3-Way Mov 101"]
    S5 --> S6["6. Store Dispatch\nMov 641 Release"]
    S5 -. "Partial / Shortage" .-> RDR["RADAR Parte B\nor NCR 40..."]

    classDef stage fill:#0F172A,stroke:#3B82F6,stroke-width:2px,color:#F8FAFC;
    classDef gate fill:#1E293B,stroke:#F59E0B,stroke-width:2px,color:#FEF3C7;
    classDef done fill:#064E3B,stroke:#10B981,stroke-width:2px,color:#ECFDF5;
    class S1,S2,S3,S5 stage;
    class S4,RDR gate;
    class S6 done;
```

---

## System Architecture

```mermaid
flowchart TD
    subgraph UI["Presentation Layer (React 19 + Tailwind CSS v4)"]
        DASH["DashboardView"]
        TABLE["ContainerTableView"]
        WIZ["MilestoneWizardModal & ContainerDrawer"]
        RADAR["RadarCrossCheckModal"]
        NOTIF["SapNotificationsView"]
        HYG["HygieneAndSyncView"]
    end

    subgraph ENGINE["Domain & Integration Services (src/lib/)"]
        WF["workflowEngine.ts\nKPIs, Analytics, Hygiene & SAP Parsers"]
        RM["radarMatcher.ts\nMulti-Sheet RADAR Matching"]
        EX["excelService.ts\nFormatted 3-Tab ExcelJS Export"]
        GS["googleSheetsService.ts\nA:AA Sync & Live Formulas"]
        GA["googleAuth.ts\nIn-Memory OAuth Popup"]
    end

    subgraph STORE["Storage & Distribution Targets"]
        LS[("Browser localStorage\n+ JSON Snapshots")]
        SHEETS[("Google Sheets API v4\nMaestro Contenedores")]
        XLSX[("Executive .xlsx\n3-Tab Workbook")]
        PORT[("Single-File HTML\n& Portable ZIP")]
    end

    UI --> ENGINE
    WF --> LS
    RM --> WF
    GA --> GS
    GS --> SHEETS
    EX --> XLSX
    UI --> PORT

    classDef layer fill:#1E293B,stroke:#475569,color:#F8FAFC;
    classDef node fill:#0F172A,stroke:#10B981,color:#E2E8F0;
    class UI,ENGINE,STORE layer;
    class DASH,TABLE,WIZ,RADAR,NOTIF,HYG,WF,RM,EX,GS,GA,LS,SHEETS,XLSX,PORT node;
```

For full module contracts, `Estado Maestro` precedence rules, and build configuration details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Data Hygiene Engine

`analyzeHygiene` continuously audits the active ledger against seven deterministic operational rules:

| Check | Severity | Trigger Condition | Resolution |
| :--- | :--- | :--- | :--- |
| `DUPLICATE_ID` | Critical | Multiple rows share the same normalized container code (`IMP-XXX`). | Consolidates POs, aligned `VL31N`/`EWM`/`HU` rows, observations, and earliest creation date into one record. |
| `CLOSED_WITH_PENDING_RADAR` | Critical | Stage 5 marked `Cuadrado (0 Diferencias)` while an open Parte B or NCR balance exists. | Reclassifies Stage 5 to `Parcial / Pendiente Parte B` or reconciles balance to 0. |
| `NOTES_STAGE_CONFLICT` | Critical / Warning | Observations indicate completed closure while Stage 5 is open, or Mov 101 is closed with Stage 1 still `Pendiente Docs`. | Aligns stage statuses to match verified closure state. |
| `CLOSED_STILL_BLOCKED_DISPATCH` | Warning | Reception (`Mov 101`) closed while Dispatch (`Mov 641`) remains `Bloqueado por Recepcion`. | Batch-unlocks containers to `Pre-Cableado 80% (Listo Mov 641)`. |
| `MISSING_SAP_DOCS` | Warning | Active row marked `Listo y Notificado` without a `VL31N` or 18-digit `HU`. | Opens filtered ledger to complete SAP references. |
| `OVERDUE_RADAR_ETA` | Warning | Open Parte B shipment whose `radarEta` is earlier than the current local date. | Filters overdue balances in the ledger. |
| `SPLIT_SUFFIX_WITHOUT_RADAR` | Warning | Split container (`-[1-9]`) without recorded Radar status or related container link. | Filters split containers for Parte B verification. |

---

## Quick Start

### Prerequisites

- **Node.js 20+** and **npm** (or **Bun**)
- A Google account with edit access to the target spreadsheet (only required for live Google Sheets sync)

### Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Environment templates live in `.env.example`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000`. |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`). |
| `npm run build` | Builds the production PWA bundle into `dist/`. |
| `npm run build:portable` | Builds the self-contained single-file HTML into `dist-portable/index.html` and copies it to `portable/` and `public/portable/`. |
| `npm run preview` | Serves the production build locally for verification. |
| `npm run clean` | Cleans `dist/`, `dist-portable/`, and temporary build outputs. |

---

## Portable Distribution

The project ships with a zero-install portable distribution for workstations without Node.js:

| Mode | Entry Point | Capabilities |
| :--- | :--- | :--- |
| **Single Offline File** | `portable/Control_Diario_ALMACEMA_Portable.html` | Opens directly in Chrome or Edge (`file://`). Full dashboard, ledger, milestone wizard, RADAR cross-check, data hygiene, `.json` backup, and `.xlsx` import/export. |
| **Portable + Google Sheets** | `portable/Abrir_Con_Google_Sheets.bat` | Launches a local HTTP server at `http://localhost:4173` via Python or built-in Windows PowerShell so Google OAuth popups work without installing Node.js. |

To rebuild and package the portable ZIP on Windows:

```bat
empaquetar_portable.bat
```

The PWA service worker excludes `/portable/` and `.zip` paths from navigation fallbacks (`NetworkOnly`), and `portableDownload.ts` verifies ZIP magic bytes (`PK\x03\x04`) before saving downloads.

---

## Releases & Versioning

Releases are automated via `.github/workflows/release.yml` and documented in [CHANGELOG.md](CHANGELOG.md).

- **Tag trigger**: Push any semantic version tag (for example, `v1.0.0`) to build, type-check, package `ALMACEMA_Control_Diario_Portable.zip` and `Control_Diario_ALMACEMA_Portable.html`, compute `SHA256SUMS.txt`, extract release notes from `CHANGELOG.md`, and publish a GitHub Release automatically.
- **Manual trigger**: Open **Actions -> Release -> Run workflow** on GitHub, enter the target tag (such as `v1.0.0`), and optionally mark it as a draft or pre-release.

---

## Security & Data Handling

- **In-Memory OAuth Tokens**: Google Sheets access tokens (`https://www.googleapis.com/auth/spreadsheets`) are stored strictly in memory and cleared on sign-out or reload. They are never written to `localStorage` or `sessionStorage`.
- **Confirmed Writes**: Every push to Google Sheets requires explicit confirmation through a modal displaying the target spreadsheet title, tab name, range (`A6:AA`), and affected container count.
- **Private Configuration**: Keep `.env`, Firebase authorized domains, and exported operational spreadsheets out of public commits.

---

<details>
<summary><strong>Spreadsheet Column Schema (Maestro Contenedores, A:AA)</strong></summary>

| Col | Field | Purpose |
| :--- | :--- | :--- |
| `A` | `numero` | Sequential row index |
| `B` | `contenedor` | Normalized import container ID (`IMP-XXX`) |
| `C` | `fechaAct` | Last update date (`YYYY-MM-DD`) |
| `D` | `po` | Slash-separated SAP Purchase Orders (`43...`) |
| `E` | `pedidoNac` | Nationalization order (`41...`) |
| `F` | `entregaVl31n` | SAP Inbound Delivery (`18...`), aligned 1:1 with `G` and `H` |
| `G` | `docEntregaEwm` | EWM delivery / warehouse task reference |
| `H` | `hu` | 18-digit Handling Unit (written as explicit text in Sheets) |
| `I`–`N` | `s1Aduana` .. `s6CierreDespacho` | Six operational lifecycle stage statuses |
| `O` | Live formula | `IF(...)` formula deriving canonical `Estado Maestro` (Levels 1-7) |
| `P` | `observaciones` | Operational observations |
| `Q` | `saludo` | Notification greeting (`Buenos dias`, `Buenas tardes`, `-`) |
| `R` | Live formula | `IF(F<>"-", ...)` formula generating SAP VL31N receipt notice |
| `S` | `notas` | Supplier or supplementary notes |
| `T`–`Z` | `radarEstado` .. `radarReferencia` | RADAR Parte B / NCR status, units, packages, ETA, related containers, reference |
| `AA` | `fechaCreacion` | Original date added to operational control (`YYYY-MM-DD`) |

</details>

<details>
<summary><strong>Project Structure</strong></summary>

```text
Diary-Control-/
├── .github/
│   └── workflows/release.yml          # Automated GitHub Releases & portable packaging
├── docs/
│   ├── images/banner.jpg              # Editorial repository hero banner
│   ├── ARCHITECTURE.md                # Technical architecture reference (EN)
│   └── ARCHITECTURE.es.md             # Technical architecture reference (ES)
├── portable/
│   ├── Abrir_Con_Google_Sheets.bat    # Zero-install Windows local HTTP launcher
│   ├── Control_Diario_ALMACEMA_Portable.html
│   └── LEEME_PORTABLE.txt             # Bilingual portable usage guide
├── public/
│   └── portable/                      # Verified downloadable HTML & ZIP bundles
├── src/
│   ├── components/                    # Dashboard, Ledger, Wizard, Drawer, RADAR, Hygiene, Notifications
│   ├── data/                          # Clean initial state (0 records) and default sheet config
│   ├── hooks/                         # PWA install prompt and offline status hooks
│   ├── lib/                           # Workflow engine, RADAR matcher, ExcelJS, Sheets, Auth
│   └── types/                         # Canonical domain models, catalogs, field labels
├── CHANGELOG.md                       # Release history (English)
├── CHANGELOG.es.md                    # Release history (Spanish)
├── empaquetar_portable.bat            # Windows portable build & ZIP packager
├── README.md                          # Documentation (English)
├── README.es.md                       # Documentation (Spanish)
├── vite.config.ts                     # Production PWA build configuration
└── vite.portable.config.ts            # Single-file portable HTML build configuration
```

</details>
