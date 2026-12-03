# 18-panel-crud-catalogo — Diagramas

## Flujo de módulo de recurso

```mermaid
flowchart TD
  A[Ruta /admin/:modulo] --> B{isConnectedResourceKey}
  B -- no --> C[AdminSectionPage demo]
  B -- sí --> D[AdminConnectedResourcePage]
  D --> E[AdminResourcePage + useAdminResource]
  E --> F[config.load token, page, q, filtros]
  F --> G[adminApi request<T>]
  G -->|HTTPS + Bearer| H[API central .NET]
  H --> I[AdminListResult normalizado]
  I --> J[Tabla / estados carga-error-vacío]
  J --> K[Nuevo/Editar]
  K --> L[ResourceFormModal + validate]
  L -->|POST/PUT| G
  J --> M[Eliminar]
  M --> N[ConfirmDialog]
  N -->|DELETE lógico| G
  G --> O[reload + Toast]
```

## Selección de recurso por sección

```mermaid
flowchart LR
  S[adminSections] --> Q{section.key}
  Q -- usuarios --> U[AdminUsuariosPage]
  Q -- estado-servicios --> P[AdminServiceStatusPage]
  Q -- empresas..importaciones --> R[AdminConnectedResourcePage]
  Q -- resto --> D[AdminSectionPage demo]
```

## Capas (sin acceso directo a BD)

```mermaid
flowchart LR
  UI[React Admin] --> HTTP[adminApi.ts]
  HTTP -->|HTTPS| API[API_SDD .NET]
  API -->|EF Core| SQL[(SQL Server)]
  API -->|driver| MONGO[(MongoDB)]
```
