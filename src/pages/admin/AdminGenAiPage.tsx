import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import {
  AdminApiError,
  enviarRetroalimentacionIa,
  listRecomendacionesHistorial,
  solicitarRecomendacionIa,
} from '../../core/services/adminApi';
import type { RecomendacionItem } from '../../core/models/adminResources';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';

export const AdminGenAiPage: React.FC = () => {
  const section = getAdminSection('inteligencia-artificial');
  const { session } = useAuth();
  const token = session?.bearerValue;

  const [origen, setOrigen] = useState('Tula de Allende');
  const [destino, setDestino] = useState('UTTT');
  const [prioridad, setPrioridad] = useState('Rapidez');
  const [preguntaLibre, setPreguntaLibre] = useState('');
  const [sending, setSending] = useState(false);
  const [latest, setLatest] = useState<RecomendacionItem | null>(null);
  const [history, setHistory] = useState<RecomendacionItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    if (!token) {
      setLoadingHistory(false);
      return;
    }
    setLoadingHistory(true);
    try {
      const items = await listRecomendacionesHistorial(token);
      setHistory(items);
      if (!latest && items.length > 0) {
        setLatest(items[0]);
      }
    } catch (cause) {
      setError(
        cause instanceof AdminApiError
          ? cause.message
          : 'No se pudo cargar el historial de recomendaciones.'
      );
    } finally {
      setLoadingHistory(false);
    }
  }, [token, latest]);

  useEffect(() => {
    void loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || !origen.trim() || !destino.trim()) {
      setError('Origen y destino son obligatorios.');
      return;
    }
    setSending(true);
    setError(null);
    setFeedbackNotice(null);
    try {
      const res = await solicitarRecomendacionIa(token, {
        Origen: origen.trim(),
        Destino: destino.trim(),
        Prioridad: prioridad,
        PreguntaLibre: preguntaLibre.trim() || null,
      });
      setLatest(res);
      setHistory((prev) => [res, ...prev.filter((item) => item.Id !== res.Id)]);
    } catch (cause) {
      setError(
        cause instanceof AdminApiError
          ? cause.message
          : 'No se pudo generar la recomendación IA.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleVote = async (id: string, score: number) => {
    if (!token) {
      return;
    }
    setFeedbackNotice(null);
    try {
      await enviarRetroalimentacionIa(token, id, score);
      setHistory((prev) =>
        prev.map((item) => (item.Id === id ? { ...item, UtilidadPuntuacion: score } : item))
      );
      if (latest?.Id === id) {
        setLatest((prev) => (prev ? { ...prev, UtilidadPuntuacion: score } : prev));
      }
      setFeedbackNotice('Retroalimentación registrada en la API.');
    } catch {
      setError('No se pudo guardar la retroalimentación.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Inteligencia artificial'}
        description="Orquestador GenAI conectado a /api/v1/recomendaciones y microservicio bustrack-genai."
        icon={section?.icon ?? Sparkles}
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

      {feedbackNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
        >
          <h2 className="text-sm font-bold text-white">Probar recomendación grounded (GenAI)</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ia-origen" className="mb-1 block text-[11px] font-semibold text-neutral-300">
                Origen
              </label>
              <input
                id="ia-origen"
                value={origen}
                onChange={(e) => setOrigen(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white focus:border-[#cf1b1b]/60 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ia-destino" className="mb-1 block text-[11px] font-semibold text-neutral-300">
                Destino
              </label>
              <input
                id="ia-destino"
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white focus:border-[#cf1b1b]/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ia-prioridad" className="mb-1 block text-[11px] font-semibold text-neutral-300">
              Prioridad
            </label>
            <select
              id="ia-prioridad"
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white focus:border-[#cf1b1b]/60 focus:outline-none"
            >
              <option value="Rapidez">Rapidez</option>
              <option value="Costo">Menor costo</option>
              <option value="Comodidad">Comodidad</option>
            </select>
          </div>

          <div>
            <label htmlFor="ia-pregunta" className="mb-1 block text-[11px] font-semibold text-neutral-300">
              Pregunta libre (opcional)
            </label>
            <textarea
              id="ia-pregunta"
              rows={2}
              value={preguntaLibre}
              onChange={(e) => setPreguntaLibre(e.target.value)}
              placeholder="Ej. ¿Qué ruta me deja más cerca de la UTTT?"
              className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-[#cf1b1b]/60 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#cf1b1b] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#b51616] disabled:opacity-50"
          >
            {sending ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {sending ? 'Consultando GenAI…' : 'Consultar recomendación'}
          </button>
        </form>

        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-sm font-bold text-white">Última respuesta del motor IA</h2>
          {!latest ? (
            <p className="mt-4 text-xs text-neutral-400">
              Envía una consulta para verificar la respuesta del servicio GenAI.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  {latest.ModeloUsado}
                </span>
                {latest.RutaRecomendadaCodigo && (
                  <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-bold text-sky-300">
                    Ruta {latest.RutaRecomendadaCodigo} · {latest.RutaRecomendadaNombre}
                  </span>
                )}
              </div>
              <p className="rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-neutral-200">
                {latest.Explicacion}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-neutral-400">Evaluar utilidad:</span>
                <button
                  type="button"
                  onClick={() => handleVote(latest.Id, 5)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    latest.UtilidadPuntuacion === 5
                      ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 text-neutral-300 hover:bg-white/5'
                  }`}
                >
                  <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                  Útil
                </button>
                <button
                  type="button"
                  onClick={() => handleVote(latest.Id, 1)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    latest.UtilidadPuntuacion === 1
                      ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                      : 'border-white/10 text-neutral-300 hover:bg-white/5'
                  }`}
                >
                  <ThumbsDown className="h-3 w-3" aria-hidden="true" />
                  Mejorar
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-bold text-white">Historial reciente ({history.length})</h2>
          <button
            type="button"
            onClick={loadHistory}
            disabled={loadingHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingHistory ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar
          </button>
        </div>
        {history.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-neutral-400">
            No hay consultas registradas todavía.
          </p>
        ) : (
          <div className="divide-y divide-white/5">
            {history.slice(0, 10).map((item) => (
              <div key={item.Id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-white">
                    {item.Origen} → {item.Destino}{' '}
                    <span className="text-[10px] font-normal text-neutral-400">({item.Prioridad})</span>
                  </p>
                  <p className="text-[11px] text-neutral-400">{item.Explicacion}</p>
                </div>
                <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-neutral-300">
                  {item.ModeloUsado}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
