# Manual Integral de Procesos de Recepción de Importaciones, Inventario y Operaciones SAP / EWM

**TIENDAS EKONO · IMPORTADORA ALMACEMA, S.A. · CEDI C001**

*Consolidación Operativa Completa (68 Folios + Validación SAP GUI), Flujo EWM de NCR (PACK AC03 / RFUI 427–522 / Q3 / ME21N), BTS, Esquemas y 14 Diagramas B&N*

| Campo de Control Documental | Detalle |
| :--- | :--- |
| **Autor** | Jostin López |
| **Fecha de actualización** | 30 de noviembre de 2026 |
| **Versión documental** | v1.5 — Integración Estricta de 68 Folios Operativos, Cierre Técnico de NCR (PACK AC03 → RFUI 427 → 522 → F2→F1→Q3 → ME21N), BTS/Outlet, Esquemas y 14 Diagramas B&N |
| **Área operativa** | Operaciones de inventario, recepción de importaciones, muelle/alisto, control de calidad, NCR y SAP S/4HANA + EWM |
| **Organización de referencia** | Tiendas Ekono (Importadora Almacema, S.A. — Centro de Distribución C001, Costa Rica) |
| **Entorno SAP validado** | SAP S/4HANA (SAP Retail + Embedded EWM) · SID PRO · SAP GUI 7.70 clásico en español |
| **Clasificación y uso** | Documento operativo de trabajo (consulta diaria, estudio, capacitación y referencia compartida en equipo) |

> **RESUMEN DE INTEGRACIONES ESTRICTAS EN ESTA EDICIÓN (v1.5 — 30/11/2026)**
> * **Flujo completo y validado de Notas de Crédito (NCR 40... — PV-02 cerrado):** Secuencia integral paso a paso en SAP S/4HANA + EWM verificada con capturas reales: `/SCWM/PACK` (C001 / AC03 / UM 1 → Crear UMp 8000021 en `AJUSTES <USR>`) → `/SCWM/RFUI 427` (extracción parcial desde UMpOr del contenedor hacia HU 8000021) → `/SCWM/RFUI 522` (Y999 → `NOTAS DE CREDITO`) → `/SCWM/MON` (Modificar clase de stock: `F1→Q3` o estrictamente `F2→F1→Q3`) → `MM60` + tipo de cambio compra más bajo BCCR → `ME21N` (*Devol. prov. Importac.*, CIMP, GCP, Sociedad 1000, Texto bilingüe, grabar 1 vez) → PDF + PowerPoint NCR + 2 copias impresas.
> * **Nuevos procedimientos operativos integrados desde 68 folios (SOP-IMP-01B, 05B y 05C):** Inspección física de 16 puntos y fotos 25–100% en Hoja de Patrón; Separación de Bultos y Hojas de Alisto (app *Sistema Empaque Sede Distribución*); Gestión de BTS (sobrantes/revueltos), destrabe Outlet/8000/MB5T uno por uno y Transversales (RTE); Esquemas de Particiones A/B/C y exportación limpia de Stock Físico EWM (9 columnas); Cierre de Despacho con orden de fórmulas (1° Unds, 2° Bultos) y Checklist de 11 documentos.
> * **14 diagramas vectoriales B&N (300 DPI):** Cobertura visual unificada en estilo de tarjetas secuenciales en blanco y negro apta para impresión y consulta compartida.

---

## Tabla de Contenido

