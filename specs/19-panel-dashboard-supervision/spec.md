# 19-panel-dashboard-supervision — Dashboard real, supervisión y validación

> Repositorio: BusTrack Landing · Estado: Implementado · Fecha: 2026-12-01.

## 1. Objetivo

Reemplazar el dashboard ficticio del panel administrativo por uno alimentado **exclusivamente con
datos reales** de la API central (`bustrack-api-main (2)/API_SDD`): totales del catálogo, gráficas
de distribución, supervisión de servicios y ejecuciones de importación. Endurecer la validación
numérica de los formularios CRUD para evitar envíos fuera de rango, sin romper Landing, `/panel`,
autenticación, móvil ni las 17 secciones del panel.

## 2. Contexto real del backend

- API completa .NET 10 (`API_SDD`): SQL Server + MongoDB + Redis. La API es el único intermediario.
- Endpoints confirmados usados por el dashboard: `GET /api/v1/catalogos/estado-actualizacion`,
  `GET /api/v1/destinos/categorias`, `GET /api/v1/calificaciones/resumen`,
  `GET /api/v1/admin/importaciones`, `GET /api/v1/Ping`, `GET /health/ready`, `GET /api/v1/health`.
- IA/ML (`GenAiServiceClient`, `InferenciaController`) son internos y **no** exponen sonda de salud
  pública. **No existe** endpoint de bitácora/auditoría general.

## 3. Endpoints consumidos

| Método | Ruta | Auth | Uso |
|---|---|---|---|
| GET | `/api/v1/catalogos/estado-actualizacion` | bearer | Totales activos del catálogo (EP-AD-01) |
| GET | `/api/v1/destinos/categorias` | bearer | Distribución de destinos por categoría |
| GET | `/api/v1/calificaciones/resumen` | bearer | Promedio, total y estrellas 1–5 |
| GET | `/api/v1/admin/importaciones` | `AdminPolicy` | Ejecuciones reales de importación |
| GET | `/api/v1/Ping` | anónimo | Sonda de API central |
| GET | `/health/ready` | anónimo | Sonda de base de datos |
| GET | `/api/v1/health` | anónimo | Salud de la API (EP-AD-09) |
| GET | `/api/v1/medios-transporte`, `/api/v1/horarios`, `/api/v1/tarifas`, `/api/v1/SDDUsuarios` | mixto | Conteos reales para tarjetas |

## 4. Alcance

**Incluye:**
- Hook `useAdminDashboard` con `Promise.allSettled` por sección, estado `loading/ready/error`,
  `failedSections` y `reload`.
- Dashboard con 8 tarjetas reales, gráficas de catálogo, categorías, tarifas y estrellas.
- Supervisión de servicios con sondas reales y etiqueta honesta “Sin sonda” para IA/ML.
- Tabla de actividad limitada a importaciones reales, con nota de que no hay auditoría general.
- Validación numérica endurecida en el motor de formularios y en cada recurso (rangos).

**No incluye:**
- Inventar métricas, eventos, estado de IA/ML o bitácora de auditoría.
- Ejecutar importaciones masivas (`POST /api/v1/admin/importaciones`) ni editar rutas.
- Cambios de configuración de la API, `BusTrackDB_Import`, credenciales o despliegue.

## 5. Requisitos funcionales

1. Todos los totales y gráficas provienen de respuestas reales; los datos ausentes se muestran “—”.
2. Si una sección falla, se avisa “Datos parciales” y se listan las fuentes sin respuesta.
3. La supervisión no muestra verde en servicios sin sonda pública (IA/ML = “Sin sonda”).
4. La actividad administrativa no inventa eventos; solo muestra importaciones reales.
5. Los formularios rechazan números no finitos y valores fuera de rango antes de enviar.

## 6. Requisitos no funcionales

1. Sin dependencias nuevas; React 19 + TypeScript estricto.
2. Accesibilidad: `role="region"`, encabezados jerárquicos, `role="status"`/`role="alert"`, tablas con `caption`.
3. Reutiliza `appConfig`, `AdminApiError` y el bearer de `useAuth`; no persiste secretos.
4. Se conservan las 17 secciones y las pruebas de Landing/autenticación.

## 7. Criterios de aceptación

- [x] El dashboard muestra totales/gráficas con datos reales y “—” cuando faltan.
- [x] Aviso de “Datos parciales” cuando una fuente falla, sin cifras inventadas.
- [x] Supervisión con Ping/readiness/health reales; IA/ML rotulados “Sin sonda”.
- [x] Actividad administrativa = importaciones reales, con nota de ausencia de auditoría.
- [x] Validación numérica por rango en recursos y rechazo de valores no finitos.
- [x] Se mantienen las 17 secciones y las pruebas existentes.
- [x] `npm run typecheck`, `npm run build` y `npm test` en verde.

## 8. Dependencias

- `specs/16-panel-administrativo/*`, `specs/17-panel-api-integracion/*`,
  `specs/18-panel-crud-catalogo/*`.
- `src/core/services/adminApi.ts`, `src/core/models/*`, `docs/contratos-integracion.md`.

## Aprobación

- Estado: Pendiente de revisión y aprobación explícita.
- [ ] Revisión funcional de los criterios de aceptación.
- [ ] Verificación técnica de plan, tareas y diagramas.
- [ ] Validación de pruebas y evidencias.
- [ ] Aprobación explícita del responsable del proyecto.

