# 20-landing-admin-ux-funcional — Tareas

- [x] Crear `adminAccess.ts` (`canAccessAdmin`, `resolvePostLoginTarget`).
- [x] Refactorizar `RequireAdmin` para usar el helper sin cambiar su semántica.
- [x] Redirigir por rol en `LoginPage` (useEffect y tras submit).
- [x] Añadir `ParadaAutocompleteItem` y `autocompleteParadas` en `adminApi`.
- [x] Cambiar `paradasResource.load` a paginación backend + búsqueda autocompletar.
- [x] Extender `ResourceConfig` con configuración de mapa.
- [x] Crear `CoordinateMap` (SVG, zoom, paneo, selección) e integrarlo en el motor.
- [x] Añadir `map` a paradas y destinos. Empresas y rutas no exponen latitud/longitud en
      sus DTOs, por lo que no se inventan coordenadas.
- [x] Reemplazar barras del dashboard por `SvgBarChart` con datos reales.
- [x] Actualizar textos/notas honestos (paginación y mapa sin teselas).
- [x] Añadir/actualizar pruebas y ejecutar typecheck/build/test.
- [x] Actualizar `Memoria.md` y `docs/contratos-integracion.md`.
