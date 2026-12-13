<div align="center">

  <img src="docs/images/banner.jpg" alt="Control Diario de Operaciones — Plataforma Logistica 3-Way SAP/EWM" width="100%" />

  <br /><br />

  # Control Diario de Operaciones

  **Control 3-Way de Contenedores de Importacion, Trazabilidad SAP/EWM, Compuertas de Calidad en Muelle, Conciliacion RADAR y Bitacora Portable sin Conexion**

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-7.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Sync-Google_Sheets_%26_ExcelJS-10B981?style=for-the-badge&logo=googlesheets&logoColor=white" alt="Google Sheets & ExcelJS" />
    <img src="https://img.shields.io/badge/Runtime-PWA_%2B_HTML_Portable-0F172A?style=for-the-badge" alt="PWA + HTML Portable" />
  </p>

  <p>
    <a href="#capacidades-principales">Capacidades</a> •
    <a href="#flujo-operativo">Flujo</a> •
    <a href="#arquitectura-del-sistema">Arquitectura</a> •
    <a href="#motor-de-higiene-de-datos">Higiene</a> •
    <a href="#inicio-rapido">Inicio Rapido</a> •
    <a href="#distribucion-portable">Portable</a> •
    <a href="README.md"><strong>English Version</strong></a>
  </p>

</div>

---

## Descripcion General

**Control Diario de Operaciones** es una aplicacion web operativa y bitacora portable sin conexion disenada para el control 3-Way de contenedores de importacion en flujos SAP/EWM. Registra cada embarque desde Aduana (`DUA`) hasta ingreso en sistema (`VL31N` / `EWM` / `HU` de 18 digitos), montaje a ciegas, Control de Calidad en muelle (`ZDescarga`), cierre de recepcion (`Mov 101`) y despacho a tiendas (`Mov 641`).

La aplicacion mantiene compatibilidad directa con el esquema `Maestro Contenedores` (`A:AA`) tanto en **Google Sheets** como en **Microsoft Excel (`.xlsx`)**, conservando formulas vivas en `Estado Maestro` (`Col O`) y `Notificacion Automatica SAP` (`Col R`) mientras protege las unidades de manipulacion (`HU`) de 18 digitos contra truncamiento por notacion cientifica.

---

## Capacidades Principales

| Modulo | Funcion |
| :--- | :--- |
| **Panel de Control Ejecutivo** | KPIs filtrables por alcance (`Todo`, `En curso`, `30d`, `7d`), deteccion automatica del cuello de botella entre etapas, embudo operativo de 6 etapas, distribucion por `Estado Maestro` (Niveles 1-7), matriz SLA de envejecimiento en muelle (`0-6d`, `7-14d`, `>14d`), cobertura documental SAP/EWM (`43` / `41` / `18` / `EWM` / `HU`), grafico semanal de actividad y exposicion separada de Parte B frente a NCR (`40...`). |
| **Bitacora de Contenedores** | Tabla operativa con busqueda global, ordenamiento y filtros combinados por campo de fecha (`fechaAct`, `fechaCreacion`, `radarEta`), `Estado Maestro`, antiguedad, integridad documental y navegacion directa desde cualquier indicador del panel. |
| **Asistente de Hitos e Inspector 360** | Actualizacion guiada paso a paso en las 6 etapas mas saldos Radar/NCR, extraccion inteligente de codigos SAP desde correos o tablas pegadas, edicion vinculada 1-a-1 de filas `VL31N` / `EWM` / `HU` e historial de auditoria por contenedor. |
| **Motor de Cruce RADAR** | Importa reportes Excel/CSV del Radar, detecta o mapea columnas, cruza registros por codigo `IMP`, raiz de importacion, `PO 43...` o `Pedido 41...`, agrupa unidades/bultos pendientes y aplica conciliaciones en lote. |
| **Cola de Notificaciones SAP** | Genera el aviso estandar de ingreso `VL31N` replicando la formula de la hoja operativa, con selector de saludo, copia en un clic al portapapeles y control de envios. |
| **Centro de Higiene y Sincronizacion** | Ejecuta 7 validaciones deterministicas con correccion asistida (fusion de duplicados, liberacion a Mov 641, alineacion de etapas), sincronizacion con Google Sheets previa confirmacion explicita, exportacion `.xlsx` de 3 pestanas con formato y respaldos `.json`. |

