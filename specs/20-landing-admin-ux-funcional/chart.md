# 20-landing-admin-ux-funcional — Diagramas

## Login por rol

```mermaid
flowchart TD
  A[/login] --> B[loginWithApi]
  B --> C{sesión}
  C -->|Admin o allowlist| D[/admin/dashboard]
  C -->|returnUrl /admin local| E[returnUrl]
  C -->|Usuario normal| F[returnUrl local o /panel]
  B -->|fallo| G[Mensaje de error]
```

## Paginación backend de paradas

```mermaid
sequenceDiagram
  participant UI as AdminResourcePage
  participant Hook as useAdminResource
  participant API as adminApi
  participant Srv as API central
  UI->>Hook: setPage(2) / setQ("tula")
  Hook->>API: load(token, {page, pageSize, q, filters})
  alt q no vacío
    API->>Srv: GET /paradas/autocompletar?q=...&limite=100
    Srv-->>API: ParadaAutocompleteItem[]
  else sin búsqueda
    API->>Srv: GET /paradas?pagina=2&tamanoPagina=20&esTerminal=...
    Srv-->>API: ParadaListItem[] (solo página)
    API->>Srv: GET /catalogos/estado-actualizacion (TotalParadas)
  end
  API-->>Hook: AdminListResult (items, total, page, totalPages)
  Hook-->>UI: render tabla + mapa
```

## Mapa y gráficas

```mermaid
flowchart LR
  A[items de la página] --> B[CoordinateMap SVG]
  B --> C[project lat/lng]
  C --> D[zoom / paneo / selección]
  E[metricas reales dashboard] --> F[SvgBarChart]
  F --> G[barras + ejes + leyenda]
```
