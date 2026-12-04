import React, { useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  Users as UsersIcon,
} from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import type { UsuarioAdminItem } from '../../core/models/adminResources';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';
import { useAdminUsuarios } from './useAdminUsuarios';

const PAGE_SIZE = 10;

function formatLastAccess(iso: string | null): string {
  if (!iso) {
    return 'Sin accesos';
  }
  const parsed = Date.parse(iso);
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

function roleToneClass(role: string): string {
  return role === 'Admin'
    ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
    : 'border-sky-500/30 bg-sky-500/10 text-sky-300';
}

export const AdminUsuariosPage: React.FC = () => {
  const section = getAdminSection('usuarios');
  const { session } = useAuth();
  const {
    data,
    status,
    error,
    page,
    setPage,
    search,
    setSearch,
    rolFilter,
    setRolFilter,
    activoFilter,
    setActivoFilter,
    busyUserId,
    actionError,
    toggleEstado,
    removeUsuario,
    reload,
  } = useAdminUsuarios(session?.bearerValue, PAGE_SIZE);

  const [pendingDelete, setPendingDelete] = useState<UsuarioAdminItem | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const total = data?.totalRegistros ?? 0;
  const totalPages = Math.max(1, data?.totalPaginas ?? 1);
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const canGoPrev = page > 1 && status !== 'loading';
  const canGoNext = page < totalPages && status !== 'loading';

  const handleToggleEstado = async (user: UsuarioAdminItem) => {
    setFeedback(null);
    const ok = await toggleEstado(user.id, !user.activo);
    if (ok) {
      setFeedback(
        !user.activo
          ? `Cuenta "${user.correo}" habilitada nuevamente.`
          : `Cuenta "${user.correo}" inhabilitada.`
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) {
      return;
    }
    const target = pendingDelete;
    setFeedback(null);
    const ok = await removeUsuario(target.id);
    setPendingDelete(null);
    if (ok) {
      setFeedback(`Cuenta "${target.correo}" eliminada permanentemente.`);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Usuarios'}
        description="Cuentas registradas en la API central de BusTrack. Permite consultar, inhabilitar/habilitar y eliminar cuentas."
        icon={section?.icon ?? UsersIcon}
        badge={<LiveDataBadge />}
      />

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      <section
        aria-label="Indicadores de usuarios"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold tracking-tight text-white">{total}</p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Usuarios registrados</p>
          <p className="mt-0.5 text-[10px] text-emerald-300/80">GET /api/v1/usuarios</p>
        </article>
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold tracking-tight text-white">
            {status === 'success' ? `${page} / ${totalPages}` : '—'}
          </p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Página</p>
          <p className="mt-0.5 text-[10px] text-neutral-500">Tamaño de página: {PAGE_SIZE}</p>
        </article>
      </section>

      <section
        aria-label="Listado de usuarios de la API"
        aria-busy={status === 'loading'}
        className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-bold text-white">Usuarios</h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar nombre o correo…"
                aria-label="Buscar usuarios"
                className="rounded-lg border border-white/10 bg-black/30 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-neutral-500 focus:border-[#cf1b1b]/60 focus:outline-none"
              />
            </div>

            <select
              value={rolFilter}
              onChange={(event) => setRolFilter(event.target.value)}
              aria-label="Filtrar por rol"
              className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-neutral-200 focus:border-[#cf1b1b]/60 focus:outline-none"
            >
              <option value="">Todos los roles</option>
              <option value="Admin">Admin</option>
              <option value="Usuario">Usuario</option>
            </select>

            <select
              value={activoFilter}
              onChange={(event) => setActivoFilter(event.target.value)}
              aria-label="Filtrar por estado"
              className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-neutral-200 focus:border-[#cf1b1b]/60 focus:outline-none"
            >
              <option value="">Todos los estados</option>
              <option value="true">Activos</option>
              <option value="false">Inhabilitados</option>
            </select>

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
        </div>

        {status === 'loading' && (
          <div role="status" aria-live="polite" className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-white">Cargando usuarios…</p>
            <p className="mt-1 text-xs text-neutral-400">Consultando la API central.</p>
          </div>
        )}

        {status === 'error' && error && (
          <div role="alert" className="m-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-rose-200">No se pudieron cargar los usuarios.</p>
                <p className="mt-1 text-xs leading-relaxed text-rose-200/80">{error.message}</p>
                <button
                  type="button"
                  onClick={reload}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-100 transition hover:bg-rose-500/20"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reintentar
                </button>
              </div>
            </div>
          </div>
        )}

        {status === 'success' && data && data.items.length === 0 && (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-white">No hay usuarios que coincidan.</p>
            <p className="mt-1 text-xs text-neutral-400">Ajusta los filtros o intenta recargar.</p>
          </div>
        )}

        {status === 'success' && data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <caption className="sr-only">
                Usuarios registrados en la API central, página {page} de {totalPages}
              </caption>
              <thead className="text-[10px] uppercase tracking-wider text-neutral-500">
                <tr>
                  <th scope="col" className="whitespace-nowrap px-5 py-2.5 font-bold">Usuario</th>
                  <th scope="col" className="whitespace-nowrap px-5 py-2.5 font-bold">Correo</th>
                  <th scope="col" className="whitespace-nowrap px-5 py-2.5 font-bold">Rol</th>
                  <th scope="col" className="whitespace-nowrap px-5 py-2.5 font-bold">Estado</th>
                  <th scope="col" className="whitespace-nowrap px-5 py-2.5 font-bold">Último acceso</th>
                  <th scope="col" className="whitespace-nowrap px-5 py-2.5 text-right font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.items.map((user) => {
                  const isBusy = busyUserId === user.id;
                  const isSelf =
                    session?.userName &&
                    user.correo.toLowerCase() === session.userName.toLowerCase();
                  return (
                    <tr key={user.id} className="text-neutral-300">
                      <td className="px-5 py-3 font-medium text-white">{user.nombreCompleto}</td>
                      <td className="px-5 py-3 text-xs text-neutral-400">{user.correo}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${roleToneClass(user.rol)}`}
                        >
                          {user.rol}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            user.activo
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                          }`}
                        >
                          {user.activo ? 'Activo' : 'Inhabilitado'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-neutral-400">
                        {formatLastAccess(user.ultimoAcceso)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy || Boolean(isSelf)}
                            onClick={() => handleToggleEstado(user)}
                            title={
                              isSelf
                                ? 'No puedes inhabilitar tu propia cuenta'
                                : user.activo
                                  ? 'Inhabilitar cuenta'
                                  : 'Habilitar cuenta'
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              user.activo
                                ? 'border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
                            }`}
                          >
                            {user.activo ? (
                              <>
                                <Ban className="h-3 w-3" aria-hidden="true" />
                                Inhabilitar
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3 w-3" aria-hidden="true" />
                                Habilitar
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy || Boolean(isSelf)}
                            onClick={() => setPendingDelete(user)}
                            title={
                              isSelf
                                ? 'No puedes borrar tu propia cuenta'
                                : 'Borrar cuenta permanentemente'
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            Borrar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3">
          <span className="text-[11px] text-neutral-500" aria-live="polite">
            {status === 'success' ? `Mostrando ${from}–${to} de ${total}` : 'Sin datos para mostrar'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={!canGoPrev}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={!canGoNext}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Siguiente
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#12151c] p-6 shadow-2xl">
            <h3 id="delete-user-title" className="text-base font-bold text-white">
              Eliminar cuenta permanentemente
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-300">
              ¿Seguro que deseas borrar la cuenta{' '}
              <strong className="text-white">{pendingDelete.correo}</strong>? Se revocarán sus
              sesiones activas y se eliminará de la base de datos.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-neutral-300 transition hover:bg-white/5"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={busyUserId === pendingDelete.id}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500 disabled:opacity-50"
              >
                Confirmar borrado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
