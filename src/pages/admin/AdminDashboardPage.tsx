import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  Building2,
  Bus,
  Clock,
  Cpu,
  Flag,
  MapPin,
  RefreshCw,
  Route,
  Server,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection, type AdminSection } from './adminSections';
import { useAdminDashboard } from './useAdminDashboard';
import { SvgBarChart } from '../../shared/components/SvgBarChart';
import type { ServiceProbe } from '../../core/models/admin';

const QUICK_LINK_KEYS = [
  'empresas',
  'rutas',
  'paradas',
  'usuarios',
  'importaciones',
  'estado-servicios',
];

const ACCENTS: Record<string, string> = {
  rose: 'border-rose-500/20 bg-rose-500/10 text-rose-400',
  emerald: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  amber: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  sky: 'border-sky-500/20 bg-sky-500/10 text-sky-400',
  violet: 'border-violet-500/20 bg-violet-500/10 text-violet-400',
  teal: 'border-teal-500/20 bg-teal-500/10 text-teal-400',
  orange: 'border-orange-500/20 bg-orange-500/10 text-orange-400',
  indigo: 'border-indigo-500/20 bg-indigo-500/10 text-indigo-400',
};

const numberFormatter = new Intl.NumberFormat('es-MX');

function formatCount(value: number | null | undefined): string {
  return value === null || value === undefined || Number.isNaN(value)
    ? '—'
    : numberFormatter.format(value);
}

function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return '—';
  }
  return new Date(parsed).toLocaleString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface TotalCard {
  label: string;
  value: number | null;
  hint: string;
  icon: LucideIcon;
  accent: string;
}

interface BarItem {
  label: string;
  value: number | null;
}

