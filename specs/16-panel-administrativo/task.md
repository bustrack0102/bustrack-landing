# 16-panel-administrativo — Tareas

- [x] Definir metadatos y datos ficticios de las 17 secciones (`adminSections.ts`).
- [x] Header reutilizable con badge "Datos de ejemplo".
- [x] Layout responsive con sidebar, topbar y área de contenido.
- [x] Dashboard visual con KPIs y paneles de ejemplo.
- [x] Página genérica para las secciones restantes.
- [x] Fallback interno del panel.
- [x] Registrar rutas `/admin` protegidas con `RequireAuth`.
- [x] Añadir guard `RequireAdmin` fail-closed sobre `RequireAuth` (allowlist de usuarios vía `VITE_ADMIN_USERNAMES` + cuenta demo).
- [x] Redirigir a `/denegado` a usuarios autenticados sin permiso.
- [ ] Sustituir datos ficticios por contratos reales (fase posterior, requiere API).
- [ ] Añadir autorización por rol real (pendiente de contrato de roles/claims en la API central).
- [x] Typecheck, build y tests.
