import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, Save, Settings } from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import {
  AdminApiError,
  getAdminConfiguracion,
  updateAdminConfiguracion,
} from '../../core/services/adminApi';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';
import { PROBE_INTERVAL_STORAGE_KEY } from './AdminServiceStatusPage';

export const AdminSettingsPage: React.FC = () => {
  const section = getAdminSection('configuracion');
  const { session } = useAuth();
  const token = session?.bearerValue;

  const [analitica, setAnalitica] = useState(true);
  const [mantenimiento, setMantenimiento] = useState(false);
  const [retencionDias, setRetencionDias] = useState(30);
  const [idioma, setIdioma] = useState('es-MX');
  const [intervaloSonda, setIntervaloSonda] = useState(60);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    getAdminConfiguracion(token)
      .then((cfg) => {
        if (!active) {
          return;
        }
        setAnalitica(cfg.AnaliticaConsentimiento);
        setMantenimiento(cfg.ModoMantenimiento);
        setRetencionDias(cfg.RetencionAuditoriaDias);
        setIdioma(cfg.IdiomaPanel);
        setIntervaloSonda(cfg.IntervaloSondaSegundos);
        try {
          window.localStorage.setItem(
            PROBE_INTERVAL_STORAGE_KEY,
            String(cfg.IntervaloSondaSegundos)
          );
        } catch {
          // Ignore storage error
        }
      })
      .catch((cause) => {
        if (active) {
          setError(
            cause instanceof AdminApiError
              ? cause.message
              : 'No se pudo cargar la configuración del panel.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) {
      return;
    }
    setSaving(true);
    setError(null);
    setSavedAt(null);
    try {
      const updated = await updateAdminConfiguracion(token, {
        AnaliticaConsentimiento: analitica,
        ModoMantenimiento: mantenimiento,
        RetencionAuditoriaDias: retencionDias,
        IdiomaPanel: idioma,
        IntervaloSondaSegundos: intervaloSonda,
      });
      setSavedAt(new Date(updated.ActualizadoEnUtc).toLocaleTimeString('es-MX'));
      try {
        window.localStorage.setItem(
          PROBE_INTERVAL_STORAGE_KEY,
          String(updated.IntervaloSondaSegundos)
        );
      } catch {
        // Ignore storage error
      }
    } catch (cause) {
      setError(
        cause instanceof AdminApiError
          ? cause.message
          : 'No se pudo guardar la configuración.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Configuración'}
        description="Preferencias operativas del panel administrativo persistidas en la API central (/api/v1/admin/configuracion)."
        icon={section?.icon ?? Settings}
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

      {savedAt && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>Configuración guardada correctamente ({savedAt}).</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
      >
        {loading ? (
          <p className="text-xs text-neutral-400">Cargando configuración…</p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <p className="text-sm font-bold text-white">Analítica y telemetría anónima</p>
                <p className="text-xs text-neutral-400">
                  Habilita la recolección agregada de uso sin rastreo personal invasivo.
                </p>
              </div>
              <input
                type="checkbox"
                checked={analitica}
                onChange={(e) => setAnalitica(e.target.checked)}
                aria-label="Analítica y telemetría anónima"
                className="h-4 w-4 accent-[#cf1b1b]"
              />
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <p className="text-sm font-bold text-white">Modo mantenimiento</p>
                <p className="text-xs text-neutral-400">
                  Marca el panel en ventana de mantenimiento programado.
                </p>
              </div>
              <input
                type="checkbox"
                checked={mantenimiento}
                onChange={(e) => setMantenimiento(e.target.checked)}
                aria-label="Modo mantenimiento"
                className="h-4 w-4 accent-[#cf1b1b]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="text-xs font-semibold text-neutral-300">
                Retención de auditoría (días)
                <input
                  type="number"
                  min={7}
                  max={365}
                  value={retencionDias}
                  onChange={(e) => setRetencionDias(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white"
                />
              </label>

              <label className="text-xs font-semibold text-neutral-300">
                Idioma del panel
                <select
                  value={idioma}
                  onChange={(e) => setIdioma(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white"
                >
                  <option value="es-MX">Español (México)</option>
                  <option value="en-US">English (US)</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-neutral-300">
                Frecuencia de sonda de servicios
                <select
                  value={intervaloSonda}
                  onChange={(e) => setIntervaloSonda(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white"
                >
                  <option value={30}>Cada 30 s</option>
                  <option value={60}>Cada 60 s (recomendado)</option>
                  <option value={120}>Cada 2 min</option>
                  <option value={300}>Cada 5 min</option>
                  <option value={0}>Solo manual</option>
                </select>
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#cf1b1b] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#b51616] disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {saving ? 'Guardando…' : 'Guardar configuración'}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};
