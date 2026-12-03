import React from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, RefreshCw, Users as UsersIcon } from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import { AdminPageHeader, LiveDataBadge } from './AdminPageHeader';
import { getAdminSection } from './adminSections';
import { useAdminUsuarios } from './useAdminUsuarios';

const PAGE_SIZE = 10;

function formatRegisteredAt(iso: string | null): string {
  if (!iso) {
    return '—';
  }
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) {
    return '—';
  }
  return new Date(parsed).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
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
  const { data, status, error, page, setPage, reload } = useAdminUsuarios(
    session?.bearerValue,
    PAGE_SIZE
  );

  const total = data?.TotalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const canGoPrev = page > 1 && status !== 'loading';
  const canGoNext = page < totalPages && status !== 'loading';

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section?.label ?? 'Usuarios'}
        description="Cuentas registradas en la API central de BusTrack. Consulta paginada de solo lectura."
        icon={section?.icon ?? UsersIcon}
        badge={<LiveDataBadge />}
      />

      <div
        role="note"
        className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs leading-relaxed text-sky-200"
      >
        <strong className="font-bold text-sky-100">Módulo conectado.</strong> Consulta real a{' '}
        <code className="rounded bg-black/30 px-1 py-0.5 text-[11px]">GET /api/v1/SDDUsuarios</code>{' '}
        con paginación del backend. Operaciones de escritura permanecen deshabilitadas en esta fase.
      </div>

      <section
        aria-label="Indicadores de usuarios"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-2xl font-extrabold tracking-tight text-white">{total}</p>
          <p className="mt-1 text-xs font-semibold text-neutral-300">Usuarios registrados</p>
          <p className="mt-0.5 text-[10px] text-emerald-300/80">TotalCount de la API</p>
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-4">
          <h2 className="text-sm font-bold text-white">Usuarios</h2>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300/80">
              API real
            </span>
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

        {status === 'success' && data && data.Items.length === 0 && (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-white">No hay usuarios registrados.</p>
            <p className="mt-1 text-xs text-neutral-400">La API no devolvió registros para esta página.</p>
          </div>
        )}

        {status === 'success' && data && data.Items.length > 0 && (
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
                  <th scope="col" className="whitespace-nowrap px-5 py-2.5 font-bold">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.Items.map((user) => (
                  <tr key={user.id} className="text-neutral-300">
                    <td className="px-5 py-3 font-medium text-white">{user.strNombreUsuario}</td>
                    <td className="px-5 py-3 text-xs text-neutral-400">{user.strCorreoElectronico}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${roleToneClass(user.strRol)}`}
                      >
                        {user.strRol}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-neutral-400">
                      {formatRegisteredAt(user.dteFechaRegistro)}
                    </td>
                  </tr>
                ))}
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
    </div>
  );
};
