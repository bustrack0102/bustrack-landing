import { appConfig } from '../config/env';
import type { AdminApiErrorKind, PagedResult, SddUsuario, ServiceProbe } from '../models/admin';
import type {
  AdminAuditoriaResponse,
  AdminConfiguracion,
  AdminListResult,
  AdminSaludServiciosResponse,
  ApiHealthResponse,
  CalificacionItem,
  CalificacionPagedWire,
  CalificacionResumenWire,
  CandidatoParadaItem,
  DestinoCategoriaCount,
  DestinoItem,
  DestinoUpsertInput,
  EstadoActualizacion,
  EmpresaCreateInput,
  EmpresaListItem,
  EmpresaPagedWire,
  EmpresaResponse,
  EmpresaUpdateInput,
  FuenteDatoItem,
  FuenteDatoUpsertInput,
  HorarioItem,
  HorarioUpsertInput,
  ImportacionExecuteInput,
  ImportacionItem,
  LoteSensorItem,
  MedioTransporteCreateInput,
  MedioTransporteItem,
  MedioTransporteUpdateInput,
  PagedUsuariosAdminResponse,
  ParadaAutocompleteItem,
  ParadaListItem,
  ParadaUpsertInput,
  RecomendacionItem,
  RecomendacionRequestInput,
  RutaCatalogoItem,
  RutaDetalle,
  RutaPagedWire,
  RutaUpsertInput,
  TarifaItem,
  TarifaUpsertInput,
  TelemetriaInferenciaInput,
  TelemetriaInferenciaResponse,
  UsuarioAdminItem,
} from '../models/adminResources';

export const MIN_PAGE_SIZE = 1;
export const MAX_PAGE_SIZE = 100;

export class AdminApiError extends Error {
  readonly kind: AdminApiErrorKind;
  readonly status: number;

  constructor(kind: AdminApiErrorKind, message: string, status: number) {
    super(message);
    this.name = 'AdminApiError';
    this.kind = kind;
    this.status = status;
  }
}

function mapStatusToKind(status: number): AdminApiErrorKind {
  switch (status) {
    case 400:
    case 422:
      return 'Validation';
    case 401:
      return 'Unauthorized';
    case 403:
      return 'Forbidden';
    case 404:
      return 'NotFound';
    case 409:
      return 'Conflict';
    case 429:
      return 'RateLimited';
    default:
      return status >= 500 ? 'Server' : 'Network';
  }
}

function messageForStatus(status: number): string {
  switch (mapStatusToKind(status)) {
    case 'Unauthorized':
      return 'Tu sesión no es válida para consultar la API. Inicia sesión con una cuenta administrativa real.';
    case 'Forbidden':
      return 'No cuentas con permisos de administrador para este recurso.';
    case 'RateLimited':
      return 'Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.';
    case 'Validation':
      return 'La solicitud no cumple el contrato de la API.';
    case 'NotFound':
      return 'El recurso solicitado no existe en la API.';
    case 'Server':
      return 'La API central reportó un error interno. Inténtalo más tarde.';
    case 'Conflict':
      return 'La operación entró en conflicto con el estado actual del recurso.';
    default:
      return 'No se pudo contactar la API central. Verifica tu conexión.';
  }
}

export function clampPage(page: number): number {
  if (!Number.isFinite(page)) {
    return 1;
  }
  return Math.max(1, Math.trunc(page));
}

export function clampPageSize(pageSize: number): number {
  if (!Number.isFinite(pageSize)) {
    return 20;
  }
  return Math.min(MAX_PAGE_SIZE, Math.max(MIN_PAGE_SIZE, Math.trunc(pageSize)));
}

