import React, { useCallback, useEffect, useState } from 'react';
import { Clock, RefreshCw, Server } from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import { getAdminSaludServicios } from '../../core/services/adminApi';
import type { AdminSaludServiciosResponse, AdminServiceProbeItem } from '../../core/models/adminResources';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';

export const PROBE_INTERVAL_STORAGE_KEY = 'bustrack.admin.probeIntervalSeconds';
const DEFAULT_INTERVAL_SECONDS = 60;

function readStoredIntervalSeconds(): number {
  try {
    const raw = window.localStorage.getItem(PROBE_INTERVAL_STORAGE_KEY);
    const parsed = Number(raw);
    if ([0, 30, 60, 120, 300].includes(parsed)) {
      return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_INTERVAL_SECONDS;
}

function statusTone(estado: string): string {
  if (estado === 'Healthy') {
    return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
  }
  if (estado === 'Degraded') {
    return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
  }
  return 'border-rose-500/30 bg-rose-500/10 text-rose-300';
}

function dotTone(estado: string): string {
  if (estado === 'Healthy') {
    return 'bg-emerald-400';
  }
  if (estado === 'Degraded') {
    return 'bg-amber-400';
  }
  return 'bg-rose-400';
}

function statusLabel(estado: string): string {
  if (estado === 'Healthy') {
    return 'Operativo';
  }
  if (estado === 'Degraded') {
    return 'Degradado';
  }
  return 'Caído';
}

export const AdminServiceStatusPage: React.FC = () => {
  const section = getAdminSection('estado-servicios');
  const { session } = useAuth();
  const token = session?.bearerValue;

  const [salud, setSalud] = useState<AdminSaludServiciosResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [intervalSeconds, setIntervalSeconds] = useState<number>(readStoredIntervalSeconds);
  const [error, setError] = useState<string | null>(null);

  const runProbe = useCallback(
    async (forzar = false) => {
      if (!token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await getAdminSaludServicios(token, forzar);
        setSalud(res);
      } catch {
        setError('No se pudo consultar el estado consolidado de servicios.');
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    void runProbe(false);
  }, [runProbe]);

  useEffect(() => {
    if (intervalSeconds <= 0) {
      return;
    }
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      void runProbe(false);
    }, intervalSeconds * 1000);
    return () => clearInterval(timer);
  }, [intervalSeconds, runProbe]);

  const handleIntervalChange = (nextSeconds: number) => {
    setIntervalSeconds(nextSeconds);
    try {
      window.localStorage.setItem(PROBE_INTERVAL_STORAGE_KEY, String(nextSeconds));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Estado de servicios'}
        description="Sonda periódica de bajo consumo sobre endpoint único con caché de 15 s y pausa automática en pestaña oculta."
        icon={section?.icon ?? Server}
        badge={<LiveDataBadge />}
      />

      <div
        role="note"
        className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs leading-relaxed text-sky-200"
      >
        <strong className="font-bold text-sky-100">Optimización de recursos:</strong> Una sola
        petición consolidada a{' '}
        <code className="rounded bg-black/30 px-1 py-0.5 text-[11px]">
          GET /api/v1/admin/salud-servicios
        </code>{' '}
        verifica API Core, MongoDB, GenAI y ML en paralelo con caché de 15 s en servidor y se
        pausa cuando la pestaña está en segundo plano.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-neutral-300">
          <Clock className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          <span>Frecuencia de sonda:</span>
          <select
            value={intervalSeconds}
            onChange={(e) => handleIntervalChange(Number(e.target.value))}
            aria-label="Intervalo de sonda"
            className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white focus:border-[#cf1b1b]/60 focus:outline-none"
          >
            <option value={30}>Cada 30 s</option>
            <option value={60}>Cada 60 s (recomendado)</option>
            <option value={120}>Cada 2 min</option>
            <option value={300}>Cada 5 min</option>
            <option value={0}>Solo manual</option>
          </select>
          {salud && (
            <span className="text-[11px] text-neutral-500">
              {salud.DesdeCache ? 'Respuesta en caché' : 'Medición en vivo'} ·{' '}
              {new Date(salud.ConsultadoEnUtc).toLocaleTimeString('es-MX')}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => runProbe(true)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Re-verificar ahora
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      <section aria-label="Sondas de la API" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {loading && !salud && (
          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:col-span-2">
            <p className="text-sm font-semibold text-white">Verificando servicios…</p>
          </article>
        )}

        {salud?.Servicios.map((probe: AdminServiceProbeItem) => (
          <article
            key={probe.Nombre}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{probe.Nombre}</h3>
                <p className="text-[10px] uppercase tracking-wider text-neutral-500">
                  {probe.Categoria}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusTone(probe.Estado)}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${dotTone(probe.Estado)}`} aria-hidden="true" />
                {statusLabel(probe.Estado)}
              </span>
            </div>
            <p className="mt-3 text-xs text-neutral-400">
              {probe.Detalle} · {probe.LatenciaMs} ms
            </p>
          </article>
        ))}
      </section>
    </div>
  );
};