---

## Flujo Operativo

```mermaid
flowchart LR
    S1["1. Aduana y DUA\nSOP-IMP-01"] --> S2["2. Ingreso SAP / EWM\nVL31N 18... y HU 18 dig."]
    S2 --> S3["3. Montaje a Ciegas\nDoc. Proveedor"]
    S3 --> S4["4. Control Calidad Muelle\nCompuerta ZDescarga"]
    S4 --> S5["5. Cierre Recepcion\n3-Way Mov 101"]
    S5 --> S6["6. Despacho Tiendas\nLiberacion Mov 641"]
    S5 -. "Parcial / Faltante" .-> RDR["RADAR Parte B\no NCR 40..."]

    classDef stage fill:#0F172A,stroke:#3B82F6,stroke-width:2px,color:#F8FAFC;
    classDef gate fill:#1E293B,stroke:#F59E0B,stroke-width:2px,color:#FEF3C7;
    classDef done fill:#064E3B,stroke:#10B981,stroke-width:2px,color:#ECFDF5;
    class S1,S2,S3,S5 stage;
    class S4,RDR gate;
    class S6 done;
```

---

## Arquitectura del Sistema

```mermaid
flowchart TD
    subgraph UI["Capa de Presentacion (React 19 + Tailwind CSS v4)"]
        DASH["DashboardView"]
        TABLE["ContainerTableView"]
        WIZ["MilestoneWizardModal & ContainerDrawer"]
        RADAR["RadarCrossCheckModal"]
        NOTIF["SapNotificationsView"]
        HYG["HygieneAndSyncView"]
    end

    subgraph ENGINE["Servicios de Dominio e Integracion (src/lib/)"]
        WF["workflowEngine.ts\nKPIs, Analitica, Higiene y Parsers SAP"]
        RM["radarMatcher.ts\nCruce Multi-Hoja RADAR"]
        EX["excelService.ts\nExportacion ExcelJS 3 Pestanas"]
        GS["googleSheetsService.ts\nSync A:AA y Formulas Vivas"]
        GA["googleAuth.ts\nPopup OAuth en Memoria"]
    end

    subgraph STORE["Almacenamiento y Distribucion"]
        LS[("Navegador localStorage\n+ Respaldos JSON")]
        SHEETS[("Google Sheets API v4\nMaestro Contenedores")]
        XLSX[("Excel Ejecutivo .xlsx\n3 Pestanas")]
        PORT[("HTML Unico Portable\ny Paquete ZIP")]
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

Para consultar contratos de modulos, precedencia de `Estado Maestro` y configuracion de compilacion, ver [docs/ARCHITECTURE.es.md](docs/ARCHITECTURE.es.md).

---

## Motor de Higiene de Datos

`analyzeHygiene` audita de forma continua la bitacora activa contra siete reglas deterministicas:

| Validacion | Severidad | Condicion Detectada | Accion Sugerida |
| :--- | :--- | :--- | :--- |
| `DUPLICATE_ID` | Critico | Multiples filas comparten el mismo codigo normalizado (`IMP-XXX`). | Consolida POs, filas alineadas `VL31N`/`EWM`/`HU`, observaciones y la fecha de alta mas antigua en un solo registro. |
| `CLOSED_WITH_PENDING_RADAR` | Critico | Etapa 5 en `Cuadrado (0 Diferencias)` manteniendo un saldo Parte B o NCR abierto. | Ajusta Etapa 5 a `Parcial / Pendiente Parte B` o concilia el saldo en 0. |
| `NOTES_STAGE_CONFLICT` | Critico / Alerta | Observaciones reportan cierre completado con Etapa 5 abierta, o Mov 101 cerrado con Etapa 1 en `Pendiente Docs`. | Alinea las etapas con el estado de cierre verificado. |
| `CLOSED_STILL_BLOCKED_DISPATCH` | Alerta | Recepcion (`Mov 101`) cuadrada mientras Despacho (`Mov 641`) sigue en `Bloqueado por Recepcion`. | Libera en lote a `Pre-Cableado 80% (Listo Mov 641)`. |
| `MISSING_SAP_DOCS` | Alerta | Registro activo en `Listo y Notificado` sin `VL31N` o `HU` de 18 digitos. | Abre la bitacora filtrada para completar referencias SAP. |
| `OVERDUE_RADAR_ETA` | Alerta | Saldo Parte B abierto cuya `radarEta` es anterior a la fecha local actual. | Filtra los saldos con ETA vencida en la bitacora. |
| `SPLIT_SUFFIX_WITHOUT_RADAR` | Alerta | Contenedor fraccionado (`-[1-9]`) sin estado Radar ni contenedor relacionado registrado. | Filtra contenedores fraccionados para verificar Parte B. |

---

## Inicio Rapido

### Requisitos Previos

- **Node.js 20+** y **npm** (o **Bun**)
- Cuenta de Google con permisos de edicion sobre la hoja operativa (solo requerida para sincronizacion en vivo con Google Sheets)

### Instalacion y Ejecucion

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`. Las variables de entorno de plantilla se encuentran en `.env.example`.