1. [Introducción y alcance](#1-introducción-y-alcance)
   * [1.1 Objetivo del documento](#11-objetivo-del-documento)
   * [1.2 Alcance de los procesos](#12-alcance-de-los-procesos)
   * [1.3 Fuentes consultadas](#13-fuentes-consultadas)
   * [1.4 Limitaciones y reglas de privacidad](#14-limitaciones-y-reglas-de-privacidad)
   * [1.5 Interpretación de los niveles de validación](#15-interpretación-de-los-niveles-de-validación)
   * [1.6 Control de versiones](#16-control-de-versiones)
2. [Arquitectura general de operaciones](#2-arquitectura-general-de-operaciones)
   * [2.1 Visión global de los procesos](#21-visión-global-de-los-procesos)
   * [2.2 Ciclo de vida de una importación (6 etapas)](#22-ciclo-de-vida-de-una-importación-6-etapas)
   * [2.3 Relación entre departamentos, roles y sistemas](#23-relación-entre-departamentos-roles-y-sistemas)
   * [2.4 Diccionario de prefijos y documentos SAP](#24-diccionario-de-prefijos-y-documentos-sap)
   * [2.5 Dependencias críticas entre procesos](#25-dependencias-críticas-entre-procesos)
3. [Documentación de procesos operativos (SOP)](#3-documentación-de-procesos-operativos-sop)
   * [SOP-IMP-01: Revisión inicial de documentación aduanera y apertura de importación](#sop-imp-01-revisión-inicial-de-documentación-aduanera-y-apertura-de-importación)
   * [SOP-IMP-01B: Separación de bultos y Hojas de Alisto / Acondicionamiento](#sop-imp-01b-separación-de-bultos-y-hojas-de-alisto--acondicionamiento)
   * [SOP-IMP-02: Consultas de pre-recepción en SAP GUI (ME80FN, SE16N y MB51)](#sop-imp-02-consultas-de-pre-recepción-en-sap-gui-me80fn-se16n-y-mb51)
   * [SOP-IMP-03: Ingreso de recepción en SAP / EWM (Monitor, Ubicación, VL31N, Embalaje y RFUI)](#sop-imp-03-ingreso-de-recepción-en-sap--ewm-monitor-ubicación-vl31n-embalaje-y-rfui)
   * [SOP-IMP-04: Descarga física, montaje a ciegas y Control de Calidad (ZDescarga)](#sop-imp-04-descarga-física-montaje-a-ciegas-y-control-de-calidad-zdescarga)
   * [SOP-IMP-05: Conciliación 3-Way, cierre de recepción (CIERRE RECEP) y expediente físico](#sop-imp-05-conciliación-3-way-cierre-de-recepción-cierre-recep-y-expediente-físico)
   * [SOP-IMP-05B: Gestión de BTS (sobrantes y revueltos), Outlet y Transversales (RTE)](#sop-imp-05b-gestión-de-bts-sobrantes-y-revueltos-outlet-y-transversales-rte)
   * [SOP-IMP-05C: Esquemas de particiones (A/B/C), resurtibles y Stock Físico EWM](#sop-imp-05c-esquemas-de-particiones-abc-resurtibles-y-stock-físico-ewm)
   * [SOP-IMP-06: Transición a cierre de despacho (CIERRE DESP, Mov 641)](#sop-imp-06-transición-a-cierre-de-despacho-cierre-desp-mov-641)
4. [Manual SAP / EWM](#4-manual-sap--ewm)
   * [4.1 Versión de SAP, arquitectura confirmada y entorno GUI](#41-versión-de-sap-arquitectura-confirmada-y-entorno-gui)
   * [4.2 Catálogo consolidado de transacciones SAP / EWM](#42-catálogo-consolidado-de-transacciones-sap--ewm)
   * [4.3 Tablas y estructuras de datos SAP](#43-tablas-y-estructuras-de-datos-sap)
   * [4.4 Clases de movimiento (incluyendo RFUI 427 / 522 y 711 / 712 de baja y alza de inventario)](#44-clases-de-movimiento-incluyendo-rfui-427--522-y-711--712-de-baja-y-alza-de-inventario)
   * [4.5 Parámetros, valores y configuraciones observadas](#45-parámetros-valores-y-configuraciones-observadas)
   * [4.6 Consultas frecuentes y errores técnicos en SAP](#46-consultas-frecuentes-y-errores-técnicos-en-sap)
5. [Control de calidad y conciliación](#5-control-de-calidad-y-conciliación)
   * [5.1 Arquitectura de los tres niveles numéricos](#51-arquitectura-de-los-tres-niveles-numéricos)
   * [5.2 Conteo de cajas, bultos enteros vs. complementos y patrones de empaque](#52-conteo-de-cajas-bultos-enteros-vs-complementos-y-patrones-de-empaque)
   * [5.3 Curvas, prepacks y asignación proporcional por talla](#53-curvas-prepacks-y-asignación-proporcional-por-talla)
   * [5.4 Clasificación de diferencias y regla cardinal de conciliación](#54-clasificación-de-diferencias-y-regla-cardinal-de-conciliación)
   * [5.5 Trampa del alisto multi-almacén y control de destinos](#55-trampa-del-alisto-multi-almacén-y-control-de-destinos)
   * [5.6 Árbol de decisión ante diferencias físicas antes de reclamar NCR](#56-árbol-de-decisión-ante-diferencias-físicas-antes-de-reclamar-ncr)
6. [RADAR, distribución y documentación](#6-radar-distribución-y-documentación)
   * [6.1 Función de RADAR en la trazabilidad y auditoría de importaciones](#61-función-de-radar-en-la-trazabilidad-y-auditoría-de-importaciones)
   * [6.2 Relación entre RADAR, Parte B, PO, facturas y diferencias](#62-relación-entre-radar-parte-b-po-facturas-y-diferencias)
   * [6.3 Esquemas, distribución por tiendas, hojas de alisto y resurtibles](#63-esquemas-distribución-por-tiendas-hojas-de-alisto-y-resurtibles)
   * [6.4 Expedientes físicos y organización documental](#64-expedientes-físicos-y-organización-documental)
7. [Reclamaciones y notas de crédito (NCR)](#7-reclamaciones-y-notas-de-crédito-ncr)
   * [7.1 Flujo integral de reclamación a proveedores (EWM + ME21N — Validado)](#71-flujo-integral-de-reclamación-a-proveedores-ewm--me21n--validado)
   * [7.2 Procedimiento SOP-NCR-01: Emisión integral de Nota de Crédito (EWM + ME21N)](#72-procedimiento-sop-ncr-01-emisión-integral-de-nota-de-crédito-ewm--me21n)
   * [7.3 Reglas financieras, estructura del PDF NCR (40...) y controles obligatorios](#73-reglas-financieras-estructura-del-pdf-ncr-40-y-controles-obligatorios)
8. [Excel y herramientas de trabajo](#8-excel-y-herramientas-de-trabajo)
   * [8.1 Estructura de los libros maestros corporativos](#81-estructura-de-los-libros-maestros-corporativos)
   * [8.2 Macros VBA auditadas y brecha manual detectada](#82-macros-vba-auditadas-y-brecha-manual-detectada)
   * [8.3 Fórmulas críticas, controles y errores frecuentes de formato](#83-fórmulas-críticas-controles-y-errores-frecuentes-de-formato)
   * [8.4 Dependencias entre SAP, Excel, correos y distribución](#84-dependencias-entre-sap-excel-correos-y-distribución)
9. [ACR / Receiving Closure Assistant (Herramienta personal de apoyo)](#9-acr--receiving-closure-assistant-herramienta-personal-de-apoyo)
   * [9.1 Objetivo y problemas operativos que resuelve](#91-objetivo-y-problemas-operativos-que-resuelve)
   * [9.2 Las tres fuentes de conciliación y reglas de negocio en código](#92-las-tres-fuentes-de-conciliación-y-reglas-de-negocio-en-código)
   * [9.3 Comparativa de ediciones y herramientas personales relacionadas](#93-comparativa-de-ediciones-y-herramientas-personales-relacionadas)
   * [9.4 Limitaciones conocidas de ACR (KNOWN_LIMITATIONS.md)](#94-limitaciones-conocidas-de-acr-known_limitationsmd)
10. [Catálogo de incidencias y resolución de problemas](#10-catálogo-de-incidencias-y-resolución-de-problemas)
11. [Glosario operativo y técnico](#11-glosario-operativo-y-técnico)
12. [Pendientes de investigación (PENDIENTE DE VALIDACIÓN)](#12-pendientes-de-investigación-pendiente-de-validación)
13. [Índice de referencias](#13-índice-de-referencias)
    * [13.1 Fuente A — Apuntes, documentación personal y plantillas operativas (Google Drive)](#131-fuente-a--apuntes-documentación-personal-y-plantillas-operativas-google-drive)
    * [13.2 Fuente B — Repositorio GitHub (3-way-inventory-reconciliation)](#132-fuente-b--repositorio-github-3-way-inventory-reconciliation)
    * [13.3 Fuente C — Documentación técnica oficial SAP](#133-fuente-c--documentación-técnica-oficial-sap)
14. [Informe de cobertura documental](#14-informe-de-cobertura-documental)
    * [14.1 Fuentes examinadas y alcance real de inspección](#141-fuentes-examinadas-y-alcance-real-de-inspección)
    * [14.2 Documentación reutilizada y procedimientos consolidados vs. reconstruidos](#142-documentación-reutilizada-y-procedimientos-consolidados-vs-reconstruidos)
    * [14.3 Matriz de contradicciones encontradas](#143-matriz-de-contradicciones-encontradas)
    * [14.4 Información pendiente de validar, áreas de investigación y limitaciones](#144-información-pendiente-de-validar-áreas-de-investigación-y-limitaciones)

---

## Índice de Figuras y Diagramas de Flujo (14 Diagramas)

| Figura | Título del diagrama operativo | Ubicación |
| :--- | :--- | :--- |
| **Figura 1** | Ciclo de vida integral de una importación (6 etapas y compuertas 3-Way) | Sección 2.2 |
| **Figura 2** | Flujo de apertura, inspección física de 16 puntos, marchamo, fotos 25–100% y RADAR (SOP-IMP-01) | Sección 3 (SOP-IMP-01) |
| **Figura 3** | Flujo de separación de bultos y Hojas de Alisto / Acondicionamiento (SOP-IMP-01B) | Sección 3 (SOP-IMP-01B) |
| **Figura 4** | Flujo de consultas de pre-recepción en SAP GUI (SOP-IMP-02) | Sección 3 (SOP-IMP-02) |
| **Figura 5** | Flujo sistémico SAP S/4HANA + Embedded EWM — Ingreso en C001 (SOP-IMP-03) | Sección 3 (SOP-IMP-03) |
| **Figura 6** | Flujo de montaje a ciegas, descarga física y Control de Calidad (SOP-IMP-04) | Sección 3 (SOP-IMP-04) |
| **Figura 7** | Flujo de conciliación 3-Way, CIERRE RECEP y expediente físico (SOP-IMP-05) | Sección 3 (SOP-IMP-05) |
| **Figura 8** | Flujo de gestión de BTS (sobrantes/revueltos), Outlet y Transversales RTE (SOP-IMP-05B) | Sección 3 (SOP-IMP-05B) |
| **Figura 9** | Flujo de esquemas de particiones A/B/C, resurtibles y Stock Físico EWM (SOP-IMP-05C) | Sección 3 (SOP-IMP-05C) |
| **Figura 10** | Flujo de cierre de despacho a tiendas — Mov 641 y Checklist 11 docs (SOP-IMP-06) | Sección 3 (SOP-IMP-06) |
| **Figura 11** | Mapa de movimientos SAP (MM-IM), atajos RFUI (427 / 522) y ajustes 711 / 712 | Sección 4.4 |
| **Figura 12** | Arquitectura de los tres niveles numéricos (Bultos, Prepacks y Unidades) | Sección 5.1 |
| **Figura 13** | Árbol de decisión ante diferencias físicas (5 compuertas previas a NCR) | Sección 5.6 |
| **Figura 14** | Flujo completo de Notas de Crédito NCR 40... — PACK AC03, RFUI 427–522, Q3 y ME21N (SOP-NCR-01) | Sección 7.1 |

---

## 1. Introducción y alcance

### 1.1 Objetivo del documento

Este documento constituye un manual personal de referencia operativa y técnica que consolida, contrasta y organiza el conocimiento recopilado hasta el 30 de noviembre de 2026 (v1.5, incorporando los 68 folios operativos y validación de pantallas SAP GUI) sobre los procesos de recepción de importaciones, control de inventarios, control de calidad en muelle, gestión documental en Excel/RADAR, reclamaciones a proveedores (Notas de Crédito) y operaciones en SAP ERP / EWM en el Centro de Distribución (CEDI) C001 de Tiendas Ekono / Importadora Almacema, S.A. (Costa Rica).

Su propósito exclusivo es servir como base de consulta confiable para comprender, ejecutar, estudiar y auditar los procedimientos diarios con mayor autonomía. No constituye una política corporativa oficial, no sustituye las directrices de Jefatura de Inventarios o Protección de Activos y no propone proyectos de transformación empresarial ni desarrollo de nuevas aplicaciones.

### 1.2 Alcance de los procesos

El manual abarca el ciclo completo de una importación desde la preparación previa a la descarga hasta el cierre administrativo de recepción y su transición hacia el cierre de despacho a tiendas:

* **Pre-recepción y documentación aduanera:** Identificación del contenedor (`IMP-XXX`), revisión del DUA/DUCA, facturas de proveedor (`41...`), órdenes de compra (`43...`), Packing List y seguimiento en RADAR.
* **Operaciones en SAP GUI y EWM:** Consultas masivas (`ME80FN`, `SE16N`, `MB51`, `MM60`, `VKP2`), mantenimiento de atributos en el Monitor de Almacén (`/SCWM/MON`), creación de ubicaciones virtuales (`Z970`), entregas entrantes (`VL31N`), embalaje de unidades de manipulación (HU), tareas de almacén (`CLARIFICACION`) y movimientos en radiofrecuencia (`RFUI`).
* **Recepción física y Control de Calidad:** Descarga en muelle (`ZDescarga` / `CONTROL DATA`), conteo de bultos enteros y complementos, validación de curvas y prepacks (`PRK`), montaje a ciegas y clasificación de discrepancias (faltantes, sobrantes, averías y revueltos).
* **Conciliación, esquemas y cierres:** Llenado de la plantilla maestra (`CIERRE RECEP`, `Bultos`, `DATOS GENERALES`, `PORTADA`), esquemas de distribución (`A001`, `A004`, `Alisto`, `Especial`), armado del expediente físico de 7 documentos y enlace con `CIERRE DESP` (`Mov 641`).
* **Reclamaciones y Notas de Crédito (NCR):** Criterios de validación, reglas financieras, estructura del documento `40...` y puntos pendientes de validación en `ME21N`.
* **Herramientas personales de apoyo:** Documentación separada y claramente diferenciada del repositorio personal ACR / Receiving Closure Assistant y sus utilidades complementarias (ALMACEMA Control Diario y RADAR Audit & Ledger).

### 1.3 Fuentes consultadas

La consolidación se realizó mediante revisión cruzada de tres grupos de fuentes independientes:

| Categoría | Fuentes específicas examinadas | Rol en este manual |
| :--- | :--- | :--- |
| **Fuente A (Apuntes, plantillas y contexto personal)** | `BorradorRecepcion.txt`, `Borrador de procedimientos operativos.txt`, `Plantilla Ingreso Recepcion.docx`, `SOP - Procedimientos Operativos Conciliacion 3-Way.docx`, `ACR_Propuesta_Tecnica_Operativa_ES.docx`, `Propuesta_ReconcileAI_Caso_Negocio.docx`, `_.Context`, `LogOLD.txt`, bitácoras de `Control_Diario_Operaciones`, libro `RADAR 13 NOV 2026.xlsx`, plantillas reales anonimizadas (IMP-200, IMP-219, IMP-207 NCR, hojas de Control de Calidad, distribuciones a tiendas, PDFs de NCR y apuntes manuscritos OCR). | Evidencia directa de la operación diaria observada, formatos reales de Excel, nomenclaturas locales y dudas registradas durante el aprendizaje. |
| **Fuente B (Repositorio GitHub de ACR)** | `3-way-inventory-reconciliation` (rama `main`): `README.md`, `docs/README.md`, `docs/SOP_RECEPCION_SAP.md`, `docs/WIKI.md`, `docs/CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`, `docs/AUDITORIA_DESPACHO_MACRO.md` (copia en Drive), `docs/RELEASE_NOTES_DEMO.md` (copia en Drive), `docs/quality/KNOWN_LIMITATIONS.md`, `web/README.md`, y código fuente C# (`TransactionEntry.cs`, `DiscrepancyClassifier.cs`, `QuantityEngine.cs`, `OperationalSafetyPolicy.cs`, `DefaultSapCatalog.cs`). | Referencia de reglas de negocio implementadas en la herramienta personal, hallazgos forenses de macros VBA y detección de contradicciones entre código y documentación. |
| **Fuente C (Documentación técnica oficial SAP)** | SAP Help Portal y SAP Community para `ME80FN`, `ME21N/ME22N/ME23N`, `VL31N`, `/SCWM/MON`, `/SCWM/PRDI`, `/SCWM/RFUI` (incluyendo acceso rápido `522`), `VKP2`, tablas `EINA/MAST/STPO` y clases de movimiento `101`, `102`, `501`, `522` y `641`. | Contextualización técnica estándar para contrastar observaciones locales, identificar errores tipográficos y aclarar comportamientos del ERP/EWM. |

### 1.4 Limitaciones y reglas de privacidad

* **Versión del backend SAP y visibilidad en Sistema → Status:** El entorno fue validado el 24/11/2026 como SAP S/4HANA (SAP Retail + Embedded EWM) bajo SAP GUI 7.70 (SID PRO). Debido al perfil de usuario final restringido, la ventana `Sistema → Status` únicamente muestra el bloque *Datos de repository* (sin visibilidad de componentes `S4CORE` ni nivel exacto de Release/Support Package); la confirmación técnica se respaldó mediante evidencia funcional directa en producción (Sección 4.1).
* **Acceso parcial al repositorio GitHub:** Por restricciones de carga intermitente en GitHub durante la inspección, varios archivos secundarios de `docs/` (como `architecture/`, `ui/`, `e2e/`, `ai/` y `README.es.md`) no pudieron abrirse directamente. El detalle exacto de archivos revisados y no revisados figura en la Sección 14 (Informe de cobertura documental).
* **Privacidad y anonimización:** Conforme al carácter personal y seguro del documento, se omiten nombres de terceros colaboradores, cédulas, teléfonos, correos personales/corporativos de terceros, datos bancarios y costos comerciales sensibles. Todos los ejemplos numéricos y códigos de contenedor o pedido que ilustran secuencias utilizan valores anonimizados o de muestra (`IMP-XXX`, `430000XXXX`, `410000XXXX`, `400000XXXX`).

### 1.5 Interpretación de los niveles de validación

Cada procedimiento, parámetro y regla crítica de este manual lleva una etiqueta de confianza que refleja su grado real de verificación:

| Nivel de validación | Significado operativo | Criterio de asignación |
| :--- | :--- | :--- |
| **Validado en operación** | Observado o ejecutado directamente en el entorno real de trabajo. | Respaldado por ejecución directa en SAP GUI, plantillas cerradas reales (`IMP-*.xlsm`) o registros diarios (`LogOLD.txt`, `Control_Diario`). |
| **Corroborado** | Respaldado por dos o más fuentes independientes consistentes entre sí. | Coincide entre apuntes originales, plantillas operativas, documentación de GitHub y/o referencias técnicas oficiales. |
| **Documentado** | Aparece registrado en notas, borradores o guías internas, pero su ejecución completa no ha sido confirmada de forma independiente. | Presente en `BorradorRecepcion.txt`, `SOP_RECEPCION_SAP.md` o `_.Context` sin verificación de campo cerrada. |
| **Referencia técnica** | Respaldado por documentación oficial externa de SAP (SAP Help Portal / SAP Community). | Comportamiento estándar de SAP ERP/S/4HANA/EWM; no garantiza parametrización idéntica en Ekono hasta validarse localmente. |
| **Pendiente de validación** | Existen dudas, pasos incompletos, contradicciones entre fuentes o falta de confirmación en el sistema real. | Se marca explícitamente como `PENDIENTE DE VALIDACIÓN`, indicando qué falta confirmar y con qué fuente verificarlo. |
| **Histórico** | Corresponde a una versión anterior de un procedimiento, plantilla o herramienta que podría haber cambiado. | Se conserva para trazabilidad (por ejemplo, edición Python Legacy de ACR o errores históricos de cálculo de bultos). |

### 1.6 Control de versiones

| Versión | Fecha | Autor | Descripción del cambio |
| :--- | :--- | :--- | :--- |
| **v1.0** | 24/11/2026 | Jostin López | Consolidación inicial integral de Fuentes A, B y C; auditoría cruzada de contradicciones; estandarización de SOPs en 15 secciones e Informe de cobertura documental. |
| **v1.1** | 24/11/2026 | Jostin López | Validación y cierre de PV-01: confirmación del entorno como SAP S/4HANA (SAP Retail + Embedded EWM, SID PRO) en SAP GUI 7.70; actualización de Secciones 1.4, 3 (SOP-IMP-03), 4.1, 4.2, 4.3, 12 y 14.4 con evidencia directa y transacciones confirmadas en el menú de usuario. |
| **v1.2** | 24/11/2026 | Jostin López | Cierre definitivo de PV-03 (flujo completo `/SCWM/RFUI 522` con `YE00` y `Z002`) y PV-05 (HU de 18 dígitos vs. material embalaje `8000018`); cierre parcial de PV-04 (5 atributos fijos y ventana Monitor opcional) y PV-06 (consulta `SE16N → EINA` y aclaración de `ZDescarga` como término Excel); incorporación de relación 1:N de `41...`, contenedores dobles, POs EXCEDENTES, almacén SAP `A001` y entregas parciales de CC solo ALISTO. |
| **v1.3** | 26/11/2026 | Jostin López | Incorporación de movimientos `711` (Baja) y `712` (Alza) en WM/EWM (`/SCWM/DIFF_ANALYZER`) y contraste `701/702`; ampliación NCR (PDF `40...`, conversión CRC→USD, prefijo `44...`); 6 diagramas B&N; tablas procedimentales y rediseño B&N (10 pt / 9 pt). |
| **v1.4** | 28/11/2026 | Jostin López | Estandarización visual en formato de diagramas de flujo secuenciales B&N (300 DPI) para todas las operaciones (11 figuras en total) y sincronización con Guía Rápida Visual v1.4. |
| **v1.5** | 30/11/2026 | Jostin López | Integración estricta de 68 folios operativos manuscritos y capturas reales de SAP GUI: cierre técnico de SOP-NCR-01 (`/SCWM/PACK AC03 8000021` → `/SCWM/RFUI 427` → `/SCWM/RFUI 522` → `NOTAS DE CREDITO` → `/SCWM/MON F2→F1→Q3` → `MM60+BCCR` → `ME21N` Devol. prov. Importac./CIMP/GCP/1000 → PDF + PPT + 2 copias); adición de SOP-IMP-01B (Separación bultos/Alisto), SOP-IMP-05B (BTS/Outlet/RTE) y SOP-IMP-05C (Esquemas A/B/C y Stock Físico 9 cols); inspección 16 puntos, fotos 25–100%, orden de fórmulas de Despacho y 14 diagramas B&N. |

---

## 2. Arquitectura general de operaciones

### 2.1 Visión global de los procesos

La operación de importaciones en el Centro de Distribución C001 (Importadora Almacema, S.A. / Cadena de Tiendas Ekono) funciona como una cadena de control **3-Way (de tres vías)** donde ningún documento aislado tiene autoridad absoluta por sí mismo:

1. **Vía Comercial / Aduanera (Declarado):** Órdenes de Compra (`PO 43...`), Factura de Proveedor / Pedido de Nacionalización (`41...`), DUA/DUCA y Packing List del proveedor.
2. **Vía Física de Muelle (Contado):** Descarga física en andén, conteo de bultos enteros y complementos, verificación de curvas, descripción y precios en Control de Calidad (`ZDescarga` / `CONTROL DATA`).
3. **Vía Sistémica y Contable (ERP / EWM):** Registro en SAP GUI (`VL31N`, Monitor `/SCWM/MON`, embalaje HU, tareas de almacén, `RFUI`, contabilización de entrada `Mov 101/102`) y liquidación final en el libro maestro de cierre (`CIERRE RECEP`) con traslado posterior a tiendas (`CIERRE DESP`, `Mov 641`).

### 2.2 Ciclo de vida de una importación (6 etapas)

El seguimiento operativo documentado estructura el ciclo de vida de cada contenedor (`IMP-XXX` o contenedor dividido `IMP-XXX-1`) en seis etapas secuenciales con puntos de control obligatorios:

> **[Diagrama — Figura 1]: Ciclo de vida integral de una importación (6 etapas y compuertas 3-Way)**
> 1. **Aduana, DUA y RADAR:** Aduana Limón, DUA, PL (unds y dinero), inspección 16 pts, fotos 25–100% y RADAR.
> 2. **Ingreso SAP / EWM:** ME80FN (solo 41), Monitor, Z970, VL31N (18...), PRDI, Status C (×2) y RFUI 522.
> 3. **Montaje y Alisto:** Separación bultos, Hojas de Alisto y montaje a ciegas. Sin CC → NCR = $0.00.
> 4. **Descarga y Calidad:** Conteo muelle (CONTROL DATA), 8 cols visibles, curvas BOM, VKP2 y reparto 4 destinos.
> 5. **Cierre 3-Way y BTS:** Cruce 43/41/Muelle/MB51 101, AS:AT/AW:AY, Exp. 7 docs, BTS → Outlet o NCR (40...).
> 6. **Despacho (Mov 641):** CIERRE DESP (PDV-A/A004-A), 1° Unds · 2° Bultos, Ped. 45, MB51/MB52/MB5T (11 docs).
>
> *Principio de Control 3-Way y Compuertas Inviolables:* Ninguna fuente aislada tiene autoridad absoluta; sin Control de Calidad aprobado NO se cierra recepción; sin salida del último BTS NO se cierra despacho; faltantes/daños reales → NCR 40...; Parte B → Bulto Cero.

### 2.3 Relación entre departamentos, roles y sistemas

| Área / Rol | Responsabilidad principal documentada | Sistemas / documentos clave |
| :--- | :--- | :--- |
| **Compras / Importaciones / Aduanas** | Emisión de PO `43...`, gestión de nacionalización (`41...`), DUA/DUCA, archivo RADAR semanal, coordinación con navieras y agencias aduanales. | SAP (`ME21N/ME22N`), DUA/DUCA, Factura comercial, Packing List, libro RADAR. |
| **Supervisión UPC / Analista de Inventarios (Recepción y Cierres)** | Consultas SAP (`ME80FN`, `SE16N`, `MB51`), ingreso EWM (`VL31N`, Monitor, `RFUI`), montaje a ciegas, conciliación 3-Way, cierre de recepción (`CIERRE RECEP`), cálculo/gestión de NCR y armado del expediente físico de 7 documentos. | SAP GUI / EWM, Plantilla maestra `.xlsm`, `Control_Diario`, herramientas personales de apoyo (ACR, RADAR Audit). |
| **Control de Calidad / Muelle** | Inspección física del contenedor (cabina, marchamo, fotos de descarga), conteo de bultos enteros y complementos, validación de código SAP, curva física, descripción y precio `VKP2`, separación hacia Alisto/A001/A004/Especial. | Formulario `CONTROL DATA` (`Control de calidad.xlsm`), `ZDescarga`, esquemas (`ESQUEMA A001`). |
| **Despacho / Alisto / Acondicionamiento** | Preparación de pedidos hacia tiendas (`45...`), separación de bultos, facturación/traslado (`Mov 641/643`), control de stock en `MB52` y tránsitos `MB5T`, cierre de despacho (`CIERRE DESP`). | SAP (`MB51`, `MB52`, `MB5T`), `CIERRE DESP`, hojas de distribución por tienda. |
| **Jefatura de Inventarios, Control de Inventarios, Protección de Activos y Presidencia** | Revisión, validación y firma de carátulas (`DATOS GENERALES`, `PORTADA`, `CIERRE RECEP`) y aprobación de expedientes de cierre y Notas de Crédito. | Expediente físico impreso (7 documentos en orden reglamentario). |

### 2.4 Diccionario de prefijos y documentos SAP

Los prefijos numéricos permiten identificar el tipo de documento en SAP y en las plantillas de Excel (*Corroborado entre `BorradorRecepcion.txt`, `SOP_RECEPCION_SAP.md`, `SOP-LOG-C001-01` y plantillas reales IMP-200/IMP-219/IMP-207*):

| Prefijo / Formato | Tipo de documento u objeto | Uso operativo en el flujo | Nivel de validación |
| :--- | :--- | :--- | :--- |
| **`43...` (10 dígitos)** | Orden de Compra (PO) | Pedido emitido al proveedor internacional con cantidades y costos unitarios negociados en USD. | Validado en operación |
| **`41...` (10 dígitos)** | Factura de Proveedor / Pedido de Nacionalización | Documento que ampara la mercadería nacionalizada en el contenedor; se usa en `ME80FN` y `VL31N`. La relación Contenedor ↔ `41...` puede ser 1:N (un mismo contenedor puede agrupar múltiples `41...`), y un mismo `41...` puede consolidar múltiples POs `43...`, incluida una PO dedicada a EXCEDENTES. | Validado en operación |
| **`45...`** | Pedido de Tienda / Traslado | Pedidos internos de distribución desde el CEDI hacia las sucursales de Tiendas Ekono. | Corroborado |
| **`40...` (10 dígitos)** | Nota de Crédito (NCR) | Documento de reclamo económico al proveedor por faltantes o mercadería dañada (ej. `400000XXXX`). | Validado en operación |
| **`18...` (9 dígitos)** | Entrega Entrante (Inbound Delivery) | Documento logístico generado al guardar en `VL31N` (ej. `180060XXX`). | Validado en operación |
| **`IMP-XXX` / `IMP-XXX-1` / `IMP-XXX-YYY`** | Código de Importación / Contenedor | Identificador del contenedor: sencillo (`IMP-XXX`), dividido (`IMP-XXX-1`) o doble consolidado (`IMP-XXX-YYY`, archivo `IMP-XXX-YYY.xlsm`). Se usa como ubicación en `Z970`, en *Ident. ext.* de `VL31N` y como `XXX/YYYY` en correos de apertura. | Validado en operación |
| **`8000018`** | Material de Embalaje | Código utilizado exclusivamente como Material de Embalaje en el puesto de trabajo de embalaje (`Ctrl + F3`) para conformar la unidad de manipulación. No corresponde al prefijo de la HU. | Corroborado |
| **`112345678...` (18 dígitos)** | Unidad de Manipulación (HU) | Matrícula real de la Unidad de Manipulación (formato tipo SSCC-18, ej. `11234567800XXXXXXX`), verificada en el 100 % de los ingresos con registro EWM. Contradicción histórica cerrada (PV-05): `8000018` es únicamente el material de embalaje. | Validado en operación |
| **`41XXX` (5 dígitos)** | Documento interno EWM (`docEntregaEwm`) | Número secuencial interno generado en EWM al procesar la entrega entrante (ej. rango `414XX–416XX`), registrado en la bitácora diaria junto con la entrega `18...` y la HU de 18 dígitos. | Validado en operación |
| **`8000021`** | Material de Embalaje (Ajustes / Salidas / NCR) | Validado con capturas en `/SCWM/PACK` (C001 / AC03): material de embalaje usado para crear HU de 18 dígitos en ubicación `AJUSTES <USUARIO>` para segregación de NCR y ajustes/salidas (distinto de `8000018` usado en entregas entrantes PRDI). | Validado en operación |
| **`44...` (10 díg.)** | Documento anulado / referencia auxiliar (NCR) | Observado en apuntes operativos reales de gestión NCR marcado como «nula» (ej. `440000XXXX`) previo a la emisión definitiva del documento `40...`. Conservar referencia en bitácora para evitar duplicidades. | Documentado / Pendiente (clase SAP exacta) |

### 2.5 Dependencias críticas entre procesos

1. **Sin `41...` (Pedido de Nacionalización) no inicia el ingreso EWM:** `ME80FN` y `VL31N` dependen del número `41...` para obtener la lista exacta de materiales y generar la entrega entrante `18...`.
2. **Atributos de almacén antes de ubicar:** Si los materiales no tienen actualizados los atributos en Monitor (`Z1`, `C001`, `ZALB`, `PICK`, `Z001`) y creada la ubicación `IMP-XXX` en `Z970`, las tareas de almacén o movimientos posteriores pueden fallar.
3. **Sin Control de Calidad (`CONTROL DATA`) no existe cierre definitivo:** El montaje a ciegas permite adelantar el armado del libro con datos de SAP, pero bloquea el cierre de recepción y prohíbe emitir NCR hasta recibir el conteo físico validado de muelle.
4. **Cierre de Recepción desbloquea Cierre de Despacho:** La macro `Mueve43` sincroniza filas entre `CIERRE RECEP` y `CIERRE DESP`, dejando aproximadamente el 80% de `CIERRE DESP` vinculado por fórmulas una vez cuadrada la recepción.

---

## 3. Documentación de procesos operativos (SOP)

Todos los procedimientos siguientes siguen una estructura uniforme de 15 puntos. Ningún paso faltante ha sido completado por suposición; las brechas se señalan explícitamente como `PENDIENTE DE VALIDACIÓN`.

---

### SOP-IMP-01: Revisión inicial de documentación aduanera y apertura de importación

1. **Objetivo:** Verificar la integridad documental de una importación entrante y recopilar los identificadores clave antes de ejecutar consultas e ingresos en SAP.
2. **Alcance:** Aplica a toda importación marítima, terrestre o aérea asignada al Centro de Distribución C001.
3. **Cuándo se utiliza:** Al recibir la notificación de arribo/programación del contenedor en RADAR o al recibir la carpeta digital/física de aduanas.
4. **Prerrequisitos:** Acceso a la carpeta de red de importaciones, archivo RADAR vigente y correo electrónico operativo.
5. **Documentos y datos necesarios:** Código de importación (`IMP-XXX`), correo de apertura con tabla estándar de 4 columnas (PO, Contrato, Pedido Nacio, CONT `XXX/YYYY`), DUA o DUCA, Factura comercial del proveedor, Packing List, Carta de Porte / B/L (si aplica), listado de POs (`43...`, incluyendo eventuales POs de EXCEDENTES), Pedido(s) de Nacionalización (`41...`) y estado en RADAR.
6. **Sistemas y transacciones involucrados:** Explorador de carpetas corporativas, Microsoft Excel (RADAR y bitácora de control diario), correo electrónico.
7. **Procedimiento paso a paso:**

> **[Diagrama — Figura 2]: Flujo de apertura, inspección física de 16 puntos, marchamo, fotos 25–100% y RADAR (SOP-IMP-01)**
> 1. RADAR y DUA → 2. Verificar Marchamo → 3. Inspección 16 Pts → 4. Fotos 25%–100% → 5. Hoja de Patrón → 6. Carpetas y 41... → 7. Reglas inviolables de arribo y pre-recepción.

1. Localizar la importación en el archivo RADAR semanal para identificar código `IMP-XXX`, proveedor, país de origen, POs asociadas (`43...`), unidades/bultos declarados y si el embarque está dividido (Parte A / Parte B).
2. Abrir la carpeta del contenedor y verificar la presencia de: DUA/DUCA, Factura(s) del proveedor, Packing List, información de nacionalización (`41...`) y subcarpetas de trabajo (`INFORMACIÓN GENERAL`, `Facturas`, `Z Facturas`, `Control de Calidad`, según estructura local).
3. Revisar el DUA / DUCA confirmando coherencia básica de importador (`IMPORTADORA ALMACEMA, S.A.`), bultos declarados, peso bruto/neto, Incoterm y facturas asociadas. *(Campos obligatorios exactos de auditoría aduanera: `PENDIENTE DE VALIDACIÓN`).*
4. Revisar el checklist de recepción para confirmar el orden documental requerido y registrar el contenedor en el control diario (`Control_Diario_Operaciones`).
5. Confirmar el(los) número(s) de Pedido de Nacionalización (`41...`) y las Órdenes de Compra (`43...`) recibidos en la tabla de apertura (PO / Contrato / Pedido Nacio / CONT). Considerar que la relación Contenedor ↔ `41...` puede ser 1:N (múltiples `41...` en un mismo contenedor) y que un `41...` puede incluir una PO adicional marcada como `EXCEDENTES` para nacionalizar sobrantes autorizados.

8. **Parámetros y valores:** Identificadores `IMP-XXX` (sencillo), `IMP-XXX-1` (dividido), `IMP-XXX-YYY` (doble consolidado) y `XXX/YYYY` en correos de notificación; centro operativo `C001`.
9. **Validaciones:** Verificar que el código `IMP-XXX` coincida en carpeta, RADAR y documentos; confirmar si existen saldos abiertos en otros contenedores (Parte B).
10. **Resultado esperado:** Expediente digital verificado con identificadores `IMP-XXX`, `43...` y `41...` listos para consulta en SAP.
11. **Excepciones y errores frecuentes:**
    * Falta del DUA o del número `41...` al momento del arribo (se marca Etapa 1 como *Pendiente Docs* en el control diario).
    * Contenedores con sufijo dividido (`IMP-XXX-1` / `IMP-XXX-2`) sin referencia cruzada en RADAR.
    * Identificadores `Z Facturas` e `Información General` citados en borradores sin definición formal de contenido exacto (`PENDIENTE DE VALIDACIÓN`).
12. **Riesgos operativos:** Iniciar el ingreso en SAP con un `41...` equivocado o sin detectar una importación dividida puede generar falsos faltantes y reclamos improcedentes.
13. **Evidencias y trazabilidad:** Registro en bitácora diaria con fecha de actualización, lista de POs y estado de Etapa 1.
14. **Nivel de validación:** Documentado / Parcialmente Validado en operación (la validación exacta de campos del DUA y el rol preciso de `Z Facturas` quedan en *Pendiente de validación*).
15. **Referencias:** `BorradorRecepcion.txt` (§1–§2), `Borrador de procedimientos operativos.txt` (§1–§2), `Control_Diario_Operaciones`, `_.Context` (§1.4).

> **INSPECCIÓN FÍSICA OBLIGATORIA DE 16 PUNTOS, MARCHAMO Y EVIDENCIA FOTOGRÁFICA (FOLIOS P-01, P-02, P-13)**
> * **Validación previa a ruptura de marchamo (Aduana de Limón):** Contrastar número y estado físico del marchamo contra la DUA y el Packing List (auditable siempre en dos dimensiones: unidades y dinero). Ningún contenedor debe abrirse sin fotografía legible del marchamo intacto.
> * **Checklist físico de 16 puntos del furgón y unidad:** (1) Cabina · (2) Compartimiento externo con llave · (3) Estado y número de marchamo · (4) Puertas externas · (5) Lateral izquierdo externo · (6) Llantas izquierdas · (7) Chasis y ejes · (8) Parachoques · (9) Tanque de combustible · (10) Ausencia de fuga de líquidos · (11) Lateral derecho externo · (12) Llantas derechas · (13) Llanta de repuesto · (14) Puertas internas y bisagras · (15) Techo y piso internos · (16) Medidas (largo, ancho y altura).
> * **Secuencia fotográfica obligatoria y Hoja de Patrón:** Capturar cabina, laterales, chofer, placa, marchamo intacto y avance progresivo de descarga al 25%, 50%, 75% y 100%; revisar e integrar todas las fotografías en la Hoja de Patrón dentro de la carpeta del contenedor.
> * **Estructura obligatoria de subcarpetas de Recepción (Folios P-04, P-06, P-54):** Crear dos subcarpetas dentro de la carpeta IMP: `1. Información General (IF)` (correo de IMP, nacionalización y Control de Calidad) y `2. Facturas` (copiadas desde la carpeta del cierre según el año).

---

### SOP-IMP-01B: Separación de bultos y Hojas de Alisto / Acondicionamiento

1. **Objetivo:** Estructurar el listado exacto de separación de bultos por tarima para descarga ordenada en muelle y emitir las Hojas de Alisto requeridas por el área de Producción / Acondicionamiento.
2. **Alcance:** Aplica a toda importación previo a la descarga en muelle y a la preparación de alisto de pedidos 45 hacia tiendas.
3. **Cuándo se utiliza:** Antes de iniciar la descarga física del contenedor (Separación de bultos) y al recibir la distribución de pedidos 45 (Hoja de Alisto).
4. **Prerrequisitos:** Facturación / Packing List descargado en carpeta de la importación; distribución de pedidos 45 disponible para Hojas de Alisto.
5. **Sistemas y herramientas:** Microsoft Excel, Word/PDF (`Ctrl+G` / `Ctrl+P`), aplicación interna *Sistema Empaque Sede Distribución* (módulo Importación) y grupos operativos de WhatsApp (Separación de bultos / Producción).
6. **Procedimiento paso a paso:**

> **[Diagrama — Figura 3]: Flujo de separación de bultos y Hojas de Alisto / Acondicionamiento (SOP-IMP-01B)**
> 1. Tomar Facturación → 2. Estructura Excel → 3. Regla Pocos Bultos → 4. Validar y Enviar → 5. Ruta Hoja Alisto → 6. App Empaque → 7. Controles operativos de muelle y acondicionamiento.

| # | Actividad operativa | Ejecución paso a paso y controles |
| :---: | :--- | :--- |
| 1 | **Construir Excel de Separación de Bultos** | Crear libro nuevo tomando los datos del Packing List / Facturación con columnas: Tarimas (al principio), Material proveedor / Item, Descripción, Traducción, Bultos (Carton Nos) y Unidades (Quantity). Usar atajos de Excel para autorrelleno. |
| 2 | **Regla de cantidades pequeñas y cuadre** | Confirmar que la sumatoria de Bultos y Unidades sea 100 % igual al Packing List. Los materiales con pocas cantidades se colocan abajo y NO deben unificarse entre sí. |
| 3 | **Confirmación en muelle y envío a WhatsApp** | Validar el total de bultos con el encargado de muelle. Guardar SIEMPRE respaldo editable (Word/Excel, `Ctrl+G`) y PDF (`Ctrl+P`) con la descripción «Separación de bultos IMP XXX» y enviarlo al grupo de WhatsApp «Separación de bultos». |
| 4 | **Generar Hoja de Alisto y notificar a Producción** | Ubicar la distribución en `Cierres → UPC → Año → Mes → Semana → Carátula` (nota: en Hoja de Alisto, «embalaje» refiere a racks; Alisto = Acondicionamiento). Tomar los pedidos 45 de distribución, pegarlos en Excel, cargarlos en la app interna «Sistema Empaque Sede Distribución» (módulo Importación), esperar carga, tomar pantallazo y enviarlo al grupo de Producción. |

7. **Reglas inviolables y validación:** Cuadre 100 % contra Packing List; no agrupar ítems con pocos bultos; resguardar versión editable y PDF. Nivel: **Validado en operación** (Folios P-03, P-05, P-41, P-48, P-51, P-57).

---

### SOP-IMP-02: Consultas de pre-recepción en SAP GUI (ME80FN, SE16N y MB51)

1. **Objetivo:** Extraer de SAP la lista consolidada de materiales, cantidades ordenadas/nacionalizadas, códigos de proveedor, curvas BOM de prepacks, descripciones, precios de venta y movimientos históricos de ingreso.
2. **Alcance:** Consultas de solo lectura en SAP GUI para poblar la plantilla maestra de cierre (`CIERRE RECEP`) y la hoja `BASE DE DATOS` del formulario de Control de Calidad.
3. **Cuándo se utiliza:** Antes del montaje a ciegas, durante la preparación de Control de Calidad y durante la conciliación de cierre.
4. **Prerrequisitos:** Acceso a SAP GUI con permisos de consulta en `ME80FN`, `SE16N` (o transacciones equivalentes autorizadas), `MM60`, `VKP2` y `MB51`; listado de `43...` y `41...`.
5. **Documentos y datos necesarios:** Números de PO (`43...`), número de Factura / Pedido de Nacionalización (`41...`), código de proveedor (si aplica) y listado de materiales SAP.
6. **Sistemas y transacciones involucrados:** SAP GUI (`ME80FN`, `SE16N` — tablas `EINA`, `MAST`, `STPO`, `MM60`, `VKP2`, `MB51`), Microsoft Excel y opcionalmente Validador SAP de ACR.
7. **Procedimiento paso a paso:**

> **[Diagrama — Figura 4]: Flujo de consultas de pre-recepción en SAP GUI (SOP-IMP-02)**
> 1. ME80FN → 2. SE16N (BOM: MAST/STPO) → 3. Consolidar → 4. MM60 → 5. SE16N → EINA → 6. VKP2 (Solo CC) → 7. MB51 (101–102) → 8. Destino de extracciones y controles de formato.

| # | Consulta / Transacción | Ejecución paso a paso y criterios |
| :---: | :--- | :--- |
| 1 | **Extracción de PO `43...` y Pedido(s) `41...` en `ME80FN`** | Ejecutar `ME80FN`. Dejar *Ctd.máxima aciertos* vacío, mantener *Tipo de documento* en `F` (pedido) y, en *Documento compras*, ingresar el `41...` o abrir la selección múltiple (flecha verde o `Shift + F4`) para pegar masivamente los `43...` o múltiples `41...`. Ejecutar (`F8`). Copiar desde la grilla ALV las 9 columnas hasta `UMP` (Documento compras, Material, Texto breve, Centro [`C001`], Valor neto, Proveedor, Grupo art., Cantidad, UMP). Nota: la salida confirma almacén `Alm.: A001`, moneda `USD`, fechas `DD.MM.YYYY` y separadores en formato europeo (ej. `1.166,40`). |
| 2 | **Cruce de Prepacks y Curvas BOM (`MAST` y `STPO` vía `SE16N`)** | Para materiales comprados en `PRK`, consultar en `SE16N` la tabla `MAST` para vincular el material padre con su número de lista BOM (`STLNR`), y la tabla `STPO` para extraer los materiales componentes (hijos/tallas) y su campo `MENGE` (ratio de curva, p. ej., 1-2-2-1). (En la hoja `BASE DE DATOS` de Control de Calidad se indica: *"Ordenar por lista primero, lista con materiales, material SAP y cantidad"*). |
| 3 | **Consolidación de materiales y variantes sueltas** | Unificar en una sola lista los materiales `UN` y los componentes extraídos de `PRK`. |
| 4 | **Consulta de descripciones en `MM60`** | Ingresar la lista consolidada de materiales en `MM60` para obtener el texto breve oficial del material. |
| 5 | **Consulta de código de proveedor en `SE16N` (`EINA`) [VALIDADO]** | Ingresar la tabla `EINA` en `SE16N` (acceso de solo lectura; *Actual.entradas* deshabilitado). No se filtra por proveedor (`LIFNR`): pegar únicamente la lista masiva de materiales en Selección múltiple del campo `MATNR` y marcar solo 3 casillas en la columna Salida: `MATNR` (Material), `IDNLF` (Nº mat.prov.) y `LMEIN` (UM base). **Buena práctica crítica:** borrar el límite por defecto de `Ctd.máx.aciertos` (500) antes de ejecutar (`F8`) para evitar truncamientos silenciosos en contenedores extensos o materiales con múltiples registros info. |
| 6 | **Consulta de precios de venta en `VKP2` (solo para Control de Calidad)** | Ingresar la lista consolidada en `VKP2` para obtener el precio de venta al público (en CRC) que verifica Control de Calidad en muelle. **Advertencia:** Nunca usar precios `VKP2` como costo para Notas de Crédito. |
| 7 | **Verificación de ingresos contables en `MB51`** | Ejecutar `MB51`, pegar la lista masiva de materiales, ingresar Centro `C001` y Clases de movimiento `101–102`, ejecutar (`F8`) y calcular el balance neto (`Mov 101 − Mov 102`). |

8. **Parámetros y valores:**

| Transacción / Tabla | Campo clave | Valor / Criterio observado |
| :--- | :--- | :--- |
| **`ME80FN`** | Documento compras / Tipo doc. | Tipo doc. `F`, Ctd.máxima aciertos vacío; lista masiva `43...` o uno/varios `41...` (`Shift + F4`); copiar las 9 columnas hasta `UMP` (`Alm.: A001`, `USD`). |
| **`SE16N → EINA`** | `MATNR` (filtro) → `MATNR`, `IDNLF`, `LMEIN` (Salida) | Pegar materiales en `MATNR` sin filtrar `LIFNR`; marcar solo `MATNR`, `IDNLF` y `LMEIN` en Salida; borrar `Ctd.máx.aciertos` (500). |
| **`SE16N → MAST / STPO`** | `MATNR` / `STLNR` | Vínculo BOM y componentes hijos con `MENGE` (ratio de curva). |
| **`MM60`** | Material | Lista consolidada de materiales → obtener descripción breve. |
| **`VKP2`** | Material | Lista consolidada → precio de venta retail (CRC, uso exclusivo CC). |
| **`MB51`** | Centro / Cl. mov. | Centro `C001`; Clases de movimiento `101` a `102`. |

9. **Validaciones:** Confirmar que no existan códigos de material convertidos a notación científica (`1.45E+09`) al pegar en Excel y que los ceros a la izquierda no alteren búsquedas `BUSCARV`.
10. **Resultado esperado:** Tablas limpias de compras (`43`), nacionalización (`41`), curvas BOM, descripciones, códigos de proveedor y movimientos `101/102` listas para la plantilla oficial.
11. **Excepciones y errores frecuentes:**
    * Restricción de permisos en `SE16N` (verificar con `SU53` si el rol no tiene acceso).
    * **Truncamiento silencioso en `SE16N → EINA`:** Al no filtrar por proveedor (`LIFNR`), dejar `Ctd.máx.aciertos` en su valor por defecto (500) corta la consulta al llegar a 500 filas sin advertir que faltan materiales. Dejar el campo vacío antes de pulsar `F8`.
    * Separadores decimales/miles en formato europeo vs. americano al copiar desde ALV.
    * Error tipográfico histórico en notas originales: `MOST` en lugar de `MAST`.
12. **Riesgos operativos:** Copiar menos columnas de las requeridas por las macros (`Format43`, `Mueve41`, `MueveCurva`) provoca errores `#REF!` o desalineación de columnas en `CIERRE RECEP`.
13. **Evidencias y trazabilidad:** Impresión/respaldo de `MB51` (`Mov 101–102`) para el documento #5 del expediente físico de cierre.
14. **Nivel de validación:** **Corroborado** (confirmado en `BASE DE DATOS` de 10+ libros reales de Control de Calidad, `SOP_RECEPCION_SAP.md`, `Plantilla Ingreso Recepcion.docx` y SAP Help Portal).
15. **Referencias:** `BorradorRecepcion.txt`, `SOP_RECEPCION_SAP.md` (§2), `Plantilla Ingreso Recepcion.docx`, hojas `BASE DE DATOS` de `Control de calidad.xlsm`, SAP Community `ME80FN`, SAP Help Portal `VKP2`.

---

### SOP-IMP-03: Ingreso de recepción en SAP / EWM (Monitor, Ubicación, VL31N, Embalaje y RFUI)

1. **Objetivo:** Ejecutar el alta logística completa de un contenedor de importación en SAP / EWM hasta dejar el inventario reflejado en la ubicación virtual de importación (`IMP-XXX`) y listo para notificación operativa.
2. **Alcance:** Aplica al ingreso sistémico de contenedores de importación en el almacén `C001`.
3. **Cuándo se utiliza:** Una vez recibido el número de Pedido de Nacionalización (`41...`) y autorizado el ingreso en sistema.
4. **Prerrequisitos:** Número `41...` verificado, código de importación `IMP-XXX` confirmado y acceso al Monitor EWM (`/SCWM/MON`), `VL31N` y `/SCWM/RFUI`.
5. **Documentos y datos necesarios:** Pedido `41...`, listado masivo de materiales extraído de `ME80FN` y código `IMP-XXX`.
6. **Sistemas y transacciones involucrados:** SAP GUI: `ME80FN`, Monitor EWM (`/SCWM/MON`), `VL31N`, Puesto de Trabajo de Embalaje (`Ctrl + F3`), `/SCWM/PRDI` (o ruta desde Monitor), `/SCWM/RFUI`, `MB51`.
7. **Procedimiento paso a paso:**

> **[Diagrama — Figura 5]: Flujo sistémico SAP S/4HANA + Embedded EWM — Ingreso en C001 (SOP-IMP-03)**
> 1. ME80FN (Solo 41) → 2. /SCWM/MON (Atributos masa) → 3. Ubic. Z970* → 4. VL31N (18...) → 5. /SCWM/PRDI (Embalar 8000018) → 6. Tarea Almacén (CLARIFICACION) → 7. /SCWM/MON (Confi.tarea.alma.fondo / Doble Status C) → 8. /SCWM/RFUI (522 → IMP-XXX) → 9. Verificación final y notificación.

| # | Etapa / Transacción EWM | Ejecución paso a paso y validaciones |
| :---: | :--- | :--- |
| 1 | **Obtener materiales del `41...`** | Ejecutar `ME80FN` (Tipo de documento: `F`, Ctd.máxima aciertos vacío), ingresar el `41...` —o pegar varios mediante selección múltiple si el contenedor agrupa múltiples pedidos `41...`— en *Documento compras*, ejecutar (`F8`) y copiar masivamente todos los códigos de materiales resultantes. |
| 2 | **Ingresar al Monitor de Almacén (`/SCWM/MON`)** | Si el sistema solicita selección inicial, ingresar *N.º de almacén:* `C001` y *Monitor:* `SAP`. |
| 3 | **Actualización masiva de atributos de almacén [VALIDADO]** | Navegar a `Monitor → Datos Maestros Productos → Atributo de Almacén`. Pegar masivamente los materiales en *Número de producto*. En *Opciones Adicionales*, seleccionar *Todos los productos* y ejecutar (`F8`). Seleccionar todas las filas, elegir *Modificar en Masa*, ingresar los 5 parámetros fijos confirmados para todos los ingresos (`Z1 / C001 / ZALB / PICK / Z001`), revisar y guardar. Regresar al menú principal. |
| 4 | **Crear y clasificar ubicación de importación (`IMP-XXX`)** | • *Crear ubicación (referencia para responsabilidades futuras):* N.º de almacén `C001`, Ubicación `IMP-XXX`. En el menú de usuario figura `/SCWM/LS01` (Crear ubicación). Nota de alcance: el rol operativo actual se enfoca en cierres de recepción; la secuencia exacta en pantalla queda documentada como referencia preventiva.<br>• *Clasificación de ubicación:* Transacción `/SCWM/SBST` (presente en menú/favoritos), N.º de almacén `C001`, Tipo de almacén `Z970`, Actividad en blanco → Ejecutar (`F8`) y revisar visualización.<br>• *Actualización de campo de verificación (referencia preventiva):* Transacción `/SCWM/LX45` (presente en menú de usuario), N.º de almacén `C001`, Tipo de almacén `Z970` → Ejecutar (`F8`). Confirmar en uso futuro si modifica datos o solo valida. |
| 5 | **Crear Entrega Entrante (`VL31N`)** | Ejecutar `VL31N` (en notas antiguas escrito erróneamente como `VL3IN`). En el campo *Pedido*, ingresar el número `41...` y ejecutar (`F8`). Ingresar al *Detalle de cabecera* (`F8`), ir a la pestaña *Gestión 2*, llenar el campo *Ident. ext.* con `IMP-XXX` y Grabar. Copiar el número de entrega entrante generado (prefijo `18...`, 9 dígitos). |
| 6 | **Actualizar entrega y acceder a Embalaje** | Abrir la actualización de entrega entrante (`/SCWM/PRDI` o ruta equivalente), buscar en *Entrega / Ejecución logística* pegando el número `18...` y ejecutar (`F8`). Desde el menú auxiliar seleccionar `Entrega Entrante → Funciones Siguientes → Embalar` (atajo `Ctrl + F3`) para abrir el Puesto de Trabajo *Embalar para Entrante*. |
| 7 | **Embalar materiales en HU** | En *Material Embalaje*, ingresar `8000018`. Arrastrar los materiales hacia la unidad de manipulación generada hasta verificar que las cantidades fuera de la unidad queden estrictamente en `0`. Grabar y anotar el número de HU generado (siempre una matrícula de 18 dígitos en rango `112345678...`; conservar siempre como Texto para evitar notación científica). |
| 8 | **Crear Tarea de Almacén hacia `CLARIFICACION`** | Desde el menú auxiliar elegir `Entrega Entrante → Funciones Siguientes → Tarea Almacén`. Ir a `Unidades de Manipulación → Valores de propuesta`, establecer ubicación destino `CLARIFICACION`, seleccionar *Crear Tarea de Almacén*, validar la advertencia de movimiento, seleccionar *Crear + Grabar*. Regresar a la sección de documentos y copiar el número de documento/tarea generado. |
| 9 | **Confirmar tarea en segundo plano desde Monitor** | Ir a `Monitor → Entrada → Documentos → Entrega Entrante`, ejecutar (`F8`), localizar la entrega y en la ventana inferior (*Tarea Almacén*) elegir `Otros métodos → Confi.tarea.alma.fondo`. Refrescar para verificar el cambio de estado y pasar a `/SCWM/RFUI`. *(Aclaración validada: mantener abierta esta ventana del Monitor no es un requisito técnico de SAP, sino una conveniencia opcional para evitar abrir otra pestaña si se requiere consultar el Monitor nuevamente).* |
| 10 | **Ejecutar traslado ad hoc en `/SCWM/RFUI` (opción `522`) [VALIDADO]** | Abrir `/SCWM/RFUI` e ingresar *Nº almacén:* `C001`, el recurso de usuario asignado (`<RECURSO_USUARIO>`) y *TermEstán.:* `YE00`. Digitar el atajo de menú `522` (`05-02-02 Create Adhoc HU WT` — no corresponde a la clase de movimiento MM-IM 522). Ingresar `ID` (HU de 18 dígitos) y `ClProc: Y999` (Razón en blanco) y pulsar `Enter`. El sistema bloquea `ClProc`, auto-completa `UbicProc` (ubicación origen, `CLARIFICACION` en un ingreso nuevo) y `TipUMp: Z002`, y habilita `UbicDest` y `UMpDes`. Digitar `UbicDest: IMP-XXX`, confirmar la misma HU de 18 dígitos en `UMpDes` y pulsar `Enter`: la casilla gris de verificación a la derecha se rellena automáticamente y confirma el traslado. |
| 11 | **Verificar stock físico y movimientos** | Consultar `Monitor → Stock Físico → Verificar Materiales en Ubicación de Importación` filtrando por `IMP-XXX` para confirmar presencia de los materiales. Luego ejecutar `MB51` (Centro `C001`, clases `101–102`, lista masiva de materiales) para confirmar la contabilización del ingreso. |
| 12 | **Notificar ingreso listo** | Enviar el mensaje estándar al canal operativo: *"Buenos días/Buenas tardes, Se informa que el ingreso a nivel de sistema del Contenedor XXX, quedo listo."* (omitiendo el prefijo `IMP-`). |

> **CONTROLES CRÍTICOS VALIDADOS EN INGRESOS EWM (FOLIOS P-07 A P-11, P-31 A P-36)**
> * **Exclusividad de Pedidos `41...`:** En ingresos a sistema se trabajan únicamente los Pedidos de Nacionalización `41...` (nunca PO `43...`).
> * **Reinicio de entrega en `/SCWM/PRDI` y doble Status C:** Después de embalar en cero (material `8000018` en ingresos; `8000021` es exclusivo de ajustes/salidas/NCR en `/SCWM/PACK`), salir completamente y volver a entrar a la entrega en `PRDI` antes de crear la tarea de almacén. Confirmar doble Status «C» en Monitor antes del aviso final.
> * **Nota de trazabilidad sobre material de embalaje:** El folio manuscrito P-33 anota «18000018 (4 ceros)», mientras que la operación productiva confirmada utiliza `8000018` para ingresos en `PRDI` y `8000021` para HU de ajustes/NCR en `/SCWM/PACK AC03`.

8. **Parámetros y valores:**

| Paso | Campo SAP | Valor observado | Validación |
| :--- | :--- | :--- | :--- |
| Monitor | N.º de almacén / Monitor | `C001` / `SAP` | Documentado |
| Atributos (masa) | Ind. tipo proceso / Entrada stock / Área almacén / Control salida / Grupo descarga | `Z1` / `C001` / `ZALB` / `PICK` / `Z001` | Validado en operación |
| Ubicación | Tipo almacén / Ubicación | `Z970` / `IMP-XXX` | Corroborado |
| `VL31N` | Gestión 2 → Ident. ext. | `IMP-XXX` → genera entrega `18...` | Validado en operación |
| Embalaje | Material Embalaje | Material `8000018` → genera HU de 18 dígitos (`112345678...`); cantidades externas en `0` | Validado en operación |
| Tarea Almacén | Ubicación destino | `CLARIFICACION` | Documentado |
| RFUI | Almacén / TermEstán. / Menú / ClProc / TipUMp / UbicDest / UMpDes | `C001` / `YE00` / `522` / `Y999` / `Z002` / `IMP-XXX` / HU 18 díg. (`Enter` auto-llena campo gris) | Validado en operación |

9. **Validaciones:** Cantidades externas a la HU en `0` antes de grabar; stock visible en ubicación `IMP-XXX` en Monitor; registro neto `101 − 102` en `MB51` coherente con el pedido `41...`.
10. **Resultado esperado:** Entrega `18...`, tarea EWM y HU (18 dígitos) creadas y confirmadas; stock en ubicación `IMP-XXX`; notificación enviada y registrada en bitácora diaria.
11. **Excepciones y errores frecuentes:**
    * Digitar `VL3IN` (con letra I) en lugar de `VL31N` (con número 1) devuelve transacción inexistente.
    * Notación científica al pegar la HU de 18 dígitos en Excel/Google Sheets (`1.12346E+17`), destruyendo los últimos dígitos.
    * Advertencia de movimiento al crear la tarea hacia `CLARIFICACION` (criterio exacto de validación: `PENDIENTE DE VALIDACIÓN`).
12. **Riesgos operativos:** Dejar materiales sin embalar fuera de la HU o no confirmar la tarea en segundo plano bloquea la recepción física en muelle y descuadra `MB51`.
13. **Evidencias y trazabilidad:** Registro en `Control_Diario_Operaciones` de `entregaVl31n` (`18...`), `docEntregaEwm`, `hu` (18 dígitos como texto) y hora de notificación.
14. **Nivel de validación:** **Validado en operación** en la secuencia principal (`ME80FN` → Monitor [atributos fijos] → `VL31N` → Embalaje [`8000018` / HU 18 dígitos] → `CLARIFICACION` → `Confi.tarea.alma.fondo` → `/SCWM/RFUI 522` [`YE00` / `Y999` / `Z002` / `IMP-XXX`]). Los pasos de creación/verificación de ubicación en `Z970` (`/SCWM/LS01`, `/SCWM/SBST`, `/SCWM/LX45`) se mantienen como referencia preventiva fuera del rol diario de cierres; queda pendiente únicamente el manejo excepcional de remanentes `> 0` fuera de la HU.
15. **Referencias:** `BorradorRecepcion.txt`, `Borrador de procedimientos operativos.txt` (§6–§14), `Plantilla Ingreso Recepcion.docx`, `SOP-LOG-C001-01` (§4), `LogOLD.txt`, SAP Help Portal Inbound Scenarios, SAP Help Portal Ad Hoc RFUI 522.

---

### SOP-IMP-04: Descarga física, montaje a ciegas y Control de Calidad (ZDescarga)

1. **Objetivo:** Coordinar el montaje preliminar de la plantilla de cierre (montaje a ciegas) y recibir, interpretar y validar el conteo físico de muelle emitido por Control de Calidad (`CONTROL DATA` / `ZDescarga`).
2. **Alcance:** Cubre desde la inspección inicial del contenedor en andén hasta la recepción del archivo `.xlsm` de Control de Calidad con conteos de bultos, unidades, averías y observaciones.
3. **Cuándo se utiliza:** Durante y después del ingreso en SAP (SOP-IMP-03), mientras el contenedor espera o ejecuta descarga física en muelle.
4. **Prerrequisitos:** Contenedor ingresado en sistema (SOP-IMP-03), plantilla maestra de cierre creada y disponibilidad de documentos del proveedor.
5. **Documentos y datos necesarios:** Packing List del proveedor, archivo `Control de calidad.xlsm` (hojas `CONTROL DATA` y `BASE DE DATOS`), registros fotográficos de inspección de cabina/marchamo/descarga (según apuntes de campo).
6. **Sistemas y transacciones involucrados:** Microsoft Excel (`Control de calidad.xlsm` y plantilla maestra de cierre). *Aclaración validada:* `ZDescarga` corresponde a un término operativo en Excel (tira de descarga de muelle en `CIERRE RECEP` y `Bultos`), no a una transacción `/nZDescarga` confirmada en SAP.
7. **Procedimiento paso a paso:**

> **[Diagrama — Figura 6]: Flujo de montaje a ciegas, descarga física y Control de Calidad (SOP-IMP-04)**
> 1. Montaje a Ciegas → 2. Macro CC (BD) → 3. Conteo Muelle → 4. Reparto 4 Destinos → 5. Formato 8 Cols → 6. Auditoría Analista → 7. Reglas bloqueantes de Control de Calidad.

1. **Montaje a ciegas (si aún no existe archivo final de Control de Calidad):** Poblar la plantilla de cierre (`IMP-XXX.xlsm`) utilizando únicamente los datos de SAP (`43...`, `41...`, curvas BOM) y el Packing List del proveedor. Registrar el contenedor en estado *Pausa sin Control Calidad* (`PAUSA_SIN_CONTROL_CALIDAD`). *Caso parcial verificado:* incluso si muelle remite datos preliminares únicamente de `ALISTO` (pendiente Control de Calidad final), el contenedor debe mantenerse en pausa sin cerrar ni emitir NCR hasta recibir el conteo integral de todos los almacenes.
2. **Inspección de arribo y descarga en muelle (rol de muelle/CC):** Según apuntes manuscritos de campo (`IMG_20261123_134017/22`), verificar inspección de cabina, marchamo (estado y número), puertas, laterales, llantas, techo/piso internos y registro fotográfico de avance de descarga (25%, 50%, 75%, 100%). *(Estándar oficial de fotografías obligatorias: `PENDIENTE DE VALIDACIÓN`).*
3. **Verificación de calidad por material (`CONTROL DATA`):** Control de Calidad verifica por cada línea: Material SAP (`C` = correcto / `X` = diferencia), Curva sistema vs. curva física, Descripción, Precio `VKP2` (`C` o `X` / `s/p` sin precio), y destino de reparto (`ALISTO`, `A001`, `A004`, `Especial`).
4. **Conteo físico de bultos y unidades:** Registrar `Bultos Enteros × Unidades por Bulto Completo + Bultos Complementos × Unidades Bultos Complementos = Total de Bultos y Total de Unidades`, calculando la diferencia contra el documento nacionalizado y anotando observaciones (ej. `MENOS 36`, `MAS 24`, `18 SOBRANTE PALLET ...`, `MAS 1PK`).
5. **Recepción y revisión del archivo CC por Analista de Inventarios:** Verificar que las columnas no se hayan desplazado por inserción de *Tarima*, que se tome la columna `TOTAL DE UNIDADES` (suma de `ALISTO + A001 + A004 + Especial`, nunca un solo almacén) y que no se mezclen bultos, prepacks y unidades sueltas.

8. **Parámetros y valores:** En la bitácora diaria, umbrales de envejecimiento para contenedores en *Pausa sin Control Calidad*: `7–14 días` (alerta preventiva) y `>14 días` (alerta crítica). *(Nota: la referencia histórica de `DefaultSapCatalog.cs` a `/nZDescarga` con campos Contenedor/Andén/Cuadrilla no ha sido observada en SAP productivo).*
9. **Validaciones:** Suma de columnas de reparto igual a `TOTAL DE UNIDADES`; verificación de que `Total Bultos = Enteros + Complementos`; revisión de líneas marcadas con `X` en descripción, precio o material SAP.
10. **Resultado esperado:** Libro `Control de calidad.xlsm` completo y validado, listo para cruzar contra `CIERRE RECEP`.
11. **Excepciones y errores frecuentes:**
    * Inserción de columna *Tarima* o *MASTER PACK / INER PACK* en `CONTROL DATA` que desplaza fórmulas `BUSCARV` manuales.
    * Omisión de columna *Bultos Complementos* en ciertos formatos (caso documentado `IMP-207`).
    * Confusión de `ALISTO` (parcial) con el total físico real cuando parte del contenedor va a `A001` o `A004`.
12. **Riesgos operativos:** Cerrar una recepción durante montaje a ciegas sin conteo físico real genera reclamos falsos; omitir stock enviado a `A004` (resurtido) crea faltantes ficticios.
13. **Evidencias y trazabilidad:** Archivo `Control de calidad.xlsm` archivado en la carpeta de la importación y actualización de Etapa 3 y Etapa 4 en el control diario.
14. **Nivel de validación:** **Validado en operación** (estructura real verificada en más de 10 libros `Control de calidad.xlsm`, bitácoras activas y aclaración de `ZDescarga` como término Excel; únicamente el estándar oficial fotográfico de descarga permanece en *Pendiente de validación*).
15. **Referencias:** Libros `Control de calidad.xlsm` (IMP-325, IMP-248, IMP-226, IMP-198, IMP-218, IMP-207, IMP-89, IMP-83), `WIKI.md` (§5), `DefaultSapCatalog.cs`, `_.Context` (§1.5), apuntes manuscritos OCR (`IMG_20261123_134017/22`).

> **REGLAS DE VISIBILIDAD DE COLUMNAS EN CONTROL DE CALIDAD (FOLIOS P-13, P-14, P-24)**
> * **8 columnas obligatorias visibles al entregar/imprimir:** Tarimas · Materiales · Categoría · Descripción · Bultos enteros · Empaque (Unidades por bultos complementos) · Total de bultos · Total de unidades.
> * **Columnas a ocultar y pestañas ocultas:** Ocultar *Observaciones*, *PRK* y *Diferencias* si no presentan datos; hacer siempre clic derecho en las pestañas al finalizar para confirmar que no queden hojas ocultas sin revisar. Subtotalizar materiales duplicados en `ME80FN` antes de poblar `BASE DE DATOS`.

---

### SOP-IMP-05: Conciliación 3-Way, cierre de recepción (CIERRE RECEP) y expediente físico

1. **Objetivo:** Conciliar comercial, física y sistémicamente el contenedor recibido, cuadrar las columnas de muelle y empaque en la plantilla maestra (`CIERRE RECEP` y `Bultos`) y conformar el expediente físico reglamentario para Presidencia.
2. **Alcance:** Fase 1 del libro maestro corporativo (Recepción y Cierres — `Mov 101`), responsabilidad exclusiva de Supervisión UPC / Analista de Recepción.
3. **Cuándo se utiliza:** Una vez aprobado el libro de Control de Calidad (SOP-IMP-04) y verificado el ingreso en `MB51` (`Mov 101–102`).
4. **Prerrequisitos:** Plantilla maestra montada con macros (`Format43`, `Mueve41`, `MueveCurva`, `Mueve51`), archivo de Control de Calidad aprobado, Packing List y reporte `MB51`.
5. **Documentos y datos necesarios:** Libro maestro `IMP-XXX.xlsm`, libro `Control de calidad.xlsm`, Packing List, DUA, respaldo `MB51` (`Mov 101–102`) y, si aplica, respaldo de Nota de Crédito (`40...`).
6. **Sistemas y transacciones involucrados:** Microsoft Excel (plantilla oficial `.xlsm` con macros VBA), SAP (`MB51`, `ME80FN`, `ME23N`) y opcionalmente ACR como herramienta personal de pre-validación.
7. **Procedimiento paso a paso:**

> **[Diagrama — Figura 7]: Flujo de conciliación 3-Way, CIERRE RECEP y expediente físico (SOP-IMP-05)**
> 1. Tabla Auxiliar CC → 2. BUSCARV (AS:AY) → 3. Clasificar Dif. → 4. MB51 y RADAR → 5. Validar Fórmulas → 6. Expediente 7 Docs → 7. Decisión de cierre y trazabilidad (Fase 1 — Mov 101).

1. **Cruce de cantidades 3-Way:** Contrastar por cada fila de material (desde fila 13 en `CIERRE RECEP`): `CANTIDAD PEDIDO 43` (Col F), `CANTIDAD PEDIDO 41` (Col G), `RECIBIDO REAL & FISICO` (Col H), `CANTIDAD INGRESO MOV-101` (Col I / BF), conteo de muelle (`CONTROL DATA`) y Packing List.
2. **Completar tiras de muelle y Packing List:** Poblar las columnas que las macros corporativas dejan vacías: Tira 1 (`AS:AT`) = Total Bultos Descarga y Cantidad de Unidades en Bultos (`ZDESCARGA`), y Tira 2 (`AW:AY`) = Bultos según Packing List, Cantidad Unidades y Empaque.
3. **Aplicar Regla del Bulto Cero:** Para líneas con 0 unidades recibidas o correspondientes a entregas diferidas (Parte B, Parte C), asignar `0` en `AS`, `AT`, `AW`, `AX` y `AY` (nunca asignar 1 bulto fantasma).
4. **Clasificar discrepancias (Regla Cardinal):** Registrar separadamente `REVUELTO SALIENDO` (J), `REVUELTO ENTRANDO` (L), `FALTANTE` (N), `DAÑADO` (O), `SOBRANTE` (P) y `MOV 501 EN TIENDA` (Q). Nunca netear faltantes de un material con sobrantes de otro.
5. **Verificar integridad de fórmulas:** Confirmar que la Columna H conserve `=+G-J-N-O+L+P+Q`, la Columna AU calcule `=+AT-H`, la Columna AZ calcule `=+AX-H`, y los encabezados `B5` (Bultos teóricos `=AW_total`), `B6` (Bultos recibidos `=AS_total`) y `B7` (`=+B6-B5`) estén intactos. Verificar que la hoja `Bultos` refleje los enlaces 1 a 1 con `CIERRE RECEP`.
6. **Verificar hojas resumen:** Revisar `PORTADA`, `DATOS GENERALES` (incluyendo indicadores de Parte B/C, stock en almacén 01/02 y firmas requeridas) y `PARA N.C RECEP.` (`$0.00 / LIMPIO` si no hay reclamo, o liquidación detallada si procede NCR).
7. **Armar el expediente físico impreso (orden estricto de 7 documentos):** Imprimir y archivar en carpeta física según la tabla de la Sección 6.4 (1. Portada de proveedor, 2. Datos Generales, 3. Carátula de cierre para Presidencia, 4. Nota de crédito SAP / formulario `PARA N.C RECEP.`, 5. Respaldo `MB51` ingreso pedido 41 Mov 101, 6. Lista de empaque de bultos y unidades en Excel, 7. DUA).
8. **Entrega y actualización de estado:** Entregar expediente para revisión y firma (Supervisión UPC → Control de Inventarios → Protección de Activos / Presidencia) y marcar Etapa 5 como cerrada en el control diario.

8. **Parámetros y valores:** Centro `C001`; rango de datos `CIERRE RECEP` desde fila 13; columnas críticas `F`, `G`, `H`, `I`, `J..Q`, `AS:AU`, `AW:AZ`, `BB:BF`.
9. **Validaciones:** Diferencia en `AU` y `AZ` igual a `0` para líneas cuadradas; balance neto `MB51` (`101 − 102`) igual a unidades ingresadas; sin errores `#REF!` ni `#N/A` en `DATOS GENERALES` o `PORTADA`.
10. **Resultado esperado:** Libro oficial `IMP-XXX.xlsm` cuadrado con macros intactas y expediente físico completo de 7 documentos entregado para aprobación.
11. **Excepciones y errores frecuentes:**
    * Errores `#REF!` en `PORTADA` (campo Proveedor) o filas vacías no depuradas (observado en `IMP-219.xlsm` y `IMP-225.xlsm`).
    * Fórmulas `=SUM(AS13:AS...)` que devuelven `0` cuando las celdas contienen expresiones compuestas de texto como `39*60 1*78`.
    * Variación de plantilla: algunos expedientes antiguos (`IMP-207 NCR.xlsm`) muestran un checklist de 5 líneas en lugar de 7.
12. **Riesgos operativos:** Sobrescribir fórmulas en Col H o AU con valores fijos oculta diferencias reales; omitir la revisión de Parte B genera reclamos duplicados.
13. **Evidencias y trazabilidad:** Carpeta física firmada + archivo `IMP-XXX.xlsm` cerrado + respaldo PDF de `MB51` y NCR (si aplica).
14. **Nivel de validación:** **Validado en operación** (confirmado en expedientes reales `IMP-200.xlsm`, `IMP-219.xlsm`, `IMP-207 NCR.xlsm`, `IMP-248.xlsm`, `SOP-LOG-C001-01` y `CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`).
15. **Referencias:** `SOP-LOG-C001-01`, `SOP_RECEPCION_SAP.md` (§5), `CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`, `WIKI.md` (§4 Paso 5 y 6), libros `IMP-200.xlsm` e `IMP-219.xlsm`.

> **REGLAS BLOQUEANTES Y ARMADO FÍSICO DE RECEPCIÓN (FOLIOS P-14 A P-16, P-21 A P-25)**
> * **Regla bloqueante:** «Sin Control de Calidad NO se puede trabajar recepción» (mantener en *Pausa sin CC*). Reunir siempre los 4 documentos de cuadre: DUA (verificada con 6 documentos y 2 firmas), Packing List, Control de Calidad y RADAR.
> * **Tabla auxiliar `BUSCARV` (rango 0):** Crear hoja auxiliar desde el libro de Control de Calidad (Material, Total Bultos, Total Unidades, Empaque) para poblar `ZDescarga` y `Packing List` con `BUSCARV (0)`; si no hay diferencias, copiar `ZDescarga` hacia `Packing List` y traer únicamente Empaque.
> * **Armado físico con DUA:** Engrapar/adjuntar el Control de Calidad junto con el DUA ANTES del Packing List; entregar el resto del expediente (Carátula de Recepción, Checklist, Bultos y captura `MB51 101–102` filtro `41`) en orden reglamentario.

---

### SOP-IMP-05B: Gestión de BTS (sobrantes y revueltos), Outlet y Transversales (RTE)

1. **Objetivo:** Gestionar y liquidar todo saldo BTS (sobrante, revuelto, curva/color incorrecto o unidades sueltas de PRK) hasta su salida física hacia tienda/Outlet, destrabando tareas 8000 y ajustes `MB5T` para liberar el cierre.
2. **Alcance y definiciones clave:**
   * **BTS:** reporte exclusivo de sobrantes, revueltos y saldos de Prepacks (PRK); nunca incluye faltantes ni dañados (esos van por NCR `40...`).
   * **Rezagado:** mercadería extraviada temporalmente que luego puede aparecer.
   * **Transversal (RTE):** solicitud de stock a almacenes cuando Ecommerce no tiene existencia.
3. **Procedimiento paso a paso:**

> **[Diagrama — Figura 8]: Flujo de gestión de BTS (sobrantes/revueltos), Outlet y Transversales RTE (SOP-IMP-05B)**
> 1. Detectar BTS → 2. Fotos y Destino → 3. Compuerta Cierre → 4. Destrabe 8000 → 5. Stockcheck y Cola → 6. MB5T Uno por Uno → 7. Reglas clave de BTS, Rezagado y Transversales (RTE).

| # | Etapa / Transacción | Ejecución paso a paso y reglas críticas |
| :---: | :--- | :--- |
| 1 | **Clasificación BTS e integridad del PRK** | Acondicionamiento levanta el listado físico de BTS (sobrantes, revueltos, curva/color mal o unidades sueltas) y Alisto revisa respetando siempre la integridad del Prepack (PRK). |
| 2 | **Evidencia fotográfica y compuerta de cierre** | Enviar fotografías y listado de los BTS al encargado de Distribución para asignar tienda destino o envío a Outlet. **COMPUERTA OBLIGATORIA:** el cierre del contenedor NO sale hasta que se haya despachado físicamente el último BTS. |
| 3 | **Destrabe de pedidos 45 Outlet y Tareas 8000** | En pedidos 45 hacia Outlet (8000 Tareas Almacén / 8000 Embalar), revisar confirmaciones hacia Zona Intermedia. Si aparece una línea amarilla sin confirmar (sin Status C), abrir *Tuerquita → Confirmar tarea de almacén en primer plano/fondo* y verificar la leyenda. |
| 4 | **Stockcheck masivo y Cola de mensajes** | Pegar masivamente todos los materiales involucrados en `/SCWM/ERP_STOCKCHECK` para liberar bloqueos de proceso y auditar `/SCWM/MON → Herramientas → Cola de mensajes` (ordenado por fechas). |
| 5 | **Ajustes individuales `MB5T` / Inventario y RTE** | Para ajustes de tránsito en pedido 8000, consultar `MB5T` para identificar cada material y procesarlo estrictamente **UNO POR UNO** (no admite carga masiva). En `Inventario → Create` usar el ícono de hojita (posición nueva) por cada línea registrando `Ctd UMA = Cantidad`. |

4. **Nivel de validación:** **Validado en operación** (Folios P-13, P-26, P-27, P-28, P-52, P-53, P-56).

---

### SOP-IMP-05C: Esquemas de particiones (A/B/C), resurtibles y Stock Físico EWM

1. **Objetivo:** Construir el archivo de Esquema para contenedores despachados en múltiples partes (ej. `IMP-200 B/C`) o mercadería resurtible (`A001/A004`), integrando existencias reales de Stock Físico desde `/SCWM/MON` y curvas padres desde `MAST`.
2. **Procedimiento paso a paso:**

> **[Diagrama — Figura 9]: Flujo de esquemas de particiones A/B/C, resurtibles y Stock Físico EWM (SOP-IMP-05C)**
> 1. Carpetas Parte → 2. Destapar Hojas → 3. Distribución → 4. Stock Físico EWM → 5. Limpiar a 9 Cols → 6. Shift+F11 y MAST → 7. Las 9 columnas obligatorias de Stock Físico y regla anti-confusión.

| # | Actividad / Transacción | Ejecución paso a paso y controles |
| :---: | :--- | :--- |
| 1 | **Árbol de carpetas de Esquemas y Partes** | Ir a `Cierres → UPC → Año → Mes → Importaciones → IMP`. Si ya existe, copiarla al mes actual; si no, copiar machote de «Documentos iniciales» y renombrar. En Distribución crear subcarpeta de la parte (A, B o C) y guardar el correo de distribución. En Esquemas crear carpeta y copiar el machote. |
| 2 | **Pestañas ocultas y filas ocultas de distribución** | Hacer clic derecho en pestañas del machote para mostrar las hojas ocultas: «Esquemas», «Ingreso A001 Partes» e «Ingreso A001 Resurtibles». Llenar encabezado (Fecha, Semana, `IMP-XXX-B`). Abrir el Excel de distribución del correo, **MOSTRAR FILAS OCULTAS**, copiar Material y Texto Breve (`Shift+Ctrl+Flecha abajo`), convertir a número en la macro, filtrar PRKs y marcarlos con color distinto. |
| 3 | **Exportar Stock Físico desde `/SCWM/MON`** | Con los códigos padres ingresar a `/SCWM/MON → Stock → Stock físico → Revisar documento`. Seleccionar Productos, totalizar con el botón de dos cubos (rojo/anaranjado) y exportar como Hoja de cálculo en una carpeta temporal («de eliminar»). |
| 4 | **Limpiar a las 9 columnas obligatorias** | Abrir el Excel exportado, eliminar «UMP sup.» y eliminar TODO desde «Denominación de tipo» hacia la derecha, conservando exactamente 9 columnas: `Almacén · Documento · Producto · Ubicación · Unidad manipulación · Descripción · Ctd · UM · Tipo stock`. |
| 5 | **Pegar (`Shift+F11`) y cruzar padres en `MAST`** | Copiar la tabla limpia y pegarla en una nueva pestaña del Esquema (`Shift+F11`). Borrar el archivo temporal del disco. Finalmente consultar los padres masivamente en `SE16N → MAST` (reloj → reloj) para traer Lista de Materiales + Material. |

3. **Regla anti-confusión y validación:** Las hojas `ESQUEMA / ALISTO` nunca deben confundirse con pestañas `PARTE X` de conteo de recepción. Nivel: **Validado en operación** (Folios P-58 a P-62; cierra parte sustancial de PV-08).

---

### SOP-IMP-06: Transición a cierre de despacho (CIERRE DESP, Mov 641)

1. **Objetivo:** Documentar la interfaz técnica entre el Cierre de Recepción (Fase 1) y el Cierre de Despacho a Tiendas (Fase 2) dentro del libro maestro corporativo.
2. **Alcance:** Referencia informativa y de control para comprender cómo los datos de recepción alimentan la hoja `CIERRE DESP`; la ejecución operativa del despacho pertenece al rol de Despacho.
3. **Cuándo se utiliza:** Al finalizar el Cierre de Recepción (SOP-IMP-05) y desbloquear la Etapa 6 en el control diario.
4. **Prerrequisitos:** Hoja `CIERRE RECEP` cuadrada y depurada mediante las macros `Mueve43` y `Mueve51`.
5. **Documentos y datos necesarios:** Hoja `CIERRE DESP`, reporte `MB51` (`Mov 641–642`), reportes `MB52`, `MB5T` (tránsitos), respaldo EWM, lista de pedidos `45...` de distribución y `STOCKCHECK`.
6. **Sistemas y transacciones involucrados:** SAP (`MB51`, `MB52`, `MB5T`, EWM), Microsoft Excel (`CIERRE DESP`, `PARA N.C DESP`, `STOCK CONTROL DE INVENTARIO`, `Check list DESPACHO`).
7. **Procedimiento paso a paso (flujo documentado por análisis forense de macros):**

> **[Diagrama — Figura 10]: Flujo de cierre de despacho a tiendas — Mov 641 y Checklist 11 docs (SOP-IMP-06)**
> 1. Carpeta y Limpieza → 2. Particiones Dist. → 3. Fórmulas (1° Unds, 2° Bultos) → 4. Pestañas 641 / 45 → 5. Capturas SAP Word → 6. Checklist 11 Docs → 7. Reglas críticas de despacho (Fase 2 — Mov 641).

1. Al depurar filas sobrantes en `CIERRE RECEP`, la macro `Mueve43` elimina en paralelo las mismas filas en `CIERRE DESP`, manteniendo alineación fila por fila.
2. La macro `Mueve51` separa el reporte `MB51` en la hoja `ERASER` en dos bloques: `101–102` (recepción → Col BF de `CIERRE RECEP`) y `641–642` (despacho → Col U de `CIERRE RECEP`, enlazada a Col AB de `CIERRE DESP`).
3. La Zona A de `CIERRE DESP` hereda ~80% de los datos desde `CIERRE RECEP` (PO, proveedor, categoría, bultos/unidades muelle y PL, material, curva, Qty Variante y facturado `Mov 641`).
4. El equipo de Despacho completa la Zona B (Cols K a AJ): cantidad distribuida, particiones, fecha de despacho, inventario `MB52`, inconsistencias de alisto (Q a W), saldos en Partes B/C/D (AE), stock resurtido (AF), unidades en proceso de facturar `Mov 643` (AG) y revisión final de stock (AI).
5. Se completa el `Check list DESPACHO Ekono` (documentos físicos y digitales marcados `X` o `DIG` en `IMP-200.xlsm`).

8. **Parámetros y valores:** Clases de movimiento `641` (salida por traslado/facturado), `642` (anulación de `641`), `643` (unidades en proceso de facturar según plantilla); pedidos de tienda prefijo `45...`.
9. **Validaciones:** `DIFERENCIA MOV 101 VRS MOV 641` (`AC = AB − J`) explicada por saldos en Partes B/C/D (`AE`), stock en reserva (`AF`) y unidades en proceso (`AG`).
10. **Resultado esperado:** Inventario recibido completamente conciliado contra salidas a tiendas y saldos remanentes en almacenes.
11. **Excepciones y errores frecuentes:** Contenedores cerrados en Recepción (*Cuadrado*) que permanecen en estado *Bloqueado por Recepción* en el control diario por falta de actualización de estado de Etapa 6.
12. **Riesgos operativos:** Eliminar filas manualmente en `CIERRE RECEP` sin usar la macro o sin replicar en `CIERRE DESP` rompe las referencias cruzadas entre ambas hojas.
13. **Evidencias y trazabilidad:** `Check list DESPACHO` completo (incluyendo respaldos digitales `MB5T`, EWM, `MB52`, pedidos `45...` y `STOCKCHECK`).
14. **Nivel de validación:** **Corroborado en estructura de plantilla / Pendiente de validación operativa** (las fórmulas y estructura de `CIERRE DESP` están verificadas en `AUDITORIA_DESPACHO_MACRO.md` y `IMP-200.xlsm`, pero la ejecución en vivo corresponde al área de Despacho).
15. **Referencias:** `AUDITORIA_DESPACHO_MACRO.md`, `SOP-LOG-C001-01` (§1), `IMP-200.xlsm` (`Check list DESPACHO Ekono`), `_.Context` (§1.5).

> **DETALLE OPERATIVO DE CIERRE DE DESPACHO: FÓRMULAS, CAPTURAS Y CHECKLIST 11 DOCS (FOLIOS P-06, P-17 A P-19, P-39, P-40, P-45, P-47)**
> * **Preparación y particiones:** Copiar la carpeta de la IMP desde Recepción hacia Despacho (respetando año), eliminar filas en cero en la macro y agregar 3 columnas junto a Cantidad Distribuida: `PDV-A · A004-A · Cantidad Distribuida`. Si en el correo de distribución no figura almacén destino, todo corresponde a `PDV` (tiendas).
> * **Orden matemático obligatorio (Pegado especial `Shift+Ctrl+V`):** Calcular SIEMPRE **1° Unidades = Cantidad Distribuida × Curva** y **2° Bultos = Unidades ÷ Empaque**. Incluir «Material destino» solo cuando hubo cambio de PRK. Crear pestañas «641-A» y «Ped 45-A» convirtiendo columnas numéricas.
> * **Compilado Word y Checklist oficial de 11 documentos:** Pegar como imagen en Word: SAP 641 (`MB51`), `MB5T` Tránsitos, `MB52` cuadro blanco limpio (doble clic al layout, totalizando Inspección de Calidad y Stock Bloqueado), EWM sin remanentes, Stockcheck y distribución 45. Orden 11 docs: (1) Carátula Presidencia `[X]`, (2) NCR SAP `[N/A]`, (3) Respaldo 641 `[X]`, (4) Lista empaque Excel `[X]`, (5) Portada/NCR previas `[DIG]`, (6) Stock almacenes Excel `[DIG]`, (7) `MB5T` `[DIG]`, (8) EWM `[DIG]`, (9) `MB52` cuadro blanco `[DIG]`, (10) Pedidos 45 `[DIG]`, (11) Stockcheck `[DIG]`.

---

## 4. Manual SAP / EWM

### 4.1 Versión de SAP, arquitectura confirmada y entorno GUI

**VALIDADO — Versión y arquitectura del entorno SAP (24/11/2026):** Se confirma que el entorno operativo corresponde a **SAP S/4HANA (SAP Retail + Embedded EWM)**, accedido mediante **SAP GUI for Windows (SAP Logon 770)** en interfaz clásica de escritorio en español, sin Fiori y con perfil de usuario final restringido (sin acceso a `SPRO` ni al detalle de componentes de software en `Sistema → Status`). Con esta verificación quedan respaldadas las referencias registradas en las notas y catálogos personales (`SOP_RECEPCION_SAP.md`, `DefaultSapCatalog.cs`, `_.Context`).

**Perfil técnico confirmado**
* **Servidor / Backend:** SAP S/4HANA (conexión `S4/H Produccion`).
* **SID / Instancia / Host:** `PRO` / `00` / `172.16.5.39`.
* **Módulos activos confirmados:** SAP Retail + Embedded EWM (integrados en la misma instancia ERP).
* **Cliente de acceso:** SAP GUI 7.70 clásico de escritorio en español.
* **Nivel de acceso y restricciones:** Usuario final restringido; en `Sistema → Status` solo se visualiza el bloque *Datos de repository* (`SESSION_MANAGER` / `SAPLSMTR_NAVIGATION`), sin visibilidad de componentes `S4CORE` ni acceso a `SPRO` o `XK01`.

**Evidencia técnica de validación (24/11/2026)**
* **Confirmación de SAP S/4HANA:** Al ejecutar la transacción `MB1A`, el sistema cancela la operación con el mensaje *«Transacción MB1A obsoleta (ver nota 2210569)»*. La Nota SAP 2210569 corresponde a la simplificación de gestión de inventarios exclusiva de S/4HANA, donde `MIGO` sustituye las transacciones clásicas `MB*` (bloqueo inexistente en ECC 6.0).
* **Confirmación de Embedded EWM:** En SAP Logon 770 existe una única entrada productiva (`PRO`) desde la cual conviven y se ejecutan transacciones estándar de ERP/MM/SD (`ME23N`, `MB51`, `MB52`, `MB5T`, `VL31N`, `SE16N`) junto con todo el conjunto de transacciones de EWM (`/SCWM/MON`, `/SCWM/PRDI`, `/SCWM/PRDO`, `/SCWM/ADPROD`, `/SCWM/ADHU`, `/SCWM/PACK`, `/SCWM/RFUI`, `/SCWM/ERP_STOCKCHECK`, `/SCWM/DIFF_ANALYZER`), descartando una arquitectura de EWM descentralizado.
* **Confirmación de SAP Retail y desarrollos locales:** El menú de usuario incluye transacciones exclusivas de SAP Retail (`VKP2`, `MM42`, `MM43`, `WA01`, `WA02`, `WA08`, `WA09`) junto con desarrollos propios (`ZEWM01`, `ZEWM02`, `ZMM_REPORTE_DIST`, `ZMM009`, `ZSD_IMPRESION_ENTREG`, `ZPRECIOS`).

### 4.2 Catálogo consolidado de transacciones SAP / EWM

| Transacción | Módulo / Tipo | Función operativa en Tiendas Ekono (C001) | Nivel de validación |
| :--- | :--- | :--- | :--- |
| **`ME80FN`** | MM-PUR (Estándar) | Evaluación general de documentos de compra (Tipo doc.: `F`, Ctd.máxima aciertos vacío). Consulta masiva de POs `43...` y uno o varios Pedidos de Nacionalización `41...` (`Shift + F4`). Se copian las 9 columnas hasta `UMP` (muestra `Alm.: A001`, `USD` y formato numérico europeo). | Validado en operación |
| **`ME21N`** | MM-PUR (Estándar) | Creación de pedido de devolución para Nota de Crédito (`40...`) — **VALIDADO EN OPERACIÓN:** seleccionar primero «Devol. prov. Importac.», proveedor (1), Org. Compras `CIMP`, Grupo compras `GCP` (de `MM60`), Sociedad `1000`, Texto bilingüe + `INVOICE`, Almacén `A001`, Centro `C001`, Condiciones = `MM60 ÷ TC compra más bajo BCCR` (2 dec.). Grabar 1 sola vez. | Validado en operación |
| **`ME22N`** | MM-PUR (Estándar) | Modificación de pedidos de compra (por ejemplo, ajuste o ampliación de PO por sobrantes autorizados por Compras). | Documentado / Referencia técnica |
| **`ME23N`** | MM-PUR (Estándar) | Visualización de un pedido de compra (`43...`) para revisar historial de pedido, tolerancias de entrega y precios unitarios netos. | Corroborado |
| **`SE16N`** | Basis / Consulta (Estándar) | Visualizador general de tablas (solo lectura; *Actual.entradas* deshabilitado). Usada para `EINA` (filtro únicamente en `MATNR`, sin `LIFNR`; salida marcada en `MATNR`, `IDNLF` y `LMEIN`; borrar `Ctd.máx.aciertos` 500), `MAST` y `STPO`. | Validado en operación |
| **`MB51`** | MM-IM (Estándar) | Listado de documentos de material. Filtrado por Centro `C001` y clases de movimiento `101–102` (recepción) o `641–642` (despacho). Respaldo obligatorio #5 del expediente físico. | Validado en operación |
| **`MB52`** | MM-IM (Estándar) | Visualización de stocks en almacén. Referenciada en `CIERRE DESP` (Col N) y en el Checklist de Despacho para validar existencias remanentes. | Corroborado |
| **`MB5T`** | MM-IM (Estándar) | Stocks en tránsito entre centros/tiendas. Referenciada en el Checklist de Despacho (Respaldo SAP `MB5T` Tránsitos). | Corroborado |
| **`MIGO`** | MM-IM (Estándar) | Movimientos de mercancía (`A01` Entrada de mercancías, `A04` Visualizar documento material — reemplaza a `MB03` y `MB1A` en S/4HANA; obsolescencia de `MB1A` confirmada en PRO mediante Nota SAP 2210569). | Referencia técnica / Documentado |
| **`VL31N`** | LE-SHP / EWM (Estándar) | Creación de Entrega Entrante (`18...`) a partir del pedido `41...`, registrando `IMP-XXX` en `Gestión 2 → Ident. ext.`. (Escrita erróneamente como `VL3IN` en borradores antiguos). | Validado en operación |
| **`/SCWM/MON`** | SAP EWM (Estándar) | Monitor de Gestión de Almacén (`C001` / `SAP`). Usado para: atributos masivos, confirmación en fondo (doble Status C), verificación y exportación de Stock Físico (9 cols para Esquemas), Cola de mensajes (Outlet/BTS) y Modificar clase de stock (`F1→Q3` o `F2→F1→Q3` para NCR). | Validado en operación |
| **`/SCWM/PRDI`** | SAP EWM (Estándar) | Actualizar Entrega Entrante en EWM (búsqueda por entrega `18...`, acceso a embalaje `Ctrl + F3` y creación de tareas de almacén hacia `CLARIFICACION`). | Corroborado / Referencia técnica |
| **`/SCWM/RFUI`** | SAP EWM (Estándar) | Interfaz móvil de Radiofrecuencia (`C001`, TermEstán.: `YE00`). Dos atajos validados: (1) `427` = extracción/reembalaje parcial de producto desde `UMpOr` (HU del IMP) hacia HU destino (`8000021`) para NCR; (2) `522` = traslado Ad Hoc de HU (`05-02-02`, ClProc `Y999`, TipUMp `Z002`) hacia `IMP-XXX` (ingresos) o `NOTAS DE CREDITO` (NCR). | Validado en operación |
| **`MM60`** | MM / Retail (Estándar) | Índice / listado de materiales. Usada en Control de Calidad (descripciones masivas) y en SOP-NCR-01 (Material + Centro `C001` → obtener Categoría/GCP y Precio base CRC para dividir entre TC compra más bajo BCCR). | Validado en operación |
| **`VKP2`** | SAP Retail (Estándar) | Visualizar precios de venta al público (en CRC). Usada en paso 6 de `BASE DE DATOS` para validación de etiquetas/precios en Control de Calidad. Prohibido usar como costo de NCR. | Validado en operación |
| **`ZDescarga`** | Término operativo Excel (no confirmado en SAP) | Aclarado en operación: etiqueta utilizada en Excel (`CIERRE RECEP` / `Bultos`) para los conteos de descarga en muelle. No se ha observado como transacción `/nZDescarga` en SAP productivo (referencia heredada de `DefaultSapCatalog.cs`). | Aclarado (término Excel) |
| **`Z Facturas`** | Custom Z / Reporte | Citada en `BorradorRecepcion.txt` dentro de Cierres Recepción sin confirmación de si es transacción Z de SAP, carpeta o archivo Excel. | Pendiente de validación |
| **`/SCWM/PACK`** | SAP EWM (Estándar) | Puesto de trabajo: Embalar general (`C001` / Puesto `AC03` / UM `1` → `F8`). Usada en SOP-NCR-01 para crear la HU de 18 dígitos (Mat. embalaje `8000021`) bajo ubicación `AJUSTES <USUARIO>` antes de ejecutar `/SCWM/RFUI 427`. | Validado en operación |
| **`/SCWM/ERP_STOCKCHECK`** | SAP EWM (Estándar) | Comparación niveles stock ERP (confirmada en menú PRO). Se pegan materiales masivamente para destrabar procesos en gestión de Outlet/BTS y respaldo de Despacho. | Validado en operación |
| **`/SCWM/DIFF_ANALYZER`** | SAP EWM (Estándar) | Analizador de Diferencias de Almacén en Embedded EWM (confirmado en menú PRO). Revisa y liquida diferencias de inventario hacia ERP contabilizando `711` (Baja) y `712` (Alza). | Corroborado (menú PRO) / Referencia técnica |
| **`/SCWM/PI_CREATE` · `/SCWM/PI_COUNT`** | SAP EWM (Estándar) | Creación de documentos de inventario físico y registro de conteos en Embedded EWM (confirmadas en menú PRO). Alimentan las diferencias analizadas en `/SCWM/DIFF_ANALYZER`. | Corroborado (menú PRO) / Referencia técnica |

*Transacciones adicionales confirmadas en el menú/favoritos de SAP S/4HANA (PRO, validación 24/11/2026):* ERP/Retail (`MM42`, `MM43`, `MMBE`, `ME2N`, `MD04`, `MR51`, `VL03N`, `VL10A`, `VL10B`, `VL32N`, `VL33N`, `WA01`, `WA02`, `WA08`, `WA09`); Embedded EWM (`/SCWM/PRDO`, `/SCWM/PACK`, `/SCWM/LS01`, `/SCWM/LS02`, `/SCWM/LS03`, `/SCWM/LS10`, `/SCWM/LS11`, `/SCWM/SBST`, `/SCWM/LX45`, `/SCWM/MAT1`, `/SCWM/ADPROD`, `/SCWM/ADHU`, `/SCWM/POST`, `/SCWM/ADGI`, `/SCWM/TU`, `/SCWM/ERP_STOCKCHECK`, `/SCWM/DIFF_ANALYZER`, `/SCWM/PI_CREATE`, `/SCWM/PI_COUNT`, `/SCWM/DCONS`); desarrollos Z (`ZEWM01`, `ZEWM02`, `ZMM009`, `ZMM_REPORTE_DIST`, `ZSD_IMPRESION_ENTREG`, `ZPRECIOS`).

*(Otras transacciones referenciadas exclusivamente en el catálogo de apoyo de ACR `DefaultSapCatalog.cs` como referencia S/4HANA y aún no confirmadas en el menú/ejecución diaria de Ekono: `ME2M`, `ME2L`, `ME13`, `ME1M`, `MB5S`, `CS03`, `VL06I`, `VL06O`, `MIR4`, `BP`, `SU53`.)*

### 4.3 Tablas y estructuras de datos SAP

| Tabla SAP | Nombre técnico estándar | Campos clave utilizados | Función operativa en el flujo | Nivel de validación |
| :--- | :--- | :--- | :--- | :--- |
| **`EINA`** | Registro Info de Compras — Datos generales | `MATNR` (Material SAP — filtro y salida), `IDNLF` (Nº mat.prov. — salida), `LMEIN` (UM base — salida). `LIFNR` no se filtra en práctica. | Cruzar el código de estilo del proveedor internacional y la unidad de medida base con el material SAP (paso 5 de `BASE DE DATOS`). Borrar `Ctd.máx.aciertos` (500) antes de ejecutar para evitar truncamientos. | Validado en operación |
| **`MAST`** | Enlace Material a Lista de Materiales (BOM) | `MATNR` (Prepack padre), `WERKS` (Centro), `STLNR` (Número de lista BOM) | Vincular un código padre de Prepack (PRK) con su número de lista de materiales. (Escrita como `MOST` en borrador antiguo). | Corroborado |
| **`STPO`** | Posiciones de Lista de Materiales (BOM Items) | `STLNR` (Lista BOM), `IDNRK` (Material componente/hijo), `MENGE` (Cantidad/ratio de curva) | Obtener los materiales hijos (tallas/colores) que componen un prepack y su proporción exacta de curva (ej. 1-2-2-1). | Corroborado |
| **`EKKO` / `EKPO`** | Cabecera y Posiciones de Documento de Compras | `EBELN` (N.º pedido), `MATNR`, `WERKS`, `MENGE` | Referenciadas en `DefaultSapCatalog.cs` y documentación SAP como tablas subyacentes de `ME80FN` y `ME23N`. | Referencia técnica |
| **`MATDOC`** | Documento de Material (S/4HANA) | `MBLNR`, `BWART`, `WERKS`, `MATNR`, `MENGE` | Tabla unificada de documentos de material en SAP S/4HANA (confirmado en PRO; sustituye el almacenamiento físico de `MKPF/MSEG` de ECC; `MB51` consulta sobre ella). | Referencia técnica |

### 4.4 Clases de movimiento (incluyendo RFUI 427 / 522 y 711 / 712 de baja y alza de inventario)

**Regla de precisión:** No deben atribuirse significados operativos a un código numérico de movimiento sin confirmar su módulo (MM-IM vs. EWM RFUI).

| Código | Módulo / Contexto | Significado técnico estándar (SAP Help Portal) | Uso observado o documentado en Ekono | Nivel de validación |
| :--- | :--- | :--- | :--- | :--- |
| **`101`** | MM-IM (`MIGO` / `MB51`) | Entrada de mercancías para pedido de compra en stock de libre utilización. | Contabilización del ingreso del contenedor (Pedido `41...`) en Centro `C001`. Base del Cierre de Recepción (`CIERRE RECEP` Col I y BF). | Validado en operación |
| **`102`** | MM-IM (`MIGO` / `MB51`) | Anulación / reversa de entrada de mercancías (`101`). | Se consulta en rango `101–102` en `MB51` para obtener el ingreso neto (`101 − 102`) y detectar anulaciones o correcciones. | Validado en operación |
| **`103` / `105`** | MM-IM (`MB51`) | Entrada en stock bloqueado EM (`103`) y liberación a stock libre (`105`). | Mencionados únicamente en `DefaultSapCatalog.cs` de ACR; sin evidencia directa en plantillas de Ekono. | Referencia técnica / Pendiente |
| **`501`** | MM-IM (`MIGO` / `MB51`) | Entrada de mercancías sin pedido de compra en stock de libre utilización. | Presente en `CIERRE RECEP` Col Q (`UNIDADES CON MOV 501 EN TIENDA`) y `SOP_RECEPCION_SAP.md` como ingreso directo sin pedido en tienda o almacén. | Corroborado |
| **`522`** | SAP EWM (`/SCWM/RFUI`) vs. MM-IM | **Hallazgo crítico:** En SAP EWM `/SCWM/RFUI`, `522` es el código de atajo de menú para `05 Internal Process → 02 Adhoc WT Creation → 02 Create Adhoc HU WT` (campos: HU origen, clase de proceso de almacén, ubicación destino). En MM-IM, `522` es una anulación de entrada de producción/WIP sin relación con importaciones. | Confirmado directamente en producción (PV-03 cerrado): en `/SCWM/RFUI` (`C001`, TermEstán.: `YE00`), la opción `522` abre `05-02-02`. Se digita `ID` (HU 18 díg.) + `ClProc: Y999` → `Enter` (auto-llena `UbicProc` y `TipUMp: Z002`) → `UbicDest: IMP-XXX` + `UMpDes` → `Enter` (casilla gris se completa automáticamente). Sin relación con MM-IM 522. | Validado en operación |
| **`641`** | MM-IM / SD (`MB51`) | Salida de mercancías hacia stock en tránsito para pedido de traslado en dos pasos (entre centros/tiendas). | Mercancía despachada/facturada hacia tiendas Ekono (`CIERRE RECEP` Col U y `CIERRE DESP` Col AB). | Validado en operación |
| **`642`** | MM-IM (`MB51`) | Anulación de salida por traslado (`641`). | Consultada junto con `641` (`641–642`) por la macro `Mueve51` en `ERASER` para obtener el despacho neto. | Corroborado |
| **`643`** | MM-IM / Traslados | Salida de mercancías para traslado intersociedades (estándar SAP). | Etiquetada en `CIERRE RECEP` Col Z y `CIERRE DESP` Col AG como `UNIDADES EN PROCESO DE FACTURAR (643)`. Confirmar si en Ekono corresponde a traslado intersociedades o en proceso de facturación (`PENDIENTE DE VALIDACIÓN`). | Documentado / Pendiente de validación |
| **`427` (RFUI)** | SAP EWM (`/SCWM/RFUI`) | Atajo de menú RFUI para extracción / reembalaje parcial de producto desde una HU origen hacia otra HU destino. | **VALIDADO EN OPERACIÓN (SOP-NCR-01):** `UMpOr` = HU origen del contenedor (`IMP-XXX`) → `Pr/IS/UM` = Material SAP → cantidad a reclamar → UM destino = nueva HU (`8000021`) creada en `/SCWM/PACK AC03`. Se ejecuta SIEMPRE antes del `522` en NCR. | Validado en operación |
| **`711`** | MM-IM / WM-EWM (`MB51` / `DIFF_ANALYZER`) | *GI inv.diff.:whse* — Salida de mercancías por diferencia negativa de inventario en almacén (resta stock contable en ERP). | **BAJA** de inventario de almacén (`− stock`). Contabilizada al liquidar diferencias negativas desde `/SCWM/DIFF_ANALYZER` (PV-11: política local de aprobación). | Referencia técnica / Validado en concepto operativo |
| **`712`** | MM-IM / WM-EWM (`MB51` / `DIFF_ANALYZER`) | *GR inv.diff.:whse* — Entrada de mercancías por diferencia positiva de inventario en almacén (suma stock contable en ERP). | **ALZA** de inventario de almacén (`+ stock`). Contabilizada al liquidar diferencias positivas desde `/SCWM/DIFF_ANALYZER` (PV-11: política local de aprobación). | Referencia técnica / Validado en concepto operativo |
| **`701` / `702`** | MM-IM (`MI07` / `MB51`) | Diferencias de inventario físico en MM-IM clásico (sin WM/EWM): `701` = Alza (`+`); `702` = Baja (`−`). | Contraste técnico: sentido inverso al par WM/EWM (en `711/712`: `711` resta/Baja y `712` suma/Alza). | Referencia técnica |

> **REGLA MNEMOTÉCNICA: 711 (BAJA) vs. 712 (ALZA) Y SECUENCIA RFUI 427 → 522**
> * **711 = BAJA (`− stock`) | 712 = ALZA (`+ stock`):** En WM / Embedded EWM (CEDI C001), `711` resta por faltante/pérdida de almacén y `712` suma por sobrante de almacén al liquidar desde `/SCWM/DIFF_ANALYZER` (sentido inverso al par MM-IM clásico 701 alza / 702 baja).
> * **Secuencia RFUI en Notas de Crédito (`427 → 522`):** En ingresos se usa únicamente `522` (`CLARIFICACION → IMP-XXX`). En Notas de Crédito se ejecuta SIEMPRE primero `427` (extraer unidades desde HU origen del IMP hacia HU nueva `8000021` creada en `/SCWM/PACK AC03`) y después `522` (mover esa HU `8000021` con ClProc `Y999` hacia `NOTAS DE CREDITO`).

> **[Diagrama — Figura 11]: Mapa de movimientos SAP (MM-IM), atajos RFUI (427 / 522) y ajustes 711 / 712**
> * **A. Recepción e Ingresos (MM-IM · MB51):** 101 (+ stock), 102 (− stock), 501 (+ stock Col Q), 103/105.
> * **B. Atajos RFUI EWM (/SCWM/RFUI · YE00):** 427 (extracción parcial → HU 8000021), 522 (traslado Ad Hoc HU Y999 → IMP-XXX o NOTAS DE CREDITO).
> * **C. Despacho a Tiendas (MM-IM / MB51):** 641 (salida tránsito), 642 (anulación 641), 643 (en proceso de facturar).
> * **D. Ajustes Inventario Almacén (WM/EWM):** 711 BAJA (− stock), 712 ALZA (+ stock). Contraste MM-IM clásico: 701 Alza / 702 Baja.

### 4.5 Parámetros, valores y configuraciones observadas

Los siguientes valores fijos han sido extraídos directamente de los apuntes operativos (`BorradorRecepcion.txt`, `SOP-LOG-C001-01`, `IMP-200.xlsm`). No deben modificarse ni extrapolarse a otros centros sin autorización:

| Parámetro / Campo | Valor observado | Contexto de aplicación | Nivel de validación |
| :--- | :--- | :--- | :--- |
| Centro logístico (`WERKS`) | `C001` | Centro de Distribución principal en `MB51`, `ME80FN` y `CIERRE RECEP`. | Validado en operación |
| N.º de almacén EWM / Monitor | `C001` / `SAP` | Pantalla de acceso inicial al Monitor `/SCWM/MON`. | Documentado |
| Indicador tipo de proceso | `Z1` | Modificación masiva en `Monitor → Atributo de Almacén` (confirmado fijo para todos los ingresos). | Validado en operación |
| Indicador entrada stock | `C001` | Modificación masiva en atributos de almacén. | Validado en operación |
| Indicador área de almacén | `ZALB` | Modificación masiva en atributos de almacén. | Validado en operación |
| Indicador control salida de stock | `PICK` | Modificación masiva en atributos de almacén. | Validado en operación |
| Grupo puesto de descarga / detalle muelle | `Z001` | Modificación masiva en atributos de almacén. | Validado en operación |
| Tipo de almacén (ubicación importación) | `Z970` | Clasificación y verificación de ubicación virtual `IMP-XXX`. | Corroborado |
| Material de embalaje | `8000018` | Puesto de trabajo de embalaje (`Ctrl + F3`) para entrega entrante. No es prefijo de HU. | Corroborado |
| Ubicación destino (Tarea Almacén) | `CLARIFICACION` | Valores de propuesta al crear tarea de almacén de HU. | Documentado |
| Clase de proceso de almacén (`Cl. proc.`) | `Y999` | Operación ad hoc en `/SCWM/RFUI` bajo atajo `522`. | Validado en operación |
| Terminal estándar RFUI (`TermEstán.`) | `YE00` | Pantalla inicial de acceso a `/SCWM/RFUI` en almacén `C001`. | Validado en operación |
| Tipo de unidad de manipulación (`TipUMp`) | `Z002` | Auto-completado por SAP en `/SCWM/RFUI` (`522`) al validar la HU de 18 dígitos. | Validado en operación |
| Almacén SAP (`Alm.` / `LGORT`) | `A001` | Confirmado en la salida ALV de `ME80FN` bajo centro `C001`. | Validado en operación |
| Tipo de documento en `ME80FN` | `F` | Filtro estándar en pantalla de selección de `ME80FN` para pedidos `41...` y `43...`. | Validado en operación |
| Puesto de trabajo / Mat. embalaje NCR | `AC03` / `8000021` | `/SCWM/PACK` (`C001`, UM `1` → `F8`) para crear HU de NCR en `AJUSTES <USUARIO>`. | Validado en operación |
| Atajo RFUI extracción parcial NCR | `427` | `/SCWM/RFUI`: extraer unidades desde `UMpOr` (IMP) hacia HU nueva `8000021`. | Validado en operación |
| Ubicación destino NCR en RFUI 522 | `NOTAS DE CREDITO` | Destino del traslado Ad Hoc `522` (`ClProc Y999`) previo al cambio de stock `Q3`. | Validado en operación |
| Clases de stock EWM (transición NCR) | `F1 → Q3` \| `F2 → F1 → Q3` | `/SCWM/MON → Modificar clase de stock` (`Q3` = Stock in QI in Putaway). Prohibido `F2→Q3` directo. | Validado en operación |
| Cabecera `ME21N` para NCR (`40...`) | `Devol. prov. Importac.` / `CIMP` / `GCP` / `1000` | `GCP` desde `MM60`; posición `A001` / `C001`; Importe = `MM60 ÷ TC compra más bajo BCCR`. | Validado en operación |

### 4.6 Consultas frecuentes y errores técnicos en SAP

* **Selección múltiple masiva (`Shift + F4`):** Tanto en `ME80FN` como en `SE16N`, `MB51` y Monitor EWM, el pegado desde portapapeles requiere abrir el botón de flecha verde (*Selección múltiple*) y usar el botón *Tomar del portapapeles* (`Shift + F12` en GUI estándar) para evitar truncamiento de listas largas.
* **Límite de aciertos en `SE16N` (`Ctd.máx.aciertos: 500`):** En consultas masivas de `EINA` sin filtro de proveedor (`LIFNR`), borrar siempre el valor por defecto `500` antes de pulsar `F8`; de lo contrario, SAP truncará la salida a 500 filas sin emitir advertencia de materiales omitidos.
* **Errores de autorización:** Si SAP bloquea el acceso a `SE16N` o a una función del Monitor, ejecutar inmediatamente `/nSU53` para capturar el objeto de autorización faltante (referencia estándar SAP).
* **Cantidades fuera de la HU al embalar:** Si al arrastrar materiales en el puesto de embalaje (`Ctrl + F3`) quedan cantidades distintas de `0` fuera de la unidad de manipulación, no grabar hasta completar la asignación o verificar si existe un bloqueo de capacidad/embalaje (`PENDIENTE DE VALIDACIÓN` el manejo de excepciones cuando queda remanente).

---

## 5. Control de calidad y conciliación

### 5.1 Arquitectura de los tres niveles numéricos

El análisis forense de expedientes cerrados (`CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`) demostró que toda conciliación de importación opera sobre tres niveles numéricos independientes que jamás deben mezclarse ni sumarse entre sí:

> **[Diagrama — Figura 12]: Arquitectura de los tres niveles numéricos (Bultos, Prepacks y Unidades)**
> * **NIVEL 1: BULTOS FÍSICOS (Cartons / Cajas descargadas en muelle):** `CIERRE RECEP` Col AS (45) / Col AW (49) · Hoja `Bultos` Col C · `CONTROL DATA` Col 32. Notación canónica: `39*60 1*78` = 40 bultos (2,418 unds) | Sueltas: `8*48 +36` = 8 bultos (420 unds).
> * **NIVEL 2: PREPACKS / UNIDAD DE PEDIDO COMERCIAL (`PRK` / Curva o `UN`):** `CIERRE RECEP` Col BD (56) / Col BE (57) · Col BB (54) Curva · Col BC (55) UM. Alerta: 420 PRK curva 6 en cajas de 60 = 42 bultos físicos.
> * **NIVEL 3: UNIDADES TOTALES NACIONALIZADAS (Piezas / Prendas — BASE ÚNICA DE CUADRE):** `CIERRE RECEP` Col F (`= BD × BB`), Col G (`= BE × BB`), Col H (`=+G-J-N-O+L+P+Q`), Col I/BF (`MOV-101`), Col AT (`AU = AT - H`), Col AX (`AZ = AX - H`).

**Advertencia histórica:** Confundir Nivel 1 con Nivel 2 (por ejemplo, asignar 420 bultos cuando en realidad son 420 PRK de curva 6 empacados en 42 cajas maestras de 60 unidades) multiplica los bultos por 10 y descuadra la auditoría física de muelle.

### 5.2 Conteo de cajas, bultos enteros vs. complementos y patrones de empaque

En muelle se distinguen dos tipos de bulto y un tercer caso de piezas sueltas sin caja adicional:

* **Bultos Enteros:** Cajas maestras cerradas de fábrica con empaque uniforme estándar (ej. 39 cajas × 60 unidades = 2,340 unidades).
* **Bultos Complementos (Picos):** Cajas físicas adicionales con una cantidad diferente a la caja estándar (ej. 1 caja × 78 unidades). En notación canónica se expresa `39*60 1*78` (total = 40 bultos, 2,418 unidades).
* **Unidades Sueltas sin caja extra:** Cuando hay unidades sueltas que no constituyen un bulto adicional, la notación canónica las distingue con signo más: `8*48 +36` (8 bultos, 420 unidades).

Los cuatro patrones reales de empaque identificados en los expedientes de Tiendas Ekono son:

| Patrón | Tipo de mercadería típica | Ejemplo real anonimizado | Relación matemática |
| :--- | :--- | :--- | :--- |
| **A. Caja Master Multi-Prepack** | Textil / vestuario estándar | 42 bultos, Empaque 60, Curva 6, 420 PRK, 2,520 UN | $42 \times 60 = 2,520\text{ UN}$ (10 PRK por caja) |
| **B. Cajas Maestras + Bulto Pico** | Textil con saldo de producción | `'39*60 1*78'`, Curva 6, 403 PRK, 2,418 UN | $(39 \times 60) + (1 \times 78) = 40\text{ bultos}; 2,418\text{ UN}$ |
| **C. Prepack Directo (1:1)** | Calzado / prendas voluminosas | 50 bultos, Empaque `'50*12'` o 12, Curva 12, 50 PRK, 600 UN | 1 bulto físico = 1 prepack de 12 unidades |
| **D. Unitario / No Asortado** | Hogar, juguetes, muebles, librería | 65 bultos, Empaque 1, Curva 1, UM `UN`, 65 UN | Bultos = Prepacks = Unidades (o $N$ cajas $\times$ $M$ unidades/caja con curva 1) |

**Diferencia de bultos vs. diferencia de unidades:** Una diferencia negativa de bultos (`Bultos Muelle < Bultos PL`) no implica automáticamente faltante de mercadería si las unidades totales coinciden al 100%; suele deberse a consolidación de cajas en fábrica y se documenta como `CartonMismatchOnly` (diferencia solo de empaque).

### 5.3 Curvas, prepacks y asignación proporcional por talla

Cuando un material se compra en `PRK` (prepack surtido por tallas), su composición oficial reside en las tablas `MAST` y `STPO` (`MENGE`). Para verificar el desglose físico por talla ante una recepción completa o parcial:

1. Se verifica que las unidades físicas totales sean divisibles por el tamaño total de la curva (si no lo son, se marca alerta de *Curva descuadrada* o revisión de unidades sueltas / `MAS 1PK` / `MENOS 1PK`).
2. Para distribuir proporcionalmente las unidades recibidas entre tallas hijas manteniendo exactamente la suma física total, ACR aplica el método de mayor residuo (*Largest Remainder Method*): asigna primero la parte entera proporcional a cada talla y reparte las unidades remanentes según los mayores residuos decimales (*Regla implementada en ACR; confirmar si el reparto manual en Excel sigue exactamente el mismo criterio cuando una curva llega incompleta: `PENDIENTE DE VALIDACIÓN`*).

### 5.4 Clasificación de diferencias y regla cardinal de conciliación

**Regla Cardinal (Corroborada):** Los faltantes y los sobrantes de materiales distintos NUNCA se compensan algebraicamente en los totales de cierre. Un faltante de `-24` unidades en el material A y un sobrante de `+24` unidades en el material B representan 24 unidades faltantes y 24 unidades sobrantes (48 unidades con inconsistencia total), salvo que se investigue y documente formalmente como **Revuelto** con referencia cruzada entre ambos códigos.

| Tipo de incidencia | Definición operativa | Impacto en `CIERRE RECEP` | Acción inmediata requerida |
| :--- | :--- | :--- | :--- |
| **Faltante (`Shortage`)** | Unidades Físicas < Unidades Facturadas (`41`) sin transferencia a Parte B ni revuelto. | Se registra en Col N (`FALTANTE`). Alimenta Col AA (Aplica para NCR). | Verificar `MB51`, descartar error de alisto multi-almacén y descartar Parte B en RADAR antes de emitir NCR. |
| **Sobrante (`Overage`)** | Unidades Físicas > Unidades Facturadas (`41`). | Se registra en Col P (`SOBRANTE`). | Descartar revuelto; revisar tolerancias en `ME23N` y escalar a Compras para evaluación de ampliación de PO (`ME22N`) o manejo de sobrante. |
| **Daño / Avería (`DamageOnly`)** | Mercadería recibida físicamente pero en mal estado de fábrica o transporte. | Se registra en Col O (`DAÑADO`). Alimenta Col AA (Aplica para NCR). | Recopilar evidencia fotográfica y segregación física para expediente NCR. |
| **Revuelto (`Revuelto`)** | El proveedor envió un estilo/talla/color en lugar de otro (suele existir un par faltante/sobrante de magnitud igual o equivalente). | Se registra en Col J (`REVUELTO SALIENDO` + Col K Destino) y Col L (`REVUELTO ENTRANDO` + Col M Origen). | Validar en `SE16N` (`EINA/STPO`) códigos de proveedor y tallas; documentar ambos materiales cruzados. Si no existe código SAP, pasa a Materiales p/creación de código. |
| **Sin Movimiento (`ZeroTotal`)** | 0 declarado, 0 físico, 0 bultos y 0 daños (línea cancelada o en cero). | Se deja en `0` en `AS:AT` y `AW:AY` (Regla del Bulto Cero). | No contar como "cuadrado limpio" ni incluir en bultos físicos. |
| **Entrega Diferida (Parte B/C)** | Material presente en PO `43` o factura `41` pero embarcado en otro contenedor. | Bultos y unidades de descarga = `0.0` en esta parte; se indica en `DATOS GENERALES` (*Tiene parte B o C: SI*). | Cruzar con RADAR para confirmar número de contenedor destino y ETA; no generar NCR. |
| **Montaje a Ciegas (`BlindSetup`)** | Existen unidades declaradas (`> 0`) pero 0 conteo físico porque aún no llega Control de Calidad. | Estado `PAUSA_SIN_CONTROL_CALIDAD`. | Bloquear cierre y bloquear NCR en `$0.00` hasta recibir `CONTROL DATA` aprobado. |

### 5.5 Trampa del alisto multi-almacén y control de destinos

En los formularios reales de `CONTROL DATA` (verificados en IMP-181, IMP-89, IMP-218, IMP-248, IMP-325), las unidades descargadas se reparten en cuatro columnas de destino físico:

* **ALISTO (o Acondicionamiento):** Mercadería destinada a preparación y despacho inmediato hacia tiendas.
* **A001:** Almacén principal / almacenamiento en bodega sin distribución inmediata (ej. contenedores programados para semanas futuras).
* **A004:** Almacén de Resurtido (stock de reserva en racks).
* **Especial:** Unidades destinadas a muestras, donaciones o ventas especiales.

**Regla de Oro de Conciliación:** Para cuadrar la recepción contra la factura `41...` y el ingreso `MB51`, se debe tomar siempre la columna `TOTAL DE UNIDADES` (suma de `ALISTO + A001 + A004 + Especial`). Tomar únicamente la columna `ALISTO` produce falsos faltantes por el volumen enviado a `A001` o `A004`. Asimismo, cuando Control de Calidad entrega avances preliminares únicamente de `ALISTO`, el contenedor debe permanecer en *Pausa sin Control Calidad* hasta recibir el archivo final completo.

### 5.6 Árbol de decisión ante diferencias físicas antes de reclamar NCR

> **[Diagrama — Figura 13]: Árbol de decisión ante diferencias físicas (5 compuertas previas a NCR)**
> ¿Existe diferencia entre Unidades Facturadas (Ped. 41) y Recibido Físico (Muelle)?
> * **NO (Dif. = 0):** Si `B6 ≠ B5` (bultos), documentar consolidación de empaque ($0); si Col O (Dañado) > 0 + fotos, procede NCR por daño; si no, LÍNEA CUADRADA.
> * **SÍ (Dif. ≠ 0):**
>   * **Paso 1:** ¿Existe archivo `CONTROL DATA` aprobado? → NO: MONTAJE A CIEGAS (Pausar cierre · NCR = $0.00).
>   * **Paso 2:** ¿Se sumaron los 4 destinos (`ALISTO + A001 + A004 + Especial`)? → NO: CORREGIR SUMA (Usar `TOTAL DE UNIDADES`).
>   * **Paso 3:** ¿Viene en otro contenedor según el archivo RADAR? → SÍ: PENDIENTE PARTE B (Regla Bulto Cero · NO NCR).
>   * **Paso 4:** ¿Hay sobrante equivalente en otro código del proveedor? → SÍ: REVUELTO / BTS (`EINA/STPO` · Cruzar J/K y L/M).
>   * **Paso 5:** Confirmar contra SAP `MB51` (`Mov 101 – 102`) y Packing List oficial:
>     * **FÍSICO < FACTURA 41 (FALTANTE REAL):** Col N · `PACK AC03 → RFUI 427 → 522 → Q3 → ME21N` → Procede Nota de Crédito NCR `40...` (Sección 7).
>     * **FÍSICO > FACTURA 41 (SOBRANTE / BTS):** Col P · Revisar `ME23N` / PO EXCEDENTES o BTS → Outlet → Escalar a Compras (`ME22N`) / Distribución.

---

## 6. RADAR, distribución y documentación

### 6.1 Función de RADAR en la trazabilidad y auditoría de importaciones

El libro **RADAR** (ej. `RADAR 13 NOV 2026.xlsx`, con hojas anuales `RADAR CONT YYYY`) es la matriz de seguimiento logístico y comercial de contenedores e importaciones organizada por semana y por año. Permite conectar una Orden de Compra (`43...`) a lo largo de múltiples contenedores, años y entregas parciales (*Corroborado entre `BorradorRecepcion.txt`, `RADAR 13 NOV 2026.xlsx` y `_.Context`*).

En la operación, RADAR cumple cuatro funciones clave:

1. **Identificación y programación:** Asocia cada contenedor (`IMP-XXX`, contenedores múltiples como `188/189` o embarques aéreos `AIR`) con su proveedor, temporada, categoría, ETD, ETA naviera, ETA promedio, bultos declarados, CBM y costos logísticos (flete internacional, bodegaje, CEDI, agencia aduanal).
2. **Trazabilidad de saldos PO (Parte B / Parte C):** Cuando un proveedor no embarca el 100% de una PO `43...` en un solo contenedor, la diferencia entre el monto pedido y el monto facturado ($\text{dif\_usd} = \text{monto\_fact\_usd} - \text{pedido\_usd}$) queda como saldo abierto (`SALDO`) y puede distribuirse en uno o varios contenedores posteriores (en operación real se han verificado cierres en 0 Diferencias cuyos saldos pendientes ingresaron repartidos hasta en 5 contenedores distintos).
3. **Prevención de falsos reclamos NCR:** Antes de levantar una Nota de Crédito por mercadería ausente en el muelle, el analista debe verificar en RADAR si esas unidades corresponden a una entrega diferida (Parte B) programada para otro contenedor.
4. **Control histórico y financiero:** El libro contiene hojas de indicadores históricos (p. ej., `IND MAYO 2015` con ahorros TLC, aforos verde/rojo/amarillo y agencias) junto con hojas operativas actuales (`RADAR CONT YYYY`).

**Distinción entre información histórica, operativa actual y procedimientos manuales**

| Capa de información | Qué incluye | Cómo se maneja en la práctica |
| :--- | :--- | :--- |
| **Información histórica** | Hojas de años anteriores (`RADAR CONT YYYY` cerrados) e indicadores históricos de aduana/aforos (`IND ...`). | Consulta de referencia para cadenas PO que cruzan de un año a otro (*rollover*) y auditoría retrospectiva de proveedores. |
| **Información operativa actual** | Hojas activas del año en curso (`RADAR CONT YYYY` vigente), bitácora `Control_Diario_Operaciones` y carpetas de contenedores en curso. | Seguimiento semanal de ETAs, estatus de aduana, entregas `18...`, pausas sin CC y saldos pendientes de Parte B. |
| **Procedimientos manuales y herramientas personales** | Cruce manual de columnas en Excel (donde existen celdas combinadas, desplazamientos de columna, formatos A/B/C y CBM formateado erróneamente como fecha de 1900). | Como apoyo personal, el autor desarrolló *RADAR Audit & Ledger* y *ALMACEMA Control Diario* (`_.Context`) para sanear libros RADAR, reconstruir cadenas PO y detectar saldos remanentes (*dust balance* `< $50`, saldos estancados `>60/>90 días` y transferencias entre contenedores). No son sistemas corporativos oficiales. |

### 6.2 Relación entre RADAR, Parte B, PO, facturas y diferencias

En la reconciliación de recepciones divididas (modelada en dos etapas en `_.Context` §2.4), las diferencias se separan estrictamente así:

* **Etapa 1 — Orden de Compra (`43...`) vs. Facturado (`41...`):**
  * Si `Facturado > Pedido`: Sobrefacturado (requiere revisión con Compras/Aduanas).
  * Si `Pedido > Facturado`: Existen unidades no facturadas en este contenedor. Si RADAR rastrea esas unidades en otro contenedor (Parte B / C / D), se clasifican como *Saldo en Tránsito / Parte B* (**NO generan NCR**); si no existe rastro en otro contenedor, corresponden a unidades canceladas o saldo abierto con proveedor.
* **Etapa 2 — Facturado (`41...`) vs. Recibido Físico (Muelle):**
  * Si `Facturado > Recibido Físico`: Faltante real de recepción (aplica para Nota de Crédito `40...` una vez descartado revuelto y error de conteo).
  * Si `Recibido Físico > Facturado`: Sobrante físico (descartar revuelto y escalar a Compras).

**Ecuación de cierre balanceado (modelo de auditoría RADAR):**

$$\text{Recibido Físico} + \text{Unidades NCR} - \text{Sobrante Físico} + \text{Rastreado en Otro IMP (Parte B)} + \text{Cancelado} - \text{Sobrefacturado} = \text{Unidades Orden de Compra (43)}$$

### 6.3 Esquemas, distribución por tiendas, hojas de alisto y resurtibles

Con base en los libros reales examinados (`Control de calidad.xlsm`, `WEXP7197 DISTRIBUCION EKONO.xlsm`, `DISTRIBUCION EKONO 1026.xlsm`, `IMP-248.xlsm`, `IMP-295`, `IMP-348` y apuntes manuscritos OCR `IMG_20261123_134027`), el flujo de esquemas y distribución comprende:

* **Hojas de distribución dentro del libro de Control de Calidad:**
  * `DIST. PARTE A`: Unidades asignadas a la primera partición de despacho inmediato.
  * `DIST PART A004`: Unidades destinadas al Almacén Resurtible (`A004`).
  * `DIST- ESPECIALES`: Unidades para muestras, donaciones o ventas especiales.
  * `ESQUEMA A001`: Esquema de recibo de materiales de importación para Almacén `A001` (incluye Fecha, IMP, Semana #, Cantidad de Tarimas, Hora inicio/final y tabla con Material, Descripción, Material Proveedor, Cantidad, Verificación cantidad, Diferencias, UM, Precio `VKP2`, Verificación precio y Curva, con nota operativa *"QUITAR EL CHECK AL CERO"*).
* **Distribuciones por tienda (`DISTRIBUCION EKONO.xlsm`):** Libros con una pestaña por sucursal (ej. `EKONO_ZAPOTE`, `EKONO_UPALA`, `EKONO_TURRIALBA`, `EKONO_ESCAZU`, `EKONO_RUTA27`, `EKONO_TRES_RIOS`, `EKONO_TIBAS`, `EKONO_SR2`, entre otras) que detallan `SKU CLIENTE`, `ESTILO`, `descripcion`, `UNIDAD`, `caja`, `total de bultos` y preparador por pedido de exportación/embarque.
* **Separación de bultos y acondicionamiento (apuntes manuscritos de campo):** Se registran referencias operativas a Alisto / Acondicionamiento, Separación de bultos (tarimas, descripción, cantidad, notificación en grupo de WhatsApp *"Separación de bultos IMP XXX"*) y criterio de colocar abajo sin unificar los ítems de poca cantidad. *(Procedimiento formal de elaboración de machotes de alisto, particiones A/B/C en SAP y exportación de stock físico para esquemas: `PENDIENTE DE VALIDACIÓN`).*

**Nomenclatura de almacenes detectada (punto de contraste)**

| Referencia en `CONTROL DATA` / Esquemas | Referencia en `DATOS GENERALES` (`CIERRE RECEP`) | Interpretación observada | Estado |
| :--- | :--- | :--- | :--- |
| `ALISTO` / Acondicionamiento | *(Enlazado a despacho Mov 641)* | Stock destinado a preparación/alisto inmediato a tiendas. | Corroborado |
| `A001` | Stock en almacén 01 IMPS DIVIDIDAS (PARTES B-C-D-E) | Almacén principal / almacenamiento en bodega (`ESQUEMA A001`). Confirmado directamente como código real de almacén SAP (`Alm.` / `LGORT`) en `ME80FN` bajo centro `C001`. | Parcialmente validado (confirmado en SAP `ME80FN`; resta validar equivalencia exacta con «almacén 01» en `DATOS GENERALES`) |
| `A004` | STOCK A004 RESURTIDO / Stock en almacén 02 | Almacén de resurtido/reserva en racks. (Confirmar relación exacta entre `A004` y almacén `02`). | Pendiente de validación |
| `Especial` | `DIST- ESPECIALES` | Muestras, donaciones o ventas especiales. | Corroborado |

### 6.4 Expedientes físicos y organización documental

**Checklist oficial de Cierre de Recepción (7 documentos — orden estricto para Presidencia)**

*Corroborado en `SOP-LOG-C001-01`, `SOP_RECEPCION_SAP.md`, `IMP-200.xlsm` e `IMP-219.xlsm`:*

| Orden | Documento | Origen / Hoja | Propósito en el expediente |
| :---: | :--- | :--- | :--- |
| **1** | **Portada de Proveedor** | Hoja `PORTADA` | Carátula oficial con proveedor internacional, código `IMP-XXX` y proceso (`RECEPCIÓN`). |
| **2** | **Datos Generales** | Hoja `DATOS GENERALES` | Resumen ejecutivo: POs `43...`, Pedido Nac. `41...`, categorías, bultos teóricos vs. recibidos, resumen de inconsistencias, Parte B/C, resurtido y bloque de 4 firmas (Elaborado, Revisado Jefatura, Control de Inventarios, Protección de Activos). |
| **3** | **Carátula del cierre para Presidencia** | Hoja `CIERRE RECEP` | Detalle conciliado por material con diferencias cuadradas a `0` (o debidamente justificadas). |
| **4** | **Nota de Crédito SAP / Formulario NCR** | Hoja `PARA N.C RECEP.` + PDF `40...` | Liquidación del reclamo si hubo faltante/daño, o marcado `N/A / LIMPIO ($0.00)` si cerró cuadrado. |
| **5** | **Respaldo en SAP ingreso Pedido 41 (Mov 101)** | Reporte SAP `MB51` | Impresión de `MB51` (Centro `C001`, clases `101–102`) demostrando el ingreso contable en sistema. |
| **6** | **Lista de empaque de bultos y unidades** | Hoja `Bultos` / Packing List | Desglose de cartones enteros, complementos, curvas y empaque. |
| **7** | **DUA (Documentación Única Aduanera)** | Agencia / Aduanas | Copia nacionalizada del DUA/DUCA con peso bruto, bultos y valor CIF. |

*Contradicción menor detectada:* En el expediente `IMP-207 NCR.xlsm` (septiembre 2026), la pestaña `Check list RECEPCION Ekono` contiene 5 filas (omite las filas 1 y 2: Portada de proveedor y Datos Generales), mientras que los expedientes más recientes (`IMP-200.xlsm`, `IMP-219.xlsm` de octubre–noviembre 2026) y `SOP-LOG-C001-01` exigen los 7 documentos. Se toma la lista de 7 documentos como versión más reciente y vigente.

**Checklist de Cierre de Despacho (referencia complementaria)**

Documentado en `IMP-200.xlsm` (`Check list DESPACHO Ekono`, combinando soportes impresos `X` y digitales `DIG`): Carátula de cierre para Presidencia, Nota de crédito SAP (si aplica), Respaldo SAP de facturación `MB51` (`Mov 641`), Lista de empaque en Excel, Respaldo de portada y notas de crédito anteriores, Control de Stock de inventarios almacenes Excel (`DIG`), Respaldo SAP `MB5T` Tránsitos (`DIG`), Respaldo SAP EWM (`DIG`), Respaldo SAP `MB52` (`DIG`), Lista de pedidos `45...` de distribución (`DIG`) y `STOCKCHECK` (`DIG`).

---

## 7. Reclamaciones y notas de crédito (NCR)

### 7.1 Flujo integral de reclamación a proveedores (EWM + ME21N — Validado)

Una **Nota de Crédito (NCR)** con prefijo `40...` (ej. `400000XXXX`) formaliza el cobro económico al proveedor internacional EXCLUSIVAMENTE por mercadería facturada (`41...`) que faltó físicamente en muelle (*Missing*) o llegó dañada de origen (*Damage*) — nunca para sobrantes ni revueltos, los cuales se gestionan como BTS hacia Outlet (SOP-IMP-05B). El procedimiento productivo validado integra dos bloques secuenciales obligatorios:

1. **Segregación logística y cambio de stock en Embedded EWM:** `/SCWM/PACK AC03` → `/SCWM/RFUI 427` → `/SCWM/RFUI 522` → `/SCWM/MON Q3`.
2. **Valoración y emisión contable en ERP:** `MM60 + BCCR` → `ME21N` → PDF + PowerPoint NCR.

> **[Diagrama — Figura 14]: Flujo completo de Notas de Crédito NCR 40... — PACK AC03, RFUI 427–522, Q3 y ME21N (SOP-NCR-01)**
> 1. `/SCWM/PACK` (C001 · AC03 · UM 1 · Crear UMp `8000021` en `AJUSTES <USR>`) → 2. `RFUI → 427` (Extracción desde `UMpOr` del IMP hacia HU `8000021`) → 3. `RFUI → 522` (`ClProc Y999` → `NOTAS DE CREDITO`) → 4. `/SCWM/MON → Q3` (`F1→Q3` o `F2→F1→Q3`) → 5. `MM60 + BCCR` → 6. `ME21N` Cabecera (`Devol. prov. Importac. / CIMP / GCP / 1000`) → 7. Posición y Grabar 1 VEZ (`40...`) → 8. PDF, PPT y 2 Copias → 9. Reglas inviolables.

### 7.2 Procedimiento SOP-NCR-01: Emisión integral de Nota de Crédito (EWM + ME21N)

1. **Objetivo:** Estandarizar la segregación física/sistémica en Embedded EWM (creación de HU `8000021`, extracción parcial RFUI `427`, traslado RFUI `522` a `NOTAS DE CREDITO` y cambio de stock a `Q3`) y la emisión contable del documento `40...` en `ME21N` con valoración en USD y expediente completo.
2. **Alcance:** Reclamaciones a proveedores internacionales por faltante o daño confirmado originadas en CEDI `C001` (NCR-recepción).
3. **Prerrequisitos:** Archivo `CONTROL DATA` aprobado (prohibido en Montaje a Ciegas), aprobación de las 5 compuertas del árbol de decisión (Sección 5.6: suma de 4 destinos, descarte de Parte B en RADAR, descarte de Revuelto y cuadre `MB51 101–102`), código de proveedor del Cierre de Recepción, número de factura comercial (`INVOICE NO`) y acceso a `/SCWM/PACK`, `/SCWM/RFUI`, `/SCWM/MON`, `MM60` y `ME21N`.
4. **Procedimiento paso a paso (validado en producción con capturas SAP GUI y folios P-29, P-30, P-43, P-44, P-46, P-63 a P-66, P-68):**

| Fase | Transacción / Pantalla SAP | Ejecución paso a paso exacta y controles obligatorios |
| :--- | :--- | :--- |
| **Fase 1** | **`/SCWM/PACK`**<br>*(Puesto AC03 · HU 8000021)* | 1. Abrir `/SCWM/PACK` (*Puesto de trabajo: Embalar general*). Ingresar *Nº almacén:* `C001`, *Puesto de trabajo:* `AC03` y en Filtros *Unidad manipulación:* `1` → pulsar `F8`.<br>2. En la pestaña *Crear UMp*, ingresar *Mat.embalaje:* `8000021`, *UMp/Ubicación:* `AJUSTES <USUARIO>` (perfil asignado al analista, ej. `AJUSTES ANGIE`) y *Cantidad UMp:* `1` → pulsar *Ejecutar*.<br>3. En el árbol izquierdo (`Acondicionamiento → AJUSTES <USUARIO>`), hacer doble clic sobre la nueva UMp creada (18 dígitos, material `8000021`) para abrir la pestaña *Det.2* y copiar el número exacto de *Un.manip.* (ej. `112345678005881254`). |
| **Fase 2** | **`/SCWM/RFUI → 427`**<br>*(Extracción parcial de producto)* | 1. Ingresar a `/SCWM/RFUI` (`C001`, recurso de usuario, *TermEstán.:* `YE00`) y digitar la opción `427`.<br>2. En el campo `UMpOr`, pegar la HU origen de 18 dígitos de donde se extraerán las unidades para la NCR (la HU del contenedor `IMP-XXX`) → pulsar `Enter`.<br>3. En el campo `Pr/IS/UM`, ingresar el código de material SAP a reclamar (ej. `5005305`) → pulsar `Enter`.<br>4. Indicar la cantidad exacta de unidades a sacar (ej. `8 UN`) y como UM destino pegar la nueva HU de 18 dígitos (`8000021`) creada en Fase 1 → confirmar. Repetir si existen varios materiales reclamados. |
| **Fase 3** | **`/SCWM/RFUI → 522`**<br>*(Traslado a `NOTAS DE CREDITO`)* | 1. En `/SCWM/RFUI`, ingresar la opción `522` (`05-02-02 Create Adhoc HU WT`).<br>2. Digitar `ID` = HU nueva de 18 dígitos (`8000021`) y `ClProc` = `Y999` → `Enter` (SAP auto-completa `UbicProc` y `TipUMp: Z002`).<br>3. Digitar `UbicDest` = `NOTAS DE CREDITO` y confirmar `UMpDes` = misma HU nueva → `Enter` (la casilla gris se completa automáticamente confirmando el traslado). |
| **Fase 4** | **`/SCWM/MON`**<br>*(Modificar clase de stock → Q3)* | 1. En `/SCWM/MON` (`C001`) ir a `Stock y ubicación → Stock físico` y localizar la línea de la HU en ubicación `NOTAS DE CREDITO`.<br>2. Seleccionar la fila horizontal → menú de tuerquita (*Otros métodos*) → *Modificar clase de stock*.<br>**REGLA INVIOLABLE DE TRANSICIÓN (Folio P-68):** Si el stock está en `F1` (*Unrestricted-Use in Putaway*), pasa directo a `Q3` (*Stock in QI in Putaway*). Si el stock está en `F2`, **NUNCA** cambiar directo a `Q3`: ejecutar primero `F2 → F1` y luego `F1 → Q3`.<br>3. En la ventana emergente: *Tipo de stock* = `Q3`, marcar *Cantidad total* (✓), dejar vacíos los campos opcionales de tarea de almacén y pulsar *Crear modificación de contabilización*. |
| **Fase 5** | **`MM60` + BCCR**<br>*(Categoría, GCP y TC USD)* | 1. Abrir `MM60` ingresando Material y Centro `C001` para obtener: Categoría / Grupo de compras (`GCP`) y Precio base (CRC).<br>2. Consultar en la web del Banco Central de Costa Rica (BCCR) la tabla de ventanilla de todos los bancos y tomar el **tipo de cambio de compra del dólar más bajo**.<br>3. Calcular el importe unitario en USD: $\text{Importe} = \text{Precio MM60} \div \text{Tipo de cambio compra más bajo BCCR}$, redondeado a 2 decimales. Confirmar coherencia contra costo neto USD de PO `43` / Factura `41`. **PROHIBIDO** usar precio `VKP2`. |
| **Fase 6** | **`ME21N`**<br>*(Crear Devol. prov. Importac. `40...`)* | 1. En `ME21N`, seleccionar **SIEMPRE PRIMERO** en el selector superior («carrito»): *Devol. prov. Importac.* y pegar el código de proveedor (solo uno, tomado del Cierre de Recepción).<br>2. *Cabecera → Datos organización:* Org. Compras = `CIMP` · Grupo compras = `GCP` de `MM60` (ej. `C09`, `C6`, `C7`) · Sociedad = `1000`.<br>3. *Cabecera → Pestaña Texto* (redactar en el idioma de la factura del proveedor): en inglés `Credit Note / Missing (o Damage) / IMP-XXX / INVOICE <N.º>`; en español `Nota de Credito Faltante (o Dañado) IMP-XXX Factura: <N.º> X unds`.<br>4. *Posición:* pegar Material, Ctd. pedido (`PRK` o `UN`), Fe. entrega (fecha de creación de la NC), Almacén = `A001` y Centro = `C001` → *Modf. rápida* → *Tomar* → *Check* y cerrar.<br>5. *Pestaña Condiciones:* borrar el Importe precargado y digitar el monto calculado en USD (2 decimales con punto; si SAP arroja error de formato decimal, reemplazar punto por coma).<br>6. **GRABAR UNA SOLA VEZ** (evita duplicar documentos `40...`) y copiar la leyenda `400000XXXX` generada en la barra inferior. |
| **Fase 7** | **PDF, Carátula, PPT y 2 Copias**<br>*(Expediente NCR-recepción)* | 1. En `ME21N` pulsar el ícono de candadito / *Otro pedido* en modo Visualización para confirmar el monto final; registrar Leyenda `40...`, Monto NCR y Monto total de factura en la Carátula de Presidencia.<br>2. Pulsar *Visualizar impresión → Permitir* y guardar el PDF de la NCR (`40...`) en la carpeta de la IMP (`IF General / NCR-recepción`).<br>3. Crear carpeta `NCR-recepción` con subcarpeta `Información` (fotos de acondicionamiento renombradas y correos). Copiar el machote de PowerPoint, renombrarlo con `IMP-XXX` e incluir: Carátula · Nota de Crédito · Factura del Proveedor · Fotos (eliminar diapositivas vacías).<br>4. Imprimir **2 copias físicas** de la Nota de Crédito (una para Jefatura de Almacén/Muelle y una para Encargado de Distribución) e integrar copia como Documento #4 del expediente de recepción. |

**Resumen de parámetros SAP NCR**

| Parámetro SAP NCR (EWM / ME21N) | Valor validado | Aplicación |
| :--- | :--- | :--- |
| Puesto de trabajo / Mat. embalaje (`/SCWM/PACK`) | `C001` / `AC03` / `8000021` | Creación de HU temporal en ubicación `AJUSTES <USUARIO>`. |
| Atajos `/SCWM/RFUI` (secuencia obligatoria) | `1° 427` → `2° 522` (`Y999` / `Z002`) | `427` extrae de HU origen hacia `8000021`; `522` mueve a `NOTAS DE CREDITO`. |
| Transición clase de stock (`/SCWM/MON`) | `F1 → Q3` \| `F2 → F1 → Q3` | `Q3` = Stock in QI in Putaway; marcar *Cantidad total*. Prohibido `F2→Q3` directo. |
| Cabecera `ME21N` (Devolución Importaciones) | `Devol. prov. Importac.` · `CIMP` · `GCP` · `1000` | `GCP` tomado de `MM60` (ej. `C09`, `C6`, `C7`). Posición: Centro `C001`, Almacén `A001`. |
| Valoración USD y prefijo de documento | `MM60 ÷ TC compra más bajo BCCR` → `40...` | Grabar 1 sola vez. Si existió doc. anulado `44...` («nula»), anotar ambos. |

### 7.3 Reglas financieras, estructura del PDF NCR (40...) y controles obligatorios

* **Exclusividad Faltante / Dañado:** Las Notas de Crédito aplican exclusivamente a faltantes o daños atribuibles al proveedor; sobrantes y revueltos se manejan mediante SOP-IMP-05B (BTS → Outlet).
* **Bloqueo en Montaje a Ciegas y Cero Neteo:** Sin Control de Calidad aprobado el monto reclamable permanece en `$0.00`. Un sobrante de otro material nunca reduce automáticamente la NCR salvo revuelto documentado.
* **Base de costo y prohibición de `VKP2`:** Calcular con `MM60 ÷ tipo de cambio compra más bajo BCCR` (verificando contra costo neto USD de PO `43` / Factura `41`). Jamás usar el precio retail `VKP2`.
* **Trazabilidad de anulaciones (`44...` vs. `40...`):** Registrar en bitácora si existió una referencia previa anulada con prefijo `44...` («nula») antes de emitir el documento definitivo `40...`.

| Sección del PDF NCR (`40...`) | Campos obligatorios verificados | Criterio de auditoría / Control |
| :--- | :--- | :--- |
| **Cabecera y numeración** | Importadora Almacema S.A., Fecha de emisión, Credit Note `400000XXXX` (10 dígitos). | Verificar que coincida con la leyenda grabada una sola vez en `ME21N` y en Carátula. |
| **Datos del proveedor** | Código SAP del proveedor, Razón Social, Dirección, Moneda (USD) y Condiciones de pago. | Debe corresponder exactamente al proveedor facturador de PO `43` y Ped. Nac. `41`. |
| **Referencia / Terms:** | Idioma de la factura: `Credit Note / Missing (o Damage) / IMP-XXX / INVOICE <N.º>` o equivalente en español. | Número de factura comercial e `IMP-XXX` exactos contra aduana y `CIERRE RECEP`. |
| **Responsables y líneas** | Prepared By · Buyer Information · Cod.SAP · Supplier Item Code · Bar Code · Description · Qty · Unit · Pr.Uni./Total USD. | Total de unidades debe cuadrar 1:1 con Col AA de `CIERRE RECEP` y `PARA N.C RECEP.`. |
| **Totales y aprobaciones** | Total Order, Sub Total, Total (USD) y bloque de firmas (*Authorized By, VICOF Num., VICOF Date*). | Validación humana obligatoria; integrar en PPT NCR e imprimir 2 copias. |

---

## 8. Excel y herramientas de trabajo

### 8.1 Estructura de los libros maestros corporativos

#### A. Libro Maestro de Cierre (`IMP-XXX.xlsm` / Plantilla base con macros VBA)

Contiene la arquitectura dual de cierre (Recepción + Despacho) distribuida en las siguientes hojas principales (*Validado en operación*):

| Hoja | Fase | Contenido y función principal |
| :--- | :--- | :--- |
| **`Check list RECEPCION Ekono`** | Recepción | Lista de verificación de los 7 documentos del expediente físico de recepción. |
| **`Check list DESPACHO Ekono`** | Despacho | Lista de verificación de documentos físicos (`X`) y digitales (`DIG`) de despacho. |
| **`PORTADA`** | Recepción | Carátula oficial con código `IMP-XXX` y razón social del proveedor. |
| **`DATOS GENERALES`** | Recepción | Resumen ejecutivo de POs, `41...`, bultos teóricos/recibidos, inconsistencias, Parte B/C, almacén 01/02 y 4 firmas. |
| **`CIERRE RECEP`** | Recepción | Matriz principal de 58 columnas (`A..BF`, datos desde fila 13). Contiene pedido `43`, pedido `41`, recibido físico (H), Mov-101 (I/BF), inconsistencias (J..Q), Mov-641 (U), NCR (AA), costos (AE..AM), `ZDESCARGA` (AS:AU), `PACKING LIST` (AW:AZ) y `STATUS VS DIFERENCIA` (BB:BF). |
| **`Bultos`** | Recepción | Matriz de 10 columnas (`B..J`) enlazadas 1 a 1 con `CIERRE RECEP` para respaldo de empaque. |
| **`PARA N.C RECEP.`** | Recepción | Formulario de liquidación de Nota de Crédito por faltantes o daños de recepción. |
| **`CIERRE DESP`** | Despacho | Matriz de 72 columnas: Zona A (~80% heredado por fórmula de `CIERRE RECEP`) y Zona B (variables de alisto, `MB52`, `Mov 641/643` e inconsistencias de despacho). |
| **`PARA N.C DESP` / `STOCK CONTROL DE INVENTARIO`** | Despacho | Liquidación de mermas/gastos de despacho y control consolidado de saldos en almacenes. |
| **`ERASER`** | Auxiliar macro | Hoja de trabajo donde `Mueve51` formatea en paralelo `MB51 101-102` y `MB51 641-642`. |

#### B. Libro de Control de Calidad (`Control de calidad.xlsm`)

Compuesto por dos núcleos operativos más hojas de distribución (*Validado en operación en 10+ archivos reales*):

* **`CONTROL DATA`:** Formulario de recibo en muelle (encabezado con indicaciones de ubicación `A001/A004/Acondicionamiento`, contenedor, nacionalización `41...`, y tabla de líneas con Material proveedor, Material SAP, confirmación `C/X`, curva sistema/física, descripción, precio `VKP2`, reparto `ALISTO/A001/A004/Especial`, conteo de bultos enteros/complementos, `TOTAL DE BULTOS`, `TOTAL DE UNIDADES`, `DIFERENCIA EN UNIDADES` y `OBSERVACIONES`).
* **`BASE DE DATOS` (secuencia de 7 pasos impresa en encabezados reales):**
  1. `ME80FN` (Consolidar cantidad de `PRK` y `UN`).
  2. Transacciones `MAST` y `STPO` (Ordenar por lista, material SAP y cantidad/curva).
  3. Consolidar Materiales y variantes sueltas (Unificar pasos 1 y 2 en una sola lista).
  4. Búsqueda de Descripción (Ingresar lista consolidada en `MM60`).
  5. Búsqueda de Mat. Proveedor (`SE16N → Tabla EINA` con lista del paso 3).
  6. Búsqueda de Precios (`VKP2` con lista del paso 3).
  7. `UBICACIÓN MONITOR` (Asociar materiales con ubicación `IMP-XXX`).
* **Hojas de esquema/distribución:** `DIST. PARTE A`, `DIST PART A004`, `DIST- ESPECIALES`, `ESQUEMA A001`.

### 8.2 Macros VBA auditadas y brecha manual detectada

Del análisis forense del componente binario `xl/vbaProject.bin` (`CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`, `AUDITORIA_DESPACHO_MACRO.md`):

| Macro VBA | Función confirmada | Limitación o riesgo crítico |
| :--- | :--- | :--- |
| **`Format43` / `Mueve43`** | Formatea la extracción de `ME80FN` (`43...`), copia columnas de compras y elimina filas sobrantes simultáneamente en `CIERRE RECEP` y `CIERRE DESP`. | Si se alteran las columnas copiadas desde SAP, genera errores de alineación. |
| **`Mueve41`** | Copia el Pedido de Nacionalización (`41...`) en las columnas `A` a `AC` de `CIERRE RECEP`. | No completa los datos físicos de muelle ni del Packing List. |
| **`MueveCurva`** | Extrae curvas y cantidades `PRK/UN` hacia las columnas `BB`, `BC`, `BD` y `BE`. | Depende de códigos de material limpios (sin notación científica). |
| **`Mueve51`** | Formatea en `ERASER` dos bloques de `MB51`: `101–102` (→ Col BF) y `641–642` (→ Col U). | Requiere consulta `MB51` correctamente filtrada en Centro `C001`. |

**Hallazgo clave:** Ninguna macro corporativa escribe en las columnas `AS:AT` (`ZDESCARGA`) ni `AW:AY` (`PACKING LIST`), lo que dejaba miles de diferencias negativas artificiales hasta que el analista transcribía los datos manualmente (o mediante las tiras de pegado rápido de ACR).

### 8.3 Fórmulas críticas, controles y errores frecuentes de formato

| Celda / Columna | Fórmula nativa en `CIERRE RECEP` / `CIERRE DESP` | Control que ejecuta |
| :--- | :--- | :--- |
| `CIERRE RECEP` Col H | `=+G-J-N-O+L+P+Q` | Calcula `RECIBIDO REAL & FISICO` partiendo del Pedido `41` menos revuelto saliendo, faltante y dañado, más revuelto entrando, sobrante y Mov `501`. |
| `CIERRE RECEP` Col AU | `=+AT-H` | Verifica que unidades de descarga en muelle (`AT`) cuadren contra `RECIBIDO REAL & FISICO` (`H`). Debe ser `0`. |
| `CIERRE RECEP` Col AZ | `=+AX-H` | Verifica unidades según Packing List (`AX`) contra `H`. |
| `CIERRE RECEP` Encabezados | `B5 = AW_total`; `B6 = AS_total`; `B7 = +B6-B5`; `D5 = IFERROR(H_total/B5, "")` | Cuadre global de bultos teóricos vs. recibidos y promedio de unidades por bulto. |
| `CIERRE DESP` Col J, Z, AC, AH, AI | `J = P/O`; `Z = +Q+S+U+V+W`; `AC = +AB-J`; `AH = +U+V`; `AI = AC+AE+AF+AG` | Convierte unidades a prepacks, suma inconsistencias de despacho, compara `101` vs `641`, calcula NCR despacho y revisión final de stock. |

**Controles contra errores de formato en Excel (Validado en operación)**

1. **Separadores numéricos (formato español/europeo vs. inglés):** Al copiar datos desde SAP GUI o Packing Lists de proveedores europeos/asiáticos, el punto puede ser separador de miles (`1.000,00`) y la coma separador decimal. Siempre verificar la configuración regional antes de sumar o multiplicar.
2. **Notación científica en códigos SAP y HUs:** Excel convierte automáticamente códigos numéricos largos (como materiales de 10 dígitos o HUs de 18 dígitos `112345678005808817`) a notación científica (`1.12346E+17`), perdiendo precisión irreversiblemente. Formatear columnas como Texto (`@`) o anteponer apóstrofe (`'`) en Google Sheets.
3. **Unidades de medida heterogéneas (`PRK` vs. `UN`, `SET` vs. `DOZ`):** Nunca sumar cantidades de distintas unidades de medida en una misma fila de totales sin conversión o segregación explícita.
4. **Cadenas compuestas en `=SUM()`:** Cuando la columna `AS` contiene texto como `'39*60 1*78'`, la función `=SUM()` de Excel ignora la celda como texto y subestima el total de bultos; verificar siempre contra el total físico real de bultos.
5. **Preservación de macros `.xlsm`:** No guardar plantillas `.xlsm` como `.xlsx` si se requiere conservar `xl/vbaProject.bin`, y no borrar manualmente filas de `CIERRE RECEP` sin considerar su impacto en `CIERRE DESP` y `PORTADA` (prevención de errores `#REF!`).

### 8.4 Dependencias entre SAP, Excel, correos y distribución

El flujo operativo depende de cuatro puntos de sincronización manual: (1) extracción de tablas ALV desde SAP GUI hacia las hojas de entrada de Excel (`ME80FN`, `SE16N`, `MM60`, `VKP2`, `MB51`); (2) recepción por correo/carpeta del archivo `Control de calidad.xlsm` y los documentos de aduana/proveedor; (3) envío de correo/mensaje estandarizado de notificación de ingreso en sistema (*"Se informa que el ingreso a nivel de sistema del Contenedor XXX, quedo listo."*), y (4) generación y archivo del libro oficial cerrado que habilita el flujo de distribución a tiendas (`DISTRIBUCION EKONO.xlsm` y `CIERRE DESP`).

---

## 9. ACR / Receiving Closure Assistant (Herramienta personal de apoyo)

> **Aclaración de gobernanza:** ACR (Asistente de Cierre de Recepción / ReconcileAI) —alojado en el repositorio personal `D4RKL0RD-J0571N/3-way-inventory-reconciliation`— es una herramienta personal de apoyo y conciliación local. **NO** es un sistema corporativo oficial de Tiendas Ekono, no tiene conexión directa con SAP y ninguna regla implementada en su código debe interpretarse automáticamente como norma oficial de SAP o de la empresa.

### 9.1 Objetivo y problemas operativos que resuelve

ACR nació como un copiloto local determinista (sin conexión a internet ni llamadas a APIs externas) para atacar cinco cuellos de botella concretos observados en el cierre manual en Excel:

1. **Vacío en columnas `AS:AT` y `AW:AY`:** Las macros corporativas no completan las tiras de `ZDESCARGA` ni `PACKING LIST`, obligando a transcripción manual celda por celda.
2. **Columnas desplazadas en `CONTROL DATA`:** La inserción manual de columnas (*Tarima*, *Ubicación*) rompe fórmulas `BUSCARV`; ACR usa mapeo heurístico por nombre de encabezado.
3. **Empaques compuestos (`39*60 1*78`):** `QuantityEngine` parsea expresiones compuestas, bultos complementos y unidades sueltas sin que fallen las sumas.
4. **Error de "bulto fantasma" (`1.0`) en líneas en cero o Parte B:** Aplica la Regla del Bulto Cero (`0.0`) y excluye líneas `ZeroTotal` por defecto de tiras y hoja `Bultos`.
5. **Protección contra errores de formato SAP y daño a macros:** Limpia tablas copiadas del portapapeles de SAP GUI y exporta libros `.xlsm` verificando el hash SHA-256 de `xl/vbaProject.bin` antes y después de escribir.

### 9.2 Las tres fuentes de conciliación y reglas de negocio en código

ACR recibe dos archivos Excel de entrada —el libro de Control de Calidad (detectado por firma de hoja `CONTROL DATA`) y la plantilla maestra de cierre (detectada por `CIERRE RECEP`, incluso si el usuario los carga intercambiados o en un archivo híbrido como `IMP-218`)— y concilia tres evidencias: (1) PO `43` / Pedido `41`, (2) Control de Calidad en muelle y (3) Packing List / Bultos.

Reglas verificadas directamente en el código fuente C# (`DiscrepancyClassifier.cs`, `QuantityEngine.cs`, `OperationalSafetyPolicy.cs`) y en `_.Context`:

* **Regla Cardinal (`DiscrepancyClassifier.cs`):** Calcula `totalShortageUnits` y `totalOverageUnits` por separado; nunca netea faltantes y sobrantes de materiales distintos.
* **Detección de candidatos a Revuelto (`DetectRevueltoPairs`):** Empareja de forma codiciosa (*greedy 1:1*) un faltante (`DifferenceUnits < 0`) con un sobrante cuya magnitud exacta coincida con `Math.Abs(shortage.DifferenceUnits)`. Es una sugerencia visual que siempre requiere verificación física humana.
* **Estados de clasificación:** `ExactMatch`, `Shortage`, `Overage`, `RevueltoCandidate`, `CartonMismatchOnly`, `DamageOnly`, `UnexpectedItem`, `MissingItem`, `ZeroTotal` (`SIN MOVIMIENTO (0 TOTAL)`), `PendingPart` y `BlindSetup` (`PAUSA_SIN_CONTROL_CALIDAD`).
* **Blindaje de identificador de contenedor (corrección `IMP-207 → 288`):** Impide que etiquetas de resumen (*Faltante, Dañado, Sobrante, Total, Bulto, Valor, NCR*) sobrescriban el código `IMP-XXX`, con respaldo en el nombre del archivo.
* **Notación científica en Validador SAP (`sanitizer.ts`):** Decodifica notación científica numérica real (`1.455102001E+09` → entero limpio) mientras preserva códigos alfanuméricos de proveedor que aparentan notación científica (como `1E2`). *(Esto aclara la contradicción aparente entre `SOP_RECEPCION_SAP.md` y `WIKI.md`; ver Sección 14.3).*
* **Palabras clave de ajuste en observaciones (`QuantityEngine.cs`):** Detecta `"MAS 1PK"`, `"MAS 1 PK"`, `"+1PK"`, `"MENOS 1PK"`, `"MENOS 1 PK"`, `"-1PK"`.
* **Seguridad operativa (`OperationalSafetyPolicy.cs`):** Bloquea escrituras no autorizadas sobre rutas de producción, utiliza escritura atómica y exige revisión humana antes de trasladar salidas al libro oficial.

### 9.3 Comparativa de ediciones y herramientas personales relacionadas

| Edición / Herramienta | Stack tecnológico | Estado real verificado | Notas y discrepancias documentales |
| :--- | :--- | :--- | :--- |
| **ACR Desktop (Principal)** | C# · WPF/MVVM · OpenXML · `net9.0` (`Acr.Core`, `Acr.Infrastructure`, `Acr.Desktop`, `Acr.Tests`) | Activa (221 pruebas unitarias declaradas; v2.1.0; ejecutable portable Windows x64 ~62 MB sin firma digital). | `_.Context` (web) menciona `.NET 10`, pero `KNOWN_LIMITATIONS.md` y `ACR_Propuesta_Tecnica_Operativa_ES.docx` confirman que sigue en `net9.0`. |
| **ACR Web (`web/`)** | React 19 · TypeScript · Vite 6 · Tailwind 4 · SheetJS · JSZip | Activa (100% en navegador, 3 demos: `IMP-901`, `IMP-909`, `IMP-184`). | La documentación web está parcialmente desactualizada (cita 181 pruebas y flujos Streamlit); además `web/src/data/sapCatalog.ts` citado en `_.Context` no existe en `main` (el catálogo vive en `DefaultSapCatalog.cs`). |
| **ACR Legacy (`app.py`, `cli.py`)** | Python · Streamlit · openpyxl | Histórico / Legado (solo CLI/lotes). | No incluye correcciones de `IMP-207`, explosión BOM por mayor residuo, detección por firma de hoja ni *blind receiving*. |
| **Herramientas hermanas (`_.Context`)** | *ALMACEMA Control Diario* (React 19 / PWA / Portable HTML + sync Google Sheets) y *RADAR Audit & Ledger* (React 19 / ExcelJS / Portable HTML) | Herramientas personales activas de seguimiento diario (6 etapas) y auditoría de libros RADAR. | Complementan el flujo personal; no sustituyen SAP ni reportes oficiales. |

Las 8 áreas funcionales implementadas en ACR Desktop/Web son: (1) Cuadre & Bultos, (2) Ficha 360° Material, (3) Tabla Semáforo, (4) Explosión Curvas (BOM), (5) Validador SAP, (6) Copiar a Excel & Exportar (tiras `AS:AT` y `AW:AY` + `.xlsm` Macro-Safe), (7) Checklist físico (7 ítems) y (8) SAP & Wiki.

### 9.4 Limitaciones conocidas de ACR (`KNOWN_LIMITATIONS.md`)

* **Sin integración directa con SAP:** No lee ni escribe transacciones en SAP; toda entrada depende de archivos `.xlsx/.xlsm` y copiado manual desde SAP GUI.
* **Formatos no soportados:** No procesa `.xls` binarios antiguos, PDFs (DUA/NCR), documentos escaneados, correos `.msg/.eml` ni fotografías.
* **Alcance de *blind receiving*:** Solo activa `PAUSA_SIN_CONTROL_CALIDAD` cuando el físico total es `0` con declarado `> 0`; conteos parciales siguen el flujo estándar de discrepancias.
* **Restricciones de entorno:** Ejecutable Windows x64 no firmado (posible aviso de Windows SmartScreen); edición web limitada por memoria del navegador en libros muy pesados; el gate histórico de aprobación formal de Fase 2-B nunca se cerró documentalmente aunque sus pruebas pasan.

---

## 10. Catálogo de incidencias y resolución de problemas

Matriz consolidada a partir de `DefaultSapCatalog.cs` (`DIAG-01` a `DIAG-03`), `WIKI.md`, `CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`, `_.Context` y observaciones operativas reales:

| Código / Incidencia | Síntoma observado | Causas posibles | Diagnóstico y acción conocida |
| :--- | :--- | :--- | :--- |
| **`DIAG-01` Faltante aparente o real** | Unidades Muelle < Factura `41` en `CIERRE RECEP` o `CONTROL DATA`. | (1) Se copió solo `ALISTO` omitiendo `A001/A004`; (2) Mercadería en Parte B (RADAR); (3) Revuelto con otro material; (4) Faltante real de proveedor. | Revisar `TOTAL DE UNIDADES` en `CONTROL DATA`; cruzar RADAR; consultar `ME80FN`, `ME23N` y `MB51` (`101–102`). Solo si se confirma faltante real, iniciar SOP-NCR-01. |
| **`DIAG-02` Sobrante físico** | Unidades Muelle > Factura `41`. | (1) Revuelto (llegó en lugar de otro código); (2) Envío de más dentro/fuera de tolerancia del proveedor; (3) Error de conteo o confusión `PRK` vs `UN`. | Descartar revuelto (`SE16N` `EINA/STPO`); revisar tolerancia de sobreentrega en `ME23N`; escalar a Compras para ampliación de PO (`ME22N`) o verificar si ya existe una PO dedicada a `EXCEDENTES` dentro del mismo `41...`. |
| **`DIAG-03` Revuelto (mercadería mezclada)** | Faltante en material A y sobrante de magnitud igual o similar en material B del mismo proveedor. | Error de etiquetado o empaque en origen. | Verificar si la suma neta es `0` o cercana; validar estilos/tallas en `SE16N` (`EINA/STPO`) y físicamente en muelle; registrar ambos en `CIERRE RECEP` (`J/K` y `L/M`). Si no existe código SAP, remitir a creación de código. |
| **Error `VL3IN` o `MOST` en SAP** | SAP responde que la transacción o tabla no existe. | Error tipográfico heredado de borradores antiguos (`I` en vez de `1`; `O` en vez de `A`). | Usar `VL31N` (Entrega Entrante) y `MAST` (Enlace Material–BOM). |
| **Confusión con `522` en RFUI** | Dudas al buscar "Movimiento 522" en documentación de MM-IM. | En MM-IM `522` es reversa de producción/WIP, no recepción de importaciones. | Validado en operación (PV-03 cerrado): en `/SCWM/RFUI` (`C001` / `YE00`), `522` es el atajo `05-02-02 Create Adhoc HU WT` (`ID` + `ClProc: Y999` → `TipUMp: Z002` → `UbicDest: IMP-XXX` + `UMpDes` → `Enter` auto-llena casilla gris). |
| **Notación científica en Excel (`E+09` / `E+17`)** | Códigos de material o HUs de 18 dígitos pierden los últimos dígitos al pegar. | Excel interpreta cadenas numéricas largas como números flotantes. | Formatear columna como Texto (`@`) antes de pegar, anteponer `'` en Sheets o limpiar en Validador SAP de ACR. |
| **Columnas desplazadas / `#N/A` en `BUSCARV`** | El 100% de cruces contra `CONTROL DATA` falla. | El operador insertó columnas adicionales (*Tarima*, *MASTER PACK*) desplazando índices fijos. | Verificar encabezados por nombre o usar búsqueda indexada / ACR; no asumir letras de columna fijas en `CONTROL DATA`. |
| **Fórmula `=SUM()` devuelve `0` en Col AS** | Total de bultos en `CIERRE RECEP` no coincide con muelle. | Presencia de cadenas compuestas de texto (`'39*60 1*78'`). | Sumar el valor numérico de bultos enteros + complementos (o usar tiras numéricas/hoja `Bultos` validada). |
| **Errores `#REF!` en `PORTADA` o `CIERRE RECEP`** | Campo Proveedor o filas inferiores muestran `#REF!` (observado en `IMP-219` y `IMP-225`). | Eliminación manual de filas o pegado fuera de rango que rompió enlaces con macros. | No eliminar filas a mano sin ejecutar `Mueve43` en una copia limpia; verificar enlaces en `PORTADA` y `DATOS GENERALES` antes de imprimir. |
| **Bultos fantasma (`1.0`) en Parte B** | Líneas con 0 unidades muestran 1 bulto en `AS/AW`. | Valor por defecto erróneo en cálculos antiguos. | Aplicar Regla del Bulto Cero (`AS=0`, `AT=0`, `AW=0`, `AX=0`, `AY=0`). |
| **Contenedor pausado `>14 días` sin CC** | Contenedor montado a ciegas sin avance a cierre. | Pendiente descarga física o entrega de archivo `Control de calidad.xlsm`. | Mantener NCR bloqueado en `$0.00` y escalar seguimiento a muelle/Control de Calidad según alerta de envejecimiento (`>7 días` aviso, `>14 días` crítico). |

---

## 11. Glosario operativo y técnico

| Término / Sigla | Definición operativa y técnica |
| :--- | :--- |
| **`427` (`/SCWM/RFUI`)** | Atajo validado de Radiofrecuencia EWM usado en Notas de Crédito para extraer/reembalar parcialmente unidades de un material desde la HU origen del contenedor (`UMpOr`) hacia una nueva HU (`8000021`) creada en `/SCWM/PACK AC03`, antes de trasladarla con `522` a `NOTAS DE CREDITO`. |
| **`711` / `712` (Baja y Alza de inventario)** | Clases de movimiento SAP para diferencias de inventario de almacén (WM / Embedded EWM): `711` = Salida / Baja (`− stock`, *GI inv.diff.:whse*); `712` = Entrada / Alza (`+ stock`, *GR inv.diff.:whse*), liquidadas desde `/SCWM/DIFF_ANALYZER` (sentido inverso al par MM-IM `701` alza / `702` baja). |
| **`8000018` vs. `8000021`** | Códigos de Material de Embalaje EWM: `8000018` se usa en entregas entrantes de contenedores (`/SCWM/PRDI`); `8000021` se usa en `/SCWM/PACK` (`AC03`) para crear HUs de ajustes, salidas y Notas de Crédito. |
| **BTS / Rezagado / RTE** | **BTS** = reporte de sobrantes, revueltos y saldos de PRK (destino habitual: Outlet; compuerta obligatoria antes del cierre). **Rezagado** = mercadería extraviada temporalmente que puede reaparecer. **RTE (Transversal)** = solicitud de stock a almacenes cuando Ecommerce no tiene existencia. |
| **`F1` / `F2` / `Q3` (Clases de stock EWM)** | Tipos de stock en `/SCWM/MON`: `F1` = *Unrestricted-Use in Putaway*; `Q3` = *Stock in QI in Putaway* (destino obligatorio para NCR en ubicación `NOTAS DE CREDITO`). Regla de transición: `F1→Q3` directo; si viene en `F2`, pasar obligatoriamente `F2→F1→Q3`. |
| **`/SCWM/PACK` (`AC03`) · `/SCWM/DIFF_ANALYZER`** | `/SCWM/PACK` (`C001` / `AC03`) = Puesto de trabajo Embalar general para crear HUs de ajustes/NCR (`8000021`). `/SCWM/DIFF_ANALYZER` = Analizador de diferencias de almacén para liquidar `711/712` hacia ERP. |
| **`A001`** | Almacén principal en CEDI `C001` — confirmado como almacén SAP (`LGORT`) en `ME80FN` — usado para mercadería sin distribución inmediata o programada para semanas futuras (asociado a `ESQUEMA A001`). |
| **`A004`** | Almacén de Resurtido (stock de reserva en racks altos; hoja `DIST PART A004`). |
| **ACR (ReconcileAI)** | Asistente de Cierre de Recepción: herramienta personal de apoyo (no corporativa) para conciliación 3-Way en Desktop (C#), Web (React) y Legacy (Python). |
| **Alisto / Acondicionamiento** | Zona y proceso de preparación de mercadería para distribución inmediata a tiendas. |
| ***BOM (Bill of Materials)*** | Lista de materiales que define qué componentes hijos (tallas/colores) integran un Prepack padre (`MAST` + `STPO`). |
| **Bulto Entero / Complemento (Pico)** | Caja estándar completa de fábrica (Entero) vs. caja física adicional con cantidad parcial o distinta (Complemento/Pico, ej. `39*60 1*78`). |
| **`C001`** | Código del Centro Logístico / Almacén del Centro de Distribución principal de Tiendas Ekono (Importadora Almacema, S.A.). |
| **`CIERRE RECEP` / `CIERRE DESP`** | Hojas principales del libro maestro `.xlsm` para Fase 1 (Cierre de Recepción, `Mov 101`) y Fase 2 (Cierre de Despacho a Tiendas, `Mov 641`). |
| **`CLARIFICACION`** | Ubicación destino utilizada al crear la tarea de almacén de la HU desde la entrega entrante. |
| **Curva** | Cantidad y proporción de tallas/unidades que conforman un Prepack (`PRK`), definida por `MENGE` en `STPO` (ej. 1-2-2-1 = curva 6). |
| **DUA / DUCA** | Declaración Única Aduanera / Declaración Única Centroamericana que ampara legalmente la nacionalización de la importación. |
| ***EWM (Extended Warehouse Management)*** | Módulo SAP de gestión avanzada de almacenes (`/SCWM/MON`, `/SCWM/PRDI`, `/SCWM/RFUI`). |
| ***HU / UM (Handling Unit)*** | Unidad de Manipulación: matrícula única de bulto/pallet en EWM, validada siempre como cadena de 18 dígitos en rango `112345678...` (distinta del código de material de embalaje `8000018`). |
| **`IMP-XXX`** | Identificador único de importación/contenedor: sencillo (`IMP-XXX`), dividido (`IMP-XXX-1`), doble consolidado (`IMP-XXX-YYY`) y formato `XXX/YYYY` en correos de apertura. |
| **Montaje a Ciegas** | Preparación preliminar del libro de cierre usando solo datos de SAP y documentos del proveedor mientras se espera el conteo físico de Control de Calidad (`PAUSA_SIN_CONTROL_CALIDAD`). |
| **NCR (`40...`)** | Nota de Crédito (*Credit Note*): documento de reclamo económico al proveedor internacional por faltantes o daños confirmados. |
| **Parte A / Parte B (C, D)** | Particiones de una misma orden de compra o importación que llegan en contenedores o embarques separados. |
| **PO (`43...`) / Ped. Nac. (`41...`)** | Orden de Compra al proveedor (`43...`) vs. Factura comercial / Pedido de Nacionalización (`41...`). |
| **`PRK` / `UN`** | Unidades de medida: `PRK` = Prepack (bolsa/bulto surtido por curva); `UN` = Unidad individual suelta. |
| **RADAR** | Libro corporativo Excel (`RADAR CONT YYYY`) que controla programación semanal de contenedores, ETAs, costos logísticos y saldos abiertos de POs. |
| **Regla del Bulto Cero** | Regla validada que exige asignar `0.0` en bultos y unidades (`AS:AT`, `AW:AY`) para líneas sin movimiento o pendientes en Parte B. |
| **Revuelto** | Discrepancia donde el proveedor envía un material/talla/color distinto al facturado, generando un faltante en un código y un sobrante en otro. |
| **`UMP`** | Unidad de Medida de Pedido (columna límite al copiar resultados de `ME80FN`). |
| **`VKP2`** | Transacción de SAP Retail que consulta precios de venta al público (en colones CRC) para verificación en Control de Calidad. |
| **`Z970` / `Z1` / `ZALB` / `PICK` / `Z001` / `Y999` / `YE00` / `Z002`** | Parámetros locales validados de EWM en `C001` usados en atributos masivos de producto, ubicación `IMP-XXX`, acceso RFUI (`TermEstán. YE00`) y traslado ad hoc de HU (`ClProc Y999`, `TipUMp Z002`). |
| **`ZDescarga`** | Término operativo en Excel que identifica la tira de conteo físico de muelle en `CIERRE RECEP` y `Bultos` (no confirmado como transacción `/nZDescarga` en SAP productivo). |

---

## 12. Pendientes de investigación (`PENDIENTE DE VALIDACIÓN`)

La siguiente matriz consolida todos los puntos donde la información disponible es incompleta, contradictoria o no confirmada en el sistema productivo, indicando qué falta confirmar y qué fuente es necesaria:

| ID | Área | Qué falta confirmar (`PENDIENTE DE VALIDACIÓN`) | Fuente necesaria para validar |
| :--- | :--- | :--- | :--- |
| **PV-01** | SAP / Arquitectura *(VALIDADO)* | **CERRADO (24/11/2026):** Confirmado como SAP S/4HANA (SAP Retail + Embedded EWM), SID `PRO` (instancia `00`, host `172.16.5.39`), accedido mediante SAP GUI 7.70 clásico en español. (Únicamente el nivel exacto de Release/SP `S4CORE` queda oculto por restricción de perfil). | Validado directamente en SAP productivo: bloqueo de `MB1A` por obsolescencia (Nota SAP 2210569), conexión única `PRO` en SAP Logon 770 y menú integrado ERP/Retail + `/SCWM/*`. (`Sistema → Status` solo muestra *Datos de repository*). |
| **PV-02** | SAP / NCR (`ME21N` y EWM) *(CERRADO PARCIAL)* | **CERRADO EN OPERACIÓN (30/11/2026):** Secuencia completa validada con capturas SAP GUI y 68 folios (`/SCWM/PACK AC03 8000021` → `/SCWM/RFUI 427` → `/SCWM/RFUI 522` a `NOTAS DE CREDITO` → `/SCWM/MON F2→F1→Q3` → `MM60+BCCR` → `ME21N` Devol. prov. Importac./CIMP/GCP/1000 → PDF + PPT + 2 copias). Único subpunto pendiente: confirmar la clase exacta en SAP del prefijo `44...` observado como anulado («nula»). | Observación directa o capacitación con Supervisión UPC / Compras en SAP productivo. |
| **PV-03** | SAP EWM (RFUI `522`) *(VALIDADO)* | **CERRADO (24/11/2026):** Confirmado en producción que `522` corresponde al atajo `05-02-02 Create Adhoc HU WT`. Acceso con `C001` y `TermEstán.: YE00`; al ingresar `ID` (HU 18 díg.) + `ClProc: Y999` y pulsar `Enter`, SAP auto-llena `UbicProc` y `TipUMp: Z002`; luego se ingresa `UbicDest: IMP-XXX` + `UMpDes` y al pulsar `Enter` se auto-llena el campo gris confirmando el traslado. | Validado directamente con capturas y ejecución real en `/SCWM/RFUI` productivo (SID `PRO`). |
| **PV-04** | SAP EWM (Monitor y Embalaje) *(PARCIAL)* | **AVANCE (24/11/2026):** (c) Confirmados como fijos los 5 atributos (`Z1/C001/ZALB/PICK/Z001`); (d) confirmado que dejar abierto el Monitor tras `Confi.tarea.alma.fondo` es conveniencia opcional, no requisito SAP; (a–b) `/SCWM/LS01`, `/SCWM/SBST` y `/SCWM/LX45` quedan como referencia preventiva fuera del rol diario de cierres. **Pendiente:** (e) manejo excepcional si queda remanente `> 0` fuera de la HU y confirmar si `8000018` tiene excepciones. | Validación en vivo de un caso con remanente en embalaje (`Ctrl + F3`) con analista de ingresos. |
| **PV-05** | SAP (HU `80...` vs 18 dígitos) *(VALIDADO)* | **CERRADO (24/11/2026):** Verificado en el 100 % de los ingresos reales con registro EWM (13/13 contenedores): la HU real siempre tiene 18 dígitos en rango `112345678...`, mientras que `8000018` corresponde exclusivamente al código de Material de Embalaje. | Validado contra bitácora operativa `ALMACEMA_Control_Diario` (27 contenedores reales) y captura en `/SCWM/RFUI`. |
| **PV-06** | SAP (`EINA`, `MB51`, `643`, `ZDescarga`, `Z Facturas`) *(PARCIAL)* | **AVANCE (24/11/2026):** (a) `SE16N → EINA` cerrado (sin filtro `LIFNR`; salida en `MATNR/IDNLF/LMEIN`; borrar `Ctd.máx.aciertos` 500); (d) `ZDescarga` aclarado como término operativo Excel (no observado en SAP). **Pendiente:** (b) campo exacto en `MB51` para filtrar factura; (c) significado local de `Mov 643`; (e) definición formal de `Z Facturas` e `Información General`. | Revisión directa en SAP GUI y carpetas de red de Cierres Recepción. |
| **PV-07** | Aduanas (DUA) | Definir la lista oficial de campos obligatorios a validar en el DUA/DUCA y el procedimiento ante inconsistencias documentales. | Consulta con Jefatura de Recepción / Aduanas. |
| **PV-08** | Esquemas, Alisto y Almacenes *(AVANCE)* | **AVANCE (30/11/2026):** Documentados íntegramente en v1.5 los flujos de Separación de Bultos, Hojas de Alisto (app Sistema Empaque), BTS/Outlet/RTE y Esquemas de Particiones A/B/C con exportación de Stock Físico EWM (9 columnas). Resta confirmar únicamente la equivalencia formal entre `A001/A004` y almacén `01/02` en `DATOS GENERALES`. | Revisión con encargado de Esquemas / Despacho y revisión de machotes originales. |
| **PV-09** | Control de Calidad y Muelle *(AVANCE)* | **AVANCE (30/11/2026):** Documentados en v1.5 el checklist físico de 16 puntos, fotos obligatorias (cabina, laterales, chofer, placa, marchamo y descarga 25%–100% en Hoja de Patrón) y las 8 columnas visibles de Control de Calidad. Resta confirmar el criterio manual de reparto por talla cuando una curva llega incompleta. | Validación con equipo de Control de Calidad y Protección de Activos. |
| **PV-10** | Gobernanza ACR | Alinear documentación web de ACR (`web/README.md` vs `README.md`), verificar cierre formal del gate de Fase 2-B y confirmar versión objetivo (`net9.0` vs `.NET 10`) antes de cualquier piloto. | Revisión técnica del repositorio personal `3-way-inventory-reconciliation`. |
| **PV-11** | SAP / Inventarios (`711` / `712`) | Confirmar el procedimiento interno de aprobación, motivos permitidos y roles autorizados para liquidar bajas (`711`) y alzas (`712`) de inventario desde `/SCWM/DIFF_ANALYZER` en CEDI `C001`. | Consulta con Jefatura de Inventarios / Control de Inventarios en SAP productivo. |

---

## 13. Índice de referencias

### 13.1 Fuente A — Apuntes, documentación personal y plantillas operativas (Google Drive)

* `BorradorRecepcion.txt` — Apuntes originales de campo sobre recepción, prefijos SAP y secuencia EWM.
* `Borrador de procedimientos operativos.txt` — Borrador estructurado con pasos observados y lista de dudas operativas.
* `Plantilla Ingreso Recepcion.docx` — Guía visual paso a paso de `ME80FN` y Monitor (`Datos Maestros Productos → Atributo de Almacén`).
* `SOP - Procedimientos Operativos Conciliacion 3-Way.docx` (`SOP-LOG-C001-01`, v1.2) — Manual SOP de Recepción UPC y Checklist para Presidencia.
* `ACR_Propuesta_Tecnica_Operativa_ES.docx` y `Propuesta_ReconcileAI_Caso_Negocio.docx` — Propuestas técnicas y alcance funcional de ACR.
* `_.Context` — Base de contexto técnico de *ALMACEMA Control Diario*, *RADAR Audit & Ledger* y *ACR — ReconcileAI*.
* `LogOLD.txt` y `Control_Diario_Operaciones_Jostin_2026-11-21.xlsx` — Registros operativos reales de entregas `18...`, tareas EWM, HUs de 18 dígitos y ciclo de 6 etapas.
* Plantillas corporativas y expedientes anonimizados revisados: `IMP-200.xlsm`, `IMP-219.xlsm`, `IMP-207 NCR.xlsm`, `IMP-248.xlsm`, `IMP-225.xlsm`, `IMP-182 inprogress.xlsm`, libros `Control de calidad.xlsm` (IMP-325, IMP-248, IMP-226, IMP-198, IMP-218, IMP-181, IMP-89, IMP-88, IMP-295, IMP-283, IMP-348, IMP-204, IMP-208, IMP-93, IMP-85, IMP-92, IMP-87, IMP-86, IMP-244, IMP-83, IMP-207), `RADAR 13 NOV 2026.xlsx`, `WEXP7197 DISTRIBUCION EKONO.xlsm`, `DISTRIBUCION EKONO 1026.xlsm`, PDFs de NCR (IMP-207, IMP-205, IMP-82) y fotografías OCR de cuaderno de campo (`IMG_20261123_134017/22/27`).

### 13.2 Fuente B — Repositorio GitHub (`3-way-inventory-reconciliation`)

* **Repositorio principal:** `D4RKL0RD-J0571N/3-way-inventory-reconciliation`
* **Documentación principal revisada:** `README.md`, `docs/README.md`, `docs/SOP_RECEPCION_SAP.md`, `docs/WIKI.md`, `docs/CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`, `docs/quality/KNOWN_LIMITATIONS.md` y `web/README.md`. (Además se consultaron copias íntegras en Drive de `AUDITORIA_DESPACHO_MACRO.md` y `RELEASE_NOTES_DEMO.md`.)
* **Código fuente C# inspeccionado directamente:** `TransactionEntry.cs`, `DiscrepancyClassifier.cs`, `QuantityEngine.cs`, `OperationalSafetyPolicy.cs` y `DefaultSapCatalog.cs`.

### 13.3 Fuente C — Documentación técnica oficial SAP

* **Pedidos de devolución (`ME21N` / `ME22N` / `ME23N`):** SAP Help Portal — *Returns Purchase Order* y *Create Purchase Order - Advanced*.
* **Flujo Inbound ERP–EWM (`VL31N` → `/SCWM/PRDI`):** SAP Help Portal — *Inbound Scenarios*, *EWM Transaction Codes* y *Delivery Processing UI Features*.
* **Monitor y Radiofrecuencia EWM (`/SCWM/MON`, `/SCWM/RFUI`, atajo `522`):** SAP Help Portal — *Warehouse Management Monitor*, *Resource Management Using Radio Frequency* y *Perform Ad Hoc Movements for Products and HUs (RFUI 522)*.
* **Clases de movimiento (`101`, `102`, `501`, `641`):** SAP Help Portal — *Movement Types (S/4HANA)*, *Goods Movements (501)* y *Post Goods Receipt without Purchase Order*.
* **Precios Retail (`VKP2`) y Evaluaciones de Compra (`ME80FN`):** SAP Help Portal — *Display Price Overview (VKP2)* y SAP Community — *PO Order History Report (ME80FN)*.

---

## 14. Informe de cobertura documental

Este informe presenta el balance transparente de lo revisado, consolidado, contrastado y pendiente durante la construcción de este manual.

### 14.1 Fuentes examinadas y alcance real de inspección

* **Fuente A (Personal / Google Drive):** Examinada en profundidad (apuntes originales, borradores, guías paso a paso, propuestas, `_.Context`, bitácoras diarias, libro RADAR y más de 25 libros/expedientes reales anonimizados).
* **Fuente B (GitHub `3-way-inventory-reconciliation`):** Inspeccionada directamente en la rama `main` sobre 12 archivos clave (listados en la Sección 13.2), más 2 archivos (`AUDITORIA_DESPACHO_MACRO.md` y `RELEASE_NOTES_DEMO.md`) leídos íntegros desde su copia en Drive. No fue posible abrir ni verificar directamente en GitHub (por errores intermitentes de carga en vistas `/blob/main/...` y límite de pasos de navegación): `README.es.md`, `docs/HANDOFF_CONTINUATION_PROMPT.md`, `docs/PHASE_0_AUDIT_REPORT.md`, `docs/architecture/CURRENT_ARCHITECTURE.md`, `docs/architecture/TARGET_ARCHITECTURE.md`, `docs/quality/CODE_AUDIT.md`, `docs/sap-knowledge/KNOWLEDGE_EXPANSION_PLAN.md`, `docs/ui/REDESIGN_SPECIFICATION.md`, `docs/e2e/E2E_TEST_SPECIFICATIONS.md`, `docs/ai/AI_ARCHITECTURE_PROPOSAL.md`, otros servicios C# (`BomAllocationService.cs`, `DailyLogLifecycleValidator.cs`, `HistoricalIdentityMatcher.cs`, `SapClipboardSanitizer.cs`), módulos de `web/src/` y scripts Python Legacy en `src/*.py`.
* **Fuente C (SAP Help Portal / SAP Community):** Verificada para `ME21N/ME22N/ME23N`, `ME80FN`, `VL31N`, `/SCWM/MON`, `/SCWM/PRDI`, `/SCWM/RFUI` (incluyendo atajo `522`), `VKP2`, tablas `EINA/MAST/STPO` y movimientos `101/102/501/522/641`.

### 14.2 Documentación reutilizada y procedimientos consolidados vs. reconstruidos

* **Documentación existente reutilizada e integrada:** Estructura de prefijos y consultas de `SOP_RECEPCION_SAP.md` y `SOP-LOG-C001-01`; arquitectura de 3 niveles numéricos, 4 patrones de empaque, Regla del Bulto Cero y auditoría de macros VBA de `CONOCIMIENTO_EMPIRICO_BULTOS_MACROS.md`; interfaz Recepción–Despacho de `AUDITORIA_DESPACHO_MACRO.md`; guías diagnósticas `DIAG-01–DIAG-03` de `DefaultSapCatalog.cs`; reglas de ciclo de vida de 6 etapas y reconciliación RADAR de `_.Context`.
* **Procedimientos consolidados en formato SOP (15 puntos):** SOP-IMP-01 (Revisión aduanera y apertura), SOP-IMP-02 (Consultas `ME80FN/SE16N/MM60/VKP2/MB51`), SOP-IMP-03 (Ingreso SAP/EWM completo), SOP-IMP-04 (Descarga, montaje a ciegas y Control de Calidad), SOP-IMP-05 (Conciliación 3-Way, `CIERRE RECEP` y expediente físico de 7 documentos).
* **Procedimientos reconstruidos a partir de fuentes fragmentadas:** SOP-IMP-06 (Interfaz con `CIERRE DESP` reconstruida desde análisis forense de macros y `IMP-200.xlsm`) y SOP-NCR-01 (Reconstruido a partir de expedientes reales NCR `IMP-207/205/82`, `_.Context` y documentación oficial SAP `ME21N`, preservando explícitamente los pasos faltantes como `PENDIENTE DE VALIDACIÓN`).

### 14.3 Matriz de contradicciones encontradas

| Tema | Versión A (fuente) | Versión B (fuente) | Evaluación y criterio adoptado |
| :--- | :--- | :--- | :--- |
| **Transacción de Entrega Entrante** | `VL3IN` (`BorradorRecepcion.txt`, `SOP-LOG-C001-01`) | `VL31N` (`SOP_RECEPCION_SAP.md`, `DefaultSapCatalog.cs`, SAP Help Portal) | `VL31N` es correcta (`VL3IN` es error tipográfico de letra `I` por número `1`). |
| **Tabla BOM en `SE16N`** | `MOST` (`BorradorRecepcion.txt`) | `MAST` (`SOP_RECEPCION_SAP.md`, `BASE DE DATOS`, SAP estándar) | `MAST` es correcta (`MOST` es error tipográfico en apunte rápido). |
| **Significado de `522` en RFUI** | Anotado como "Movimiento 522" (`BorradorRecepcion.txt`) | En SAP Help Portal EWM, `522` es el atajo de menú `05-02-02 Create Adhoc HU WT` (en MM-IM es reversa WIP). | **Validado en operación (PV-03 cerrado):** confirmado en producción (`/SCWM/RFUI`, `YE00`) que `522` corresponde a `05-02-02 Create Adhoc HU WT` con `ClProc Y999`, `TipUMp Z002`, `UbicDest IMP-XXX` y `UMpDes`. |
| **Notación científica en Validador SAP** | Remueve/convierte `1.00E+06` (`SOP_RECEPCION_SAP.md`, `web/README.md`) | "conserva notación científica (`1E2`)" (`WIKI.md`) | Aclarado por `sanitizer.ts`: decodifica notación científica numérica real (`1.45E+09`) y preserva códigos alfanuméricos de proveedor (`1E2`). |
| **Prefijo de HU** | `80...` / `80...18` (`BorradorRecepcion.txt`, `SOP_RECEPCION_SAP.md`) | 18 dígitos `112345678...` (`LogOLD.txt`, `Control_Diario_Operaciones`) | **Validado en operación (PV-05 cerrado):** 13/13 contenedores reales confirman HU de 18 dígitos (`112345678...`); `8000018` es exclusivamente el código de Material de Embalaje. |
| **Checklist de Recepción** | 5 documentos (`IMP-207 NCR.xlsm`, sept. 2026) | 7 documentos (`IMP-200`, `IMP-219`, `SOP-LOG-C001-01`, nov. 2026) | 7 documentos es la versión más reciente y completa. |
| **Edición Desktop ACR y Docs Web** | `net9.0`, 221 pruebas (`README.md`, `KNOWN_LIMITATIONS.md`, propuesta nov. 2026) | `.NET 10` (`_.Context`), 181 pruebas / Streamlit (docs web antiguas) | `net9.0` y 221 pruebas reflejan el estado vigente de la rama `main`. |
| **Ruta `web/src/data/sapCatalog.ts`** | Citada en `_.Context` | Inexistente en rama `main` de GitHub; el catálogo reside en `DefaultSapCatalog.cs` | Se documenta `DefaultSapCatalog.cs` como fuente real verificada en GitHub. |
| **Naturaleza de `ZDescarga`** | `/nZDescarga` como transacción Z de SAP (`DefaultSapCatalog.cs`) | Término operativo de Excel para conteo de muelle (`CIERRE RECEP` / `Bultos`) | **Aclarado en operación (PV-06 d):** nunca observada como transacción SAP; se documenta como etiqueta operativa de Excel. |

### 14.4 Información pendiente de validar, áreas de investigación y limitaciones

* **Balance de cierres y brechas pendientes (ver detalle en Sección 12):** En v1.5 quedan **CERRADOS** operativamente PV-01 (S/4HANA + Embedded EWM), PV-02 (secuencia completa NCR: `/SCWM/PACK AC03 → RFUI 427 → RFUI 522 → Q3 → MM60+BCCR → ME21N`; resta solo confirmar clase SAP del prefijo `44...`), PV-03 (RFUI `522`), PV-05 (HU 18 díg. vs. `8000018/8000021`), PV-08 (flujo completo de Esquemas A/B/C, Stock Físico 9 columnas, Hojas de Alisto y BTS; resta equivalencia formal almacén `01/02`) y PV-09 (inspección 16 puntos y fotos 25–100%; resta reparto manual de curvas incompletas). Siguen abiertos PV-04e, PV-06 (b, c, e), PV-07 (campos aduaneros exactos del DUA), PV-10 y PV-11 (aprobación local de liquidaciones `711/712` en `/SCWM/DIFF_ANALYZER`).
* **Áreas que requieren investigación adicional:** Elaboración detallada de machotes de esquemas y hojas de alisto, particiones A/B/C en sistema, flujo completo de creación de códigos nuevos para revueltos y procedimientos completos de la Fase 2 (Despacho `Mov 641/643`).
* **Limitaciones de esta documentación:** No incluye capturas de pantalla embebidas de SAP GUI (para preservar fidelidad documental y privacidad) y refleja el estado del conocimiento validado al 30 de noviembre de 2026 (v1.5). Debe actualizarse iterativamente conforme se cierren los 7 puntos aún abiertos o parcialmente abiertos de la Sección 12 (PV-02, PV-04, PV-06 a PV-10, tras el cierre definitivo de PV-01, PV-03 y PV-05).