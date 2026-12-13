# Changelog

[Version en Espanol](CHANGELOG.es.md)

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-13

### Added
- **Executive Control Dashboard**: Portfolio scope selector (`All`, `Active`, `30d`, `7d`), automatic stage-to-stage bottleneck detection, 6-stage operational funnel, `Estado Maestro` composition (Levels 1-7), dock SLA aging matrix (`0-6d`, `7-14d`, `>14d`) with mean/median/max metrics, SAP/EWM document coverage (`PO 43...`, `Order 41...`, `VL31N 18...`, `EWM`, 18-digit `HU`), weekly activity bar chart, separated Parte B vs. NCR (`40...`) exposure metrics, and direct KPI drill-downs into the ledger.
- **Container Ledger (`Bitacora`)**: Searchable and sortable operational table with date-range filters (`fechaAct`, `fechaCreacion`, `radarEta`), `Estado Maestro`, aging bucket, document completeness, and quick operational filters.
- **Guided Milestone Wizard & 360 Inspector**: Step-by-step lifecycle updates across all 6 stages plus Radar/NCR balances, smart SAP document token extraction with linked 1:1 `VL31N` / `EWM` / `HU` alignment, scientific-notation protection, and per-container audit log.
- **RADAR Cross-Check Engine**: Excel/CSV Radar import with automatic or manual column mapping, multi-key container matching (`IMP`, base root, `PO 43...`, `Order 41...`), unit/package aggregation, and batch reconciliation.
- **SAP Notification Queue**: Standardized `VL31N` receipt notice generator replicating the spreadsheet formula format with greeting selector, one-click clipboard copy, and sent-status tracking.
- **Data Hygiene & Sync Center**: Seven automated integrity checks with one-click resolution, live Google Sheets pull/push (`Maestro Contenedores`, columns `A:AA`) preserving live formulas in `O` and `R` behind explicit write confirmation, formatted 3-tab `.xlsx` export via `exceljs`, and `.json` backup/restore.
- **Portable Distribution & PWA**: Installable Progressive Web App, single-file offline HTML bundle (`Control_Diario_ALMACEMA_Portable.html`), zero-install Windows local launcher (`Abrir_Con_Google_Sheets.bat`), verified downloaders, and automated GitHub Releases workflow.
- **Bilingual Documentation**: English and Spanish repository documentation (`README.md`, `README.es.md`), technical architecture guides (`docs/ARCHITECTURE.md`, `docs/ARCHITECTURE.es.md`), and bilingual portable user guide (`portable/LEEME_PORTABLE.txt`).
