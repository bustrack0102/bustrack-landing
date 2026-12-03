# Memoria técnica — BusTrack Landing

> Registro vivo del repositorio. Última actualización: 2026-12-03.

## 1. Estado real

- **Repositorio:** `bustrack0102/bustrack-landing`
- **Tecnología actual:** React 19 + TypeScript + Vite + Tailwind CSS + Vitest + Docker.
- **Despliegue Azure:** Contenedor `bustrack-landing` en `rg-bustrack-ncus` (`northcentralus`) con CI/CD en GitHub Actions (`http://bustrack-landing-uttt.northcentralus.azurecontainer.io:8000`).

## 2. Funcionalidades implementadas (Alineadas a Specs 01–15)

- **Spec 06 (Landing Pública):** Hero informativo, propuesta de valor y componente interactivo por pestañas (`tablist`/`tabpanel`) de beneficios del proyecto, sin incluir funciones operativas que pertenecen exclusivamente a la aplicación móvil.
- **Spec 07 (Información del Proyecto):** Descripción institucional UTTT, alcance, límites (cero rastreo GPS personal, cero acceso directo a BD/IA desde el cliente) y arquitectura.
- **Spec 08 (Enlace de Descarga):** Botón hacia Google Play Store marcado honestamente en estado pendiente mientras la app móvil concluye validación.
- **Spec 09 (Aviso de Privacidad y Términos):** Vista `/privacidad` detallando tratamiento de datos, sensores y contacto.
- **Spec 10 y 11 (Accesibilidad y Analítica):** Etiquetas ARIA, navegación por teclado y suite automatizada `tests/WCAGAccessibility.test.tsx`.
- **Specs 04, 05, 13 y 14 (Autenticación y Sesiones):** Login (`/login`), Panel protegido (`/panel`), Acceso denegado (`/denegado`) y Logout con limpieza local garantizada.
- **Pruebas:** 20 casos de prueba automatizados con Vitest + React Testing Library (`authService.test.ts`, `LandingAndAuth.test.tsx`, `WCAGAccessibility.test.tsx`) + puerta SDD (`scripts/check_sdd.ps1`).
- **2026-11-11 (Etapa 0 — v0.2.0 SemVer y CD ACR real):** agregada `docs/versionamiento.md` y actualizado `.github/workflows/cd-azure.yml` para construir la imagen Nginx real (`Dockerfile` + `docker/nginx.conf`) y publicarla en `bustrackacr0102`. Verificado local: `npm run typecheck`, `npm test` (20/20), `check_sdd.ps1` (`SDD-OK`).
- **2026-11-12 (Etapa 4 — v0.9.0 Analítica GA4 Consentida, /manejo-datos, Caché SWR y Container App HTTPS):**
  - Agregada página `/manejo-datos` (`DataHandlingPage.tsx`), utilería `gtag.ts` condicional por consentimiento y `VITE_GA_MEASUREMENT_ID`, caché frontend SWR (`publicStatusCache.ts`), enlace configurable `VITE_PLAY_STORE_URL` con tracking no invasivo y cabeceras CDN/Nginx (`docker/nginx.conf` + `public/staticwebapp.config.json`).
  - Nota Azure Policy: `sys.regionrestriction` de Azure for Students limita despliegues a 5 regiones incluyendo `northcentralus` y bloquea `centralus` para Static Web Apps (`RequestDisallowedByAzure`), por lo que `.github/workflows/cd-azure.yml` actualiza Azure Container Apps (`northcentralus`, Envoy HTTPS LB).
  - Verificación local tras la edición final: `npm run typecheck`, `npm run build`, `npm test` (23/23 en 4 suites), `check_sdd.ps1` (`SDD-OK`).