### Comandos Disponibles

| Comando | Descripcion |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo Vite en el puerto `3000`. |
| `npm run lint` | Ejecuta verificacion estricta de tipos TypeScript (`tsc --noEmit`). |
| `npm run build` | Compila la aplicacion PWA de produccion en `dist/`. |
| `npm run build:portable` | Genera el archivo HTML autocontenido en `dist-portable/index.html` y lo copia a `portable/` y `public/portable/`. |
| `npm run preview` | Sirve localmente la compilacion de produccion para validacion. |
| `npm run clean` | Limpia `dist/`, `dist-portable/` y artefactos temporales. |

---

## Distribucion Portable

El proyecto incluye una distribucion portable sin instalacion para equipos sin Node.js:

| Modalidad | Archivo de Entrada | Alcance |
| :--- | :--- | :--- |
| **Archivo Unico Offline** | `portable/Control_Diario_ALMACEMA_Portable.html` | Se abre directamente en Chrome o Edge (`file://`). Incluye panel, bitacora, asistente de hitos, cruce RADAR, higiene, respaldos `.json` e importacion/exportacion `.xlsx`. |
| **Portable + Google Sheets** | `portable/Abrir_Con_Google_Sheets.bat` | Inicia un servidor HTTP local en `http://localhost:4173` mediante Python o PowerShell nativo de Windows para habilitar el popup OAuth de Google Sheets sin instalar Node.js. |

Para recompilar y empaquetar el ZIP portable en Windows:

```bat
empaquetar_portable.bat
```

El service worker de la PWA excluye `/portable/` y `.zip` del respaldo de navegacion (`NetworkOnly`), y `portableDownload.ts` valida los bytes magicos del ZIP (`PK\x03\x04`) antes de entregar la descarga.

---

## Releases y Versionado

Las publicaciones se automatizan mediante `.github/workflows/release.yml` y se registran en [CHANGELOG.es.md](CHANGELOG.es.md) / [CHANGELOG.md](CHANGELOG.md).

- **Disparo por etiqueta**: Al publicar una etiqueta semantica (por ejemplo, `v1.0.0`), el flujo verifica tipos, compila el HTML portable, empaqueta `ALMACEMA_Control_Diario_Portable.zip`, genera `SHA256SUMS.txt`, extrae las notas de `CHANGELOG.md` y publica el Release en GitHub automaticamente.
- **Disparo manual**: Desde **Actions -> Release -> Run workflow** en GitHub, indique la etiqueta destino (por ejemplo `v1.0.0`) y opcionalmente marque borrador (`draft`) o pre-release.

---

## Seguridad y Manejo de Datos

