import React from 'react';
import { Banknote, Building2, Bus, Clock, Flag, MapPin, Route as RouteIcon, Star, Upload } from 'lucide-react';
import {
  autocompleteParadas,
  createDestino,
  createEmpresa,
  createFuenteDato,
  createHorario,
  createMedio,
  createParada,
  createRuta,
  createTarifa,
  deleteDestino,
  deleteEmpresa,
  deleteFuenteDato,
  deleteHorario,
  deleteMedio,
  deleteParada,
  deleteRuta,
  deleteTarifa,
  getEstadoActualizacion,
  listCalificaciones,
  listDestinos,
  listEmpresas,
  listFuentesDatos,
  listHorarios,
  listMedios,
  listParadas,
  listRutas,
  listTarifas,
  updateDestino,
  updateEmpresa,
  updateFuenteDato,
  updateHorario,
  updateMedio,
  updateParada,
  updateTarifa,
} from '../../core/services/adminApi';
import type {
  AdminListResult,
  CalificacionItem,
  DestinoItem,
  EmpresaListItem,
  FuenteDatoItem,
  HorarioItem,
  MedioTransporteItem,
  ParadaListItem,
  RutaCatalogoItem,
  TarifaItem,
} from '../../core/models/adminResources';
import type { ResourceConfig } from './adminResourceTypes';

