// Tipos de recursos administrativos alineados al contrato real de la API central
// (bustrack-api-main (2)). La API usa PropertyNamingPolicy=null: cada interfaz
// conserva EXACTAMENTE la grafía de los miembros del DTO/entidad del backend.

export interface AdminListResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Empresas — GET /api/v1/empresas (PagedResult<EmpresaListDto>, PascalCase)
// ---------------------------------------------------------------------------
export interface EmpresaListItem {
  Id: string;
  Nombre: string;
  Siglas: string | null;
  Descripcion: string | null;
  MunicipioBase: string;
  CalificacionPromedio: number;
  TotalEvaluaciones: number;
  MediosTransporte: string[];
  TotalRutasActivas: number;
  FechaActualizacion: string | null;
}

export interface EmpresaPagedWire {
  Items: EmpresaListItem[];
  TotalRegistros: number;
  Pagina: number;
  TamanoPagina: number;
  TotalPaginas: number;
}

export interface EmpresaCreateInput {
  nombre: string;
  siglas?: string | null;
  descripcion?: string | null;
  municipioBase?: string | null;
  telefonoContacto?: string | null;
  sitioWeb?: string | null;
  logoUrl?: string | null;
}

export interface EmpresaUpdateInput extends EmpresaCreateInput {
  activo: boolean;
}

export interface EmpresaResponse {
  id: string;
  nombre: string;
  siglas: string | null;
  descripcion: string | null;
  municipioBase: string | null;
  telefonoContacto: string | null;
  sitioWeb: string | null;
  logoUrl: string | null;
  calificacionPromedio: number;
  totalEvaluaciones: number;
  activo: boolean;
  fechaActualizacion: string | null;
}

// ---------------------------------------------------------------------------
// Medios de transporte — GET /api/v1/medios-transporte (array, camelCase)
// ---------------------------------------------------------------------------
export interface MedioTransporteItem {
  id: number;
  clave: string;
  nombre: string;
  descripcion: string | null;
  iconoClave: string | null;
  totalRutasAsociadas: number;
  fechaActualizacion: string | null;
}

export interface MedioTransporteCreateInput {
  clave: string;
  nombre: string;
  descripcion?: string | null;
  iconoClave?: string | null;
}

export interface MedioTransporteUpdateInput extends MedioTransporteCreateInput {
  activo: boolean;
}

// ---------------------------------------------------------------------------
// Rutas — GET /api/v1/rutas (PagedRutasCatalogoResponse, camelCase envelope,
// PascalCase items)
// ---------------------------------------------------------------------------
export interface RutaCatalogoItem {
  Id: string;
  Codigo: string;
  Nombre: string;
  Empresa: string;
  MedioTransporte: string;
  ParadaOrigen: string;
  ParadaDestino: string;
  TotalParadas: number;
  TarifaBaseMxn: number;
  FechaActualizacion: string;
}

export interface RutaPagedWire {
  totalRegistros: number;
  pagina: number;
  items: RutaCatalogoItem[];
}

export interface RutaUpsertInput {
  Codigo: string;
  Nombre: string;
  EmpresaId: string;
  MedioTransporteId: number;
  TarifaBaseMxn: number;
  Descripcion?: string | null;
  ParadaOrigen?: string | null;
  ParadaDestino?: string | null;
  PrimerHorario?: string | null;
  UltimoHorario?: string | null;
  FrecuenciaMinutos?: number;
  DiasOperacion?: string;
  DuracionEstimadaMin?: number;
  Activa?: boolean;
  ParadaOrigenId?: string | null;
  ParadaDestinoId?: string | null;
  ParadasIds?: string[] | null;
  Coordenadas?: number[][] | null;
}

// ---------------------------------------------------------------------------
// Paradas — GET /api/v1/paradas devuelve directamente ParadaListItemDto[]
// (el controlador descarta el wrapper paginado).
// ---------------------------------------------------------------------------
export interface ParadaListItem {
  Id: string;
  Codigo: string | null;
  Nombre: string;
  ReferenciaVisual: string | null;
  Municipio: string;
  EsTerminal: boolean;
  Latitud: number;
  Longitud: number;
  DistanciaMetros: number | null;
}

// GET /api/v1/paradas/autocompletar (ParadaAutocompleteItemDto[], PascalCase)
export interface ParadaAutocompleteItem {
  Id: string;
  Nombre: string;
  ReferenciaVisual: string | null;
  Municipio: string;
  EsTerminal: boolean;
  Latitud: number;
  Longitud: number;
  TotalRutasQuePasan: number;
}

export interface ParadaUpsertInput {
  Id?: string | null;
  Codigo?: string | null;
  Nombre: string;
  ReferenciaVisual?: string | null;
  Municipio: string;
  Latitud: number;
  Longitud: number;
  EsTerminal: boolean;
  Techada: boolean;
  Referencias?: string | null;
  Activo: boolean;
}

