# 18-panel-crud-catalogo — Tareas

- [x] Verificar el backend completo (`API_SDD` en `bustrack-api-main (2)`) contra la copia mínima previa.
- [x] Confirmar métodos/rutas de escritura por recurso (empresas, medios, rutas, paradas, destinos, horarios, tarifas, admin).
- [x] Definir modelos tipados del contrato real en `adminResources.ts`.
- [x] Ampliar `adminApi.ts` con cliente compartido y CRUD por recurso.
- [x] Crear el motor genérico (`adminResourceTypes`, `useAdminResource`, `AdminResourcePage`).
- [x] Declarar 9 configuraciones de módulo en `adminResourceConfigs.tsx`.
- [x] Cablear los módulos conectados en `App.tsx` conservando las 17 secciones.
- [x] Marcar valoraciones como solo lectura y ajustar notas honestas por módulo.
- [x] Pruebas de módulos de recursos (`AdminResourceModules.test.tsx`).
- [ ] Exponer ejecución de importaciones (`POST /api/v1/admin/importaciones`).
- [ ] Edición de rutas con paradas/coordenadas (`PUT /api/v1/rutas/{id}` completo).
- [ ] Conectar módulos sin contrato (roles, IA/ML, auditoría, configuración) cuando la API los exponga.
- [x] Typecheck, build y tests (56/56 en 11 suites).