function nullable(value: string | undefined): string | null {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toNumber(value: string | undefined, fallback = 0): number {
  const parsed = Number((value ?? '').replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function isBlank(value: string | undefined): boolean {
  return (value ?? '').trim() === '';
}

function numberInRange(value: string | undefined, min: number, max: number): boolean {
  if (isBlank(value)) {
    return true;
  }
  const parsed = Number((value ?? '').replace(',', '.'));
  return Number.isFinite(parsed) && parsed >= min && parsed <= max;
}

function isPositiveInteger(value: string | undefined): boolean {
  if (isBlank(value)) {
    return true;
  }
  const parsed = Number((value ?? '').replace(',', '.'));
  return Number.isInteger(parsed) && parsed > 0;
}

function toBoolean(value: string | undefined, fallback = false): boolean {
  if (value === 'true') {
    return true;
  }
  if (value === 'false') {
    return false;
  }
  return fallback;
}

function splitList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function clientPaginate<T>(
  all: T[],
  page: number,
  pageSize: number,
  matcher?: (item: T) => boolean
): AdminListResult<T> {
  const filtered = matcher ? all.filter(matcher) : all;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

const ActiveBadge: React.FC<{ active: boolean; trueLabel?: string; falseLabel?: string }> = ({
  active,
  trueLabel = 'Activo',
  falseLabel = 'Inactivo',
}) => (
  <span
    className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
      active
        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
        : 'border-neutral-700 bg-neutral-800/80 text-neutral-400'
    }`}
  >
    {active ? trueLabel : falseLabel}
  </span>
);

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return '—';
  }
  return new Date(parsed).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

function truncate(value: string, length = 22): string {
  if (value.length <= length) {
    return value;
  }
  return `${value.slice(0, length)}…`;
}

// ---------------------------------------------------------------------------
// Empresas — /api/v1/empresas
// ---------------------------------------------------------------------------
export const empresasResource: ResourceConfig<EmpresaListItem> = {
  key: 'empresas',
  label: 'Empresas',
  singular: 'empresa',
  description: 'Catálogo real de empresas transportistas (GET/POST/PUT/DELETE /api/v1/empresas).',
  icon: Building2,
  note: 'Módulo conectado a /api/v1/empresas con paginación del backend. La baja desactiva la empresa lógicamente.',
  searchPlaceholder: 'Buscar empresa…',
  filters: [
    {
      name: 'estado',
      label: 'Estado',
      defaultValue: 'true',
      options: [
        { value: 'true', label: 'Activas' },
        { value: 'false', label: 'Inactivas' },
      ],
    },
  ],
  columns: [
    {
      key: 'nombre',
      header: 'Empresa',
      render: (item) => (
        <div className="min-w-0">
          <p className="font-medium text-white">{item.Nombre}</p>
          {item.Siglas && <p className="text-[10px] text-neutral-500">{item.Siglas}</p>}
        </div>
      ),
    },
    { key: 'municipio', header: 'Municipio', render: (item) => item.MunicipioBase || '—' },
    {
      key: 'medios',
      header: 'Medios',
      render: (item) => (item.MediosTransporte.length > 0 ? item.MediosTransporte.join(', ') : '—'),
    },
    { key: 'rutas', header: 'Rutas activas', render: (item) => item.TotalRutasActivas },
    { key: 'calificacion', header: 'Calificación', render: (item) => item.CalificacionPromedio.toFixed(1) },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => item.Nombre,
  load: (token, { page, pageSize, q, filters }) =>
    listEmpresas(token, {
      q: q || undefined,
      activo: filters.estado === 'false' ? false : true,
      pagina: page,
      tamanoPagina: pageSize,
    }),
  canCreate: true,
  canEdit: true,
  canDelete: true,
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, placeholder: 'Transportes…' },
    { name: 'siglas', label: 'Siglas', type: 'text' },
    { name: 'municipioBase', label: 'Municipio base', type: 'text' },
    { name: 'telefonoContacto', label: 'Teléfono', type: 'text' },
    { name: 'sitioWeb', label: 'Sitio web', type: 'text', placeholder: 'https://' },
    { name: 'logoUrl', label: 'Logo (URL)', type: 'text', placeholder: 'https://' },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'activo', label: 'Activa', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({
    nombre: '',
    siglas: '',
    municipioBase: '',
    telefonoContacto: '',
    sitioWeb: '',
    logoUrl: '',
    descripcion: '',
    activo: 'true',
  }),
  toForm: (item) => ({
    nombre: item.Nombre,
    siglas: item.Siglas ?? '',
    municipioBase: item.MunicipioBase ?? '',
    telefonoContacto: '',
    sitioWeb: '',
    logoUrl: '',
    descripcion: item.Descripcion ?? '',
    activo: 'true',
  }),
  submitCreate: (token, values) =>
    createEmpresa(token, {
      nombre: values.nombre.trim(),
      siglas: nullable(values.siglas),
      descripcion: nullable(values.descripcion),
      municipioBase: nullable(values.municipioBase),
      telefonoContacto: nullable(values.telefonoContacto),
      sitioWeb: nullable(values.sitioWeb),
      logoUrl: nullable(values.logoUrl),
    }),
  submitUpdate: (token, item, values) =>
    updateEmpresa(token, item.Id, {
      nombre: values.nombre.trim(),
      siglas: nullable(values.siglas),
      descripcion: nullable(values.descripcion),
      municipioBase: nullable(values.municipioBase),
      telefonoContacto: nullable(values.telefonoContacto),
      sitioWeb: nullable(values.sitioWeb),
      logoUrl: nullable(values.logoUrl),
      activo: toBoolean(values.activo, true),
    }),
  submitDelete: (token, item) => deleteEmpresa(token, item.Id),
  deleteSuccessMessage: (item) => `Empresa "${item.Nombre}" desactivada.`,
  deleteWarning: (item) =>
    `Se desactivará la empresa "${item.Nombre}" en la API central. La baja es lógica y puede reactivarse editándola.`,
};

// ---------------------------------------------------------------------------
// Medios de transporte — /api/v1/medios-transporte
// ---------------------------------------------------------------------------
export const mediosResource: ResourceConfig<MedioTransporteItem> = {
  key: 'medios-transporte',
  label: 'Medios de transporte',
  singular: 'medio de transporte',
  description: 'Catálogo de medios de transporte (GET/POST/PUT/DELETE /api/v1/medios-transporte).',
  icon: Bus,
  note: 'Módulo conectado a /api/v1/medios-transporte. El listado se pagina en el cliente sobre el arreglo devuelto por la API.',
  searchPlaceholder: 'Buscar por clave o nombre…',
  columns: [
    { key: 'clave', header: 'Clave', render: (item) => <span className="font-medium text-white">{item.clave}</span> },
    { key: 'nombre', header: 'Nombre', render: (item) => item.nombre },
    { key: 'descripcion', header: 'Descripción', render: (item) => item.descripcion ?? '—' },
    { key: 'rutas', header: 'Rutas asociadas', render: (item) => item.totalRutasAsociadas },
  ],
  idOf: (item) => String(item.id),
  labelOf: (item) => item.nombre,
  load: async (token, { page, pageSize, q }) => {
    const all = await listMedios(token);
    const needle = q.trim().toLowerCase();
    return clientPaginate(
      all,
      page,
      pageSize,
      needle
        ? (item) =>
            item.clave.toLowerCase().includes(needle) || item.nombre.toLowerCase().includes(needle)
        : undefined
    );
  },
  canCreate: true,
  canEdit: true,
  canDelete: true,
  fields: [
    { name: 'clave', label: 'Clave', type: 'text', required: true, placeholder: 'bus' },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true, placeholder: 'Autobús' },
    { name: 'iconoClave', label: 'Icono (clave)', type: 'text' },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({ clave: '', nombre: '', iconoClave: '', descripcion: '', activo: 'true' }),
  toForm: (item) => ({
    clave: item.clave,
    nombre: item.nombre,
    iconoClave: item.iconoClave ?? '',
    descripcion: item.descripcion ?? '',
    activo: 'true',
  }),
  submitCreate: (token, values) =>
    createMedio(token, {
      clave: values.clave.trim(),
      nombre: values.nombre.trim(),
      descripcion: nullable(values.descripcion),
      iconoClave: nullable(values.iconoClave),
    }),
  submitUpdate: (token, item, values) =>
    updateMedio(token, item.id, {
      clave: values.clave.trim(),
      nombre: values.nombre.trim(),
      descripcion: nullable(values.descripcion),
      iconoClave: nullable(values.iconoClave),
      activo: toBoolean(values.activo, true),
    }),
  submitDelete: (token, item) => deleteMedio(token, item.id),
  deleteSuccessMessage: (item) => `Medio "${item.nombre}" desactivado.`,
};

// ---------------------------------------------------------------------------
// Rutas — /api/v1/rutas
// ---------------------------------------------------------------------------
export const rutasResource: ResourceConfig<RutaCatalogoItem> = {
  key: 'rutas',
  label: 'Rutas',
  singular: 'ruta',
  description: 'Catálogo real de rutas (GET/POST/DELETE /api/v1/rutas).',
  icon: RouteIcon,
  note: 'Módulo conectado a /api/v1/rutas con paginación del backend. La edición de rutas requiere el detalle completo y no se expone en esta fase; el alta y la baja sí están disponibles.',
  searchPlaceholder: 'Buscar por empresa o destino…',
  filters: [
    {
      name: 'activa',
      label: 'Estado',
      options: [
        { value: 'true', label: 'Activas' },
        { value: 'false', label: 'Inactivas' },
      ],
    },
  ],
  columns: [
    { key: 'codigo', header: 'Código', render: (item) => <span className="font-medium text-white">{item.Codigo}</span> },
    { key: 'nombre', header: 'Nombre', render: (item) => item.Nombre },
    { key: 'empresa', header: 'Empresa', render: (item) => item.Empresa },
    {
      key: 'trayecto',
      header: 'Trayecto',
      render: (item) => `${item.ParadaOrigen} → ${item.ParadaDestino}`,
    },
    { key: 'tarifa', header: 'Tarifa base', render: (item) => `$${item.TarifaBaseMxn.toFixed(2)}` },
    { key: 'paradas', header: 'Paradas', render: (item) => item.TotalParadas },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => `${item.Codigo} · ${item.Nombre}`,
  load: (token, { page, pageSize, q, filters }) =>
    listRutas(token, {
      empresa: q || undefined,
      activa: filters.activa === '' || filters.activa === undefined ? undefined : filters.activa === 'true',
      pagina: page,
      tamanoPagina: pageSize,
    }),
  canCreate: true,
  canEdit: false,
  canDelete: true,
  fields: [
    { name: 'codigo', label: 'Código', type: 'text', required: true },
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    { name: 'empresaId', label: 'Empresa (GUID)', type: 'text', required: true, help: 'Identificador de la empresa existente.' },
    { name: 'medioTransporteId', label: 'Medio (ID numérico)', type: 'number', required: true },
    { name: 'tarifaBaseMxn', label: 'Tarifa base (MXN)', type: 'number', step: '0.01', defaultValue: '0' },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'paradaOrigen', label: 'Parada origen', type: 'text', required: true },
    { name: 'origenLatitud', label: 'Latitud origen', type: 'number', step: 'any', required: true, placeholder: '20.0558' },
    { name: 'origenLongitud', label: 'Longitud origen', type: 'number', step: 'any', required: true, placeholder: '-99.3422' },
    { name: 'paradaDestino', label: 'Parada destino', type: 'text', required: true },
    { name: 'destinoLatitud', label: 'Latitud destino', type: 'number', step: 'any', required: true, placeholder: '20.0890' },
    { name: 'destinoLongitud', label: 'Longitud destino', type: 'number', step: 'any', required: true, placeholder: '-99.3605' },
    { name: 'primerHorario', label: 'Primer horario', type: 'text', placeholder: '06:00' },
    { name: 'ultimoHorario', label: 'Último horario', type: 'text', placeholder: '22:00' },
    { name: 'frecuenciaMinutos', label: 'Frecuencia (min)', type: 'number', defaultValue: '15' },
    { name: 'diasOperacion', label: 'Días de operación', type: 'text', defaultValue: 'Lun-Dom' },
    { name: 'duracionEstimadaMin', label: 'Duración (min)', type: 'number', defaultValue: '30' },
    { name: 'activa', label: 'Activa', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({
    codigo: '',
    nombre: '',
    empresaId: '',
    medioTransporteId: '',
    tarifaBaseMxn: '0',
    descripcion: '',
    paradaOrigen: '',
    origenLatitud: '',
    origenLongitud: '',
    paradaDestino: '',
    destinoLatitud: '',
    destinoLongitud: '',
    paradasIntermediasJson: '[]',
    primerHorario: '',
    ultimoHorario: '',
    frecuenciaMinutos: '15',
    diasOperacion: 'Lun-Dom',
    duracionEstimadaMin: '30',
    activa: 'true',
  }),
  validate: (values) => {
    const errors: Record<string, string> = {};
    if (values.empresaId && !/^[0-9a-fA-F-]{36}$/.test(values.empresaId.trim())) {
      errors.empresaId = 'El identificador debe ser un GUID válido.';
    }
    if (!isPositiveInteger(values.medioTransporteId)) {
      errors.medioTransporteId = 'El medio debe ser un ID entero mayor a 0.';
    }
    if (!numberInRange(values.tarifaBaseMxn, 0, 1000000)) {
      errors.tarifaBaseMxn = 'La tarifa debe estar entre 0 y 1,000,000.';
    }
    if (!numberInRange(values.frecuenciaMinutos, 1, 1440)) {
      errors.frecuenciaMinutos = 'La frecuencia debe estar entre 1 y 1440 minutos.';
    }
    if (!numberInRange(values.duracionEstimadaMin, 1, 1440)) {
      errors.duracionEstimadaMin = 'La duración debe estar entre 1 y 1440 minutos.';
    }
    if (!numberInRange(values.origenLatitud, -90, 90)) {
      errors.origenLatitud = 'Latitud origen inválida (-90 a 90).';
    }
    if (!numberInRange(values.origenLongitud, -180, 180)) {
      errors.origenLongitud = 'Longitud origen inválida (-180 a 180).';
    }
    if (!numberInRange(values.destinoLatitud, -90, 90)) {
      errors.destinoLatitud = 'Latitud destino inválida (-90 a 90).';
    }
    if (!numberInRange(values.destinoLongitud, -180, 180)) {
      errors.destinoLongitud = 'Longitud destino inválida (-180 a 180).';
    }
    let parsedExtras: Array<{ nombre?: string; latitud?: string; longitud?: string }> = [];
    try {
      const raw = JSON.parse(values.paradasIntermediasJson || '[]');
      if (Array.isArray(raw)) parsedExtras = raw;
    } catch {
      errors.paradasIntermediasJson = 'Formato inválido en paradas intermedias.';
    }
    for (let i = 0; i < parsedExtras.length; i += 1) {
      const item = parsedExtras[i];
      if (
        !item?.nombre?.trim() ||
        !numberInRange(String(item.latitud ?? ''), -90, 90) ||
        !numberInRange(String(item.longitud ?? ''), -180, 180)
      ) {
        errors.paradasIntermediasJson = `Completa nombre, latitud (-90 a 90) y longitud (-180 a 180) en la parada intermedia #${i + 1}.`;
        break;
      }
    }
    return errors;
  },
  submitCreate: async (token, values) => {
    const stopsToCreate: Array<{ nombre: string; lat: number; lon: number; terminal: boolean }> = [
      {
        nombre: values.paradaOrigen.trim(),
        lat: toNumber(values.origenLatitud),
        lon: toNumber(values.origenLongitud),
        terminal: true,
      },
    ];
    let parsedExtras: Array<{ nombre?: string; latitud?: string; longitud?: string }> = [];
    try {
      const raw = JSON.parse(values.paradasIntermediasJson || '[]');
      if (Array.isArray(raw)) parsedExtras = raw;
    } catch {
      parsedExtras = [];
    }
    for (const item of parsedExtras) {
      stopsToCreate.push({
        nombre: String(item.nombre ?? '').trim(),
        lat: toNumber(String(item.latitud ?? '0')),
        lon: toNumber(String(item.longitud ?? '0')),
        terminal: false,
      });
    }
    stopsToCreate.push({
      nombre: values.paradaDestino.trim(),
      lat: toNumber(values.destinoLatitud),
      lon: toNumber(values.destinoLongitud),
      terminal: true,
    });

    const paradasIds: string[] = [];
    const coordenadas: number[][] = [];
    for (const stop of stopsToCreate) {
      const created = (await createParada(token, {
        Nombre: stop.nombre,
        Municipio: 'Hidalgo',
        Latitud: stop.lat,
        Longitud: stop.lon,
        EsTerminal: stop.terminal,
        Techada: false,
        Activo: true,
      })) as { Id?: string; id?: string } | null;
      const stopId = created?.Id ?? created?.id;
      if (stopId) paradasIds.push(stopId);
      coordenadas.push([stop.lat, stop.lon]);
    }

    return createRuta(token, {
      Codigo: values.codigo.trim(),
      Nombre: values.nombre.trim(),
      EmpresaId: values.empresaId.trim(),
      MedioTransporteId: toNumber(values.medioTransporteId),
      TarifaBaseMxn: toNumber(values.tarifaBaseMxn),
      Descripcion: nullable(values.descripcion),
      ParadaOrigen: nullable(values.paradaOrigen),
      ParadaDestino: nullable(values.paradaDestino),
      ParadaOrigenId: paradasIds[0] ?? null,
      ParadaDestinoId: paradasIds[paradasIds.length - 1] ?? null,
      ParadasIds: paradasIds.length > 0 ? paradasIds : null,
      Coordenadas: coordenadas,
      PrimerHorario: nullable(values.primerHorario),
      UltimoHorario: nullable(values.ultimoHorario),
      FrecuenciaMinutos: toNumber(values.frecuenciaMinutos, 15),
      DiasOperacion: values.diasOperacion || 'Lun-Dom',
      DuracionEstimadaMin: toNumber(values.duracionEstimadaMin, 30),
      Activa: toBoolean(values.activa, true),
    });
  },
  submitDelete: (token, item) => deleteRuta(token, item.Id),
  deleteSuccessMessage: (item) => `Ruta "${item.Codigo}" desactivada.`,
};

