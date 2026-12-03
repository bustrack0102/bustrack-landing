# 17-panel-api-integracion — Conexión del panel con la API central

> Repositorio: BusTrack Landing · Estado: Parcial (lectura conectada) · Fecha: 2026-12-01.
>
> Nota: esta spec apuntó a la copia mínima de la API. La spec `18-panel-crud-catalogo` retoma el
> backend completo (`bustrack-api-main (2)`) y conecta el CRUD del catálogo; se conserva aquí como
> registro histórico.

## 1. Objetivo

Conectar el panel administrativo (React 19) con los endpoints **existentes** de la API central
ASP.NET Core (`API_SDD`), reutilizando la autenticación y las sesiones actuales, con estados de
carga, manejo de errores tipado y paginación del backend. No se crea otra API ni otra base de datos.

## 2. Contexto real del backend

- API: `D:\bustrack-api-main\bustrack-api-main\API_SDD` (.NET + EF Core + SQL Server).
- Persistencia: SQL Server vía `ConnectionStrings:Default` (en despliegue apunta a `BusTrackDB_Import`).
  El cliente **nunca** accede a la base de datos; solo consume la API por HTTPS.
- Convención JSON legacy: `PropertyNamingPolicy = null` (PascalCase / nombres de record tal cual).
- Autorización real: `AdminPolicy` = `RequireAuthenticatedUser().RequireRole("Admin")`.
- El JWT HS256 incluye el claim `role` (`Admin` | `Usuario`); el login solo devuelve
  `{ strToken, dteExpira }`, por lo que el rol se lee decodificando el token en el cliente.
- Único recurso de negocio disponible: `SDDUsuarios` (CRUD). El resto de módulos no tiene endpoints.

## 3. Endpoints existentes consumidos

| Método | Ruta | Auth | Uso en el panel |
|---|---|---|---|
| GET | `/api/v1/SDDUsuarios?page&pageSize` | `AdminPolicy` | Listado de usuarios (paginado) |
| GET | `/api/v1/Ping` | anónimo | Sonda de API central |
| GET | `/health/ready` | anónimo | Sonda de readiness (incluye SQL) |

Endpoints existentes **no** cableados en esta fase: `GET /api/v1/SDDUsuarios/{id}`, `POST/PUT/DELETE`
de usuarios, `POST /api/v1/Auth/logout`, `/api/v1/Probe/*` (solo no-prod).

## 4. Alcance

**Incluye:**
- Cliente HTTP TypeScript reutilizando `appConfig` (base URL, timeout) y `UserSession`.
- Módulo **Usuarios**: listado real + paginación del backend (`page`/`pageSize` 1–100).
- Módulo **Estado de servicios**: sondas reales de Ping y readiness.
- Autorización basada en el claim `role` del JWT (fallback a allowlist para demo/legacy).
- Estados de carga, error, reintento y vacío; etiquetas de datos reales vs. ficticios.

**No incluye:**
- Escrituras (crear/editar/eliminar usuarios) ni otras colecciones inexistentes en la API.
- Cambios de configuración de la API, de `BusTrackDB_Import` ni de credenciales.
- Migraciones, endpoints nuevos o una API/base de datos paralela.

## 5. Requisitos funcionales

1. `GET /api/v1/SDDUsuarios` se consulta con `page` y `pageSize` y cabecera `Authorization: Bearer`.
2. La tabla muestra usuario, correo, rol y fecha de registro con navegación anterior/siguiente.
3. Se evita cargar colecciones completas: solo la página solicitada (tamaño 10).
4. `GET /api/v1/Ping` y `/health/ready` reflejan estado real y latencia, con re-verificación manual.
5. Errores 401/403/429/5xx/red se presentan como mensajes claros y reintentables.

## 6. Requisitos no funcionales

1. Sin dependencias nuevas; React 19 + TypeScript estricto.
2. Reutiliza `authService`/`useAuth`; no cambia el login de usuarios normales.
3. El rol del JWT prevalece sobre la allowlist cuando está presente (fail-closed).
4. `npm run typecheck`, `npm run build` y `npm test` en verde.

## 7. Criterios de aceptación

- [ ] `/admin/usuarios` muestra datos reales paginados de la API.
- [ ] `/admin/estado-servicios` muestra Ping y readiness reales.
- [ ] La Landing, `/login`, `/panel` no cambian su comportamiento.
- [ ] Un usuario con rol `Usuario` no accede a `/admin` (rol del JWT).
- [ ] Errores y estados de carga son visibles y accesibles.
- [ ] Documentado qué módulos quedaron conectados y cuáles requieren endpoints.

## 8. Dependencias

- `specs/16-panel-administrativo/*`, `src/core/services/authService.ts`, `src/core/config/env.ts`.
- `docs/contratos-integracion.md`.

## Aprobación

- Estado: Pendiente de revisión y aprobación explícita.
- [ ] Revisión funcional de los criterios de aceptación.
- [ ] Verificación técnica de plan, tareas y diagramas.
- [ ] Validación de pruebas y evidencias.
- [ ] Aprobación explícita del responsable del proyecto.

