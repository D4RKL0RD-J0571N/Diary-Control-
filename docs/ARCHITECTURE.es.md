# Arquitectura Tecnica

[English Version](ARCHITECTURE.md) | [Volver al README](../README.es.md)

## Diseno del sistema

La aplicacion es una Single Page Application (SPA) ejecutada en el cliente con React 19 y TypeScript. El estado operativo reside en React respaldado localmente en `localStorage`, con sincronizacion explicita iniciada por el usuario hacia sistemas externos (Google Sheets API v4, libros de Excel `.xlsx` y respaldos `.json`).

### Modulos clave (`src/lib/`)

| Modulo | Responsabilidad |
| --- | --- |
| `workflowEngine.ts` | Logica canonica del negocio: normalizacion de codigos de contenedor, extraccion de tokens SAP (`PO 43...`, `Pedido 41...`, `VL31N 18...`, `EWM`, `HU` de 18 digitos), serializacion alineada 1-a-1 de entregas, calculo de `Estado Maestro`, formato de notificacion SAP, calculo de envejecimiento, analisis de higiene, KPIs base (`computeDashboardMetrics`) y analitica extendida (`computeDashboardAnalytics`). |
| `radarMatcher.ts` | Procesa reportes Excel/CSV del Radar, detecta encabezados y mapeo de columnas, cruza filas contra contenedores activos (`IMP`, raiz `IMP`, `PO` o `Pedido 41`), agrupa unidades/bultos pendientes y genera actualizaciones en lote. |
| `excelService.ts` | Importa libros operativos `.xlsx` existentes y exporta reportes ejecutivos de 3 pestanas (`Dashboard`, `Maestro Contenedores`, `Catalogos`) con estilos, anchos de columna, filtros y formulas vivas mediante `exceljs`. |
| `googleAuth.ts` | Gestiona el inicio de sesion con Google en el cliente mediante Firebase Auth (`signInWithPopup`) con el alcance `https://www.googleapis.com/auth/spreadsheets`. Conserva el token OAuth unicamente en memoria. |
| `googleSheetsService.ts` | Lee y escribe la pestana `Maestro Contenedores` (`A6:AA`), valida metadatos de la hoja destino, preserva formulas vivas en las columnas `O` y `R`, asegura los encabezados de Radar y fecha de ingreso en `T5:AA5` y protege las HU de 18 digitos como texto. |
| `portableDownload.ts` | Descarga `/portable/*.zip` y `/portable/*.html` con `cache: 'no-store'`, verifica los bytes magicos del archivo ZIP (`50 4B 03 04`) o el tamano del HTML compilado y dispara la descarga validada en el navegador. |

## Modelo de dominio

### Ciclo de vida del contenedor (6 etapas)

Cada registro `ContainerRecord` avanza por seis etapas definidas en `src/types/operations.ts`:

1. **Etapa 1 — `s1Aduana`**: Aduana y DUA (`DUA y Docs Listos`, `En Radar / Transito`, `Pendiente Docs`).
2. **Etapa 2 — `s2IngresoSap`**: Ingreso a sistema SAP/EWM (`Listo y Notificado`, `Pendiente Ingreso SAP`, `En Proceso EWM/RFUI`, `Sin Doc. 18... Aun`).
3. **Etapa 3 — `s3MontajeCiegas`**: Montaje a ciegas (`Listo (Completo)`, `Listo (Solo Doc. Proveedor)`, `En Cola A Ciegas`, `Pendiente`).
4. **Etapa 4 — `s4ControlCalidad`**: Control de Calidad en muelle / ZDescarga (`CC Aprobado (ZDescarga)`, `Pendiente Revision Final CC`, `Sin CC (Espera Muelle)`).
5. **Etapa 5 — `s5CierreRecepcion`**: Cierre de recepcion 3-Way / Mov 101 (`Cuadrado (0 Diferencias)`, `Pausa sin Control Calidad`, `Pendiente Revision CC`, `Parcial / Pendiente Parte B`, `Discrepancia / NCR (40...)`, `Pendiente Cierre`).
6. **Etapa 6 — `s6CierreDespacho`**: Cierre de despacho a tiendas / Mov 641 (`Cierre Despacho Listo`, `Pre-Cableado 80% (Listo Mov 641)`, `En Distribucion Tiendas`, `Bloqueado por Recepcion`).

### Jerarquia derivada de `Estado Maestro`

`computeEstadoMaestro` replica exactamente la formula de la columna `O` en 9 estados ordenados de mayor a menor precedencia:

1. `7. Cierre Total (Recep + Desp)` — Etapa 6 es `Cierre Despacho Listo`
2. `6. Recepcion Cerrada (Listo Recep.)` — Etapa 5 es `Cuadrado (0 Diferencias)`
3. `6. Recepcion Cerrada con NCR` — Etapa 5 es `Discrepancia / NCR (40...)`
4. `6. Recepcion Parcial (Pend. Parte B)` — Etapa 5 es `Parcial / Pendiente Parte B`
5. `5. En Auditoria Control Calidad` — Etapa 4 contiene `Revision`
6. `4. Pausa sin CC (Montado a Ciegas)` — Etapa 5 es `Pausa sin Control Calidad`
7. `3. Ingresado SAP (Espera Cierre)` — Etapa 2 es `Listo y Notificado`
8. `2. Doc SAP Listo (Pend. Ingreso)` — Etapa 2 es `Pendiente Ingreso SAP`
9. `1. En Cola Conteo a Ciegas` — Estado por defecto

