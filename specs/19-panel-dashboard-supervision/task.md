# 19-panel-dashboard-supervision — Tareas

- [x] Confirmar endpoints reales del dashboard (catálogo, categorías, resumen, importaciones, salud).
- [x] Agregar DTOs faltantes en `adminResources.ts` y `probeApiHealth` en `adminApi.ts`.
- [x] Crear el hook `useAdminDashboard` con `Promise.allSettled`, `failedSections` y `reload`.
- [x] Reescribir `AdminDashboardPage` con totales, gráficas, supervisión y actividad reales.
- [x] Rotular IA/ML como “Sin sonda” y documentar la ausencia de auditoría general.
- [x] Endurecer la validación numérica genérica y por recurso.
- [x] Actualizar `AdminPanel.test.tsx` (datos reales, datos parciales, 17 secciones).
- [x] Añadir pruebas de alta real (POST) y rechazo de montos/descuentos fuera de rango.
- [x] Aislar `fetch` en `AdminAccess.test.tsx`.
- [x] Crear `specs/19-panel-dashboard-supervision/*` y actualizar `Memoria.md`/`docs/contratos-integracion.md`.
- [ ] Exponer `POST /api/v1/admin/importaciones` (ejecución) cuando se confirme el contrato.
- [ ] Conectar módulos de auditoría/IA/ML cuando la API exponga endpoints consumibles.
- [x] Typecheck, build y tests (59/59 en 11 suites).
