# Control Diario de Operaciones

[English Version](README.md) | [Arquitectura Tecnica (ES)](docs/ARCHITECTURE.es.md) | [Technical Architecture (EN)](docs/ARCHITECTURE.md)

Aplicacion web operativa y paquete portable sin conexion para el control 3-Way de contenedores de importacion a lo largo de Aduana (DUA), ingreso SAP/EWM (VL31N, PRDI/RFUI, HU), montaje a ciegas, Control de Calidad en muelle (ZDescarga), cierre de recepcion (Movimiento 101) y despacho a tiendas (Movimiento 641).

## Descripcion general

La aplicacion gestiona el ciclo de vida completo de cada contenedor manteniendo compatibilidad directa con la hoja operativa (`Maestro Contenedores`, columnas `A:AA`) tanto en Google Sheets como en Microsoft Excel (`.xlsx`).

Puede ejecutarse en tres modalidades:

1. **Web / PWA**: Aplicacion web progresiva (React + Vite) instalable en escritorio o movil, con soporte sin conexion y sincronizacion en vivo con Google Sheets.
2. **HTML Portable Unico**: Un solo archivo autocontenido (`Control_Diario_ALMACEMA_Portable.html`) con todo el codigo y estilos embebidos para trabajar sin internet desde USB, carpeta de red o correo.
3. **Modo Portable Local (Windows)**: Lanzador liviano (`Abrir_Con_Google_Sheets.bat`) que inicia un servidor HTTP local en `http://localhost:4173` sin requerir Node.js, habilitando la autenticacion de Google Sheets desde una copia portable.

## Modulos principales

- **Panel de Control (`DashboardView`)**: Selector de alcance (`Todo`, `En curso`, `30 dias`, `7 dias`), composicion del portafolio (sencillos, fraccionados `-1`, dobles), monitoreo de bloqueo sin Control de Calidad y envejecimiento SLA (0-6d, 7-14d, >14d), deteccion automatica del cuello de botella principal entre etapas, embudo operativo de 6 etapas, distribucion por `Estado Maestro` (Niveles 1-7), cobertura documental SAP/EWM (`PO 43...`, `Pedido 41...`, `VL31N 18...`, `EWM`, `HU` de 18 digitos), grafico semanal de actividad, exposicion separada de saldos Parte B frente a reclamos NCR (`40...`) y filtros directos hacia la bitacora.
- **Bitacora de Contenedores (`ContainerTableView`)**: Tabla operativa con busqueda global, ordenamiento y filtros combinados por rangos de fecha (actualizacion, fecha de ingreso o ETA Radar), `Estado Maestro`, antiguedad, integridad documental y pestanas rapidas.
- **Asistente de Hitos e Inspector 360 (`MilestoneWizardModal`, `ContainerDrawer`)**: Actualizacion guiada por hito en las 6 etapas mas saldos Radar/NCR, extraccion inteligente de codigos SAP (multiples `PO 43...`, pedidos `41...`, filas vinculadas `VL31N` / `EWM` / `HU` de 18 digitos con proteccion contra notacion cientifica) e historial de cambios por contenedor.
- **Cruce con Radar (`RadarCrossCheckModal`, `radarMatcher`)**: Importa reportes Excel/CSV del Radar, detecta o mapea columnas, cruza filas por codigo de contenedor, raiz de importacion, PO o Pedido 41, agrupa unidades y bultos pendientes y aplica actualizaciones en lote.
- **Cola de Notificaciones SAP (`SapNotificationsView`)**: Genera el aviso estandar de entrega `VL31N` replicando la formula de la hoja operativa, con copia en un clic y control de envios.
- **Higiene de Datos y Sincronizacion (`HygieneAndSyncView`)**: Detecta contenedores duplicados, cierres Mov 101 bloqueados para Mov 641, conflictos entre notas y etapas, documentos SAP faltantes, cierres con saldos Radar abiertos, ETAs vencidas y contenedores fraccionados sin referencia Radar. Incluye acciones de correccion en un clic, sincronizacion con Google Sheets, importacion/exportacion `.xlsx` con formato y respaldos `.json`.

## Stack tecnologico

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Compilacion y empaquetado**: Vite 8, `vite-plugin-pwa`, `vite-plugin-singlefile`
- **Hojas de calculo y sincronizacion**: `exceljs` (exportacion `.xlsx` con formato y formulas), `xlsx` (importacion de libros y Radar), Google Sheets API v4, Firebase Authentication (popup OAuth de Google en cliente)

## Requisitos previos