function buildQuery(query?: object): string {
  if (!query) {
    return '';
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    params.append(key, String(value));
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  token?: string;
  body?: unknown;
  query?: object;
  acceptNoContent?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', token, body, query, acceptNoContent = false } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const message = await extractErrorMessage(response);
      throw new AdminApiError(
        mapStatusToKind(response.status),
        message ?? messageForStatus(response.status),
        response.status
      );
    }

    if (response.status === 204 || acceptNoContent) {
      return undefined as T;
    }

    const text = await response.text();
    if (!text) {
      return undefined as T;
    }
    return JSON.parse(text) as T;
  } catch (error) {
    if (error instanceof AdminApiError) {
      throw error;
    }
    throw new AdminApiError('Network', messageForStatus(0), 0);
  } finally {
    clearTimeout(timer);
  }
}

async function extractErrorMessage(response: Response): Promise<string | null> {
  try {
    const data = (await response.json()) as Record<string, unknown>;
    const candidate =
      (typeof data.error === 'string' && data.error) ||
      (typeof data.message === 'string' && data.message) ||
      (typeof data.mensaje === 'string' && data.mensaje) ||
      (typeof data.detail === 'string' && data.detail);
    return candidate ? candidate : null;
  } catch {
    return null;
  }
}

function totalPagesOf(total: number, pageSize: number): number {
  if (pageSize <= 0) {
    return 1;
  }
  return Math.max(1, Math.ceil(total / pageSize));
}

// ---------------------------------------------------------------------------
// Usuarios (SDD) — mantener compatibilidad con ambas formas de paginación.
// ---------------------------------------------------------------------------
type UsuariosWire = Partial<PagedResult<SddUsuario>> & {
  Items?: SddUsuario[];
  TotalRegistros?: number;
  Pagina?: number;
  TamanoPagina?: number;
};

export async function listUsuarios(
  token: string,
  page = 1,
  pageSize = 20
): Promise<PagedResult<SddUsuario>> {
  const safePage = clampPage(page);
  const safePageSize = clampPageSize(pageSize);

  const wire = await request<UsuariosWire>('/api/v1/SDDUsuarios', {
    token,
    query: { page: safePage, pageSize: safePageSize },
  });

  const items = wire.Items ?? [];
  return {
    Items: items,
    TotalCount: wire.TotalRegistros ?? wire.TotalCount ?? items.length,
    Page: wire.Pagina ?? wire.Page ?? safePage,
    PageSize: wire.TamanoPagina ?? wire.PageSize ?? safePageSize,
  };
}

// ---------------------------------------------------------------------------
// Empresas
// ---------------------------------------------------------------------------
export interface EmpresaQuery {
  q?: string;
  medioTransporteId?: string;
  municipio?: string;
  calificacionMin?: number;
  activo?: boolean;
  ordenarPor?: string;
  pagina: number;
  tamanoPagina: number;
}

export async function listEmpresas(
  token: string,
  query: EmpresaQuery
): Promise<AdminListResult<EmpresaListItem>> {
  const wire = await request<EmpresaPagedWire>('/api/v1/empresas', { token, query });
  const page = wire.Pagina ?? query.pagina;
  const pageSize = wire.TamanoPagina ?? query.tamanoPagina;
  return {
    items: wire.Items ?? [],
    total: wire.TotalRegistros ?? 0,
    page,
    pageSize,
    totalPages: wire.TotalPaginas ?? totalPagesOf(wire.TotalRegistros ?? 0, pageSize),
  };
}

export function createEmpresa(token: string, input: EmpresaCreateInput): Promise<EmpresaResponse> {
  return request<EmpresaResponse>('/api/v1/empresas', { method: 'POST', token, body: input });
}

