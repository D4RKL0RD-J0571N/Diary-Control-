# Historial de Cambios (Changelog)

[English Version](CHANGELOG.md)

Todos los cambios relevantes del proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semantico](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-13

### Agregado
- **Panel de Control Ejecutivo**: Selector de alcance (`Todo`, `En curso`, `30 dias`, `7 dias`), deteccion automatica del cuello de botella entre etapas, embudo operativo de 6 etapas, distribucion por `Estado Maestro` (Niveles 1-7), matriz de envejecimiento SLA en muelle (`0-6d`, `7-14d`, `>14d`) con promedio, mediana y maximo, cobertura documental SAP/EWM (`PO 43...`, `Pedido 41...`, `VL31N 18...`, `EWM`, `HU` de 18 digitos), grafico semanal de actividad, exposicion separada de Parte B frente a reclamos NCR (`40...`) y filtros directos hacia la bitacora.
- **Bitacora de Contenedores**: Tabla operativa con busqueda global, ordenamiento y filtros combinados por fecha (`fechaAct`, `fechaCreacion`, `radarEta`), `Estado Maestro`, antiguedad, integridad documental y pestanas rapidas.
- **Asistente de Hitos e Inspector 360**: Actualizacion guiada de las 6 etapas del ciclo de vida y saldos Radar/NCR, extraccion inteligente de codigos SAP con alineacion 1:1 de `VL31N` / `EWM` / `HU`, proteccion contra notacion cientifica e historial de cambios por contenedor.
- **Motor de Cruce RADAR**: Importacion de reportes Excel/CSV del Radar con deteccion o mapeo manual de columnas, cruce por `IMP`, raiz de importacion, `PO 43...` o `Pedido 41...`, agregacion de unidades/bultos y aplicacion en lote.
- **Cola de Notificaciones SAP**: Generacion del aviso estandar de entrega `VL31N` replicando la formula de la hoja operativa, con selector de saludo, copia en un clic y control de envios.
- **Centro de Higiene y Sincronizacion**: Siete validaciones automaticas con resolucion en un clic, sincronizacion en vivo con Google Sheets (`Maestro Contenedores`, columnas `A:AA`) preservando formulas vivas en `O` y `R` con confirmacion explicita de escritura, exportacion `.xlsx` de 3 pestanas con formato mediante `exceljs` y respaldos `.json`.
- **Distribucion Portable y PWA**: Aplicacion Web Progresiva instalable, archivo HTML unico sin conexion (`Control_Diario_ALMACEMA_Portable.html`), lanzador local para Windows sin Node.js (`Abrir_Con_Google_Sheets.bat`), descargas verificadas y flujo automatizado de GitHub Releases.
- **Documentacion Bilingue**: Documentacion en ingles y espanol (`README.md`, `README.es.md`), arquitectura tecnica (`docs/ARCHITECTURE.md`, `docs/ARCHITECTURE.es.md`) y guia portable bilingue (`portable/LEEME_PORTABLE.txt`).