- **Tokens OAuth en Memoria**: El token de acceso de Google Sheets (`https://www.googleapis.com/auth/spreadsheets`) se conserva exclusivamente en memoria y se limpia al cerrar sesion o recargar la pagina. Nunca se almacena en `localStorage` ni `sessionStorage`.
- **Escrituras Confirmadas**: Toda escritura hacia Google Sheets exige confirmacion explicita en un dialogo que muestra el nombre del libro destino, pestana, rango (`A6:AA`) y cantidad de contenedores afectados.
- **Configuracion Privada**: Mantener `.env`, dominios autorizados de Firebase y libros operativos exportados fuera de commits publicos.

---

<details>
<summary><strong>Esquema de Columnas (Maestro Contenedores, A:AA)</strong></summary>

| Col | Campo | Proposito |
| :--- | :--- | :--- |
| `A` | `numero` | Indice secuencial de fila |
| `B` | `contenedor` | Codigo normalizado de contenedor (`IMP-XXX`) |
| `C` | `fechaAct` | Fecha de ultima actualizacion (`YYYY-MM-DD`) |
| `D` | `po` | Ordenes de compra SAP (`43...`) separadas por `/` |
| `E` | `pedidoNac` | Pedido de nacionalizacion (`41...`) |
| `F` | `entregaVl31n` | Entrega entrante SAP (`18...`), alineada 1:1 con `G` y `H` |
| `G` | `docEntregaEwm` | Referencia de entrega / tarea EWM |
| `H` | `hu` | Unidad de manipulacion de 18 digitos (escrita como texto explicito en Sheets) |
| `I`–`N` | `s1Aduana` .. `s6CierreDespacho` | Estados de las seis etapas operativas |
| `O` | Formula viva | Formula `IF(...)` que calcula `Estado Maestro` (Niveles 1-7) |
| `P` | `observaciones` | Observaciones operativas |
| `Q` | `saludo` | Saludo del aviso (`Buenos dias`, `Buenas tardes`, `-`) |
| `R` | Formula viva | Formula `IF(F<>"-", ...)` que genera el aviso SAP VL31N |
| `S` | `notas` | Notas de proveedor o comentarios adicionales |
| `T`–`Z` | `radarEstado` .. `radarReferencia` | Estado RADAR Parte B / NCR, unidades, bultos, ETA, contenedores relacionados y referencia |
| `AA` | `fechaCreacion` | Fecha original de alta en el control operativo (`YYYY-MM-DD`) |

</details>

<details>
<summary><strong>Estructura del Proyecto</strong></summary>

```text
Diary-Control-/
├── .github/
│   └── workflows/release.yml          # Publicacion automatizada de GitHub Releases y ZIP portable
├── docs/
│   ├── images/banner.jpg              # Banner editorial del repositorio
│   ├── ARCHITECTURE.md                # Referencia tecnica de arquitectura (EN)
│   └── ARCHITECTURE.es.md             # Referencia tecnica de arquitectura (ES)
├── portable/
│   ├── Abrir_Con_Google_Sheets.bat    # Lanzador HTTP local en Windows sin instalacion
│   ├── Control_Diario_ALMACEMA_Portable.html
│   └── LEEME_PORTABLE.txt             # Guia portable bilingue
├── public/
│   └── portable/                      # Artefactos HTML y ZIP verificados para descarga
├── src/
│   ├── components/                    # Panel, Bitacora, Asistente, Inspector, RADAR, Higiene, Avisos
│   ├── data/                          # Estado inicial limpio (0 registros) y configuracion base
│   ├── hooks/                         # Hooks de instalacion PWA y estado sin conexion
│   ├── lib/                           # Motor de flujo, cruce RADAR, ExcelJS, Sheets y Auth
│   └── types/                         # Modelos canonicos de dominio, catalogos y etiquetas
├── CHANGELOG.md                       # Historial de versiones (Ingles)
├── CHANGELOG.es.md                    # Historial de versiones (Espanol)
├── empaquetar_portable.bat            # Script Windows de compilacion y empaquetado ZIP
├── README.md                          # Documentacion (Ingles)
├── README.es.md                       # Documentacion (Espanol)
├── vite.config.ts                     # Configuracion de compilacion PWA de produccion
└── vite.portable.config.ts            # Configuracion de compilacion en un solo archivo HTML
```

</details>
