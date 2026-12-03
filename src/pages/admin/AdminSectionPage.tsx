import React from 'react';
import { AdminPageHeader } from './AdminPageHeader';
import { DEMO_NOTICE, getAdminSection } from './adminSections';

interface AdminSectionPageProps {
  sectionKey: string;
}

function statusToneClass(value: string): string {
  const normalized = value.toLowerCase();
  const positive = ['activa', 'activo', 'publicada', 'validada', 'vigente', 'aprobada', 'correcto', 'operativo'];
  const warning = ['revisión', 'pendiente', 'borrador', 'mantenimiento', 'degradado', 'simulado'];
  const negative = ['inactivo', 'rechazado', 'error', 'fallido'];

  if (positive.some((token) => normalized.includes(token))) {
    return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
  }
  if (warning.some((token) => normalized.includes(token))) {
    return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
  }
  if (negative.some((token) => normalized.includes(token))) {
    return 'border-rose-500/30 bg-rose-500/10 text-rose-300';
  }
  return 'border-neutral-700 bg-neutral-800/80 text-neutral-300';
}

export const AdminSectionPage: React.FC<AdminSectionPageProps> = ({ sectionKey }) => {
  const section = getAdminSection(sectionKey);

  if (!section) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <p className="text-sm font-semibold text-white">Sección no disponible</p>
        <p className="mt-1 text-xs text-neutral-400">La sección solicitada no existe en el panel.</p>
      </div>
    );
  }

  const hasStats = Boolean(section.stats && section.stats.length > 0);
  const hasTable = Boolean(section.columns && section.rows);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={section.label}
        description={section.description}
        icon={section.icon}
      />

      <div
        role="note"
        className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200"
      >
        <strong className="font-bold text-amber-100">Contenido de demostración.</strong>{' '}
        {section.notice ?? DEMO_NOTICE}
      </div>

      {hasStats && (
        <section aria-label="Indicadores de ejemplo" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(section.stats ?? []).map((stat) => (
            <article
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <p className="text-2xl font-extrabold tracking-tight text-white">{stat.value}</p>
              <p className="mt-1 text-xs font-semibold text-neutral-300">{stat.label}</p>
              {stat.hint && <p className="mt-0.5 text-[10px] text-neutral-500">{stat.hint}</p>}
            </article>
          ))}
        </section>
      )}

      {section.kind === 'table' && hasTable && (
        <section
          aria-label={`${section.label}, tabla de ejemplo`}
          className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-4">
            <h2 className="text-sm font-bold text-white">{section.label}</h2>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-amber-500/20 bg-amber-500/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300/80">
                Datos ficticios
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <caption className="sr-only">
                Registros ficticios de ejemplo para la sección {section.label}
              </caption>
              <thead className="text-[10px] uppercase tracking-wider text-neutral-500">
                <tr>
                  {(section.columns ?? []).map((column) => (
                    <th key={column} scope="col" className="whitespace-nowrap px-5 py-2.5 font-bold">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(section.rows ?? []).map((row, rowIndex) => (
                  <tr key={`${section.key}-row-${rowIndex}`} className="text-neutral-300">
                    {row.map((cell, cellIndex) => {
                      const isLast = cellIndex === row.length - 1;
                      return (
                        <td
                          key={`${section.key}-cell-${rowIndex}-${cellIndex}`}
                          className={`px-5 py-3 ${
                            cellIndex === 0 ? 'font-medium text-white' : 'text-xs text-neutral-400'
                          }`}
                        >
                          {isLast ? (
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusToneClass(cell)}`}
                            >
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-white/10 px-5 py-3">
            <span className="text-[10px] text-neutral-500">
              Acciones de creación, edición y eliminación deshabilitadas en esta fase de diseño.
            </span>
          </div>
        </section>
      )}

      {section.kind === 'cards' && (
        <section aria-label={`${section.label}, tarjetas de ejemplo`} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(section.cards ?? []).map((card) => (
            <article
              key={card.title}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-sm font-bold text-white">{card.title}</h2>
                {card.meta && (
                  <span className="shrink-0 rounded-full border border-amber-500/20 bg-amber-500/5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300/80">
                    {card.meta}
                  </span>
                )}
              </div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-neutral-400">{card.description}</p>
              <button
                type="button"
                disabled
                className="mt-4 inline-flex cursor-not-allowed items-center justify-center rounded-lg border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-500"
              >
                Disponible en una fase posterior
              </button>
            </article>
          ))}
        </section>
      )}

      {section.kind === 'settings' && (
        <section
          aria-label={`${section.label}, configuración de ejemplo`}
          className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
        >
          <ul className="divide-y divide-white/5">
            {(section.settings ?? []).map((setting) => (
              <li key={setting.label} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{setting.label}</p>
                  <p className="mt-0.5 text-xs text-neutral-400">{setting.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-lg border border-white/10 bg-[#0d0f12] px-3 py-1.5 text-[11px] font-semibold text-neutral-300">
                    {setting.value}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-9 items-center rounded-full border border-white/10 bg-neutral-800 px-0.5"
                  >
                    <span className="h-4 w-4 rounded-full bg-neutral-500" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-white/10 px-5 py-3">
            <span className="text-[10px] text-neutral-500">
              Controles deshabilitados: no guardan cambios ni consultan la API en esta fase.
            </span>
          </div>
        </section>
      )}
    </div>
  );
};