// ---------------------------------------------------------------------------
// Destinos — GET /api/v1/destinos (array, PascalCase)
// ---------------------------------------------------------------------------
export interface DestinoItem {
  Id: string;
  Nombre: string;
  Categoria: string;
  Municipio: string;
  Descripcion: string;
  ParadaCercanaId: string;
  Latitud: number;
  Longitud: number;
  CalificacionPromedio: number;
  RutasIds: string[];
  Activo: boolean;
}

export interface DestinoUpsertInput {
  Id?: string | null;
  Nombre: string;
  Categoria: string;
  Municipio: string;
  Descripcion: string;
  ParadaCercanaId: string;
  Latitud: number;
  Longitud: number;
  Activo: boolean;
}

// ---------------------------------------------------------------------------
// Horarios — GET /api/v1/horarios (array, PascalCase)
// ---------------------------------------------------------------------------
export interface HorarioItem {
  Id: string;
  RutaId: string;
  DiaSemana: string;
  HoraInicio: string;
  HoraFin: string;
  FrecuenciaMin: number;
  SalidasFijas: string[];
  Activo: boolean;
}

export interface HorarioUpsertInput {
  RutaId: string;
  DiaSemana: string;
  HoraInicio: string;
  HoraFin: string;
  FrecuenciaMin: number;
  SalidasFijas?: string[] | null;
  Activo: boolean;
}

// ---------------------------------------------------------------------------
// Tarifas — GET /api/v1/tarifas (array, PascalCase)
// ---------------------------------------------------------------------------
export interface TarifaItem {
  Id: string;
  RutaId: string;
  TipoTarifa: string;
  MontoMxn: number;
  DescuentoEstudiantePct: number;
  Moneda: string;
  Vigente: boolean;
  Notas: string | null;
}

export interface TarifaUpsertInput {
  RutaId: string;
  TipoTarifa: string;
  MontoMxn: number;
  DescuentoEstudiantePct: number;
  Moneda: string;
  Vigente: boolean;
  Notas?: string | null;
}

// ---------------------------------------------------------------------------
// Calificaciones / valoraciones — GET /api/v1/calificaciones (PascalCase)
// ---------------------------------------------------------------------------
export interface CalificacionItem {
  Id: string;
  UsuarioId: string;
  UsuarioNombre: string;
  RutaId: string | null;
  EmpresaId: string | null;
  DestinoId: string | null;
  Puntuacion: number;
  Comentario: string | null;
  ImagenUrl: string | null;
  FechaCreacion: string;
  FechaActualizacion: string | null;
}

export interface CalificacionPagedWire {
  TotalRegistros: number;
  PaginaActual: number;
  TamanoPagina: number;
  Items: CalificacionItem[];
}

export interface CalificacionResumenWire {
  TotalOpiniones: number;
  Promedio: number;
  Estrellas5: number;
  Estrellas4: number;
  Estrellas3: number;
  Estrellas2: number;
  Estrellas1: number;
}

// ---------------------------------------------------------------------------
// Fuentes de datos e importaciones — /api/v1/admin/*
// ---------------------------------------------------------------------------
export interface FuenteDatoItem {
  Id: string;
  Nombre: string;
  TipoFuente: string;
  Responsable: string;
  ReferenciaUrl: string | null;
  Activa: boolean;
  ActualizadaEnUtc: string;
}

export interface FuenteDatoUpsertInput {
  Nombre: string;
  TipoFuente: string;
  Responsable: string;
  ReferenciaUrl?: string | null;
  Activa: boolean;
}

export interface ImportacionItem {
  Id: string;
  FuenteDatoId: string;
  UsuarioAdminId: string;
  TipoEntidad: string;
  RegistrosProcesados: number;
  Estado: string;
  EjecutadoEnUtc: string;
}

export interface ImportacionExecuteInput {
  FuenteDatoId: string;
  TipoEntidad: string;
  RegistrosProcesados: number;
}

// ---------------------------------------------------------------------------
// Estado del catálogo y agregados para el dashboard
// GET /api/v1/catalogos/estado-actualizacion (PascalCase)
// ---------------------------------------------------------------------------
export interface EstadoActualizacion {
  VersionCatalogo: string;
  ActualizadoEnUtc: string;
  TotalEmpresas: number;
  TotalRutas: number;
  TotalParadas: number;
  TotalDestinos: number;
}

// GET /api/v1/destinos/categorias (PascalCase)
export interface DestinoCategoriaCount {
  Categoria: string;
  Total: number;
}

// GET /api/v1/health (PascalCase)
export interface ApiHealthResponse {
  status: string;
  version: string;
  timestampUtc: string;
}

// ---------------------------------------------------------------------------
// Usuarios reales — GET /api/v1/usuarios, PATCH /estado, DELETE
// ---------------------------------------------------------------------------
export interface UsuarioAdminItem {
  id: string;
  nombreCompleto: string;
  correo: string;
  rol: string;
  activo: boolean;
  ultimoAcceso: string | null;
}

