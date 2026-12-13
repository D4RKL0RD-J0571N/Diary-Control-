# Technical Architecture

[Version en Espanol](ARCHITECTURE.es.md) | [Back to README](../README.md)

## System Design

The application is a client-side Single Page Application (SPA) built with React 19 and TypeScript. All operational state lives in React state backed by browser `localStorage`, with explicit user-initiated synchronization to external data stores (Google Sheets API v4, Excel `.xlsx` workbooks, and `.json` snapshots).

### Key Modules (`src/lib/`)

| Module | Responsibility |
| --- | --- |
| `workflowEngine.ts` | Canonical business logic: container ID normalization, SAP token parsing (`PO 43...`, `Order 41...`, `VL31N 18...`, `EWM`, 18-digit `HU`), aligned 1-to-1 delivery link serialization, `Estado Maestro` derivation, SAP notification formatting, aging calculations, hygiene analysis, dashboard KPIs (`computeDashboardMetrics`), and extended analytics (`computeDashboardAnalytics`). |
| `radarMatcher.ts` | Parses uploaded Excel/CSV Radar reports, infers sheet headers and column mappings, matches lines against active containers (`IMP`, base `IMP`, `PO`, or `Order 41`), aggregates pending units/packages, and builds batch updates. |
| `excelService.ts` | Imports existing operational `.xlsx` workbooks and exports formatted 3-tab executive workbooks (`Dashboard`, `Maestro Contenedores`, `Catalogos`) with styles, column widths, filters, and live Excel formulas using `exceljs`. |
| `googleAuth.ts` | Manages client-side Google sign-in via Firebase Auth (`signInWithPopup`) with the `https://www.googleapis.com/auth/spreadsheets` scope. Keeps the OAuth access token strictly in memory. |
| `googleSheetsService.ts` | Reads and writes `Maestro Contenedores` (`A6:AA`), validates target spreadsheet metadata, preserves live formulas in columns `O` and `R`, ensures Radar/creation headers in `T5:AA5`, and guards 18-digit HUs with text formatting. |
| `portableDownload.ts` | Fetches `/portable/*.zip` and `/portable/*.html` with `cache: 'no-store'`, validates ZIP magic bytes (`50 4B 03 04`) or compiled HTML size, and triggers verified client-side downloads. |

## Domain Model

### Container Lifecycle (6 Stages)

Each `ContainerRecord` progresses through six tracked stages defined in `src/types/operations.ts`:

1. **Stage 1 — `s1Aduana`**: Customs clearance and DUA documentation (`DUA y Docs Listos`, `En Radar / Transito`, `Pendiente Docs`).
2. **Stage 2 — `s2IngresoSap`**: SAP/EWM system receipt (`Listo y Notificado`, `Pendiente Ingreso SAP`, `En Proceso EWM/RFUI`, `Sin Doc. 18... Aun`).
3. **Stage 3 — `s3MontajeCiegas`**: Blind count staging (`Listo (Completo)`, `Listo (Solo Doc. Proveedor)`, `En Cola A Ciegas`, `Pendiente`).
4. **Stage 4 — `s4ControlCalidad`**: Dock Quality Control / ZDescarga (`CC Aprobado (ZDescarga)`, `Pendiente Revision Final CC`, `Sin CC (Espera Muelle)`).
5. **Stage 5 — `s5CierreRecepcion`**: 3-Way reception closure / Mov 101 (`Cuadrado (0 Diferencias)`, `Pausa sin Control Calidad`, `Pendiente Revision CC`, `Parcial / Pendiente Parte B`, `Discrepancia / NCR (40...)`, `Pendiente Cierre`).
6. **Stage 6 — `s6CierreDespacho`**: Store dispatch closure / Mov 641 (`Cierre Despacho Listo`, `Pre-Cableado 80% (Listo Mov 641)`, `En Distribucion Tiendas`, `Bloqueado por Recepcion`).

### Derived `Estado Maestro` Hierarchy

`computeEstadoMaestro` mirrors the spreadsheet formula in Column `O` across 9 states ordered from highest to lowest precedence:

1. `7. Cierre Total (Recep + Desp)` — Stage 6 is `Cierre Despacho Listo`
2. `6. Recepcion Cerrada (Listo Recep.)` — Stage 5 is `Cuadrado (0 Diferencias)`
3. `6. Recepcion Cerrada con NCR` — Stage 5 is `Discrepancia / NCR (40...)`
4. `6. Recepcion Parcial (Pend. Parte B)` — Stage 5 is `Parcial / Pendiente Parte B`
5. `5. En Auditoria Control Calidad` — Stage 4 contains `Revision`
6. `4. Pausa sin CC (Montado a Ciegas)` — Stage 5 is `Pausa sin Control Calidad`
7. `3. Ingresado SAP (Espera Cierre)` — Stage 2 is `Listo y Notificado`
8. `2. Doc SAP Listo (Pend. Ingreso)` — Stage 2 is `Pendiente Ingreso SAP`
9. `1. En Cola Conteo a Ciegas` — Default fallback

