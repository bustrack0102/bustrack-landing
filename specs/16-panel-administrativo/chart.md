# 16-panel-administrativo — Diagramas

## Flujo de navegación

```mermaid
flowchart TD
  A[Acceso a /admin] --> B{RequireAuth: hay sesión}
  B -- no --> L[/login?returnUrl=/admin/]
  B -- sí --> C{RequireAdmin: usuario en allowlist}
  C -- no --> D[/denegado]
  C -- sí --> E[AdminLayout]
  E --> F[Sidebar 17 secciones]
  E --> G[Topbar]
  E --> H[Outlet: contenido]
  F --> I[/admin/dashboard]
  F --> J[/admin/empresas ... /admin/configuracion]
  I --> H
  J --> H
```

## Composición del layout

```mermaid
flowchart LR
  S[Sidebar fijo / drawer] --> M[Área principal]
  T[Topbar sticky] --> M
  M --> H[AdminPageHeader]
  M --> K[Resumen de métricas]
  M --> C[Tabla / tarjetas / configuración de ejemplo]
```

## Estados responsive

- Escritorio (lg+): sidebar visible fijo, contenido con `lg:pl-72`.
- Tablet/móvil: sidebar oculto, se abre como drawer con overlay.