- **2026-12-01 (Spec 16 — Estructura visual del Panel Administrativo):**
  - Agregada rama de rutas `/admin` protegida con `RequireAuth` (solo autenticación; sin RBAC real todavía) y layout propio (`AdminLayout`: sidebar, barra superior, área de contenido responsive).
  - Nuevas secciones visuales: Dashboard + 16 módulos (Empresas, Medios de transporte, Rutas, Paradas, Destinos, Horarios, Tarifas, Usuarios, Roles y permisos, Valoraciones, Inteligencia artificial, Machine Learning, Importaciones, Actividad y auditoría, Estado de servicios, Configuración). Todo el contenido de ejemplo se rotula como ficticio.
  - Archivos: `src/pages/admin/*`, `src/App.tsx`, `specs/16-panel-administrativo/*`, `tests/AdminPanel.test.tsx`.
  - Sin CRUD, sin escrituras a la API y sin cambios a la Landing, `/login`, `/panel` ni la app móvil.
  - Evidencia local: `npm ci`, `npm run typecheck`, `npm run build`, `npm test` (37/37 en 7 suites).
- **2026-12-01 (Spec 16 — Control de acceso al panel, fase 3):**
  - Añadido guard `RequireAdmin` (fail-closed) compuesto con `RequireAuth`: sin sesión → `/login?returnUrl=`; sesión sin permiso → `/denegado`; usuario autorizado → panel.
  - La API central **no** devuelve rol/claims, por lo que el acceso se controla con una allowlist de usuarios configurable (`VITE_ADMIN_USERNAMES`, separada por comas) más la cuenta demo `admin.uttt` cuando `VITE_ENABLE_DEMO_AUTH` está activo. Sin allowlist y sin demo, nadie accede (default deny).
  - Archivos: `src/core/config/env.ts` (`adminUsernames`, `parseAdminUsernames`, `isAdminUserName`), `src/shared/components/RequireAdmin.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `.env.example`, `tests/AdminAccess.test.tsx`; actualizados `tests/AdminPanel.test.tsx` y `specs/16-panel-administrativo/*`.
  - No se modifica el login de usuarios normales ni la Landing/`/panel`. RBAC real sigue pendiente de contrato de roles en la API.
  - Evidencia local: `npm run typecheck`, `npm run build`, `npm test` (43/43 en 8 suites).
- **2026-12-01 (Spec 17 — Conexión del panel con la API central, fase 4):**
  - Analizado el backend `D:\bustrack-api-main\...\API_SDD`: controladores `Auth`, `Ping`, `Probe`, `SDDUsuarios`; servicios `AuthService`/`SDDUsuarioService`; entidades `SDDUsuario`/`SDDSegBloqueo`; EF Core sobre SQL Server (`ConnectionStrings:Default` → `BusTrackDB_Import` en despliegue). El cliente nunca accede a la base de datos.
  - Endpoints existentes confirmados: `POST /api/v1/Auth/login|logout`, `GET /api/v1/Ping`, `GET /api/v1/SDDUsuarios` (paginado, `AdminPolicy`), `GET/POST/PUT/DELETE /api/v1/SDDUsuarios/{id}` y `/health[/ready]`. Autorización real por `RequireRole("Admin")`; el rol viaja como claim `role` del JWT (`Admin`|`Usuario`).
  - Nuevo cliente `src/core/services/adminApi.ts` (reutiliza `appConfig` y el bearer de sesión) con `AdminApiError` tipado, timeout y clamp de paginación (1–100). Modelos en `src/core/models/admin.ts`.
  - Añadido `decodeJwtRole` en `authService` y `UserSession.role`; `RequireAdmin` ahora autoriza por rol `Admin` y conserva la allowlist como fallback demo/legacy.
  - Módulos conectados: `/admin/usuarios` (listado real paginado con carga/error/vacío/reintento) y `/admin/estado-servicios` (Ping + readiness reales). El resto de secciones sigue como estructura visual ficticia rotulada.
  - Solo lectura: no se cablearon escrituras (POST/PUT/DELETE) de usuarios. No se modificó la configuración de la API, de `BusTrackDB_Import` ni credenciales. Detectada deuda: `deleteAccountFromApi` usa `/api/v1/usuarios/me`, inexistente en la API.
  - Archivos: `src/core/services/adminApi.ts`, `src/core/models/admin.ts`, `src/core/services/authService.ts`, `src/core/models/auth.ts`, `src/shared/components/RequireAdmin.tsx`, `src/pages/admin/{useAdminUsuarios,AdminUsuariosPage,AdminServiceStatusPage,AdminPageHeader,adminSections}.*`, `src/App.tsx`, `specs/17-panel-api-integracion/*`, `tests/{AdminApi,AdminConnectedModules}.test.*`, `docs/contratos-integracion.md`.
  - Evidencia local: `npm run typecheck`, `npm run build`, `npm test` (52/52 en 10 suites).
- **2026-12-01 (Spec 18 — CRUD del catálogo en el panel, fase 5):**
  - Se cambió el objetivo al backend **completo** `D:\bustrack-api-main (2)\bustrack-api-main\API_SDD` (SQL Server + MongoDB), verificando controladores, DTOs y servicios de catálogo. La copia mínima de la spec 17 solo tenía Auth/Ping/Probe/SDDUsuarios.
  - Nuevo motor genérico de módulos: `src/pages/admin/adminResourceTypes.ts`, `useAdminResource.ts`, `AdminResourcePage.tsx` (tabla, búsqueda debounce, filtros, paginación, formulario modal accesible, confirmación de baja y toast) y `adminResourceConfigs.tsx` (9 módulos) + `AdminConnectedResourcePage.tsx`.
  - Contratos tipados en `src/core/models/adminResources.ts` y cliente ampliado en `src/core/services/adminApi.ts` (`request<T>`, `AdminApiError`, CRUD por recurso, paginación normalizada, sondas en `/health/ready`).
  - Módulos **conectados**: Empresas, Medios de transporte, Rutas (alta/baja), Paradas, Destinos, Horarios, Tarifas, Valoraciones (solo lectura) e Importaciones (fuentes de datos). Rutas queda sin edición (requiere paradas/geometría); ejecución de importaciones no se cablea. El resto de secciones sigue como estructura visual ficticia rotulada; se conservan las 17 secciones.
  - Baja lógica con confirmación; escrituras respetan la grafía exacta de cada DTO (PascalCase/camelCase) y `AdminPolicy`.
  - Archivos: `src/core/models/adminResources.ts`, `src/core/services/adminApi.ts`, `src/pages/admin/{adminResourceTypes,useAdminResource,AdminResourcePage,adminResourceConfigs,AdminConnectedResourcePage}.*`, `src/App.tsx`, `specs/18-panel-crud-catalogo/*`, `tests/AdminResourceModules.test.tsx`, `docs/contratos-integracion.md`.
  - No se modificó la Landing, `/login`, `/panel`, la app móvil, la configuración de la API ni `BusTrackDB_Import`.
  - Evidencia local: `npm run typecheck`, `npm run build`, `npm test` (56/56 en 11 suites). No existe script `npm run lint` en el repositorio.
- **2026-12-01 (Spec 19 — Dashboard real, supervisión y validación, fase 6):**
  - `AdminDashboardPage` reemplazado: consume `useAdminDashboard` y muestra **totales reales** de `/api/v1/catalogos/estado-actualizacion`, medios, horarios, tarifas (total + vigentes), usuarios (`TotalCount`) y valoraciones (`/resumen`); gráficas de catálogo, destinos por categoría, tarifas por tipo y distribución de estrellas calculadas solo con esos datos.
  - Supervisión con sondas reales `Ping`, `/health/ready` y `/api/v1/health` (EP-AD-09), más ejecuciones reales de importación (`/api/v1/admin/importaciones`). IA/ML se muestran como “Sin sonda” (servicios internos sin endpoint de salud público). No existe endpoint de bitácora/auditoría, por lo que la “actividad administrativa” se limita a importaciones reales y se declara explícitamente.
  - Endurecida la validación numérica: el motor genérico rechaza valores no finitos en campos `number`; empresas/rutas/paradas/destinos/horarios/tarifas validan rangos (IDs enteros positivos, latitud ±90, longitud ±180, minutos 1–1440, montos/descuentos). `ServiceProbe.key` admite `health`.
  - Pruebas: `tests/AdminPanel.test.tsx` ahora verifica datos reales, datos parciales y mantiene las 17 secciones; `tests/AdminResourceModules.test.tsx` cubre alta real de empresa (POST) y rechazo de montos/descuentos fuera de rango. `tests/AdminAccess.test.tsx` aísla la red con un mock de `fetch`.
  - Archivos: `src/pages/admin/{AdminDashboardPage,useAdminDashboard}.tsx`, `src/core/services/adminApi.ts`, `src/core/models/{admin,adminResources}.ts`, `src/pages/admin/{AdminResourcePage,adminResourceConfigs}.tsx`, `tests/{AdminPanel,AdminAccess,AdminResourceModules}.test.tsx`, `specs/19-panel-dashboard-supervision/*`, `docs/contratos-integracion.md`.
  - No se modificó la Landing, `/login`, `/panel`, la app móvil, la configuración de la API ni `BusTrackDB_Import`.
  - Evidencia local: `npm run typecheck`, `npm run build`, `npm test` (59/59 en 11 suites). No existe script `npm run lint` en el repositorio.
- **2026-12-03 (Spec 20 — UX funcional del panel en la landing):**
  - `adminAccess.ts` centraliza `canAccessAdmin`, `isSafeLocalReturnUrl` y `resolvePostLoginTarget`; `RequireAdmin` lo reutiliza y `LoginPage` redirige por rol (Admin → `/admin/dashboard`, usuario normal → `/panel` o `returnUrl` local válido) sin bucles de redirección.
  - Paradas: `paradasResource.load` ahora pagina en el backend (`pagina`/`tamanoPagina`) y busca con `/api/v1/paradas/autocompletar` (límite 20). El total sin filtros viene de `/api/v1/catalogos/estado-actualizacion`; con filtros se acota a lo recibido (la API no devuelve `Total`).
  - Nuevo `CoordinateMap` SVG (sin teselas externas) con zoom, paneo, selección y lista accesible; integrado en el motor genérico vía `ResourceConfig.map` y activo en Paradas y Destinos (únicos recursos con latitud/longitud). Empresas y Rutas no tienen coordenadas en sus DTOs.
  - Nuevo `SvgBarChart` para catálogo activo y destinos por categoría en el dashboard, con tabla `sr-only` y datos reales.
  - Pruebas: `tests/AdminResourceModules.test.tsx` actualizado a paginación backend, estado del catálogo y mapa.
  - Archivos: `src/core/services/adminAccess.ts`, `src/shared/components/{RequireAdmin,CoordinateMap,SvgBarChart}.tsx`, `src/pages/{LoginPage,admin/AdminResourcePage,admin/AdminDashboardPage,admin/adminResourceConfigs,admin/adminResourceTypes}.tsx`, `src/core/models/adminResources.ts`, `src/core/services/adminApi.ts`, `tests/AdminResourceModules.test.tsx`, `specs/20-landing-admin-ux-funcional/*`, `docs/contratos-integracion.md`.
  - No se modificó la API, la configuración de Azure, secretos ni la app móvil. No se ejecutó `npm run lint` porque el script no existe.
  - Evidencia local: `npm run typecheck`, `npm run build`, `npm test` (59/59 en 11 suites).
- **2026-12-03 (Corrección de la puerta SDD en CI — specs 16-20):**
  - Causa raíz: el commit `60336a3` agregó las specs 16-20 sin el bloque `## Aprobación` en `spec.md` ni la carpeta `checklists/`; `scripts/check_sdd.ps1` termina con exit 1 y hacen fallar `06. Complejidad y Mantenibilidad`, `CI PR / quality` y `CD Azure Deployment / verify`.
  - Corrección: agregados `## Aprobación` (estado pendiente) y `checklists/README.md` en `specs/16-panel-administrativo`, `specs/17-panel-api-integracion`, `specs/18-panel-crud-catalogo`, `specs/19-panel-dashboard-supervision` y `specs/20-landing-admin-ux-funcional`.
  - Evidencia local: `npm ci`, `npm run typecheck`, `npm run build`, `npm test` (59/59 en 11 suites) y `scripts/check_sdd.ps1` (`SDD-OK`).
  - Pendiente: publicar (commit/push) estos archivos para que los workflows se ejecuten sobre `main`.
