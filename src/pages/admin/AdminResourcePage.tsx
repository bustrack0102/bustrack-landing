import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import {
  AdminApiError,
  getRutaDetalle,
  listEmpresas,
  listMedios,
} from '../../core/services/adminApi';
import type { RutaDetalle } from '../../core/models/adminResources';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { useAdminResource } from './useAdminResource';
import { CoordinateMap } from '../../shared/components/CoordinateMap';
import {
  parseIntermediateStops,
  RouteBuilderMap,
  type IntermediateStopDraft,
} from '../../shared/components/RouteBuilderMap';
import type {
  FormFieldDef,
  FormValues,
  MapPoint,
  ResourceConfig,
} from './adminResourceTypes';

const PAGE_SIZE = 10;

interface ToastState {
  kind: 'success' | 'error';
  message: string;
}

function validateAll(
  fields: FormFieldDef[],
  values: FormValues,
  extra?: (values: FormValues) => Record<string, string>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const raw = values[field.name];
    if (field.required && !raw?.trim()) {
      errors[field.name] = `${field.label} es obligatorio.`;
      continue;
    }
    if (field.type === 'number' && raw !== undefined && raw.trim() !== '') {
      const parsed = Number(raw.replace(',', '.'));
      if (!Number.isFinite(parsed)) {
        errors[field.name] = `${field.label} debe ser un número válido.`;
      }
    }
  }
  if (extra) {
    Object.assign(errors, extra(values));
  }
  return errors;
}

interface ResourceFormModalProps {
  title: string;
  fields: FormFieldDef[];
  initialValues: FormValues;
  submitLabel: string;
  validate?: (values: FormValues) => Record<string, string>;
  enableRouteMapPicker?: boolean;
  onCancel: () => void;
  onSubmit: (values: FormValues) => Promise<void>;
}

