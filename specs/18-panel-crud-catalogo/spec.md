# 18-panel-crud-catalogo — CRUD del catálogo en el panel administrativo

> Repositorio: BusTrack Landing · Estado: Implementado (lectura + escritura del catálogo) · Fecha: 2026-12-01.

## 1. Objetivo

Conectar los módulos del panel administrativo con los endpoints **reales** de catálogo de la API
central completa (`bustrack-api-main (2)/API_SDD`), ofreciendo listado, alta, edición y baja lógica
para los recursos que la API expone, con estados de carga, error, validación y confirmación. La API
sigue siendo el único intermediario; el cliente nunca accede a SQL Server ni a Cosmos DB.

## 2. Contexto real del backend

- API completa: `D:\bustrack-api-main (2)\bustrack-api-main\API_SDD` (.NET 10 + EF Core/SQL Server +
  MongoDB + Redis). La copia mínima usada en la spec 17 solo tenía `Auth`/`Ping`/`Probe`/`SDDUsuarios`.
- Convención JSON legacy `PropertyNamingPolicy=null` (nombres de record tal cual, `Guid`→string).
- `AdminPolicy = RequireRole("Admin")` protege todas las escrituras de catálogo.
- Existen dos convenciones de paginación: `PagedResult<T>` PascalCase (empresas, calificaciones),
  `PagedRutasCatalogoResponse` camelCase con items PascalCase (rutas), y endpoints que devuelven
  arreglos directos (medios, paradas, destinos, horarios, tarifas, fuentes de datos).

## 3. Endpoints consumidos

| Método | Ruta | Auth | Módulo |
|---|---|---|---|
| GET/POST/PUT/DELETE | `/api/v1/empresas[/{id}]` | GET anónimo; escrituras `AdminPolicy` | Empresas |
| GET/POST/PUT/DELETE | `/api/v1/medios-transporte[/{id}]` | escrituras `AdminPolicy` | Medios de transporte |
| GET/POST/PUT/DELETE | `/api/v1/rutas[/{id}]` | escrituras `AdminPolicy` | Rutas |
| GET/POST/PUT/DELETE | `/api/v1/paradas[/{id}]` | escrituras `AdminPolicy` | Paradas |
| GET/POST/PUT/DELETE | `/api/v1/destinos[/{id}]` | escrituras `AdminPolicy` | Destinos |
| GET/POST/PUT/DELETE | `/api/v1/horarios[/{id}]` | escrituras `AdminPolicy` | Horarios |
| GET/POST/PUT/DELETE | `/api/v1/tarifas[/{id}]` | escrituras `AdminPolicy` | Tarifas |
| GET | `/api/v1/calificaciones` | bearer | Valoraciones (solo lectura) |
| GET/POST/PUT/DELETE | `/api/v1/admin/fuentes-datos[/{id}]` | `AdminPolicy` | Importaciones (fuentes) |

## 4. Alcance

**Incluye:**
- Modelos tipados del contrato real (`adminResources.ts`) y cliente HTTP ampliado (`adminApi.ts`).
- Motor genérico de módulos (`AdminResourcePage` + `useAdminResource` + `adminResourceConfigs`) con
  búsqueda, filtros, paginación, formulario modal accesible, confirmación de baja y notificaciones.
- Alta/edición/baja de empresas, medios, rutas, paradas, destinos, horarios, tarifas y fuentes de datos.
- Valoraciones como módulo de **solo lectura** (las mutaciones pertenecen al autor de la reseña).
- Rutas: alta y baja disponibles; la edición requiere el detalle completo y se difiere.

**No incluye:**
- Ejecución de importaciones masivas (`POST /api/v1/admin/importaciones`) — no se expone aún.
- Endpoints de usuarios/roles, IA/ML, auditoría ni configuración persistente.
- Cambios de configuración de la API, `BusTrackDB_Import`, migraciones o credenciales.

## 5. Requisitos funcionales

1. Cada módulo lista datos reales con paginación (del backend cuando existe; en cliente para arreglos).
2. Las escrituras envían exactamente el DTO del backend (grafía PascalCase/camelCase según el record).
3. La baja es lógica (desactivación) y siempre pide confirmación explícita.
4. Errores 400/401/403/404/409/422/429/5xx/red se presentan como mensajes claros y reintentables.
5. La edición precarga el formulario; la validación impide enviar campos obligatorios vacíos.

## 6. Requisitos no funcionales

1. Sin dependencias nuevas; React 19 + TypeScript estricto.
2. Accesibilidad: `role="dialog"`/`alertdialog`, `aria-*`, foco de error, etiquetas en formularios.
3. Reutiliza `appConfig` (base URL/timeout) y el bearer de `useAuth`.
4. `npm run typecheck`, `npm run build` y `npm test` en verde.

## 7. Criterios de aceptación

- [x] `/admin/{empresas,medios-transporte,rutas,paradas,destinos,horarios,tarifas}` listan datos reales.
- [x] Alta/edición/baja funcionan para los recursos con endpoint de escritura confirmado.
- [x] `/admin/valoraciones` es de solo lectura y lo indica.
- [x] `/admin/importaciones` administra fuentes de datos reales.
- [x] Se mantienen las 17 secciones y las pruebas existentes (sin romper Landing ni `/panel`).
- [x] Solo lectura/mock para módulos sin contrato (roles, IA/ML, auditoría, configuración).

## 8. Dependencias

- `specs/16-panel-administrativo/*`, `specs/17-panel-api-integracion/*`.
- `src/core/config/env.ts`, `src/core/services/authService.ts`, `docs/contratos-integracion.md`.

## Aprobación

- Estado: Pendiente de revisión y aprobación explícita.
- [ ] Revisión funcional de los criterios de aceptación.
- [ ] Verificación técnica de plan, tareas y diagramas.
- [ ] Validación de pruebas y evidencias.
- [ ] Aprobación explícita del responsable del proyecto.