### Clasificacion de codigos de contenedor

- **Contenedor sencillo**: Identificador estandar (por ejemplo, `IMP-264`).
- **Contenedor fraccionado**: Sufijo de un digito `-[1-9]` (por ejemplo, `IMP-291-1`), marcado para control de Parte B / Radar.
- **Contenedor doble**: Sufijo multidigito `-\d{2,4}` (por ejemplo, `IMP-272-273`).

## Esquema de columnas (`Maestro Contenedores`, Fila 6+)

| Col | Campo (`ContainerRecord`) | Notas |
| --- | --- | --- |
| `A` | `numero` | Numero secuencial de fila |
| `B` | `contenedor` | Codigo normalizado (`IMP-XXX`) |
| `C` | `fechaAct` | Fecha de ultima actualizacion (`YYYY-MM-DD`) |
| `D` | `po` | Ordenes de compra SAP (`43...`) separadas por `/` |
| `E` | `pedidoNac` | Pedido de nacionalizacion (`41...`) |
| `F` | `entregaVl31n` | Entrega entrante (`18...`), alineada con `G` y `H` |
| `G` | `docEntregaEwm` | Documento de entrega / tarea EWM |
| `H` | `hu` | Unidad de manipulacion de 18 digitos (escrita con `'` en Sheets) |
| `I` | `s1Aduana` | Estado Etapa 1 |
| `J` | `s2IngresoSap` | Estado Etapa 2 |
| `K` | `s3MontajeCiegas` | Estado Etapa 3 |
| `L` | `s4ControlCalidad` | Estado Etapa 4 |
| `M` | `s5CierreRecepcion` | Estado Etapa 5 (Mov 101) |
| `N` | `s6CierreDespacho` | Estado Etapa 6 (Mov 641) |
| `O` | Formula derivada | Formula `IF(...)` viva que calcula `Estado Maestro` |
| `P` | `observaciones` | Observaciones operativas |
| `Q` | `saludo` | Saludo del aviso (`Buenos dias`, `Buenas tardes`, `-`) |
| `R` | Formula derivada | Formula `IF(F<>"-", ...)` viva que genera el aviso SAP |
| `S` | `notas` | Notas de proveedor o comentarios adicionales |
| `T` | `radarEstado` | Estado de saldo Radar / Parte B / NCR |
| `U` | `radarUnidadesPendientes` | Unidades abiertas o faltantes |
| `V` | `radarUnidadesTotal` | Unidades facturadas / totales |
| `W` | `radarBultosPendientes` | Bultos abiertos o faltantes |
| `X` | `radarEta` | Fecha estimada de arribo Parte B (`YYYY-MM-DD`) |
| `Y` | `radarRelacionados` | Codigos de contenedores fraccionados relacionados |
| `Z` | `radarReferencia` | Referencia de Radar o NCR |
| `AA` | `fechaCreacion` | Fecha original de alta en el control (`YYYY-MM-DD`) |

## Reglas automaticas de higiene de datos

`analyzeHygiene` ejecuta siete validaciones deterministicas en cada cambio de estado:

1. `DUPLICATE_ID` (critico): Multiples filas con el mismo codigo normalizado. Permite fusion segura conservando POs, enlaces alineados VL31N/EWM/HU y la fecha de creacion mas antigua.
2. `CLOSED_STILL_BLOCKED_DISPATCH` (advertencia): Etapa 5 en `Cuadrado (0 Diferencias)` mientras Etapa 6 sigue en `Bloqueado por Recepcion`.
3. `NOTES_STAGE_CONFLICT` (critico / advertencia): Observaciones que reportan cierre completado con Etapa 5 abierta, o Etapa 5 cerrada con Etapa 1 en `Pendiente Docs`.
4. `MISSING_SAP_DOCS` (advertencia): Filas activas marcadas `Listo y Notificado` sin referencia valida de VL31N o HU.
5. `CLOSED_WITH_PENDING_RADAR` (critico): Etapa 5 marcada `Cuadrado (0 Diferencias)` manteniendo un saldo abierto en Radar o NCR.
6. `OVERDUE_RADAR_ETA` (advertencia): Saldo Parte B abierto cuya `radarEta` es anterior a la fecha local actual.
7. `SPLIT_SUFFIX_WITHOUT_RADAR` (advertencia): Contenedores fraccionados (`-[1-9]`) sin estado Radar ni contenedores relacionados registrados.

## Objetivos de compilacion

### Compilacion PWA estandar (`vite.config.ts`)

- Genera salida en `dist/`.
- Registra un service worker de Workbox (`autoUpdate`) para recursos estaticos y fuentes.
- Excluye `/portable/` y `.zip` del precache y del respaldo de navegacion SPA (estrategia `NetworkOnly`) para evitar descargas cacheadas o interceptadas.

### Compilacion portable en un solo archivo (`vite.portable.config.ts`)

- Desactiva `publicDir` y la division de CSS, establece `assetsInlineLimit` en `100MB` y aplica `vite-plugin-singlefile`.
- Genera `dist-portable/index.html` y lo copia automaticamente a `portable/Control_Diario_ALMACEMA_Portable.html` y `public/portable/Control_Diario_ALMACEMA_Portable.html`.
- Al ejecutar `empaquetar_portable.bat` (o comprimir `portable/` en sistemas Unix) se actualiza `public/portable/ALMACEMA_Control_Diario_Portable.zip`.
