# 16-panel-administrativo — Plan

## 1. Estrategia

Extender la SPA React existente con una rama de rutas `/admin` que se renderiza con su propio
layout (sin Navbar/Footer públicos) y se protege con el `RequireAuth` ya existente. Toda la
información de las secciones es ficticia y está rotulada.

## 2. Componentes y archivos

| Archivo | Responsabilidad |
|---|---|
| `src/pages/admin/adminSections.ts` | Metadatos de las 17 secciones + datos de ejemplo |
| `src/pages/admin/AdminPageHeader.tsx` | Encabezado reutilizable + badge de datos ficticios |
| `src/pages/admin/AdminLayout.tsx` | Sidebar, topbar, área de contenido responsive |
| `src/pages/admin/AdminDashboardPage.tsx` | Vista de Dashboard con KPIs y paneles |
| `src/pages/admin/AdminSectionPage.tsx` | Render genérico (tabla/tarjetas/configuración) |
| `src/pages/admin/AdminNotFoundPage.tsx` | Fallback dentro del panel |
| `src/shared/components/RequireAdmin.tsx` | Guard de acceso fail-closed por allowlist de usuarios |
| `src/core/config/env.ts` | `adminUsernames` + `parseAdminUsernames` + `isAdminUserName` |
| `src/App.tsx` | Rama de rutas `/admin` (sin tocar rutas públicas) |

## 3. Reutilización

- `useAuth` / `RequireAuth` / `authService` para sesión y logout existentes.
- `BusTrackLogo`, `lucide-react`, paleta `brand`/`pulse` y clases `glass-*` existentes.
- Patrón de componentes `React.FC` y Tailwind del repositorio.

## 4. Riesgos

- Nombres de roles/permisos son ilustrativos; no deben interpretarse como contrato real.
- La API no devuelve rol/claims; el control de acceso usa una allowlist de usuarios
  (`VITE_ADMIN_USERNAMES`) como contención **fail-closed**, no RBAC verdadero.
- Si `VITE_ADMIN_USERNAMES` está vacía y `VITE_ENABLE_DEMO_AUTH=false`, nadie accede a `/admin`
  (comportamiento intencional: default deny).
- El fallback demo de login sigue activo por configuración; ajeno a esta fase.

## 5. Pruebas y validación

- `npm run typecheck`
- `npm run build`
- `npm test`
- Verificación visual manual de responsive.