const ResourceFormModal: React.FC<ResourceFormModalProps> = ({
  title,
  fields,
  initialValues,
  submitLabel,
  validate,
  enableRouteMapPicker = false,
  onCancel,
  onSubmit,
}) => {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const setField = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) {
        return prev;
      }
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateAll(fields, values, validate);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(values);
    } catch (cause) {
      setSubmitError(
        cause instanceof AdminApiError ? cause.message : 'No se pudo completar la operación.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="resource-form-title"
        className={`w-full rounded-2xl border border-white/10 bg-[#14171e] shadow-2xl ${
          enableRouteMapPicker ? 'max-w-6xl' : 'max-w-2xl'
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 id="resource-form-title" className="text-sm font-bold text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar formulario"
            className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className={enableRouteMapPicker ? 'px-5 py-4' : 'max-h-[70vh] overflow-y-auto px-5 py-4'}>
          {submitError && (
            <div role="alert" className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {submitError}
            </div>
          )}

          <div className={enableRouteMapPicker ? 'grid grid-cols-1 gap-5 lg:grid-cols-12' : ''}>
            {enableRouteMapPicker && (
              <div className="lg:col-span-6">
                <RouteBuilderMap
                  values={values}
                  onUpdateFields={(updates) => {
                    setValues((prev) => ({ ...prev, ...updates }));
                    setErrors((prev) => {
                      const next = { ...prev };
                      for (const key of Object.keys(updates)) {
                        delete next[key];
                      }
                      return next;
                    });
                  }}
                />
              </div>
            )}

            <div className={enableRouteMapPicker ? 'max-h-[64vh] overflow-y-auto pr-1 lg:col-span-6' : ''}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map((field) => {
              const value = values[field.name] ?? '';
              const isWide = field.type === 'textarea';
              return (
                <div key={field.name} className={isWide ? 'sm:col-span-2' : ''}>
                  <label
                    htmlFor={`field-${field.name}`}
                    className="mb-1 block text-[11px] font-semibold text-neutral-300"
                  >
                    {field.label}
                    {field.required && <span className="ml-0.5 text-rose-400">*</span>}
                  </label>

                  {field.type === 'textarea' && (
                    <textarea
                      id={`field-${field.name}`}
                      value={value}
                      rows={3}
                      placeholder={field.placeholder}
                      onChange={(event) => setField(field.name, event.target.value)}
                      aria-invalid={Boolean(errors[field.name])}
                      className="w-full rounded-lg border border-white/10 bg-[#0d0f12] px-3 py-2 text-xs text-neutral-100 placeholder-neutral-600 focus:border-[#cf1b1b]/50 focus:outline-none"
                    />
                  )}

                  {field.type === 'select' && (
                    <select
                      id={`field-${field.name}`}
                      value={value}
                      onChange={(event) => setField(field.name, event.target.value)}
                      aria-invalid={Boolean(errors[field.name])}
                      className="w-full rounded-lg border border-white/10 bg-[#0d0f12] px-3 py-2 text-xs text-neutral-100 focus:border-[#cf1b1b]/50 focus:outline-none"
                    >
                      <option value="">Selecciona…</option>
                      {(field.options ?? []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {field.type === 'checkbox' && (
                    <label className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0d0f12] px-3 py-2 text-xs text-neutral-200">
                      <input
                        id={`field-${field.name}`}
                        type="checkbox"
                        checked={value === 'true'}
                        onChange={(event) => setField(field.name, event.target.checked ? 'true' : 'false')}
                        className="h-3.5 w-3.5 accent-[#cf1b1b]"
                      />
                      {field.placeholder ?? 'Sí'}
                    </label>
                  )}

                  {field.type !== 'textarea' && field.type !== 'select' && field.type !== 'checkbox' && (
                    <input
                      id={`field-${field.name}`}
                      type={field.type}
                      value={value}
                      step={field.step}
                      placeholder={field.placeholder}
                      onChange={(event) => setField(field.name, event.target.value)}
                      aria-invalid={Boolean(errors[field.name])}
                      className="w-full rounded-lg border border-white/10 bg-[#0d0f12] px-3 py-2 text-xs text-neutral-100 placeholder-neutral-600 focus:border-[#cf1b1b]/50 focus:outline-none"
                    />
                  )}

                  {field.help && !errors[field.name] && (
                    <p className="mt-1 text-[10px] text-neutral-500">{field.help}</p>
                  )}
                  {errors[field.name] && (
                    <p className="mt-1 text-[10px] font-semibold text-rose-300">{errors[field.name]}</p>
                  )}
                </div>
              );
            })}
              </div>

              {enableRouteMapPicker && (() => {
                const extras = parseIntermediateStops(values.paradasIntermediasJson);
                const updateExtras = (next: IntermediateStopDraft[]) => {
                  setField('paradasIntermediasJson', JSON.stringify(next));
                };
                return (
                  <div className="mt-4 rounded-xl border border-white/10 bg-[#0d0f12] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-white">
                          Paradas intermedias ({extras.length})
                        </p>
                        <p className="text-[10px] text-neutral-400">
                          Agrega paradas en orden o haz clic en el mapa para trazarlas.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateExtras([
                            ...extras,
                            { nombre: '', latitud: '', longitud: '' },
                          ])
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:border-[#cf1b1b]/50 hover:bg-[#cf1b1b]/20"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        Agregar parada
                      </button>
                    </div>

                    {extras.length > 0 && (
                      <div className="mt-3 space-y-2.5">
                        {extras.map((stop, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-1 gap-2 rounded-lg border border-white/10 bg-[#14171e] p-2.5 sm:grid-cols-12"
                          >
                            <div className="sm:col-span-5">
                              <label className="mb-1 block text-[10px] font-semibold text-neutral-400">
                                Nombre parada #{idx + 1}
                              </label>
                              <input
                                type="text"
                                value={stop.nombre}
                                placeholder="Ej. Central Tula"
                                onChange={(e) => {
                                  const next = [...extras];
                                  next[idx] = { ...stop, nombre: e.target.value };
                                  updateExtras(next);
                                }}
                                className="w-full rounded-lg border border-white/10 bg-[#0d0f12] px-2.5 py-1.5 text-xs text-neutral-100 focus:border-[#cf1b1b]/50 focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <label className="mb-1 block text-[10px] font-semibold text-neutral-400">
                                Latitud
                              </label>
                              <input
                                type="number"
                                step="any"
                                value={stop.latitud}
                                placeholder="20.0521"
                                onChange={(e) => {
                                  const next = [...extras];
                                  next[idx] = { ...stop, latitud: e.target.value };
                                  updateExtras(next);
                                }}
                                className="w-full rounded-lg border border-white/10 bg-[#0d0f12] px-2.5 py-1.5 text-xs text-neutral-100 focus:border-[#cf1b1b]/50 focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <label className="mb-1 block text-[10px] font-semibold text-neutral-400">
                                Longitud
                              </label>
                              <input
                                type="number"
                                step="any"
                                value={stop.longitud}
                                placeholder="-99.3440"
                                onChange={(e) => {
                                  const next = [...extras];
                                  next[idx] = { ...stop, longitud: e.target.value };
                                  updateExtras(next);
                                }}
                                className="w-full rounded-lg border border-white/10 bg-[#0d0f12] px-2.5 py-1.5 text-xs text-neutral-100 focus:border-[#cf1b1b]/50 focus:outline-none"
                              />
                            </div>
                            <div className="flex items-end justify-end sm:col-span-1">
                              <button
                                type="button"
                                aria-label={`Quitar parada ${idx + 1}`}
                                onClick={() => updateExtras(extras.filter((_, i) => i !== idx))}
                                className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 transition hover:bg-rose-500/15"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {errors.paradasIntermediasJson && (
                      <p className="mt-2 text-[10px] font-semibold text-rose-300">
                        {errors.paradasIntermediasJson}
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#cf1b1b] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#b01616] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {submitting ? 'Guardando…' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm();
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : 'No se pudo completar la operación.');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#14171e] p-5 shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="confirm-title" className="text-sm font-bold text-white">
              {title}
            </h2>
            <p id="confirm-message" className="mt-1 text-xs leading-relaxed text-neutral-400">
              {message}
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:bg-white/5 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {submitting ? 'Procesando…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ToastProps {
  toast: ToastState;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const tone =
    toast.kind === 'success'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
      : 'border-rose-500/30 bg-rose-500/10 text-rose-200';

  return (
    <div
      role={toast.kind === 'success' ? 'status' : 'alert'}
      className={`fixed bottom-4 right-4 z-[70] flex max-w-sm items-start gap-2 rounded-xl border px-4 py-3 text-xs shadow-2xl ${tone}`}
    >
      {toast.kind === 'success' ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="leading-relaxed">{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar notificación"
        className="ml-1 rounded p-0.5 opacity-70 transition hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

export interface AdminResourcePageProps<T> {
  config: ResourceConfig<T>;
}

export function AdminResourcePage<T>({ config }: AdminResourcePageProps<T>): React.ReactElement {
  const { session } = useAuth();
  const token = session?.bearerValue;
  const resource = useAdminResource<T>(config, token, PAGE_SIZE);

  const [searchInput, setSearchInput] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [deletingItem, setDeletingItem] = useState<T | null>(null);
  const [rutaDetalle, setRutaDetalle] = useState<RutaDetalle | null>(null);
  const [rutaDetalleLoading, setRutaDetalleLoading] = useState(false);
  const [rutaDetalleError, setRutaDetalleError] = useState<string | null>(null);
  const [empresaOptions, setEmpresaOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [medioOptions, setMedioOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastClose = useCallback(() => setToast(null), []);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (config.key !== 'rutas' || !token) {
      return;
    }
    let active = true;
    Promise.allSettled([
      listEmpresas(token, { activo: true, pagina: 1, tamanoPagina: 100 }),
      listMedios(token),
    ]).then(([empRes, medRes]) => {
      if (!active) {
        return;
      }
      if (empRes.status === 'fulfilled') {
        setEmpresaOptions(
          empRes.value.items.map((e) => ({
            value: e.Id,
            label: `${e.Nombre} (${e.MunicipioBase})`,
          }))
        );
      }
      if (medRes.status === 'fulfilled') {
        setMedioOptions(
          medRes.value.map((m) => ({
            value: String(m.id),
            label: `${m.nombre} (#${m.id})`,
          }))
        );
      }
    });
    return () => {
      active = false;
    };
  }, [config.key, token]);

  const openRutaDetail = async (rutaId: string) => {
    if (!token) {
      return;
    }
    setRutaDetalle(null);
    setRutaDetalleError(null);
    setRutaDetalleLoading(true);
    try {
      const detail = await getRutaDetalle(token, rutaId);
      setRutaDetalle(detail);
    } catch (cause) {
      setRutaDetalleError(
        cause instanceof AdminApiError ? cause.message : 'No se pudo consultar el detalle de la ruta.'
      );
    } finally {
      setRutaDetalleLoading(false);
    }
  };

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => resource.setQ(searchInput), 300);
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const data = resource.data;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const from = total === 0 ? 0 : (resource.page - 1) * PAGE_SIZE + 1;
  const to = Math.min(resource.page * PAGE_SIZE, total);
  const canGoPrev = resource.page > 1 && resource.status !== 'loading';
  const canGoNext = resource.page < totalPages && resource.status !== 'loading';

  const emptyForm = useMemo<FormValues>(() => {
    if (config.createEmptyForm) {
      return config.createEmptyForm();
    }
    const values: FormValues = {};
    (config.fields ?? []).forEach((field) => {
      values[field.name] = field.defaultValue ?? (field.type === 'checkbox' ? 'false' : '');
    });
    return values;
  }, [config]);

  const openCreate = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const openEdit = (item: T) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = async (values: FormValues) => {
    if (editingItem) {
      if (!config.submitUpdate) {
        throw new AdminApiError('Validation', 'La edición no está disponible para este módulo.', 400);
      }
      await config.submitUpdate(token ?? '', editingItem, values);
      setToast({ kind: 'success', message: config.updateSuccessMessage ?? `${config.singular} actualizado.` });
    } else {
      if (!config.submitCreate) {
        throw new AdminApiError('Validation', 'La creación no está disponible para este módulo.', 400);
      }
      await config.submitCreate(token ?? '', values);
      setToast({ kind: 'success', message: config.createSuccessMessage ?? `${config.singular} creado.` });
    }
    closeForm();
    resource.reload();
  };

  const handleDelete = async () => {
    if (!deletingItem || !config.submitDelete) {
      return;
    }
    const item = deletingItem;
    await config.submitDelete(token ?? '', item);
    setToast({
      kind: 'success',
      message: config.deleteSuccessMessage
        ? config.deleteSuccessMessage(item)
        : `${config.singular} desactivado.`,
    });
    setDeletingItem(null);
    resource.reload();
  };

  const showActions = config.canEdit || config.canDelete;
  const fields = config.fields ?? [];
  const mapConfig = config.map;
  const mapPoints: MapPoint[] =
    mapConfig && data
      ? data.items
          .map((item) => mapConfig.pointsOf(item))
          .filter((point): point is MapPoint => point !== null)
      : [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={config.label}
        description={config.description}
        icon={config.icon}
        badge={<LiveDataBadge />}
      />

      {config.note && (
        <div role="note" className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs leading-relaxed text-sky-200">
          {config.note}
        </div>
      )}

      <section
        aria-label={`Listado de ${config.label}`}
        aria-busy={resource.status === 'loading'}
        className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-bold text-white">{config.label}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0d0f12] px-2.5 py-1.5">
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={config.searchPlaceholder ?? 'Buscar…'}
                aria-label={`Buscar en ${config.label}`}
                className="w-44 bg-transparent text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none"
              />
            </div>
            {(config.filters ?? []).map((filter) => (
              <select
                key={filter.name}
                value={resource.filters[filter.name] ?? ''}
                onChange={(event) => resource.setFilter(filter.name, event.target.value)}
                aria-label={filter.label}
                className="rounded-lg border border-white/10 bg-[#0d0f12] px-2.5 py-1.5 text-xs text-neutral-200 focus:outline-none"
              >
                <option value="">{filter.label}: todos</option>
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ))}
            <button
              type="button"
              onClick={resource.reload}
              disabled={resource.status === 'loading'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${resource.status === 'loading' ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Actualizar
            </button>
            {config.canCreate && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#cf1b1b] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#b01616]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Nuevo
              </button>
            )}
          </div>
        </div>

        {resource.status === 'loading' && (
          <div role="status" aria-live="polite" className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-white">Cargando {config.label.toLowerCase()}…</p>
            <p className="mt-1 text-xs text-neutral-400">Consultando la API central.</p>
          </div>
        )}

        {resource.status === 'error' && resource.error && (
          <div role="alert" className="m-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-rose-200">
                  No se pudieron cargar los {config.label.toLowerCase()}.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-rose-200/80">{resource.error.message}</p>
                <button
                  type="button"
                  onClick={resource.reload}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-100 transition hover:bg-rose-500/20"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reintentar
                </button>
              </div>
            </div>
          </div>
        )}

        {resource.status === 'success' && data && data.items.length === 0 && (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-white">Sin resultados.</p>
            <p className="mt-1 text-xs text-neutral-400">
              La API no devolvió {config.label.toLowerCase()} para los filtros seleccionados.
            </p>
          </div>
        )}

        {resource.status === 'success' && data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <caption className="sr-only">
                {config.label}, página {resource.page} de {totalPages}
              </caption>
              <thead className="text-[10px] uppercase tracking-wider text-neutral-500">
                <tr>
                  {config.columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={`whitespace-nowrap px-5 py-2.5 font-bold ${column.className ?? ''}`}
                    >
                      {column.header}
                    </th>
                  ))}
                  {showActions && (
                    <th scope="col" className="px-5 py-2.5 text-right font-bold">
                      Acciones
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.items.map((item) => (
                  <tr
                    key={config.idOf(item)}
                    onClick={config.key === 'rutas' ? () => openRutaDetail(config.idOf(item)) : undefined}
                    className={
                      config.key === 'rutas'
                        ? 'cursor-pointer text-neutral-300 transition hover:bg-white/[0.04]'
                        : 'text-neutral-300'
                    }
                  >
                    {config.columns.map((column) => (
                      <td key={column.key} className={`px-5 py-3 text-xs ${column.className ?? ''}`}>
                        {column.render(item)}
                      </td>
                    ))}
                    {showActions && (
                      <td className="px-5 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          {config.key === 'rutas' && (
                            <button
                              type="button"
                              onClick={() => openRutaDetail(config.idOf(item))}
                              aria-label={`Consultar ${config.labelOf(item)}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 px-2 py-1 text-[10px] font-semibold text-sky-300 transition hover:bg-sky-500/10"
                            >
                              <Eye className="h-3 w-3" aria-hidden="true" />
                              Detalle
                            </button>
                          )}
                          {config.canEdit && (
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              aria-label={`Editar ${config.labelOf(item)}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[10px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white"
                            >
                              <Pencil className="h-3 w-3" aria-hidden="true" />
                              Editar
                            </button>
                          )}
                          {config.canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeletingItem(item)}
                              aria-label={`Desactivar ${config.labelOf(item)}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2 py-1 text-[10px] font-semibold text-rose-300 transition hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              Eliminar
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3">
          <span className="text-[11px] text-neutral-500" aria-live="polite">
            {resource.status === 'success' ? `Mostrando ${from}–${to} de ${total}` : 'Sin datos para mostrar'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => resource.setPage(resource.page - 1)}
              disabled={!canGoPrev}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => resource.setPage(resource.page + 1)}
              disabled={!canGoNext}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Siguiente
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {mapConfig && resource.status === 'success' && data && (
        <CoordinateMap
          title={mapConfig.title}
          description={mapConfig.description}
          points={mapPoints}
        />
      )}

      {formOpen && (
        <ResourceFormModal
          title={editingItem ? `Editar ${config.singular}` : `Nuevo ${config.singular}`}
          fields={fields.map((field) => {
            if (config.key === 'rutas' && field.name === 'empresaId' && empresaOptions.length > 0) {
              return { ...field, type: 'select', options: empresaOptions };
            }
            if (config.key === 'rutas' && field.name === 'medioTransporteId' && medioOptions.length > 0) {
              return { ...field, type: 'select', options: medioOptions };
            }
            return field;
          })}
          initialValues={editingItem ? config.toForm?.(editingItem) ?? emptyForm : emptyForm}
          submitLabel={editingItem ? 'Guardar cambios' : 'Crear'}
          validate={config.validate}
          enableRouteMapPicker={config.key === 'rutas' && !editingItem}
          onCancel={closeForm}
          onSubmit={handleSubmit}
        />
      )}

      {(rutaDetalleLoading || rutaDetalle || rutaDetalleError) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detalle de ruta"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/10 bg-[#12151c] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  {rutaDetalle ? `${rutaDetalle.Codigo} · ${rutaDetalle.Nombre}` : 'Detalle de ruta'}
                </h3>
                {rutaDetalle && (
                  <p className="mt-1 text-xs text-neutral-400">
                    {rutaDetalle.Empresa?.Nombre ?? '—'} ·{' '}
                    {rutaDetalle.MedioTransporte?.Nombre ?? '—'}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setRutaDetalle(null);
                  setRutaDetalleError(null);
                }}
                aria-label="Cerrar detalle"
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {rutaDetalleLoading && (
              <p className="py-8 text-center text-xs text-neutral-300">Cargando detalle de ruta…</p>
            )}

            {rutaDetalleError && (
              <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                {rutaDetalleError}
              </p>
            )}

            {rutaDetalle && (
              <div className="mt-4 space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="text-[10px] uppercase text-neutral-500">Tarifa</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {rutaDetalle.Tarifas?.length > 0
                        ? `$${rutaDetalle.Tarifas[0].MontoMxn.toFixed(2)} MXN`
                        : 'Sin tarifa'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="text-[10px] uppercase text-neutral-500">Horario</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {rutaDetalle.Horarios?.length > 0
                        ? `${rutaDetalle.Horarios[0].HoraInicio} – ${rutaDetalle.Horarios[0].HoraFin}`
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="text-[10px] uppercase text-neutral-500">Duración / Distancia</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {rutaDetalle.TiempoTotalEstimadoMin ?? 0} min ·{' '}
                      {(rutaDetalle.DistanciaTotalKm ?? 0).toFixed(1)} km
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="text-[10px] uppercase text-neutral-500">Paradas</p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {rutaDetalle.ParadasEnOrden?.length ?? 0}
                    </p>
                  </div>
                </div>

                {(rutaDetalle.ParadasEnOrden?.length ?? 0) > 0 && (
                  <CoordinateMap
                    title="Recorrido en el mapa"
                    routeMode
                    points={rutaDetalle.ParadasEnOrden.map((p) => ({
                      id: p.ParadaId,
                      label: p.Nombre,
                      latitude: p.Latitud,
                      longitude: p.Longitud,
                    }))}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {deletingItem && (
        <ConfirmDialog
          title={`Desactivar ${config.singular}`}
          message={
            config.deleteWarning
              ? config.deleteWarning(deletingItem)
              : `¿Confirmas desactivar "${config.labelOf(deletingItem)}"? La operación se envía a la API central.`
          }
          confirmLabel="Eliminar"
          onCancel={() => setDeletingItem(null)}
          onConfirm={handleDelete}
        />
      )}

      {toast && <Toast toast={toast} onClose={toastClose} />}
    </div>
  );
}