export function updateEmpresa(
  token: string,
  id: string,
  input: EmpresaUpdateInput
): Promise<EmpresaResponse> {
  return request<EmpresaResponse>(`/api/v1/empresas/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteEmpresa(token: string, id: string): Promise<{ mensaje: string }> {
  return request<{ mensaje: string }>(`/api/v1/empresas/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

// ---------------------------------------------------------------------------
// Medios de transporte
// ---------------------------------------------------------------------------
export interface MediosQuery {
  activo?: boolean;
  municipio?: string;
  conRutasActivas?: boolean;
}

export function listMedios(token: string, query: MediosQuery = {}): Promise<MedioTransporteItem[]> {
  return request<MedioTransporteItem[]>('/api/v1/medios-transporte', {
    token,
    query: { ...query },
  });
}

export function createMedio(
  token: string,
  input: MedioTransporteCreateInput
): Promise<MedioTransporteItem> {
  return request<MedioTransporteItem>('/api/v1/medios-transporte', {
    method: 'POST',
    token,
    body: input,
  });
}

export function updateMedio(
  token: string,
  id: number,
  input: MedioTransporteUpdateInput
): Promise<MedioTransporteItem> {
  return request<MedioTransporteItem>(`/api/v1/medios-transporte/${id}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteMedio(token: string, id: number): Promise<{ mensaje: string }> {
  return request<{ mensaje: string }>(`/api/v1/medios-transporte/${id}`, {
    method: 'DELETE',
    token,
  });
}

// ---------------------------------------------------------------------------
// Rutas
// ---------------------------------------------------------------------------
export interface RutasQuery {
  empresaId?: string;
  medioTransporteId?: number;
  municipioOrigen?: string;
  municipioDestino?: string;
  activa?: boolean;
  empresa?: string;
  destino?: string;
  pagina: number;
  tamanoPagina: number;
}

export async function listRutas(
  token: string,
  query: RutasQuery
): Promise<AdminListResult<RutaCatalogoItem>> {
  const wire = await request<RutaPagedWire>('/api/v1/rutas', { token, query });
  const total = wire.totalRegistros ?? 0;
  return {
    items: wire.items ?? [],
    total,
    page: wire.pagina ?? query.pagina,
    pageSize: query.tamanoPagina,
    totalPages: totalPagesOf(total, query.tamanoPagina),
  };
}

export function createRuta(token: string, input: RutaUpsertInput): Promise<unknown> {
  return request<unknown>('/api/v1/rutas', { method: 'POST', token, body: input });
}

export function updateRuta(token: string, id: string, input: RutaUpsertInput): Promise<unknown> {
  return request<unknown>(`/api/v1/rutas/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteRuta(token: string, id: string): Promise<void> {
  return request<void>(`/api/v1/rutas/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    acceptNoContent: true,
  });
}

// ---------------------------------------------------------------------------
// Paradas — el endpoint devuelve directamente un arreglo.
// ---------------------------------------------------------------------------
export interface ParadasQuery {
  municipio?: string;
  rutaId?: string;
  esTerminal?: boolean;
  pagina?: number;
  tamanoPagina?: number;
}

export function listParadas(token: string, query: ParadasQuery = {}): Promise<ParadaListItem[]> {
  return request<ParadaListItem[]>('/api/v1/paradas', { token, query: { ...query } });
}

export function autocompleteParadas(
  token: string,
  q: string,
  limite = 100
): Promise<ParadaAutocompleteItem[]> {
  return request<ParadaAutocompleteItem[]>('/api/v1/paradas/autocompletar', {
    token,
    query: { q, limite },
  });
}

export function createParada(token: string, input: ParadaUpsertInput): Promise<unknown> {
  return request<unknown>('/api/v1/paradas', { method: 'POST', token, body: input });
}

export function updateParada(token: string, id: string, input: ParadaUpsertInput): Promise<unknown> {
  return request<unknown>(`/api/v1/paradas/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteParada(token: string, id: string): Promise<void> {
  return request<void>(`/api/v1/paradas/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    acceptNoContent: true,
  });
}

// ---------------------------------------------------------------------------
// Destinos
// ---------------------------------------------------------------------------
export interface DestinosQuery {
  categoria?: string;
  municipio?: string;
  q?: string;
}

export function listDestinos(token: string, query: DestinosQuery = {}): Promise<DestinoItem[]> {
  return request<DestinoItem[]>('/api/v1/destinos', { token, query: { ...query } });
}

export function createDestino(token: string, input: DestinoUpsertInput): Promise<DestinoItem> {
  return request<DestinoItem>('/api/v1/destinos', { method: 'POST', token, body: input });
}

export function updateDestino(
  token: string,
  id: string,
  input: DestinoUpsertInput
): Promise<DestinoItem> {
  return request<DestinoItem>(`/api/v1/destinos/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteDestino(token: string, id: string): Promise<void> {
  return request<void>(`/api/v1/destinos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    acceptNoContent: true,
  });
}

// ---------------------------------------------------------------------------
// Horarios
// ---------------------------------------------------------------------------
export interface HorariosQuery {
  rutaId?: string;
  diaSemana?: string;
}

export function listHorarios(token: string, query: HorariosQuery = {}): Promise<HorarioItem[]> {
  return request<HorarioItem[]>('/api/v1/horarios', { token, query: { ...query } });
}

export function createHorario(token: string, input: HorarioUpsertInput): Promise<HorarioItem> {
  return request<HorarioItem>('/api/v1/horarios', { method: 'POST', token, body: input });
}

export function updateHorario(
  token: string,
  id: string,
  input: HorarioUpsertInput
): Promise<HorarioItem> {
  return request<HorarioItem>(`/api/v1/horarios/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteHorario(token: string, id: string): Promise<void> {
  return request<void>(`/api/v1/horarios/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    acceptNoContent: true,
  });
}

// ---------------------------------------------------------------------------
// Tarifas
// ---------------------------------------------------------------------------
export interface TarifasQuery {
  rutaId?: string;
  soloVigentes?: boolean;
}

export function listTarifas(token: string, query: TarifasQuery = {}): Promise<TarifaItem[]> {
  return request<TarifaItem[]>('/api/v1/tarifas', { token, query: { ...query } });
}

export function createTarifa(token: string, input: TarifaUpsertInput): Promise<TarifaItem> {
  return request<TarifaItem>('/api/v1/tarifas', { method: 'POST', token, body: input });
}

export function updateTarifa(
  token: string,
  id: string,
  input: TarifaUpsertInput
): Promise<TarifaItem> {
  return request<TarifaItem>(`/api/v1/tarifas/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteTarifa(token: string, id: string): Promise<void> {
  return request<void>(`/api/v1/tarifas/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    acceptNoContent: true,
  });
}

// ---------------------------------------------------------------------------
// Calificaciones (solo lectura para administración: mutaciones son del dueño)
// ---------------------------------------------------------------------------
export interface CalificacionesQuery {
  rutaId?: string;
  empresaId?: string;
  destinoId?: string;
  puntuacionMin?: number;
  pagina: number;
  tamanoPagina: number;
}

export async function listCalificaciones(
  token: string,
  query: CalificacionesQuery
): Promise<AdminListResult<CalificacionItem>> {
  const wire = await request<CalificacionPagedWire>('/api/v1/calificaciones', {
    token,
    query: { ...query },
  });
  const total = wire.TotalRegistros ?? 0;
  return {
    items: wire.Items ?? [],
    total,
    page: wire.PaginaActual ?? query.pagina,
    pageSize: wire.TamanoPagina ?? query.tamanoPagina,
    totalPages: totalPagesOf(total, wire.TamanoPagina ?? query.tamanoPagina),
  };
}

export function getCalificacionesResumen(
  token: string,
  query: { rutaId?: string; empresaId?: string; destinoId?: string } = {}
): Promise<CalificacionResumenWire> {
  return request<CalificacionResumenWire>('/api/v1/calificaciones/resumen', {
    token,
    query: { ...query },
  });
}

// ---------------------------------------------------------------------------
// Estado del catálogo y agregados (dashboard)
// ---------------------------------------------------------------------------
export function getEstadoActualizacion(token: string): Promise<EstadoActualizacion> {
  return request<EstadoActualizacion>('/api/v1/catalogos/estado-actualizacion', { token });
}

export function getDestinoCategorias(token: string): Promise<DestinoCategoriaCount[]> {
  return request<DestinoCategoriaCount[]>('/api/v1/destinos/categorias', { token });
}

// ---------------------------------------------------------------------------
// Fuentes de datos e importaciones (Admin)
// ---------------------------------------------------------------------------
export function listFuentesDatos(token: string, soloActivas?: boolean): Promise<FuenteDatoItem[]> {
  return request<FuenteDatoItem[]>('/api/v1/admin/fuentes-datos', {
    token,
    query: { soloActivas },
  });
}

export function createFuenteDato(
  token: string,
  input: FuenteDatoUpsertInput
): Promise<FuenteDatoItem> {
  return request<FuenteDatoItem>('/api/v1/admin/fuentes-datos', {
    method: 'POST',
    token,
    body: input,
  });
}

export function updateFuenteDato(
  token: string,
  id: string,
  input: FuenteDatoUpsertInput
): Promise<FuenteDatoItem> {
  return request<FuenteDatoItem>(`/api/v1/admin/fuentes-datos/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: input,
  });
}

export function deleteFuenteDato(token: string, id: string): Promise<void> {
  return request<void>(`/api/v1/admin/fuentes-datos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    acceptNoContent: true,
  });
}

export function listImportaciones(token: string, fuenteDatoId?: string): Promise<ImportacionItem[]> {
  return request<ImportacionItem[]>('/api/v1/admin/importaciones', {
    token,
    query: { fuenteDatoId },
  });
}

export function executeImportacion(
  token: string,
  input: ImportacionExecuteInput
): Promise<ImportacionItem> {
  return request<ImportacionItem>('/api/v1/admin/importaciones', {
    method: 'POST',
    token,
    body: input,
  });
}

// ---------------------------------------------------------------------------
// Sondas de estado
// ---------------------------------------------------------------------------
async function probe(url: string): Promise<{ ok: boolean; latencyMs: number; detail: string }> {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    return {
      ok: response.ok,
      latencyMs: Date.now() - startedAt,
      detail: `HTTP ${response.status}`,
    };
  } catch {
    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      detail: 'Sin conexión',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function probeApiCore(): Promise<ServiceProbe> {
  const result = await probe(`${appConfig.apiBaseUrl}/api/v1/Ping`);
  return { key: 'api', name: 'API central (Ping)', ...result };
}

export async function probeApiReadiness(): Promise<ServiceProbe> {
  const result = await probe(`${appConfig.apiBaseUrl}/health/ready`);
  return { key: 'database', name: 'Base de datos (Readiness)', ...result };
}

export async function probeApiHealth(): Promise<ServiceProbe> {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    let detail = `HTTP ${response.status}`;
    try {
      const body = (await response.json()) as ApiHealthResponse;
      if (body?.status) {
        detail = `${body.status} · HTTP ${response.status}`;
      }
    } catch {
      // Sin cuerpo JSON: se conserva el código HTTP.
    }
    return {
      key: 'health',
      name: 'Salud de la API (/health)',
      ok: response.ok,
      latencyMs: Date.now() - startedAt,
      detail,
    };
  } catch {
    return {
      key: 'health',
      name: 'Salud de la API (/health)',
      ok: false,
      latencyMs: Date.now() - startedAt,
      detail: 'Sin conexión',
    };
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Usuarios reales — /api/v1/usuarios
// ---------------------------------------------------------------------------
export async function listUsuariosAdmin(
  token: string,
  query: { q?: string; rol?: string; activo?: boolean; pagina?: number; tamanoPagina?: number } = {}
): Promise<PagedUsuariosAdminResponse> {
  return request<PagedUsuariosAdminResponse>('/api/v1/usuarios', {
    token,
    query: {
      q: query.q,
      rol: query.rol,
      activo: query.activo,
      pagina: clampPage(query.pagina ?? 1),
      tamanoPagina: clampPageSize(query.tamanoPagina ?? 10),
    },
  });
}

export async function setUsuarioEstadoAdmin(
  token: string,
  id: string,
  activo: boolean
): Promise<UsuarioAdminItem> {
  return request<UsuarioAdminItem>(`/api/v1/usuarios/${encodeURIComponent(id)}/estado`, {
    method: 'PATCH',
    token,
    body: { activo },
  });
}

export async function deleteUsuarioAdmin(token: string, id: string): Promise<void> {
  await request<unknown>(`/api/v1/usuarios/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export async function getRutaDetalle(token: string, id: string): Promise<RutaDetalle> {
  return request<RutaDetalle>(`/api/v1/rutas/${encodeURIComponent(id)}`, { token });
}

// ---------------------------------------------------------------------------
// GenAI — /api/v1/recomendaciones
// ---------------------------------------------------------------------------
export async function solicitarRecomendacionIa(
  token: string,
  input: RecomendacionRequestInput
): Promise<RecomendacionItem> {
  return request<RecomendacionItem>('/api/v1/recomendaciones', {
    method: 'POST',
    token,
    body: input,
  });
}

export async function listRecomendacionesHistorial(token: string): Promise<RecomendacionItem[]> {
  return request<RecomendacionItem[]>('/api/v1/recomendaciones/historial', { token });
}

export async function enviarRetroalimentacionIa(
  token: string,
  id: string,
  utilidadPuntuacion: number,
  comentario?: string
): Promise<void> {
  await request<unknown>(`/api/v1/recomendaciones/${encodeURIComponent(id)}/retroalimentacion`, {
    method: 'POST',
    token,
    body: { UtilidadPuntuacion: utilidadPuntuacion, Comentario: comentario ?? null },
  });
}

// ---------------------------------------------------------------------------
// ML — /api/v1/sensores/lotes, /candidatos-parada, /telemetria/inferencia
// ---------------------------------------------------------------------------
export async function listSensoresLotes(
  token: string,
  rutaId?: string
): Promise<LoteSensorItem[]> {
  return request<LoteSensorItem[]>('/api/v1/sensores/lotes', {
    token,
    query: rutaId ? { rutaId } : undefined,
  });
}

export async function listCandidatosParada(
  token: string,
  estado?: string
): Promise<CandidatoParadaItem[]> {
  return request<CandidatoParadaItem[]>('/api/v1/candidatos-parada', {
    token,
    query: estado ? { estado } : undefined,
  });
}

export async function validarCandidatoParada(
  token: string,
  id: string,
  aprobar: boolean,
  nombreFinal?: string,
  comentario?: string
): Promise<CandidatoParadaItem> {
  return request<CandidatoParadaItem>(`/api/v1/admin/candidatos-parada/${encodeURIComponent(id)}/validar`, {
    method: 'PATCH',
    token,
    body: {
      Aprobar: aprobar,
      NombreFinal: nombreFinal ?? null,
      Comentario: comentario ?? null,
    },
  });
}

export async function inferenciaTelemetriaMl(
  token: string,
  input: TelemetriaInferenciaInput
): Promise<TelemetriaInferenciaResponse> {
  return request<TelemetriaInferenciaResponse>('/api/v1/telemetria/inferencia', {
    method: 'POST',
    token,
    body: input,
  });
}

// ---------------------------------------------------------------------------
// Auditoría, Salud de Servicios y Configuración — /api/v1/admin/*
// ---------------------------------------------------------------------------
export async function getAdminAuditoria(
  token: string,
  limite = 40
): Promise<AdminAuditoriaResponse> {
  return request<AdminAuditoriaResponse>('/api/v1/admin/auditoria', {
    token,
    query: { limite },
  });
}

export async function getAdminSaludServicios(
  token: string,
  forzar = false
): Promise<AdminSaludServiciosResponse> {
  return request<AdminSaludServiciosResponse>('/api/v1/admin/salud-servicios', {
    token,
    query: forzar ? { forzar: true } : undefined,
  });
}

export async function getAdminConfiguracion(token: string): Promise<AdminConfiguracion> {
  return request<AdminConfiguracion>('/api/v1/admin/configuracion', { token });
}

export async function updateAdminConfiguracion(
  token: string,
  payload: Omit<AdminConfiguracion, 'ActualizadoEnUtc'>
): Promise<AdminConfiguracion> {
  return request<AdminConfiguracion>('/api/v1/admin/configuracion', {
    method: 'PUT',
    token,
    body: payload,
  });
}
