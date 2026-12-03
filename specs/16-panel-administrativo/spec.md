# 16-panel-administrativo — Estructura visual del panel administrativo

> Repositorio: BusTrack Landing · Estado: Parcial (solo estructura visual) · Fecha: 2026-12-01.

## 1. Objetivo

Construir la estructura visual del panel administrativo de BusTrack (sidebar, barra superior,
área de contenido y navegación de 17 secciones) reutilizando el stack React 19 + React Router 7
+ Tailwind CSS existente, sin reemplazar la Landing, sin modificar el login y sin operaciones CRUD.

## 2. Contexto

El repositorio es la Landing pública + acceso corporativo en React 19. No existe panel
administrativo ni roles/RBAC en código. La autenticación y las sesiones ya están implementadas
(`authService`, `AuthContext`, `RequireAuth`).

## 3. Alcance

**Incluye:**

- Layout administrativo responsive (escritorio, tablet, móvil).
- Sidebar lateral, barra superior, área principal, menú de 17 secciones.
- Identidad visual BusTrack (paleta, logo, iconografía lucide-react).
- Contenido de ejemplo **marcado explícitamente como ficticio**.

**No incluye:**

- Operaciones CRUD ni llamadas de escritura a la API.
- Cambios en la Landing Page, login o aplicación móvil.
- Roles/RBAC reales (pendientes de contrato con la API central). Se aplica un guard de acceso
  **fail-closed** por allowlist de usuarios (`VITE_ADMIN_USERNAMES`) como contención provisional.
- Despliegue ni migraciones.

## 4. Requisitos funcionales

1. `/admin` renderiza el layout con sidebar, topbar y contenido.
2. El menú contiene exactamente las 17 secciones solicitadas.
3. Navegación entre secciones mediante React Router.
4. Responsive: sidebar fijo en escritorio y drawer en tablet/móvil.
5. Todo dato de ejemplo se identifica como ficticio.

## 5. Requisitos no funcionales

1. Accesible: landmarks, `aria-current`, nombres accesibles, enlace de salto.
2. Reutiliza tokens/estilos de BusTrack; sin nuevas dependencias.
3. Rutas `/admin` protegidas con `RequireAuth` + `RequireAdmin` (allowlist de usuarios, fail-closed).
4. Sin sesión → `/login?returnUrl=`; sesión sin permiso → `/denegado`.
5. TypeScript estricto, `npm run typecheck`, `npm run build` y `npm test` en verde.

## 6. Criterios de aceptación

- [ ] La Landing, `/login` y `/panel` no cambian su comportamiento.
- [ ] Las 17 secciones son accesibles desde el menú solo para usuarios autorizados.
- [ ] Un usuario autenticado sin permiso es redirigido a `/denegado` (fail-closed).
- [ ] Layout usable en escritorio, tablet y móvil.
- [ ] Los datos ficticios están rotulados (badge/banner).
- [ ] Pruebas y build sin errores.

## 7. Dependencias

- `constitution.md`, `AGENTS.md`, `Memoria.md`.
- `specs/04-autenticacion`, `specs/05-gestion-de-sesiones`.
- `docs/contratos-integracion.md`.

## Aprobación

- Estado: Pendiente de revisión y aprobación explícita.
- [ ] Revisión funcional de los criterios de aceptación.
- [ ] Verificación técnica de plan, tareas y diagramas.
- [ ] Validación de pruebas y evidencias.
- [ ] Aprobación explícita del responsable del proyecto.

