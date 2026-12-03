# 20-landing-admin-ux-funcional — Plan

## 1. Estrategia

Trabajo exclusivamente en la Landing. Se reutiliza el cliente `adminApi` y el motor genérico
`AdminResourcePage`. Se extraen utilidades pequeñas y componentes SVG propios para no introducir
dependencias. La API no se modifica: se usan los parámetros y endpoints ya existentes.

## 2. Componentes y archivos

| Archivo | Cambio |
|---|---|
| `src/core/services/adminAccess.ts` | Nuevo helper `canAccessAdmin` y `resolvePostLoginTarget` |
| `src/shared/components/RequireAdmin.tsx` | Usa `canAccessAdmin` |
| `src/pages/LoginPage.tsx` | Redirección por rol tras autenticar |
| `src/core/models/adminResources.ts` | `ParadaAutocompleteItem` (wire PascalCase) |
| `src/core/services/adminApi.ts` | `autocompleteParadas`; `listParadas` con página del servidor |
| `src/pages/admin/adminResourceConfigs.tsx` | `paradasResource.load` backend + búsqueda autocompletar; `map` en empresas/rutas/paradas/destinos |
| `src/pages/admin/adminResourceTypes.ts` | `ResourceConfig.map?: MapConfig<T>` |
| `src/shared/components/CoordinateMap.tsx` | Nuevo mapa SVG (zoom/paneo/selección) |
| `src/pages/admin/AdminResourcePage.tsx` | Renderiza `<CoordinateMap>` con los items de la página |
| `src/pages/admin/AdminDashboardPage.tsx` | `SvgBarChart` con datos reales existentes |
| `tests/*` | Cobertura de redirección, paginación backend y mapa |

## 3. Riesgos

- La API de paradas no devuelve `Total` en el listado: se usa `TotalParadas` del estado del
  catálogo cuando no hay filtros; con filtros se muestra el total conocido y el botón “Siguiente”
  se basa en páginas llenas. Se documenta, no se inventan cifras.
- El autocompletado tiene `limite`; se usa 100 y se pagina en cliente solo sobre esos resultados
  (acotado), manteniendo el resto paginado en backend.
- Mapas sin teselas: se dibuja un plano de coordenadas propio; se etiqueta como tal.

## 4. Pruebas

- Unitarias de `canAccessAdmin`/`resolvePostLoginTarget`.
- Integración: login demo admin navega al dashboard.
- `AdminApi`: `listParadas` envía `pagina`/`tamanoPagina`; `autocompleteParadas` consulta endpoint.
- Render de `CoordinateMap` con marcadores.
- `npm run typecheck`, `npm run build`, `npm test`.

## 5. Validación

```text
npm run typecheck
npm run build
npm test
```

(`npm run lint` no existe en el repositorio.)
