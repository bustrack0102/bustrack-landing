import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  Cpu,
  Play,
  RefreshCw,
  X,
} from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import {
  AdminApiError,
  inferenciaTelemetriaMl,
  listCandidatosParada,
  listSensoresLotes,
  validarCandidatoParada,
} from '../../core/services/adminApi';
import type {
  CandidatoParadaItem,
  LoteSensorItem,
  TelemetriaInferenciaResponse,
} from '../../core/models/adminResources';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';

export const AdminMlPage: React.FC = () => {
  const section = getAdminSection('machine-learning');
  const { session } = useAuth();
  const token = session?.bearerValue;

  const [lotes, setLotes] = useState<LoteSensorItem[]>([]);
  const [candidatos, setCandidatos] = useState<CandidatoParadaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [viajeId, setViajeId] = useState('viaje-admin-probe-01');
  const [rutaId, setRutaId] = useState('0121f5be-69c1-5b5c-b113-4207db7409eb');
  const [accelX, setAccelX] = useState('0.18');
  const [accelY, setAccelY] = useState('0.12');
  const [accelZ, setAccelZ] = useState('9.81');
  const [inferencia, setInferencia] = useState<TelemetriaInferenciaResponse | null>(null);
  const [inferring, setInferring] = useState(false);

  const loadAll = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [lotesRes, candRes] = await Promise.all([
        listSensoresLotes(token),
        listCandidatosParada(token),
      ]);
      setLotes(lotesRes);
      setCandidatos(candRes);
    } catch (cause) {
      setError(
        cause instanceof AdminApiError
          ? cause.message
          : 'No se pudo consultar el módulo de Machine Learning.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleValidate = async (item: CandidatoParadaItem, aprobar: boolean) => {
    if (!token) {
      return;
    }
    setBusyId(item.Id);
    setError(null);
    try {
      const updated = await validarCandidatoParada(token, item.Id, aprobar, item.NombreSugerido);
      setCandidatos((prev) => prev.map((c) => (c.Id === item.Id ? updated : c)));
    } catch (cause) {
      setError(
        cause instanceof AdminApiError
          ? cause.message
          : 'No se pudo validar el candidato de parada.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleInference = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) {
      return;
    }
    setInferring(true);
    setError(null);
    try {
      const ax = Number(accelX) || 0.18;
      const ay = Number(accelY) || 0.12;
      const az = Number(accelZ) || 9.81;
      const res = await inferenciaTelemetriaMl(token, {
        ViajeId: viajeId.trim() || 'viaje-admin-probe-01',
        RutaId: rutaId.trim() || '0121f5be-69c1-5b5c-b113-4207db7409eb',
        IntervaloMuestreoMs: 200,
        Muestras: [
          { TimestampRelativoMs: 0, AccelX: ax, AccelY: ay, AccelZ: az },
          { TimestampRelativoMs: 200, AccelX: ax * 1.1, AccelY: ay * 0.9, AccelZ: az },
          { TimestampRelativoMs: 400, AccelX: ax * 0.95, AccelY: ay * 1.05, AccelZ: az },
        ],
      });
      setInferencia(res);
    } catch (cause) {
      setError(
        cause instanceof AdminApiError
          ? cause.message
          : 'No se pudo ejecutar la inferencia ML.'
      );
    } finally {
      setInferring(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Machine Learning'}
        description="Telemetría de sensores, inferencia en tiempo real (/api/v1/telemetria/inferencia) y validación de candidatos de parada."
        icon={section?.icon ?? Cpu}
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
          <p className="text-2xl font-extrabold text-white">{lotes.length}</p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Lotes de sensores</p>
        </article>
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold text-white">{candidatos.length}</p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Candidatos de parada</p>
        </article>
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold text-white">
            {candidatos.filter((c) => c.Estado === 'Pendiente').length}
          </p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Pendientes de validar</p>
        </article>
      </div>

      <form
        onSubmit={handleInference}
        className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">Probar inferencia en vivo (bustrack-ml)</h2>
          <button
            type="submit"
            disabled={inferring}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#cf1b1b] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#b51616] disabled:opacity-50"
          >
            {inferring ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Ejecutar inferencia
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <label className="text-[11px] text-neutral-400">
            Viaje ID
            <input
              value={viajeId}
              onChange={(e) => setViajeId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
          <label className="text-[11px] text-neutral-400">
            Ruta ID
            <input
              value={rutaId}
              onChange={(e) => setRutaId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
          <label className="text-[11px] text-neutral-400">
            AccelX (m/s²)
            <input
              value={accelX}
              onChange={(e) => setAccelX(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
          <label className="text-[11px] text-neutral-400">
            AccelY (m/s²)
            <input
              value={accelY}
              onChange={(e) => setAccelY(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
          <label className="text-[11px] text-neutral-400">
            AccelZ (m/s²)
            <input
              value={accelZ}
              onChange={(e) => setAccelZ(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-white"
            />
          </label>
        </div>

        {inferencia && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-100">
            <Activity className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>
              Clasificación: <strong>{inferencia.Clasificacion}</strong>
            </span>
            <span>
              Confianza: <strong>{(inferencia.Confianza * 100).toFixed(1)}%</strong>
            </span>
            <span>
              Severidad: <strong>{inferencia.Severidad}</strong>
            </span>
            <span className="text-neutral-300">
              ({inferencia.TotalMuestrasProcesadas} muestras · {inferencia.ProcesadoEnMs} ms)
            </span>
          </div>
        )}
      </form>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-bold text-white">Candidatos de parada</h2>
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar
          </button>
        </div>

        {candidatos.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-neutral-400">
            No hay candidatos de parada registrados todavía.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead className="text-[10px] uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-5 py-2.5">Nombre sugerido</th>
                  <th className="px-5 py-2.5">Municipio</th>
                  <th className="px-5 py-2.5">Coordenadas</th>
                  <th className="px-5 py-2.5">Confianza</th>
                  <th className="px-5 py-2.5">Estado</th>
                  <th className="px-5 py-2.5 text-right">Validación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-neutral-300">
                {candidatos.map((c) => (
                  <tr key={c.Id}>
                    <td className="px-5 py-3 font-semibold text-white">{c.NombreSugerido}</td>
                    <td className="px-5 py-3">{c.Municipio}</td>
                    <td className="px-5 py-3 font-mono text-[11px]">
                      {c.Latitud.toFixed(4)}, {c.Longitud.toFixed(4)}
                    </td>
                    <td className="px-5 py-3">{(c.Confianza * 100).toFixed(0)}%</td>
                    <td className="px-5 py-3">{c.Estado}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === c.Id || c.Estado === 'Aprobado'}
                          onClick={() => handleValidate(c, true)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-200 disabled:opacity-40"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Aprobar
                        </button>
                        <button
                          type="button"
                          disabled={busyId === c.Id || c.Estado === 'Rechazado'}
                          onClick={() => handleValidate(c, false)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] font-semibold text-rose-200 disabled:opacity-40"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                          Rechazar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
