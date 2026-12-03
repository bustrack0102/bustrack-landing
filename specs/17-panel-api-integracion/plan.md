# 17-panel-api-integracion — Plan

## 1. Estrategia

El repositorio es React 19 (no Angular). Se añade una capa de servicios TypeScript equivalente a
los "servicios Angular" solicitados: un cliente HTTP único que reutiliza `appConfig` (base URL y
timeout) y el `bearerValue` de la sesión. Los módulos conectados consumen ese cliente y presentan
estados de carga/error. El resto de secciones permanece como estructura visual marcada.

## 2. Componentes y archivos

| Archivo | Responsabilidad |
|---|---|
| `src/core/models/admin.ts` | Tipos de `SDDUsuario`, `PagedResult`, errores y sondas |
| `src/core/services/adminApi.ts` | Cliente HTTP: `listUsuarios`, `probeApiCore`, `probeApiReadiness`; `AdminApiError` tipado; clamp de paginación |
| `src/core/models/auth.ts` | `UserSession.role?` (claim JWT) |
| `src/core/services/authService.ts` | `decodeJwtRole` y persistencia del rol en la sesión |
| `src/shared/components/RequireAdmin.tsx` | Autoriza por rol `Admin`; fallback a allowlist |
| `src/pages/admin/useAdminUsuarios.ts` | Hook de carga/paginación con estados |
| `src/pages/admin/AdminUsuariosPage.tsx` | Módulo Usuarios conectado |
| `src/pages/admin/AdminServiceStatusPage.tsx` | Módulo Estado de servicios conectado |
| `src/pages/admin/AdminPageHeader.tsx` | Badge `LiveDataBadge` para datos reales |
| `src/App.tsx` | Rutas conectadas para `usuarios` y `estado-servicios` |

## 3. Reutilización

- `appConfig.apiBaseUrl` / `requestTimeoutMs` (sin nuevas dependencias).
- `useAuth().session.bearerValue` como token Bearer.
- `RequireAuth` + `RequireAdmin` existentes.
- Patrón `fetch` + `AbortController` ya usado en `authService`.

## 4. Decisiones y límites

- **Solo lectura**: la API expone CRUD de usuarios, pero esta fase no cablea escrituras (coherente
  con las fases 2–3 y para no mutar datos sin confirmación). Los endpoints de escritura quedan
  documentados y listos para una fase posterior.
- **Roles**: el rol real viaja en el JWT; se decodifica en el cliente. La allowlist de usernames se
  conserva solo como fallback para sesiones demo/legacy sin claim.
- **Sin tocar `BusTrackDB_Import`**: el cliente nunca abre conexión a SQL; la API sigue siendo el
  único intermediario.
- **CORS**: la API debe permitir el origen del panel (`Cors:AllowedOrigins`); es configuración de
  despliegue y no se modifica aquí.

## 5. Riesgos

- Si `Cors:AllowedOrigins` no incluye el dominio del panel, el navegador bloqueará las llamadas.
- La sesión demo (`admin.uttt`) no es un JWT válido: la API responderá 401 en `/admin/usuarios`
  (se muestra un error honesto y reintentable).
- `deleteAccountFromApi` apunta a `/api/v1/usuarios/me`, que no existe en la API; fuera de alcance,
  documentado como deuda.

## 6. Pruebas y validación

- `npm run typecheck`, `npm run build`, `npm test`.
- `tests/AdminApi.test.ts` (cliente, paginación, mapeo de errores, sondas).
- `tests/AdminConnectedModules.test.tsx` (listado, paginación, error, sondas).