const BarChart: React.FC<{
  title: string;
  description: string;
  items: BarItem[];
  emptyLabel: string;
}> = ({ title, description, items, emptyLabel }) => {
  const known = items.filter((item) => item.value !== null && item.value !== undefined);
  const max = Math.max(1, ...known.map((item) => item.value ?? 0));
  const hasData = known.length > 0 && known.some((item) => (item.value ?? 0) > 0);

  return (
    <section aria-label={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-sm font-bold text-white">{title}</h2>
      <p className="mt-0.5 text-xs text-neutral-400">{description}</p>
      {hasData ? (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const value = item.value ?? 0;
            const width = Math.round((value / max) * 100);
            return (
              <li key={item.label}>
                <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-semibold text-neutral-300">{item.label}</span>
                  <span className="tabular-nums text-neutral-400">{formatCount(item.value)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#cf1b1b] to-rose-400"
                    style={{ width: `${Math.max(value > 0 ? 3 : 0, width)}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-4 text-xs text-neutral-400">
          {emptyLabel}
        </p>
      )}
    </section>
  );
};

function serviceTone(ok: boolean): string {
  return ok
    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
    : 'border-rose-500/30 bg-rose-500/10 text-rose-300';
}

const ServiceCard: React.FC<{ probe: ServiceProbe }> = ({ probe }) => (
  <article className="rounded-xl border border-white/10 bg-[#0d0f12] p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2">
        <Server className="h-4 w-4 text-rose-400" aria-hidden="true" />
        <h3 className="text-xs font-bold text-white">{probe.name}</h3>
      </div>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-bold ${serviceTone(probe.ok)}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${probe.ok ? 'bg-emerald-400' : 'bg-rose-400'}`}
          aria-hidden="true"
        />
        {probe.ok ? 'Operativo' : 'Degradado'}
      </span>
    </div>
    <p className="mt-2 text-[11px] text-neutral-400">
      {probe.detail} · {probe.latencyMs} ms
    </p>
  </article>
);

const NoProbeCard: React.FC<{ name: string; icon: LucideIcon; detail: string }> = ({
  name,
  icon: Icon,
  detail,
}) => (
  <article className="rounded-xl border border-white/10 bg-[#0d0f12] p-4">
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-neutral-400" aria-hidden="true" />
        <h3 className="text-xs font-bold text-white">{name}</h3>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-800/80 px-2 py-0.5 text-[9px] font-bold text-neutral-300">
        <span className="h-1.5 w-1.5 rounded-full bg-neutral-500" aria-hidden="true" />
        Sin sonda
      </span>
    </div>
    <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">{detail}</p>
  </article>
);

export const AdminDashboardPage: React.FC = () => {
  const { session } = useAuth();
  const dashboard = getAdminSection('dashboard');
  const { metrics, status, error, failedSections, reload } = useAdminDashboard(
    session?.bearerValue
  );

  if (!dashboard) {
    return null;
  }

  const quickLinks = QUICK_LINK_KEYS.map(getAdminSection).filter(
    (section): section is AdminSection => Boolean(section)
  );

  const estado = metrics.estado;
  const tarifas = metrics.tarifas;
  const tarifasVigentes = tarifas ? tarifas.filter((tarifa) => tarifa.Vigente).length : null;
  const importaciones = metrics.importaciones;

  const totals: TotalCard[] = [
    { label: 'Empresas', value: estado?.TotalEmpresas ?? null, hint: 'Activas · catálogo', icon: Building2, accent: ACCENTS.rose },
    { label: 'Medios de transporte', value: metrics.medios, hint: 'Registrados', icon: Bus, accent: ACCENTS.emerald },
    { label: 'Rutas', value: estado?.TotalRutas ?? null, hint: 'Activas · catálogo', icon: Route, accent: ACCENTS.amber },
    { label: 'Paradas', value: estado?.TotalParadas ?? null, hint: 'Activas · catálogo', icon: MapPin, accent: ACCENTS.sky },
    { label: 'Destinos', value: estado?.TotalDestinos ?? null, hint: 'Activos · catálogo', icon: Flag, accent: ACCENTS.violet },
    { label: 'Horarios', value: metrics.horarios, hint: 'Registrados', icon: Clock, accent: ACCENTS.teal },
    { label: 'Tarifas', value: tarifas ? tarifas.length : null, hint: 'Registradas', icon: Banknote, accent: ACCENTS.orange },
    { label: 'Usuarios', value: metrics.usuariosTotal, hint: 'Total en la API', icon: Users, accent: ACCENTS.indigo },
  ];

  const catalogBars: BarItem[] = [
    { label: 'Empresas', value: estado?.TotalEmpresas ?? null },
    { label: 'Rutas', value: estado?.TotalRutas ?? null },
    { label: 'Paradas', value: estado?.TotalParadas ?? null },
    { label: 'Destinos', value: estado?.TotalDestinos ?? null },
  ];

  const categoriaBars: BarItem[] = (metrics.categorias ?? [])
    .slice()
    .sort((a, b) => b.Total - a.Total)
    .slice(0, 8)
    .map((item) => ({ label: item.Categoria, value: item.Total }));

  const tarifaTipoBars: BarItem[] = tarifas
    ? Object.entries(
        tarifas.reduce<Record<string, number>>((acc, tarifa) => {
          const key = tarifa.TipoTarifa || 'Sin tipo';
          acc[key] = (acc[key] ?? 0) + 1;
          return acc;
        }, {})
      )
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value)
    : [];

  const resumen = metrics.resumen;
  const stars: BarItem[] = resumen
    ? [
        { label: '5 estrellas', value: resumen.Estrellas5 },
        { label: '4 estrellas', value: resumen.Estrellas4 },
        { label: '3 estrellas', value: resumen.Estrellas3 },
        { label: '2 estrellas', value: resumen.Estrellas2 },
        { label: '1 estrella', value: resumen.Estrellas1 },
      ]
    : [];
  const starMax = Math.max(1, ...stars.map((item) => item.value ?? 0));

  const importStates = importaciones
    ? Object.entries(
        importaciones.reduce<Record<string, number>>((acc, importacion) => {
          const key = importacion.Estado || 'Sin estado';
          acc[key] = (acc[key] ?? 0) + 1;
          return acc;
        }, {})
      )
    : null;
  const lastImport = importaciones && importaciones.length > 0 ? importaciones[0] : null;

  const hasCatalogError =
    failedSections.includes('Catálogo') ||
    failedSections.includes('Medios de transporte') ||
    failedSections.includes('Horarios') ||
    failedSections.includes('Tarifas') ||
    failedSections.includes('Usuarios');

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={dashboard.label}
        description="Indicadores reales del catálogo, supervisión de servicios y actividad administrativa registrada."
        icon={dashboard.icon}
        badge={<LiveDataBadge />}
      />

      {status === 'error' && error && (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">No se pudieron cargar los indicadores.</p>
              <p className="mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
        </div>
      )}

      {failedSections.length > 0 && status === 'ready' && (
        <div role="note" className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-200">
          <p className="font-bold">Datos parciales.</p>
          <p className="mt-0.5">
            Sin respuesta para: {failedSections.join(', ')}. Las tarjetas afectadas muestran “—” en
            lugar de cifras inventadas.
          </p>
        </div>
      )}

      {status === 'loading' && (
        <div role="status" aria-live="polite" className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
          <p className="text-sm font-semibold text-white">Cargando indicadores reales…</p>
          <p className="mt-1 text-xs text-neutral-400">Consultando la API central.</p>
        </div>
      )}

      <section aria-label="Totales del catálogo" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {totals.map((total) => {
          const Icon = total.icon;
          return (
            <article key={total.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${total.accent}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300/80">
                  Real
                </span>
              </div>
              <p className="mt-4 text-2xl font-extrabold tracking-tight text-white">
                {formatCount(total.value)}
              </p>
              <p className="mt-1 text-xs font-semibold text-neutral-300">{total.label}</p>
              <p className="mt-0.5 text-[10px] text-neutral-500">{total.hint}</p>
            </article>
          );
        })}
      </section>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-white">Estadísticas del catálogo</h2>
        <button
          type="button"
          onClick={reload}
          disabled={status === 'loading'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${status === 'loading' ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Actualizar
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SvgBarChart
          title="Catálogo activo"
          description="Elementos activos según /api/v1/catalogos/estado-actualizacion."
          items={catalogBars}
          emptyLabel="El estado del catálogo no está disponible en este momento."
          unitLabel="elementos activos"
        />
        <SvgBarChart
          title="Destinos por categoría"
          description="Conteo real por categoría (/api/v1/destinos/categorias)."
          items={categoriaBars}
          emptyLabel="No hay categorías de destinos registradas."
          unitLabel="destinos"
        />

        <section aria-label="Valoraciones de la comunidad" className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">Valoraciones de la comunidad</h2>
              <p className="mt-0.5 text-xs text-neutral-400">Resumen real (/api/v1/calificaciones/resumen).</p>
            </div>
            <Star className="h-5 w-5 text-amber-400" aria-hidden="true" />
          </div>
          {resumen && resumen.TotalOpiniones > 0 ? (
            <div className="mt-4">
              <div className="flex items-end gap-3">
                <span className="text-3xl font-extrabold text-white">{resumen.Promedio.toFixed(2)}</span>
                <span className="pb-1 text-xs text-neutral-400">
                  promedio · {formatCount(resumen.TotalOpiniones)} opiniones
                </span>
              </div>
              <ul className="mt-4 space-y-2">
                {stars.map((item) => {
                  const width = Math.round(((item.value ?? 0) / starMax) * 100);
                  return (
                    <li key={item.label} className="flex items-center gap-2">
                      <span className="w-20 shrink-0 text-[11px] text-neutral-400">{item.label}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                        <div
                          className="h-full rounded-full bg-amber-400"
                          style={{ width: `${Math.max((item.value ?? 0) > 0 ? 3 : 0, width)}%` }}
                        />
                      </div>
                      <span className="w-10 shrink-0 text-right text-[11px] tabular-nums text-neutral-400">
                        {formatCount(item.value)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-4 text-xs text-neutral-400">
              {resumen ? 'Aún no hay valoraciones registradas.' : 'El resumen de valoraciones no está disponible.'}
            </p>
          )}
        </section>

        <BarChart
          title="Tarifas por tipo"
          description={`${formatCount(tarifas ? tarifas.length : null)} tarifas · ${formatCount(tarifasVigentes)} vigentes.`}
          items={tarifaTipoBars}
          emptyLabel="No hay tarifas registradas."
        />
      </div>

      <section aria-label="Supervisión de servicios" className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-rose-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-white">Supervisión de servicios</h2>
        </div>
        <p className="mt-0.5 text-xs text-neutral-400">
          Sondas reales de la API central. IA y ML son servicios internos sin endpoint de salud público.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.services.map((probe) => (
            <ServiceCard key={probe.key} probe={probe} />
          ))}
          <NoProbeCard
            name="Inteligencia artificial (GenAI)"
            icon={Sparkles}
            detail="Servicio interno bustrack-genai; no expone sonda pública. La API aplica respaldo determinista si no responde."
          />
          <NoProbeCard
            name="Machine Learning"
            icon={Cpu}
            detail="Servicio interno bustrack-ml; no expone sonda pública. La API aplica inferencia inercial local si no responde."
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section aria-label="Estado de importaciones" className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-sm font-bold text-white">Importaciones</h2>
          <p className="mt-0.5 text-xs text-neutral-400">(/api/v1/admin/importaciones)</p>
          {importaciones ? (
            <div className="mt-4 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-neutral-400">Total registradas</span>
                <span className="text-lg font-bold text-white">{formatCount(importaciones.length)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-neutral-400">Última ejecución</span>
                <span className="text-[11px] text-neutral-300">{formatDate(lastImport?.EjecutadoEnUtc)}</span>
              </div>
              {importStates && importStates.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5 pt-1">
                  {importStates.map(([estado, cantidad]) => (
                    <li
                      key={estado}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-neutral-300"
                    >
                      {estado}: {cantidad}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-neutral-500">Sin ejecuciones registradas.</p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-xs text-neutral-400">No disponible.</p>
          )}
        </section>

        <section
          aria-label="Actividad administrativa registrada"
          className="rounded-2xl border border-white/10 bg-white/[0.03] lg:col-span-2"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-rose-400" aria-hidden="true" />
              <h2 className="text-sm font-bold text-white">Actividad administrativa registrada</h2>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Datos reales
            </span>
          </div>
          {importaciones && importaciones.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <caption className="sr-only">Ejecuciones de importación registradas por la API</caption>
                <thead className="text-[10px] uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th scope="col" className="px-5 py-2.5 font-bold">Fecha</th>
                    <th scope="col" className="px-5 py-2.5 font-bold">Entidad</th>
                    <th scope="col" className="px-5 py-2.5 font-bold">Registros</th>
                    <th scope="col" className="px-5 py-2.5 font-bold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {importaciones.slice(0, 5).map((importacion) => (
                    <tr key={importacion.Id} className="text-neutral-300">
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-neutral-400">
                        {formatDate(importacion.EjecutadoEnUtc)}
                      </td>
                      <td className="px-5 py-3 text-xs font-medium text-white">{importacion.TipoEntidad}</td>
                      <td className="px-5 py-3 text-xs tabular-nums text-neutral-400">
                        {formatCount(importacion.RegistrosProcesados)}
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-neutral-300">
                          {importacion.Estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-xs text-neutral-400">
              {importaciones
                ? 'Sin actividad registrada todavía.'
                : 'La actividad no está disponible en este momento.'}
            </div>
          )}
          <p className="border-t border-white/10 px-5 py-3 text-[10px] leading-relaxed text-neutral-500">
            La API no expone una bitácora de auditoría general. Esta tabla muestra las ejecuciones de
            importación reales registradas; no se inventan eventos.
          </p>
        </section>
      </div>

      <section aria-label="Accesos rápidos a módulos" className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="text-sm font-bold text-white">Módulos del panel</h2>
        <p className="mt-0.5 text-xs text-neutral-400">Accesos directos a los módulos del panel.</p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickLinks.map((section) => {
            const Icon = section.icon;
            return (
              <Link
                key={section.key}
                to={`/admin/${section.path}`}
                className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d0f12] px-4 py-3 transition hover:border-[#cf1b1b]/40 hover:bg-white/[0.04]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-rose-400">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-white">{section.label}</span>
                  <span className="block truncate text-[10px] text-neutral-500">{section.menuGroup}</span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-neutral-600 transition group-hover:text-rose-400"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {hasCatalogError && (
        <p className="text-[11px] text-neutral-500">
          Algunas cifras del catálogo no están disponibles. Vuelve a intentarlo con “Actualizar”.
        </p>
      )}

      <p className="text-xs text-neutral-500">
        Sesión: <span className="font-semibold text-neutral-300">{session?.userName ?? 'Invitado'}</span>
      </p>
    </div>
  );
};
