import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Server } from 'lucide-react';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';
import { probeApiCore, probeApiReadiness } from '../../core/services/adminApi';
import type { ServiceProbe } from '../../core/models/admin';

type ProbeStatus = 'loading' | 'ready';

const NOT_CONNECTED = [
  { name: 'Autenticación', detail: 'Se valida a través del login; sin sonda dedicada.' },
  { name: 'Catálogo público', detail: 'Esta API no expone endpoints de catálogo todavía.' },
  { name: 'IA / ML', detail: 'Microservicio independiente; no conectado a este panel.' },
];

function probeTone(probe: ServiceProbe): string {
  return probe.ok
    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
    : 'border-rose-500/30 bg-rose-500/10 text-rose-300';
}

export const AdminServiceStatusPage: React.FC = () => {
  const section = getAdminSection('estado-servicios');
  const [probes, setProbes] = useState<ServiceProbe[]>([]);
  const [status, setStatus] = useState<ProbeStatus>('loading');
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setStatus('loading');

    Promise.all([probeApiCore(), probeApiReadiness()])
      .then((results) => {
        if (!active) {
          return;
        }
        setProbes(results);
        setStatus('ready');
      })
      .catch(() => {
        if (!active) {
          return;
        }
        setProbes([]);
        setStatus('ready');
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Estado de servicios'}
        description="Verificación real de la API central y de su readiness (incluye SQL Server)."
        icon={section?.icon ?? Server}
        badge={<LiveDataBadge />}
      />

      <div
        role="note"
        className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs leading-relaxed text-sky-200"
      >
        <strong className="font-bold text-sky-100">Sondas reales.</strong> Se consultan{' '}
        <code className="rounded bg-black/30 px-1 py-0.5 text-[11px]">GET /api/v1/Ping</code> y{' '}
        <code className="rounded bg-black/30 px-1 py-0.5 text-[11px]">GET /health/ready</code> de la
        API central. No se accede directamente a la base de datos.
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-white">Dependencias verificadas</h2>
        <button
          type="button"
          onClick={refresh}
          disabled={status === 'loading'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${status === 'loading' ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Re-verificar
        </button>
      </div>

      <section aria-label="Sondas de la API" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {status === 'loading' && (
          <article
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:col-span-2"
          >
            <p className="text-sm font-semibold text-white">Verificando servicios…</p>
            <p className="mt-1 text-xs text-neutral-400">Consultando la API central.</p>
          </article>
        )}

        {status === 'ready' &&
          probes.map((probe) => (
            <article
              key={probe.key}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Server className="h-4 w-4 text-rose-400" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-white">{probe.name}</h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${probeTone(probe)}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${probe.ok ? 'bg-emerald-400' : 'bg-rose-400'}`}
                    aria-hidden="true"
                  />
                  {probe.ok ? 'Operativo' : 'Degradado'}
                </span>
              </div>
              <p className="mt-3 text-xs text-neutral-400">
                {probe.detail} · {probe.latencyMs} ms
              </p>
            </article>
          ))}
      </section>

      <section
        aria-label="Servicios no conectados"
        className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
      >
        <div className="border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-bold text-white">Servicios sin sonda disponible</h2>
          <p className="mt-0.5 text-xs text-neutral-400">
            Requieren endpoints adicionales o pertenecen a otro despliegue.
          </p>
        </div>
        <ul className="divide-y divide-white/5">
          {NOT_CONNECTED.map((service) => (
            <li
              key={service.name}
              className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-xs font-semibold text-neutral-300">{service.name}</span>
              <span className="text-[11px] text-neutral-500">{service.detail}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
