import React, { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import { AdminApiError, getAdminAuditoria } from '../../core/services/adminApi';
import type { AdminAuditoriaResponse } from '../../core/models/adminResources';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';

function formatDateTime(iso: string | null): string {
  if (!iso) {
    return '—';
  }
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) {
    return '—';
  }
  return new Date(parsed).toLocaleString('es-MX', {
    dateStyle: 'short',
    timeStyle: 'medium',
  });
}

export const AdminAuditPage: React.FC = () => {
  const section = getAdminSection('actividad-auditoria');
  const { session } = useAuth();
  const token = session?.bearerValue;

  const [data, setData] = useState<AdminAuditoriaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAuditoria = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminAuditoria(token, 40);
      setData(res);
    } catch (cause) {
      setError(
        cause instanceof AdminApiError
          ? cause.message
          : 'No se pudo cargar la bitácora de actividad.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadAuditoria();
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      void loadAuditoria();
    }, 30_000);
    return () => clearInterval(timer);
  }, [loadAuditoria]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Actividad y auditoría'}
        description="Histórico de sesiones activas y flujo de actividad de usuarios en tiempo real."
        icon={section?.icon ?? ShieldCheck}
        badge={<LiveDataBadge />}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold text-white">
            {data ? data.TotalSesionesActivas : '—'}
          </p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Sesiones activas vigentes</p>
        </article>
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold text-white">
            {data ? data.TotalUsuariosActivos : '—'}
          </p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Cuentas habilitadas</p>
        </article>
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold text-white">
            {data ? data.TotalUsuariosRegistrados : '—'}
          </p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Usuarios registrados</p>
        </article>
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-rose-400" aria-hidden="true" />
            <h2 className="text-sm font-bold text-white">Histórico de sesiones activas</h2>
          </div>
          <button
            type="button"
            onClick={loadAuditoria}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar
          </button>
        </div>

        {!data || data.Sesiones.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-neutral-400">
            No hay sesiones activas registradas en este momento.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead className="text-[10px] uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-5 py-2.5">Usuario</th>
                  <th className="px-5 py-2.5">Rol</th>
                  <th className="px-5 py-2.5">Dispositivo</th>
                  <th className="px-5 py-2.5">Último acceso</th>
                  <th className="px-5 py-2.5">Expira</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-neutral-300">
                {data.Sesiones.map((ses) => (
                  <tr key={ses.Id}>
                    <td className="px-5 py-3">
                      <p className="font-semibold text-white">{ses.NombreCompleto}</p>
                      <p className="text-[11px] text-neutral-400">{ses.Correo}</p>
                    </td>
                    <td className="px-5 py-3">{ses.Rol}</td>
                    <td className="px-5 py-3">{ses.DispositivoInfo}</td>
                    <td className="px-5 py-3">{formatDateTime(ses.UltimoAccesoUtc)}</td>
                    <td className="px-5 py-3">{formatDateTime(ses.FechaExpiracionUtc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
          <Activity className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-white">Actividad en tiempo real</h2>
        </div>

        {!data || data.ActividadReciente.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-neutral-400">
            Sin eventos recientes registrados.
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {data.ActividadReciente.map((ev) => (
              <li
                key={ev.Id}
                className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-neutral-200">
                      {ev.Tipo}
                    </span>
                    <span className="text-xs font-semibold text-white">{ev.Actor}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-neutral-400">{ev.Descripcion}</p>
                </div>
                <div className="text-right text-[11px] text-neutral-400">
                  <p className="font-semibold text-emerald-300">{ev.Estado}</p>
                  <p>{formatDateTime(ev.FechaUtc)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