- Node.js 20 o superior (para desarrollo y compilacion)
- npm (o Bun)
- Cuenta de Google con permisos de lectura y escritura sobre la hoja operativa destino (requerido unicamente para sincronizar con Google Sheets)

## Desarrollo local

```bash
npm install
npm run dev
```

El servidor de desarrollo se ejecuta en `http://localhost:3000`.

### Comandos disponibles

| Comando | Descripcion |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo Vite en el puerto `3000`. |
| `npm run lint` | Ejecuta la verificacion de tipos de TypeScript (`tsc --noEmit`). |
| `npm run build` | Genera la compilacion PWA de produccion en `dist/`. |
| `npm run build:portable` | Compila el HTML portable autocontenido en `dist-portable/index.html` y lo copia a `portable/` y `public/portable/`. |
| `npm run preview` | Sirve localmente la compilacion de produccion para validacion. |
| `npm run clean` | Elimina `dist/`, `dist-portable/` y artefactos temporales de compilacion. |

## Empaquetado portable

Para actualizar el archivo HTML unico y el paquete ZIP descargable:

- **Windows**: Ejecutar `empaquetar_portable.bat` desde la raiz del repositorio. El script corre `npm run build:portable`, comprime `portable/` en `ALMACEMA_Control_Diario_Portable.zip` y actualiza la copia en `public/portable/`.
- **Linux / macOS**: Ejecutar `npm run build:portable` y empaquetar el contenido de `portable/` (`Control_Diario_ALMACEMA_Portable.html`, `Abrir_Con_Google_Sheets.bat`, `LEEME_PORTABLE.txt`) dentro de `public/portable/ALMACEMA_Control_Diario_Portable.zip`.

El service worker de la PWA excluye explicitamente las rutas `/portable/` y `.zip` del respaldo de navegacion SPA para garantizar que las descargas desde la aplicacion entreguen siempre el archivo binario vigente.

## Compatibilidad con Google Sheets y Excel

La sincronizacion opera sobre la pestana `Maestro Contenedores` a partir de la fila 6 en el rango de columnas `A:AA`.

- Las columnas `O` (`Estado Maestro`) y `R` (`Notificacion Automatica SAP`) se escriben como formulas vivas.
- Las unidades de manipulacion (`HU`, columna `H`, 18 digitos) se escriben como texto explicito para evitar perdida de precision por notacion cientifica.
- Toda escritura hacia Google Sheets solicita confirmacion explicita del usuario mediante un dialogo que detalla el nombre del libro destino, pestana, rango y cantidad de contenedores afectados.

Para consultar el mapeo completo columna por columna, ver [docs/ARCHITECTURE.es.md](docs/ARCHITECTURE.es.md).

## Configuracion y manejo de datos privados

- **Persistencia local**: La bitacora local, preferencias de tema, configuracion del panel lateral y el ID de hoja activo se almacenan en el `localStorage` del navegador.
- **Tokens OAuth**: El token de acceso para Google Sheets (`https://www.googleapis.com/auth/spreadsheets`) se mantiene estrictamente en memoria durante la sesion activa y se limpia al cerrar sesion o recargar la pagina. Nunca se guarda en `localStorage` ni `sessionStorage`.
- **Variables y archivos privados**: Usar `.env.example` como plantilla local. No publicar archivos `.env`, credenciales privadas ni hojas operativas exportadas en repositorios publicos.
- **Dominios autorizados**: Al desplegar la aplicacion web o ejecutar el servidor local portable (`localhost`), el dominio activo debe figurar en Firebase Console -> Authentication -> Settings -> Authorized domains.

## Estructura del repositorio

```text
.
├── docs/                        Documentacion tecnica de arquitectura (EN / ES)
├── portable/                    Archivo HTML unico, lanzador Windows y guia portable
├── public/
│   └── portable/                Artefactos HTML y ZIP servidos para descarga desde la app
├── src/
│   ├── components/              Vistas, modales, panel inspector y componentes de tabla/panel
│   ├── data/                    Conjunto de datos inicial local y configuracion base
│   ├── hooks/                   Hooks de instalacion PWA y estado sin conexion
│   ├── lib/                     Motor de flujo, cruce Radar, Excel, Sheets y autenticacion
│   └── types/                   Tipos canonicos del dominio, catalogos y etiquetas de campo
├── empaquetar_portable.bat      Script de Windows para compilar y empaquetar el ZIP portable
├── vite.config.ts               Configuracion de compilacion PWA de produccion
└── vite.portable.config.ts      Configuracion de compilacion en un solo archivo HTML
```