### Container Code Classification

- **Single container**: Standard identifier (e.g., `IMP-264`).
- **Split shipment**: Single-digit suffix `-[1-9]` (e.g., `IMP-291-1`), flagged for Parte B / Radar verification.
- **Double container**: Multi-digit suffix `-\d{2,4}` (e.g., `IMP-272-273`).

## Spreadsheet Column Schema (`Maestro Contenedores`, Row 6+)

| Col | Field (`ContainerRecord`) | Notes |
| --- | --- | --- |
| `A` | `numero` | Sequential row number |
| `B` | `contenedor` | Normalized import ID (`IMP-XXX`) |
| `C` | `fechaAct` | Last update date (`YYYY-MM-DD`) |
| `D` | `po` | Slash-separated SAP Purchase Orders (`43...`) |
| `E` | `pedidoNac` | Nationalization order (`41...`) |
| `F` | `entregaVl31n` | Inbound delivery (`18...`), aligned with `G` and `H` |
| `G` | `docEntregaEwm` | EWM delivery / warehouse task reference |
| `H` | `hu` | 18-digit Handling Unit (written with leading `'` in Sheets) |
| `I` | `s1Aduana` | Stage 1 status |
| `J` | `s2IngresoSap` | Stage 2 status |
| `K` | `s3MontajeCiegas` | Stage 3 status |
| `L` | `s4ControlCalidad` | Stage 4 status |
| `M` | `s5CierreRecepcion` | Stage 5 status (Mov 101) |
| `N` | `s6CierreDespacho` | Stage 6 status (Mov 641) |
| `O` | Derived formula | Live `IF(...)` formula computing `Estado Maestro` |
| `P` | `observaciones` | Operational observations |
| `Q` | `saludo` | Notification greeting (`Buenos dias`, `Buenas tardes`, `-`) |
| `R` | Derived formula | Live `IF(F<>"-", ...)` formula generating SAP notice |
| `S` | `notas` | Supplier or supplementary notes |
| `T` | `radarEstado` | Radar / Parte B / NCR status |
| `U` | `radarUnidadesPendientes` | Open pending or shortage units |
| `V` | `radarUnidadesTotal` | Invoiced / total units |
| `W` | `radarBultosPendientes` | Open pending or shortage packages |
| `X` | `radarEta` | Estimated arrival date for Parte B (`YYYY-MM-DD`) |
| `Y` | `radarRelacionados` | Related split container codes |
| `Z` | `radarReferencia` | Radar / NCR reference text |
| `AA` | `fechaCreacion` | Original date added to control (`YYYY-MM-DD`) |

## Automated Data Hygiene Rules

`analyzeHygiene` evaluates seven deterministic checks on every state update:

1. `DUPLICATE_ID` (critical): Multiple rows sharing the same normalized container code. Supports safe merge preserving POs, aligned VL31N/EWM/HU links, and earliest creation date.
2. `CLOSED_STILL_BLOCKED_DISPATCH` (warning): Stage 5 is `Cuadrado (0 Diferencias)` while Stage 6 remains `Bloqueado por Recepcion`.
3. `NOTES_STAGE_CONFLICT` (critical / warning): Observations report completed closure while Stage 5 is still open, or Stage 5 is closed while Stage 1 remains `Pendiente Docs`.
4. `MISSING_SAP_DOCS` (warning): Active non-closed rows marked `Listo y Notificado` without a valid VL31N or HU reference.
5. `CLOSED_WITH_PENDING_RADAR` (critical): Stage 5 marked `Cuadrado (0 Diferencias)` while an open Radar/NCR balance remains active.
6. `OVERDUE_RADAR_ETA` (warning): Open Parte B balance whose `radarEta` is earlier than the current local date.
7. `SPLIT_SUFFIX_WITHOUT_RADAR` (warning): Split-numbered containers (`-[1-9]`) without recorded Radar status or related container reference.

## Build Targets

### Standard PWA Build (`vite.config.ts`)

- Outputs to `dist/`.
- Registers a Workbox service worker (`autoUpdate`) caching static assets and Google Fonts.
- Excludes `/portable/` and `.zip` from precache and SPA navigation fallback (`NetworkOnly` runtime caching) to avoid stale or intercepted archive downloads.

### Single-File Portable Build (`vite.portable.config.ts`)

- Disables `publicDir` and CSS code splitting, sets `assetsInlineLimit` to `100MB`, and applies `vite-plugin-singlefile`.
- Outputs `dist-portable/index.html` and copies it automatically to `portable/Control_Diario_ALMACEMA_Portable.html` and `public/portable/Control_Diario_ALMACEMA_Portable.html`.
- Running `empaquetar_portable.bat` (or zipping `portable/` on Unix) refreshes `public/portable/ALMACEMA_Control_Diario_Portable.zip`.
