# 17-panel-api-integracion — Tareas

- [x] Analizar controladores, servicios, repositorios (EF Core), entidades, DTOs y endpoints reales.
- [x] Crear modelos y cliente HTTP (`adminApi.ts`) reutilizando `appConfig` y el bearer de sesión.
- [x] Decodificar el claim `role` del JWT y persistirlo en `UserSession`.
- [x] Autorizar `/admin` por rol `Admin` con fallback de allowlist.
- [x] Conectar módulo Usuarios (listado paginado, carga, error, vacío, reintento).
- [x] Conectar módulo Estado de servicios (Ping + readiness reales).
- [x] Cablear rutas conectadas en `App.tsx` y badges de datos reales.
- [x] Pruebas del cliente y de los módulos conectados.
- [ ] Operaciones de escritura de usuarios (POST/PUT/DELETE) — fase posterior con confirmación.
- [ ] Conectar el resto de módulos — requiere endpoints adicionales en la API.
- [x] Typecheck, build y tests.
