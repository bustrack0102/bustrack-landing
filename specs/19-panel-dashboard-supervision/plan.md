# 19-panel-dashboard-supervision — Plan

## 1. Estrategia

Un hook (`useAdminDashboard`) centraliza la carga del dashboard con `Promise.allSettled` por fuente,
de modo que una sección caída no rompa el resto. El componente `AdminDashboardPage` solo presenta
datos (sin lógica de red) y distingue explícitamente “dato real”, “sin datos” y “sin sonda”. La
validación numérica se aplica en dos capas: genérica en `AdminResourcePage` (tipo `number`) y por
recurso en `adminResourceConfigs` (rangos de dominio).

## 2. Componentes y archivos

| Archivo | Responsabilidad |
|---|---|
| `src/pages/admin/useAdminDashboard.ts` | Carga agregada: catálogo, conteos, resumen, categorías, importaciones y sondas; `failedSections`, `reload` |
| `src/pages/admin/AdminDashboardPage.tsx` | Tarjetas, gráficas de barras, panel de valoraciones, supervisión, actividad y accesos |
| `src/core/services/adminApi.ts` | `getEstadoActualizacion`, `getDestinoCategorias`, `getCalificacionesResumen`, `listImportaciones`, `probeApiHealth` |
| `src/core/models/adminResources.ts` | `EstadoActualizacion`, `DestinoCategoriaCount`, `ApiHealthResponse`, `ImportacionItem` |
| `src/core/models/admin.ts` | `ServiceProbe.key` admite `api \| database \| health` |
| `src/pages/admin/AdminResourcePage.tsx` | Validación genérica de campos numéricos (finitos) |
| `src/pages/admin/adminResourceConfigs.tsx` | Rangos: IDs enteros, lat/long, minutos, montos y descuentos |

## 3. Derivaciones de datos

- **Catálogo:** `TotalEmpresas/Rutas/Paradas/Destinos` desde `estado-actualizacion`.
- **Conteos:** longitud de medios/horarios/tarifas; `TotalCount` de usuarios; `TotalOpiniones` de valoraciones.
- **Gráficas:** barras de catálogo, top 8 categorías, tarifas por `TipoTarifa`, estrellas 1–5.
- **Supervisión:** Ping, readiness y health con `ok`/latencia/detalle; IA/ML “Sin sonda”.
- **Actividad:** importaciones ordenadas por `EjecutadoEnUtc` descendente (máx. 5 filas).

## 4. Decisiones y límites

- **Honestidad de datos:** sin endpoint de auditoría, la actividad se limita a importaciones reales y
  se documenta la ausencia; no se simulan eventos.
- **IA/ML:** sin sonda pública, se rotulan “Sin sonda” en vez de verde ficticio.
- **Datos parciales:** `Promise.allSettled` + `failedSections`; tarjetas afectadas muestran “—”.
- **Validación:** `numberInRange`/`isPositiveInteger` evitan coerción silenciosa a 0 que hacía `toNumber`.

## 5. Riesgos

- Endpoints de arreglo grandes (medios/horarios/tarifas) se cuentan en cliente; si crecen, migrar a agregados de backend.
- `listUsuarios(token, 1, 1)` depende de `TotalCount`; si el backend cambia el sobre, se degrada a “—”.
- Sondas de red pueden variar por CORS/red; el dashboard muestra el estado real, no asume éxito.

## 6. Pruebas y validación

- `tests/AdminPanel.test.tsx`: dashboard con totales reales, aviso de datos parciales, 17 secciones.
- `tests/AdminResourceModules.test.tsx`: alta real de empresa (POST) y rechazo de monto/descuento fuera de rango.
- `tests/AdminAccess.test.tsx`: control de acceso con `fetch` aislado.
- Evidencia: `npm run typecheck`, `npm run build`, `npm test` (59/59 en 11 suites). No existe script
  `npm run lint` en el repositorio.
