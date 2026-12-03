# 20-landing-admin-ux-funcional — Cierre frontend del panel administrativo

> Repositorio: BusTrack Landing · Estado: Implementada (mapa solo en Paradas y Destinos: únicos DTOs con coordenadas) · Fecha: 2026-12-03.

## 1. Objetivo

Cerrar en la Landing (React 19) las brechas frontend del panel administrativo detectadas en la
auditoría del prompt maestro, **sin cambios en la API, sin nuevas dependencias y sin alterar la
experiencia de usuarios normales**:

1. Redirección automática por rol tras el login (admin → `/admin/dashboard`).
2. Paginación **desde el backend** en Paradas (12,813 registros), sin cargar colecciones enteras.
3. Mapa interactivo propio (SVG, sin librerías) en Rutas, Paradas y Destinos.
4. Gráficas SVG con datos reales en el dashboard.

## 2. Contexto real

- Stack: React 19 + TypeScript + Vite + Tailwind (no Angular). Fuente: `constitution.md`.
- API central .NET 10 en `bustrack-api-main (2)/API_SDD`; el cliente solo usa HTTPS/REST.
- `GET /api/v1/paradas` acepta `pagina`/`tamanoPagina` (1–100) y devuelve **solo** `Items`
  (el controlador descarta `Total`). `GET /api/v1/catalogos/estado-actualizacion` expone
  `TotalParadas` como total real del catálogo.
- `GET /api/v1/paradas/autocompletar?q=&limite=` devuelve `ParadaAutocompleteItemDto[]`
  (PascalCase) útil para búsqueda por texto en backend.
- No existe endpoint de auditoría, RBAC granular, sonda ML/IA ni ejecución de importaciones.

## 3. Alcance

**Incluye:**
- Helper `canAccessAdmin(session)` compartido por `RequireAdmin` y `LoginPage`.
- `resolvePostLoginTarget(session, returnUrl)`: admin → `/admin/dashboard` (o `returnUrl` si es
  local y empieza por `/admin`); usuario normal → `returnUrl` local o `/panel` (comportamiento actual).
- `listParadas` con `pagina`/`tamanoPagina` del servidor y `autocompleteParadas` para búsqueda.
- Componente `CoordinateMap` (SVG, zoom, paneo, selección de marcadores) integrado en el motor
  genérico de recursos mediante `ResourceConfig.map`.
- Componente `SvgBarChart` en el dashboard, manteniendo los datos reales ya consumidos.

**No incluye:**
- Cambios en la API, base de datos, credenciales o despliegue.
- RBAC granular, auditoría, IA/ML y ejecución de importaciones (requieren endpoints nuevos).
- Dependencias nuevas (leaflet/mapbox/recharts) ni servicios externos de mapas.

## 4. Requisitos funcionales

1. Un administrador que inicia sesión llega a `/admin/dashboard` sin acciones manuales.
2. Un usuario normal conserva exactamente su destino actual (`returnUrl` local o `/panel`).
3. Paradas consulta cada página al backend; los filtros y la página viajan a la API.
4. La búsqueda de paradas usa el endpoint de autocompletado (backend), no filtra solo la página.
5. Rutas, Paradas y Destinos muestran un mapa con sus coordenadas de la página actual.
6. Las gráficas del dashboard siguen mostrando únicamente datos reales (sin inventar métricas).
7. Estados de carga/error/vacío se conservan y se declaran en español.

## 5. Requisitos no funcionales

1. Sin dependencias nuevas; TypeScript estricto.
2. Manejo de sesión y tokens sin cambios (sin secretos en cliente).
3. Accesibilidad: mapa y gráficas con roles/aria y texto alternativo.
4. No romper Landing, `/login`, `/panel`, pruebas existentes ni la app móvil.

## 6. Criterios de aceptación

- [ ] `canAccessAdmin` decide igual que el guard anterior (rol `Admin` o allowlist demo).
- [ ] Login admin → `/admin/dashboard`; login normal → `/panel` o `returnUrl` local.
- [ ] Paradas solicita `pagina`/`tamanoPagina` y no carga más de una página por petición.
- [ ] Búsqueda de paradas hace request a `/paradas/autocompletar`.
- [ ] Mapas en Rutas, Paradas y Destinos con marcadores seleccionables.
- [ ] Dashboard usa gráficas SVG con los mismos datos reales.
- [ ] `npm run typecheck`, `npm run build` y `npm test` en verde.

## Aprobación

- Estado: Pendiente de revisión y aprobación explícita.
- [ ] Revisión funcional de los criterios de aceptación.
- [ ] Verificación técnica de plan, tareas y diagramas.
- [ ] Validación de pruebas y evidencias.
- [ ] Aprobación explícita del responsable del proyecto.