// ---------------------------------------------------------------------------
// Paradas — /api/v1/paradas
// ---------------------------------------------------------------------------
export const paradasResource: ResourceConfig<ParadaListItem> = {
  key: 'paradas',
  label: 'Paradas',
  singular: 'parada',
  description: 'Puntos de ascenso y descenso (GET/POST/PUT/DELETE /api/v1/paradas).',
  icon: MapPin,
  note: 'Módulo conectado a /api/v1/paradas con paginación del servidor (pagina/tamanoPagina). La búsqueda usa /api/v1/paradas/autocompletar (máx. 20 resultados). El total sin filtros proviene de /api/v1/catalogos/estado-actualizacion.',
  searchPlaceholder: 'Buscar parada…',
  filters: [
    {
      name: 'esTerminal',
      label: 'Tipo',
      options: [
        { value: 'true', label: 'Terminales' },
        { value: 'false', label: 'Intermedias' },
      ],
    },
  ],
  columns: [
    {
      key: 'nombre',
      header: 'Parada',
      render: (item) => (
        <div className="min-w-0">
          <p className="font-medium text-white">{item.Nombre}</p>
          {item.Codigo && <p className="text-[10px] text-neutral-500">{item.Codigo}</p>}
        </div>
      ),
    },
    { key: 'municipio', header: 'Municipio', render: (item) => item.Municipio },
    {
      key: 'terminal',
      header: 'Tipo',
      render: (item) => <ActiveBadge active={item.EsTerminal} trueLabel="Terminal" falseLabel="Intermedia" />,
    },
    {
      key: 'coords',
      header: 'Coordenadas',
      render: (item) => `${item.Latitud.toFixed(4)}, ${item.Longitud.toFixed(4)}`,
    },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => item.Nombre,
  load: async (token, { page, pageSize, q, filters }) => {
    const needle = q.trim();
    if (needle.length > 0) {
      const found = await autocompleteParadas(token, needle, 20);
      const items: ParadaListItem[] = found.map((item) => ({
        Id: item.Id,
        Codigo: null,
        Nombre: item.Nombre,
        ReferenciaVisual: item.ReferenciaVisual,
        Municipio: item.Municipio,
        EsTerminal: item.EsTerminal,
        Latitud: item.Latitud,
        Longitud: item.Longitud,
        DistanciaMetros: null,
      }));
      const start = (page - 1) * pageSize;
      return {
        items: items.slice(start, start + pageSize),
        total: items.length,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
      };
    }

    const esTerminal =
      filters.esTerminal === '' || filters.esTerminal === undefined
        ? undefined
        : filters.esTerminal === 'true';

    const items = await listParadas(token, {
      esTerminal,
      pagina: page,
      tamanoPagina: pageSize,
    });

    let total = (page - 1) * pageSize + items.length;
    if (esTerminal === undefined) {
      try {
        const estado = await getEstadoActualizacion(token);
        total = estado.TotalParadas;
      } catch {
        total = (page - 1) * pageSize + items.length;
      }
    }
    const totalPages =
      items.length < pageSize ? page : Math.max(page + 1, Math.ceil(total / pageSize));

    return { items, total, page, pageSize, totalPages };
  },
  map: {
    title: 'Ubicación de paradas',
    description: 'Plano de coordenadas de las paradas de esta página (sin teselas externas).',
    pointsOf: (item) => ({
      id: item.Id,
      label: item.Nombre,
      latitude: item.Latitud,
      longitude: item.Longitud,
      detail: `${item.Municipio} · ${item.EsTerminal ? 'Terminal' : 'Intermedia'}`,
    }),
  },
  canCreate: true,
  canEdit: true,
  canDelete: true,
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    { name: 'codigo', label: 'Código', type: 'text' },
    { name: 'municipio', label: 'Municipio', type: 'text', required: true },
    { name: 'referenciaVisual', label: 'Referencia visual', type: 'text' },
    { name: 'latitud', label: 'Latitud', type: 'number', step: '0.000001', required: true },
    { name: 'longitud', label: 'Longitud', type: 'number', step: '0.000001', required: true },
    { name: 'esTerminal', label: 'Es terminal', type: 'checkbox' },
    { name: 'techada', label: 'Techada', type: 'checkbox', defaultValue: 'true' },
    { name: 'referencias', label: 'Referencias', type: 'textarea' },
    { name: 'activo', label: 'Activa', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({
    nombre: '',
    codigo: '',
    municipio: '',
    referenciaVisual: '',
    latitud: '',
    longitud: '',
    esTerminal: 'false',
    techada: 'true',
    referencias: '',
    activo: 'true',
  }),
  toForm: (item) => ({
    nombre: item.Nombre,
    codigo: item.Codigo ?? '',
    municipio: item.Municipio,
    referenciaVisual: item.ReferenciaVisual ?? '',
    latitud: String(item.Latitud),
    longitud: String(item.Longitud),
    esTerminal: item.EsTerminal ? 'true' : 'false',
    techada: 'true',
    referencias: '',
    activo: 'true',
  }),
  validate: (values) => {
    const errors: Record<string, string> = {};
    if (!numberInRange(values.latitud, -90, 90)) {
      errors.latitud = 'La latitud debe estar entre -90 y 90.';
    }
    if (!numberInRange(values.longitud, -180, 180)) {
      errors.longitud = 'La longitud debe estar entre -180 y 180.';
    }
    return errors;
  },
  submitCreate: (token, values) =>
    createParada(token, {
      Id: null,
      Codigo: nullable(values.codigo),
      Nombre: values.nombre.trim(),
      ReferenciaVisual: nullable(values.referenciaVisual),
      Municipio: values.municipio.trim(),
      Latitud: toNumber(values.latitud),
      Longitud: toNumber(values.longitud),
      EsTerminal: toBoolean(values.esTerminal),
      Techada: toBoolean(values.techada),
      Referencias: nullable(values.referencias),
      Activo: toBoolean(values.activo, true),
    }),
  submitUpdate: (token, item, values) =>
    updateParada(token, item.Id, {
      Id: item.Id,
      Codigo: nullable(values.codigo),
      Nombre: values.nombre.trim(),
      ReferenciaVisual: nullable(values.referenciaVisual),
      Municipio: values.municipio.trim(),
      Latitud: toNumber(values.latitud),
      Longitud: toNumber(values.longitud),
      EsTerminal: toBoolean(values.esTerminal),
      Techada: toBoolean(values.techada),
      Referencias: nullable(values.referencias),
      Activo: toBoolean(values.activo, true),
    }),
  submitDelete: (token, item) => deleteParada(token, item.Id),
  deleteSuccessMessage: (item) => `Parada "${item.Nombre}" desactivada.`,
};

// ---------------------------------------------------------------------------
// Destinos — /api/v1/destinos
// ---------------------------------------------------------------------------
export const destinosResource: ResourceConfig<DestinoItem> = {
  key: 'destinos',
  label: 'Destinos',
  singular: 'destino',
  description: 'Destinos turísticos e interés (GET/POST/PUT/DELETE /api/v1/destinos).',
  icon: Flag,
  note: 'Módulo conectado a /api/v1/destinos. El listado se pagina en el cliente sobre el arreglo devuelto por la API.',
  searchPlaceholder: 'Buscar destino…',
  columns: [
    { key: 'nombre', header: 'Destino', render: (item) => <span className="font-medium text-white">{item.Nombre}</span> },
    { key: 'categoria', header: 'Categoría', render: (item) => item.Categoria },
    { key: 'municipio', header: 'Municipio', render: (item) => item.Municipio },
    { key: 'calificacion', header: 'Calificación', render: (item) => item.CalificacionPromedio.toFixed(1) },
    { key: 'estado', header: 'Estado', render: (item) => <ActiveBadge active={item.Activo} /> },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => item.Nombre,
  load: async (token, { page, pageSize, q }) => {
    const all = await listDestinos(token, { q: q || undefined });
    const needle = q.trim().toLowerCase();
    return clientPaginate(
      all,
      page,
      pageSize,
      needle
        ? (item) =>
            item.Nombre.toLowerCase().includes(needle) || item.Municipio.toLowerCase().includes(needle)
        : undefined
    );
  },
  map: {
    title: 'Ubicación de destinos',
    description: 'Plano de coordenadas de los destinos de esta página (sin teselas externas).',
    pointsOf: (item) => ({
      id: item.Id,
      label: item.Nombre,
      latitude: item.Latitud,
      longitude: item.Longitud,
      detail: `${item.Categoria} · ${item.Municipio}`,
    }),
  },
  canCreate: true,
  canEdit: true,
  canDelete: true,
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    { name: 'categoria', label: 'Categoría', type: 'text', required: true },
    { name: 'municipio', label: 'Municipio', type: 'text', required: true },
    { name: 'paradaCercanaId', label: 'Parada cercana (ID)', type: 'text', required: true },
    { name: 'latitud', label: 'Latitud', type: 'number', step: '0.000001', required: true },
    { name: 'longitud', label: 'Longitud', type: 'number', step: '0.000001', required: true },
    { name: 'descripcion', label: 'Descripción', type: 'textarea', required: true },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({
    nombre: '',
    categoria: '',
    municipio: '',
    paradaCercanaId: '',
    latitud: '',
    longitud: '',
    descripcion: '',
    activo: 'true',
  }),
  toForm: (item) => ({
    nombre: item.Nombre,
    categoria: item.Categoria,
    municipio: item.Municipio,
    paradaCercanaId: item.ParadaCercanaId,
    latitud: String(item.Latitud),
    longitud: String(item.Longitud),
    descripcion: item.Descripcion,
    activo: item.Activo ? 'true' : 'false',
  }),
  validate: (values) => {
    const errors: Record<string, string> = {};
    if (!numberInRange(values.latitud, -90, 90)) {
      errors.latitud = 'La latitud debe estar entre -90 y 90.';
    }
    if (!numberInRange(values.longitud, -180, 180)) {
      errors.longitud = 'La longitud debe estar entre -180 y 180.';
    }
    return errors;
  },
  submitCreate: (token, values) =>
    createDestino(token, {
      Id: null,
      Nombre: values.nombre.trim(),
      Categoria: values.categoria.trim(),
      Municipio: values.municipio.trim(),
      Descripcion: values.descripcion.trim(),
      ParadaCercanaId: values.paradaCercanaId.trim(),
      Latitud: toNumber(values.latitud),
      Longitud: toNumber(values.longitud),
      Activo: toBoolean(values.activo, true),
    }),
  submitUpdate: (token, item, values) =>
    updateDestino(token, item.Id, {
      Id: item.Id,
      Nombre: values.nombre.trim(),
      Categoria: values.categoria.trim(),
      Municipio: values.municipio.trim(),
      Descripcion: values.descripcion.trim(),
      ParadaCercanaId: values.paradaCercanaId.trim(),
      Latitud: toNumber(values.latitud),
      Longitud: toNumber(values.longitud),
      Activo: toBoolean(values.activo, true),
    }),
  submitDelete: (token, item) => deleteDestino(token, item.Id),
  deleteSuccessMessage: (item) => `Destino "${item.Nombre}" desactivado.`,
};

// ---------------------------------------------------------------------------
// Horarios — /api/v1/horarios
// ---------------------------------------------------------------------------
export const horariosResource: ResourceConfig<HorarioItem> = {
  key: 'horarios',
  label: 'Horarios',
  singular: 'horario',
  description: 'Programación de salidas por ruta (GET/POST/PUT/DELETE /api/v1/horarios).',
  icon: Clock,
  note: 'Módulo conectado a /api/v1/horarios. El listado se pagina en el cliente sobre el arreglo devuelto por la API.',
  searchPlaceholder: 'Buscar día…',
  filters: [
    {
      name: 'diaSemana',
      label: 'Día',
      options: [
        { value: 'Lunes', label: 'Lunes' },
        { value: 'Martes', label: 'Martes' },
        { value: 'Miércoles', label: 'Miércoles' },
        { value: 'Jueves', label: 'Jueves' },
        { value: 'Viernes', label: 'Viernes' },
        { value: 'Sábado', label: 'Sábado' },
        { value: 'Domingo', label: 'Domingo' },
      ],
    },
  ],
  columns: [
    { key: 'ruta', header: 'Ruta (ID)', render: (item) => truncate(item.RutaId) },
    { key: 'dia', header: 'Día', render: (item) => item.DiaSemana },
    { key: 'inicio', header: 'Inicio', render: (item) => item.HoraInicio },
    { key: 'fin', header: 'Fin', render: (item) => item.HoraFin },
    { key: 'frecuencia', header: 'Cada (min)', render: (item) => item.FrecuenciaMin },
    { key: 'estado', header: 'Estado', render: (item) => <ActiveBadge active={item.Activo} /> },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => `${item.DiaSemana} ${item.HoraInicio}–${item.HoraFin}`,
  load: async (token, { page, pageSize, q, filters }) => {
    const all = await listHorarios(token, { diaSemana: filters.diaSemana || undefined });
    const needle = q.trim().toLowerCase();
    return clientPaginate(
      all,
      page,
      pageSize,
      needle ? (item) => item.DiaSemana.toLowerCase().includes(needle) : undefined
    );
  },
  canCreate: true,
  canEdit: true,
  canDelete: true,
  fields: [
    { name: 'rutaId', label: 'Ruta (GUID)', type: 'text', required: true },
    {
      name: 'diaSemana',
      label: 'Día de la semana',
      type: 'select',
      required: true,
      options: [
        { value: 'Lunes', label: 'Lunes' },
        { value: 'Martes', label: 'Martes' },
        { value: 'Miércoles', label: 'Miércoles' },
        { value: 'Jueves', label: 'Jueves' },
        { value: 'Viernes', label: 'Viernes' },
        { value: 'Sábado', label: 'Sábado' },
        { value: 'Domingo', label: 'Domingo' },
      ],
    },
    { name: 'horaInicio', label: 'Hora inicio', type: 'text', required: true, placeholder: '06:00' },
    { name: 'horaFin', label: 'Hora fin', type: 'text', required: true, placeholder: '22:00' },
    { name: 'frecuenciaMin', label: 'Frecuencia (min)', type: 'number', required: true, defaultValue: '15' },
    { name: 'salidasFijas', label: 'Salidas fijas', type: 'text', help: 'Separadas por coma. Ej. 06:00, 07:30' },
    { name: 'activo', label: 'Activo', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({
    rutaId: '',
    diaSemana: 'Lunes',
    horaInicio: '',
    horaFin: '',
    frecuenciaMin: '15',
    salidasFijas: '',
    activo: 'true',
  }),
  toForm: (item) => ({
    rutaId: item.RutaId,
    diaSemana: item.DiaSemana,
    horaInicio: item.HoraInicio,
    horaFin: item.HoraFin,
    frecuenciaMin: String(item.FrecuenciaMin),
    salidasFijas: item.SalidasFijas.join(', '),
    activo: item.Activo ? 'true' : 'false',
  }),
  validate: (values) => {
    const errors: Record<string, string> = {};
    if (!numberInRange(values.frecuenciaMin, 1, 1440)) {
      errors.frecuenciaMin = 'La frecuencia debe estar entre 1 y 1440 minutos.';
    }
    return errors;
  },
  submitCreate: (token, values) =>
    createHorario(token, {
      RutaId: values.rutaId.trim(),
      DiaSemana: values.diaSemana,
      HoraInicio: values.horaInicio.trim(),
      HoraFin: values.horaFin.trim(),
      FrecuenciaMin: toNumber(values.frecuenciaMin, 15),
      SalidasFijas: splitList(values.salidasFijas),
      Activo: toBoolean(values.activo, true),
    }),
  submitUpdate: (token, item, values) =>
    updateHorario(token, item.Id, {
      RutaId: values.rutaId.trim(),
      DiaSemana: values.diaSemana,
      HoraInicio: values.horaInicio.trim(),
      HoraFin: values.horaFin.trim(),
      FrecuenciaMin: toNumber(values.frecuenciaMin, 15),
      SalidasFijas: splitList(values.salidasFijas),
      Activo: toBoolean(values.activo, true),
    }),
  submitDelete: (token, item) => deleteHorario(token, item.Id),
  deleteSuccessMessage: (item) => `Horario de ${item.DiaSemana} desactivado.`,
};

// ---------------------------------------------------------------------------
// Tarifas — /api/v1/tarifas
// ---------------------------------------------------------------------------
export const tarifasResource: ResourceConfig<TarifaItem> = {
  key: 'tarifas',
  label: 'Tarifas',
  singular: 'tarifa',
  description: 'Esquemas de cobro por ruta (GET/POST/PUT/DELETE /api/v1/tarifas).',
  icon: Banknote,
  note: 'Módulo conectado a /api/v1/tarifas. El listado se pagina en el cliente sobre el arreglo devuelto por la API.',
  filters: [
    {
      name: 'vigente',
      label: 'Vigencia',
      defaultValue: 'true',
      options: [
        { value: 'true', label: 'Vigentes' },
        { value: 'false', label: 'Todas' },
      ],
    },
  ],
  columns: [
    { key: 'ruta', header: 'Ruta (ID)', render: (item) => truncate(item.RutaId) },
    { key: 'tipo', header: 'Tipo', render: (item) => item.TipoTarifa },
    { key: 'monto', header: 'Monto', render: (item) => `$${item.MontoMxn.toFixed(2)}` },
    { key: 'descuento', header: 'Desc. estudiante', render: (item) => `${item.DescuentoEstudiantePct}%` },
    { key: 'moneda', header: 'Moneda', render: (item) => item.Moneda },
    { key: 'vigente', header: 'Vigente', render: (item) => <ActiveBadge active={item.Vigente} trueLabel="Vigente" falseLabel="No vigente" /> },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => `${item.TipoTarifa} $${item.MontoMxn.toFixed(2)}`,
  load: async (token, { page, pageSize, q, filters }) => {
    const all = await listTarifas(token, { soloVigentes: filters.vigente === 'false' ? false : true });
    const needle = q.trim().toLowerCase();
    return clientPaginate(
      all,
      page,
      pageSize,
      needle ? (item) => item.TipoTarifa.toLowerCase().includes(needle) : undefined
    );
  },
  canCreate: true,
  canEdit: true,
  canDelete: true,
  fields: [
    { name: 'rutaId', label: 'Ruta (GUID)', type: 'text', required: true },
    { name: 'tipoTarifa', label: 'Tipo de tarifa', type: 'text', required: true, placeholder: 'General' },
    { name: 'montoMxn', label: 'Monto (MXN)', type: 'number', step: '0.01', required: true },
    { name: 'descuentoEstudiantePct', label: 'Descuento estudiante (%)', type: 'number', defaultValue: '20' },
    { name: 'moneda', label: 'Moneda', type: 'text', defaultValue: 'MXN' },
    { name: 'notas', label: 'Notas', type: 'textarea' },
    { name: 'vigente', label: 'Vigente', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({
    rutaId: '',
    tipoTarifa: 'General',
    montoMxn: '',
    descuentoEstudiantePct: '20',
    moneda: 'MXN',
    notas: '',
    vigente: 'true',
  }),
  toForm: (item) => ({
    rutaId: item.RutaId,
    tipoTarifa: item.TipoTarifa,
    montoMxn: String(item.MontoMxn),
    descuentoEstudiantePct: String(item.DescuentoEstudiantePct),
    moneda: item.Moneda,
    notas: item.Notas ?? '',
    vigente: item.Vigente ? 'true' : 'false',
  }),
  validate: (values) => {
    const errors: Record<string, string> = {};
    if (!numberInRange(values.montoMxn, 0, 1000000)) {
      errors.montoMxn = 'El monto debe estar entre 0 y 1,000,000.';
    }
    if (!numberInRange(values.descuentoEstudiantePct, 0, 100)) {
      errors.descuentoEstudiantePct = 'El descuento debe estar entre 0 y 100.';
    }
    return errors;
  },
  submitCreate: (token, values) =>
    createTarifa(token, {
      RutaId: values.rutaId.trim(),
      TipoTarifa: values.tipoTarifa.trim(),
      MontoMxn: toNumber(values.montoMxn),
      DescuentoEstudiantePct: toNumber(values.descuentoEstudiantePct, 20),
      Moneda: values.moneda.trim() || 'MXN',
      Vigente: toBoolean(values.vigente, true),
      Notas: nullable(values.notas),
    }),
  submitUpdate: (token, item, values) =>
    updateTarifa(token, item.Id, {
      RutaId: values.rutaId.trim(),
      TipoTarifa: values.tipoTarifa.trim(),
      MontoMxn: toNumber(values.montoMxn),
      DescuentoEstudiantePct: toNumber(values.descuentoEstudiantePct, 20),
      Moneda: values.moneda.trim() || 'MXN',
      Vigente: toBoolean(values.vigente, true),
      Notas: nullable(values.notas),
    }),
  submitDelete: (token, item) => deleteTarifa(token, item.Id),
  deleteSuccessMessage: (item) => `Tarifa ${item.TipoTarifa} desactivada.`,
};

// ---------------------------------------------------------------------------
// Valoraciones / Calificaciones — solo lectura administrativa
// ---------------------------------------------------------------------------
export const valoracionesResource: ResourceConfig<CalificacionItem> = {
  key: 'valoraciones',
  label: 'Valoraciones',
  singular: 'valoración',
  description: 'Reseñas de la comunidad (GET /api/v1/calificaciones). Lectura administrativa.',
  icon: Star,
  note: 'Módulo de solo lectura conectado a /api/v1/calificaciones. La API expone alta/edición/baja únicamente al autor de la reseña; el panel no ofrece operaciones de escritura para evitar acciones no autorizadas.',
  filters: [
    {
      name: 'puntuacionMin',
      label: 'Puntuación mínima',
      options: [
        { value: '5', label: '5 estrellas' },
        { value: '4', label: '4+ estrellas' },
        { value: '3', label: '3+ estrellas' },
        { value: '2', label: '2+ estrellas' },
        { value: '1', label: '1+ estrella' },
      ],
    },
  ],
  columns: [
    { key: 'usuario', header: 'Autor', render: (item) => <span className="font-medium text-white">{item.UsuarioNombre}</span> },
    { key: 'puntuacion', header: 'Puntuación', render: (item) => `${item.Puntuacion} ★` },
    { key: 'comentario', header: 'Comentario', render: (item) => item.Comentario ?? '—' },
    { key: 'fecha', header: 'Fecha', render: (item) => formatDate(item.FechaCreacion) },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => `${item.UsuarioNombre} · ${item.Puntuacion}★`,
  load: (token, { page, pageSize, filters }) =>
    listCalificaciones(token, {
      pagina: page,
      tamanoPagina: pageSize,
      puntuacionMin: filters.puntuacionMin ? toNumber(filters.puntuacionMin) : undefined,
    }),
  canCreate: false,
  canEdit: false,
  canDelete: false,
};

// ---------------------------------------------------------------------------
// Fuentes de datos — /api/v1/admin/fuentes-datos
// ---------------------------------------------------------------------------
export const fuentesDatosResource: ResourceConfig<FuenteDatoItem> = {
  key: 'importaciones',
  label: 'Fuentes de datos e importaciones',
  singular: 'fuente de datos',
  description: 'Fuentes oficiales de catálogo (GET/POST/PUT/DELETE /api/v1/admin/fuentes-datos).',
  icon: Upload,
  note: 'Módulo conectado a /api/v1/admin/fuentes-datos. La bitácora de importaciones (GET/POST /api/v1/admin/importaciones) también existe en la API, pero su ejecución no se expone en esta fase.',
  searchPlaceholder: 'Buscar fuente…',
  columns: [
    { key: 'nombre', header: 'Fuente', render: (item) => <span className="font-medium text-white">{item.Nombre}</span> },
    { key: 'tipo', header: 'Tipo', render: (item) => item.TipoFuente },
    { key: 'responsable', header: 'Responsable', render: (item) => item.Responsable },
    { key: 'url', header: 'Referencia', render: (item) => item.ReferenciaUrl ?? '—' },
    { key: 'estado', header: 'Estado', render: (item) => <ActiveBadge active={item.Activa} trueLabel="Activa" falseLabel="Inactiva" /> },
    { key: 'actualizada', header: 'Actualizada', render: (item) => formatDate(item.ActualizadaEnUtc) },
  ],
  idOf: (item) => item.Id,
  labelOf: (item) => item.Nombre,
  load: async (token, { page, pageSize, q }) => {
    const all = await listFuentesDatos(token);
    const needle = q.trim().toLowerCase();
    return clientPaginate(
      all,
      page,
      pageSize,
      needle
        ? (item) =>
            item.Nombre.toLowerCase().includes(needle) ||
            item.TipoFuente.toLowerCase().includes(needle)
        : undefined
    );
  },
  canCreate: true,
  canEdit: true,
  canDelete: true,
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    { name: 'tipoFuente', label: 'Tipo de fuente', type: 'text', required: true, placeholder: 'API, CSV, JSON…' },
    { name: 'responsable', label: 'Responsable', type: 'text', required: true },
    { name: 'referenciaUrl', label: 'Referencia (URL)', type: 'text', placeholder: 'https://' },
    { name: 'activa', label: 'Activa', type: 'checkbox', defaultValue: 'true' },
  ],
  createEmptyForm: () => ({
    nombre: '',
    tipoFuente: '',
    responsable: '',
    referenciaUrl: '',
    activa: 'true',
  }),
  toForm: (item) => ({
    nombre: item.Nombre,
    tipoFuente: item.TipoFuente,
    responsable: item.Responsable,
    referenciaUrl: item.ReferenciaUrl ?? '',
    activa: item.Activa ? 'true' : 'false',
  }),
  validate: (values) => {
    const errors: Record<string, string> = {};
    if (values.referenciaUrl && !/^https?:\/\/.+/i.test(values.referenciaUrl.trim())) {
      errors.referenciaUrl = 'La referencia debe ser una URL HTTP/HTTPS.';
    }
    return errors;
  },
  submitCreate: (token, values) =>
    createFuenteDato(token, {
      Nombre: values.nombre.trim(),
      TipoFuente: values.tipoFuente.trim(),
      Responsable: values.responsable.trim(),
      ReferenciaUrl: nullable(values.referenciaUrl),
      Activa: toBoolean(values.activa, true),
    }),
  submitUpdate: (token, item, values) =>
    updateFuenteDato(token, item.Id, {
      Nombre: values.nombre.trim(),
      TipoFuente: values.tipoFuente.trim(),
      Responsable: values.responsable.trim(),
      ReferenciaUrl: nullable(values.referenciaUrl),
      Activa: toBoolean(values.activa, true),
    }),
  submitDelete: (token, item) => deleteFuenteDato(token, item.Id),
  deleteSuccessMessage: (item) => `Fuente "${item.Nombre}" desactivada.`,
};

export const adminResourceConfigs = {
  empresas: empresasResource,
  'medios-transporte': mediosResource,
  rutas: rutasResource,
  paradas: paradasResource,
  destinos: destinosResource,
  horarios: horariosResource,
  tarifas: tarifasResource,
  valoraciones: valoracionesResource,
  importaciones: fuentesDatosResource,
} as const;

export type ConnectedResourceKey = keyof typeof adminResourceConfigs;
