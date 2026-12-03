# 19-panel-dashboard-supervision — Diagramas

## Carga agregada del dashboard

```mermaid
flowchart TD
  A[/admin/dashboard] --> B[AdminDashboardPage]
  B --> C[useAdminDashboard token]
  C --> D[Promise.allSettled datos]
  C --> E[Promise.all sondas]
  D --> D1[estado-actualizacion]
  D --> D2[medios / horarios / tarifas]
  D --> D3[usuarios TotalCount]
  D --> D4[calificaciones/resumen]
  D --> D5[destinos/categorias]
  D --> D6[admin/importaciones]
  E --> E1[Ping]
  E --> E2[health/ready]
  E --> E3[api/v1/health]
  D --> F[failedSections]
  E --> G[ServiceProbe]
  D --> H[metrics]
  F --> I[Aviso Datos parciales]
  H --> J[Tarjetas + gráficas]
  G --> K[Supervisión servicios]
  D --> L[Actividad = importaciones reales]
```

## Estados de representación

```mermaid
flowchart LR
  X[dato real] --> X1[Cifra / barra]
  Y[fuente ausente] --> Y1["—" + aviso parcial]
  Z[servicio sin sonda IA/ML] --> Z1[Etiqueta Sin sonda]
  W[sin auditoria] --> W1[Nota honesta]
```

## Validación numérica

```mermaid
flowchart TD
  S[Submit formulario] --> R[validateAll]
  R --> Q{required}
  Q -- vacío --> E1[Error obligatorio]
  Q -- ok --> N{type number}
  N -- no finito --> E2[Error número válido]
  N -- ok --> V[validate del recurso]
  V --> B{en rango}
  B -- no --> E3[Error de rango]
  B -- sí --> P[POST/PUT a la API]
```

## Capas (sin acceso directo a BD)

```mermaid
flowchart LR
  UI[React Admin] --> HTTP[adminApi.ts]
  HTTP -->|HTTPS| API[API_SDD .NET]
  API --> SQL[(SQL Server)]
  API --> MONGO[(MongoDB)]
  API -. interno .-> ML[ML / GenAI]
```