export interface PagedUsuariosAdminResponse {
  totalRegistros: number;
  paginaActual: number;
  totalPaginas: number;
  items: UsuarioAdminItem[];
}

export interface RutaDetalle {
  Id: string;
  Codigo: string;
  Nombre: string;
  Descripcion: string | null;
  DistanciaTotalKm: number;
  TiempoTotalEstimadoMin: number;
  Empresa: {
    Id: string;
    Nombre: string;
    Calificacion: number;
  };
  MedioTransporte: {
    Id: number;
    Nombre: string;
  };
  ParadasEnOrden: Array<{
    Orden: number;
    ParadaId: string;
    Nombre: string;
    Municipio: string;
    Latitud: number;
    Longitud: number;
  }>;
  Horarios: Array<{
    Id: string;
    DiaSemana: string;
    HoraInicio: string;
    HoraFin: string;
    FrecuenciaMin: number;
  }>;
  Tarifas: Array<{
    Id: string;
    TipoTarifa: string;
    MontoMxn: number;
    Vigente: boolean;
  }>;
}

// ---------------------------------------------------------------------------
// GenAI — /api/v1/recomendaciones
// ---------------------------------------------------------------------------
export interface RecomendacionRequestInput {
  Origen: string;
  Destino: string;
  Prioridad?: string;
  HoraSalida?: string | null;
  PreguntaLibre?: string | null;
}

export interface RecomendacionItem {
  Id: string;
  Origen: string;
  Destino: string;
  Prioridad: string;
  RutaRecomendadaId: string | null;
  RutaRecomendadaCodigo: string | null;
  RutaRecomendadaNombre: string | null;
  Explicacion: string;
  ModeloUsado: string;
  UtilidadPuntuacion: number | null;
  CreadoEnUtc: string;
}

// ---------------------------------------------------------------------------
// ML & Telemetría — /api/v1/sensores/lotes, /candidatos-parada, /telemetria/inferencia
// ---------------------------------------------------------------------------
export interface LoteSensorItem {
  Id: string;
  RutaId: string;
  TotalMuestras: number;
  ClasificacionPrincipal: string;
  ConfianzaGlobal: number;
  CreadoEnUtc: string;
}

export interface CandidatoParadaItem {
  Id: string;
  RutaId: string;
  LoteId: string;
  NombreSugerido: string;
  Municipio: string;
  Latitud: number;
  Longitud: number;
  Confianza: number;
  Estado: string;
  CreadoEnUtc: string;
}

export interface TelemetriaInferenciaInput {
  ViajeId: string;
  RutaId: string;
  IntervaloMuestreoMs: number;
  Muestras: Array<{
    TimestampRelativoMs: number;
    AccelX: number;
    AccelY: number;
    AccelZ: number;
  }>;
}

export interface TelemetriaInferenciaResponse {
  InferenciaId: string;
  ViajeId: string;
  Clasificacion: string;
  Confianza: number;
  Severidad: number;
  TotalMuestrasProcesadas: number;
  ProcesadoEnMs: number;
}

// ---------------------------------------------------------------------------
// Auditoría, Salud de Servicios y Configuración — /api/v1/admin/*
// ---------------------------------------------------------------------------
export interface AdminSesionItem {
  Id: string;
  UsuarioId: string;
  NombreCompleto: string;
  Correo: string;
  Rol: string;
  DispositivoInfo: string;
  FechaCreacionUtc: string;
  FechaExpiracionUtc: string;
  UltimoAccesoUtc: string | null;
  Activa: boolean;
}

export interface AdminActividadItem {
  Id: string;
  Tipo: string;
  Actor: string;
  Descripcion: string;
  FechaUtc: string;
  Estado: string;
}

export interface AdminAuditoriaResponse {
  TotalSesionesActivas: number;
  TotalUsuariosActivos: number;
  TotalUsuariosRegistrados: number;
  GeneradoEnUtc: string;
  Sesiones: AdminSesionItem[];
  ActividadReciente: AdminActividadItem[];
}

export interface AdminServiceProbeItem {
  Nombre: string;
  Categoria: string;
  Estado: 'Healthy' | 'Degraded' | 'Unhealthy' | string;
  LatenciaMs: number;
  Detalle: string;
}

export interface AdminSaludServiciosResponse {
  EstadoGlobal: string;
  DesdeCache: boolean;
  ConsultadoEnUtc: string;
  CacheTtlSegundos: number;
  Servicios: AdminServiceProbeItem[];
}

export interface AdminConfiguracion {
  AnaliticaConsentimiento: boolean;
  ModoMantenimiento: boolean;
  RetencionAuditoriaDias: number;
  IdiomaPanel: string;
  IntervaloSondaSegundos: number;
  ActualizadoEnUtc: string;
}
