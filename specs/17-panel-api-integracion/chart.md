# 17-panel-api-integracion — Diagramas

## Flujo de acceso y consulta de usuarios

```mermaid
flowchart TD
  A[Login POST /api/v1/Auth/login] --> B[strToken JWT]
  B --> C[decodeJwtRole: claim role]
  C --> D[UserSession.role]
  D --> E{RequireAdmin: role}
  E -- Usuario --> X[/denegado]
  E -- Admin --> F[AdminLayout]
  F --> G[AdminUsuariosPage]
  G --> H[GET /api/v1/SDDUsuarios?page&pageSize<br/>Authorization: Bearer]
  H --> I{HTTP 200}
  I -- sí --> J[Tabla paginada]
  I -- 401/403/429/5xx/red --> K[Error tipado + Reintentar]
```

## Estado de servicios

```mermaid
flowchart LR
  P[AdminServiceStatusPage] --> Q[GET /api/v1/Ping]
  P --> R[GET /health/ready]
  Q --> S[Operativo / Degradado + latencia]
  R --> S
```

## Capas (sin acceso directo a BD)

```mermaid
flowchart LR
  UI[React Admin] --> HTTP[adminApi.ts]
  HTTP -->|HTTPS| API[API_SDD .NET]
  API -->|EF Core| DB[(BusTrackDB_Import SQL)]
```
