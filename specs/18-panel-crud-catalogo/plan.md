# 18-panel-crud-catalogo — Plan

## 1. Estrategia

Se introduce un motor reutilizable de módulos de recursos: una `ResourceConfig<T>` declarativa por
recurso (columnas, filtros, campos de formulario y funciones de carga/escritura) consumida por una
página genérica (`AdminResourcePage`) y un hook de datos (`useAdminResource`). Así cada módulo nuevo
solo declara su contrato, sin duplicar la UI de tabla, formulario, confirmación y estados.

## 2. Componentes y archivos

| Archivo | Responsabilidad |
|---|---|
| `src/core/models/adminResources.ts` | Tipos del contrato real (empresas, medios, rutas, paradas, destinos, horarios, tarifas, calificaciones, fuentes/importaciones) |
| `src/core/services/adminApi.ts` | Cliente HTTP compartido (`request<T>`, `AdminApiError`) + CRUD por recurso + sondas |
| `src/pages/admin/adminResourceTypes.ts` | `ResourceConfig`, `FormFieldDef`, `ColumnDef`, `FilterDef`, `ResourceListParams` |
| `src/pages/admin/useAdminResource.ts` | Hook de listado: página, búsqueda, filtros, recarga, estados `loading/success/error` |
| `src/pages/admin/AdminResourcePage.tsx` | Página genérica: tabla, búsqueda, filtros, modal de formulario, confirmación de baja, toast |
| `src/pages/admin/adminResourceConfigs.tsx` | Configuración por recurso (9 módulos) y mapa `adminResourceConfigs` |
| `src/pages/admin/AdminConnectedResourcePage.tsx` | Selector tipado que renderiza el `AdminResourcePage` correcto por `key` |
| `src/App.tsx` | Cableado de módulos conectados en las rutas `/admin/*` |

## 3. Mapeo de contratos (grafía exacta)

- **Empresas:** `PagedResult<EmpresaListDto>` (PascalCase). Entrada `EmpresaCreateDto`/
  `EmpresaUpdateDto` en camelCase; la baja desactiva (`activo=false`).
- **Medios:** `MedioTransporteItemDto[]` (camelCase). `MedioTransporteCreateDto`/`UpdateDto` camelCase.
- **Rutas:** `PagedRutasCatalogoResponse` (`totalRegistros/pagina/items`, items PascalCase,
  `RutaCatalogoItemDto`). Entrada `RutaUpsertRequest` PascalCase.
- **Paradas:** `Ok(result.Items)` → arreglo `ParadaListItemDto` (PascalCase). Entrada
  `ParadaUpsertRequest` PascalCase; se pagina/busca en cliente.
- **Destinos/Horarios/Tarifas:** arreglos PascalCase; entradas `DestinoUpsertRequest`,
  `HorarioUpsertRequest`, `TarifaUpsertRequest` PascalCase.
- **Calificaciones:** `PagedResult` PascalCase (`TotalRegistros/PaginaActual/TamanoPagina/Items`).
- **Fuentes de datos:** arreglo `FuenteDatoItemDto`; entrada `FuenteDatoUpsertRequest` PascalCase.

## 4. Decisiones y límites

- **Baja lógica:** los `DELETE` del backend desactivan; la UI los rotula como "Eliminar" con aviso de
  desactivación y confirmación obligatoria.
- **Rutas sin edición:** `canEdit=false` porque el `PUT` requiere arreglos de paradas/coordenadas que
  no se exponen en esta fase (sí alta y baja).
- **Valoraciones solo lectura:** la API permite mutaciones solo al autor de la reseña; el panel no
  ofrece escritura para no intentar acciones no autorizadas.
- **Importaciones:** se administran *fuentes de datos*; la ejecución de importaciones queda documentada
  como pendiente (no se disparan procesos masivos sin confirmación de contrato).
- **JSON case-insensitive:** aunque se respeta la grafía del record, el MVC lo acepta sin distinguir
  mayúsculas (validado en `Hosting/ServiceCollectionExtensions.cs`).

## 5. Riesgos

- Diferencias de paginación entre endpoints: se normalizan a `AdminListResult<T>` en el cliente.
- Colecciones grandes en endpoints de arreglo: se consultan con `tamanoPagina` alto y se paginan en
  cliente; si el catálogo crece, conviene migrar a paginación de backend.
- CORS del origen del panel debe permitir `Authorization`; es configuración de despliegue.

## 6. Pruebas y validación

- `tests/AdminResourceModules.test.tsx`: carga real de empresas (paginación + Bearer), validación de
  formulario, valoraciones de solo lectura y paginación cliente de paradas.
- `tests/AdminApi.test.ts` y `tests/AdminConnectedModules.test.tsx`: se mantienen en verde.
- Evidencia: `npm run typecheck`, `npm run build`, `npm test` (56/56 en 11 suites). No existe script
  `npm run lint` en el repositorio.
