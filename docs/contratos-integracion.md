# Contratos de integración — BusTrack Landing

> Vista de los contratos que este repositorio expone o consume. Solo login/logout están
> implementados en los clientes y la API; el resto es **propuesta** hasta que exista código.

## 1. Principios

- La API central es la única fuente autorizada de datos de transporte.
- Ningún cliente accede a Cosmos DB ni a ML/GenAI directamente.
- ML y GenAI son servicios internos autenticados; no exponen login público.
- Toda integración usa HTTPS, timeouts y errores tipados.
- Lo propuesto se marca como tal; no se declaran endpoints inexistentes.

## 2. Consume (API central)

> Verificado contra `API_SDD` (ASP.NET Core). El cliente es React 19; no se usa Angular.
> JSON legacy (`PropertyNamingPolicy=null`). Roles reales: `Admin` | `Usuario` (claim `role` del JWT).

| Método | Ruta | Auth | Estado | Notas |
|---|---|---|---|---|
| POST | `/api/v1/Auth/login` | anónimo | Implementado | Devuelve `{ strToken, dteExpira }`; el rol va en el JWT. |
| POST | `/api/v1/Auth/logout` | bearer | Implementado | Revoca el token (`jti`). |
| GET | `/api/v1/SDDUsuarios?page&pageSize` | `AdminPolicy` | Implementado (panel) | Paginado `{ Items, TotalCount, Page, PageSize }`; `pageSize` 1–100. |
| GET | `/api/v1/SDDUsuarios/{id}` | `AdminPolicy` | Disponible (no cableado) | Modelo de lectura de usuario. |
| POST | `/api/v1/SDDUsuarios` | `AdminPolicy` | Disponible (no cableado) | Crear usuario (`RowVersion`/roles). |
| PUT | `/api/v1/SDDUsuarios/{id}` | `AdminPolicy` | Disponible (no cableado) | Actualizar; requiere `RowVersion` base64. |
| DELETE | `/api/v1/SDDUsuarios/{id}?rowVersion=` | `AdminPolicy` | Disponible (no cableado) | Borrado optimista por `RowVersion`. |
| GET | `/api/v1/Ping` | anónimo | Implementado (panel) | Sonda de API central. |
| GET | `/health/ready` | anónimo | Implementado (panel) | Readiness con SQL Server. |
| GET | `/api/v1/health` | anónimo | Implementado (panel) | EP-AD-09: `{ status, version, timestampUtc }`; 503 si `Unhealthy`. |
| GET | `/api/v1/catalogos/estado-actualizacion` | bearer | Implementado (panel) | EP-AD-01: `VersionCatalogo, ActualizadoEnUtc, TotalEmpresas/Rutas/Paradas/Destinos`. |
| GET | `/api/v1/destinos/categorias` | bearer | Implementado (panel) | `[{ Categoria, Total }]` (PascalCase). |
| GET/POST/PUT/DELETE | `/api/v1/empresas[/{id}]` | GET anónimo; escrituras `AdminPolicy` | Implementado (panel) | Listado paginado `PagedResult<EmpresaListDto>`; alta/edición/baja lógica. |
| GET/POST/PUT/DELETE | `/api/v1/medios-transporte[/{id}]` | escrituras `AdminPolicy` | Implementado (panel) | Arreglo `MedioTransporteItemDto` camelCase. |
| GET/POST/PUT/DELETE | `/api/v1/rutas[/{id}]` | escrituras `AdminPolicy` | Implementado (panel) | `PagedRutasCatalogoResponse` (items PascalCase); alta y baja cableadas. |
| GET/POST/PUT/DELETE | `/api/v1/paradas[/{id}]` | escrituras `AdminPolicy` | Implementado (panel) | `GET` devuelve arreglo y acepta `pagina`/`tamanoPagina`, `q`, `municipio`, `rutaId`, `esTerminal`; sin `Total` en la respuesta. Alta/edición/baja lógica. |
| GET | `/api/v1/paradas/autocompletar?q&limite` | bearer | Implementado (panel) | `ParadaAutocompleteItemDto[]` (PascalCase); la API limita `limite` a 20. Búsqueda del módulo Paradas. |
| GET/POST/PUT/DELETE | `/api/v1/destinos[/{id}]` | escrituras `AdminPolicy` | Implementado (panel) | Arreglo PascalCase; CRUD cableado. |
| GET/POST/PUT/DELETE | `/api/v1/horarios[/{id}]` | escrituras `AdminPolicy` | Implementado (panel) | Arreglo PascalCase; CRUD cableado. |
| GET/POST/PUT/DELETE | `/api/v1/tarifas[/{id}]` | escrituras `AdminPolicy` | Implementado (panel) | Arreglo PascalCase; CRUD cableado. |
| GET | `/api/v1/calificaciones` | bearer | Implementado (panel) | Paginado PascalCase; solo lectura administrativa. |
| GET | `/api/v1/calificaciones/resumen` | bearer | Implementado (panel) | `TotalOpiniones, Promedio, Estrellas1..5` para el dashboard. |
| GET/POST/PUT/DELETE | `/api/v1/admin/fuentes-datos[/{id}]` | `AdminPolicy` | Implementado (panel) | Fuentes de datos (módulo Importaciones). |
| GET/POST | `/api/v1/admin/importaciones` | `AdminPolicy` | GET implementado (panel); POST no cableado | Dashboard lee ejecuciones reales; disparar importaciones masivas sigue pendiente. |
| GET | `/api/v1/transporte/*` | — | Propuesta | Información pública de transporte (no existe aún). |

### Deuda detectada

- `DELETE /api/v1/usuarios/me` (usado por `deleteAccountFromApi`) **no existe** en la API; el recurso
  real es `/api/v1/SDDUsuarios`. Requiere alinear contrato o añadir el endpoint.
- Edición de rutas (`PUT /api/v1/rutas/{id}`) difiere porque exige `ParadasOrdenadas`/`TrazadoGeoJson`;
  el panel solo ofrece alta y baja de rutas en esta fase.
- Los módulos Roles/permisos, IA, ML, Auditoría y Configuración aún no tienen endpoints consumibles;
  permanecen como estructura visual rotulada. IA/ML son servicios internos sin sonda de salud
  pública y el dashboard los muestra como “Sin sonda”, sin inventar estado.
- La API **no expone** una bitácora de auditoría/actividad general (`auditor|AuditLog|Bitacora` sin
  coincidencias). El dashboard limita la “actividad administrativa” a las ejecuciones reales de
  importación y lo declara explícitamente.
- `GET /api/v1/paradas` no devuelve `Total`: el panel usa `/api/v1/catalogos/estado-actualizacion`
  para el total sin filtros y, con filtros, muestra un total acotado a lo recibido. La búsqueda usa
  `/api/v1/paradas/autocompletar`, que la API limita a 20 resultados.
- La cuenta demo `admin.uttt` no es un JWT válido: contra la API real responde 401/403 (error honesto).

## 3. Pendiente de decisión

- Estrategia de sesión para SPA: cookie same-site vs token en memoria.
- CORS entre Static Web Apps y la API.
- Enlace real a Google Play (la app aún no está publicada).

## 5. Errores uniformes

| Código | Significado |
|---|---|
| 400 | Petición mal formada. |
| 401 | Credencial ausente o inválida. |
| 403 | Sin permiso. |
| 404 | Recurso inexistente. |
| 409 | Conflicto de concurrencia/unicidad. |
| 422 | Validación de dominio/esquema. |
| 429 | Rate limit. |
| 500 | Error interno sin detalles sensibles. |
