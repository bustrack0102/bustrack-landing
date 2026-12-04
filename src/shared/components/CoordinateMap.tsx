import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, MapPin, Minus, Plus, RotateCcw } from 'lucide-react';
import type { MapPoint } from '../../pages/admin/adminResourceTypes';

interface CoordinateMapProps {
  title: string;
  description?: string;
  points: MapPoint[];
  emptyLabel?: string;
}

export const CoordinateMap: React.FC<CoordinateMapProps> = ({
  title,
  description,
  points,
  emptyLabel,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(14);

  const validPoints = useMemo(
    () =>
      points.filter(
        (point) =>
          Number.isFinite(point.latitude) &&
          Number.isFinite(point.longitude) &&
          !(point.latitude === 0 && point.longitude === 0)
      ),
    [points]
  );

  useEffect(() => {
    if (validPoints.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !validPoints.some((p) => p.id === selectedId)) {
      setSelectedId(validPoints[0].id);
    }
  }, [validPoints, selectedId]);

  const selected =
    validPoints.find((point) => point.id === selectedId) ?? validPoints[0] ?? null;

  const zoomIn = () => setZoom((current) => Math.min(18, current + 1));
  const zoomOut = () => setZoom((current) => Math.max(9, current - 1));
  const resetZoom = () => setZoom(14);

  if (validPoints.length === 0 || !selected) {
    return (
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-rose-400" aria-hidden="true" />
          <h2 className="text-sm font-bold text-white">{title}</h2>
        </div>
        <p className="mt-2 text-xs text-neutral-400">
          {emptyLabel ?? 'No hay coordenadas válidas para mostrar en Google Maps.'}
        </p>
      </section>
    );
  }

  const latFixed = selected.latitude.toFixed(6);
  const lonFixed = selected.longitude.toFixed(6);
  const embedUrl = `https://maps.google.com/maps?q=${latFixed},${lonFixed}&z=${zoom}&output=embed`;
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${latFixed},${lonFixed}`;

  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-rose-400" aria-hidden="true" />
            <h2 className="text-sm font-bold text-white">{title}</h2>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              Google Maps · {validPoints.length} ubicaciones
            </span>
          </div>
          {description && <p className="mt-1 text-xs text-neutral-400">{description}</p>}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= 9}
            aria-label="Alejar mapa"
            className="rounded-lg border border-white/10 p-1.5 text-neutral-300 transition hover:border-white/20 hover:text-white disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="min-w-[44px] text-center text-[11px] font-semibold text-neutral-300">
            z{zoom}
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= 18}
            aria-label="Acercar mapa"
            className="rounded-lg border border-white/10 p-1.5 text-neutral-300 transition hover:border-white/20 hover:text-white disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            aria-label="Restablecer zoom"
            className="rounded-lg border border-white/10 p-1.5 text-neutral-300 transition hover:border-white/20 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-200 transition hover:border-[#cf1b1b]/40 hover:text-white"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Abrir en Google Maps
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3">
        <div className="relative h-72 bg-[#0b0e14] lg:col-span-2 lg:h-80">
          <iframe
            title={`Mapa de Google Maps: ${selected.label}`}
            src={embedUrl}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="flex flex-col border-t border-white/10 bg-[#0d1016] lg:border-l lg:border-t-0">
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Ubicación seleccionada
            </p>
            <p className="mt-1 truncate text-xs font-bold text-white">{selected.label}</p>
            {selected.detail && (
              <p className="truncate text-[11px] text-neutral-400">{selected.detail}</p>
            )}
            <p className="mt-1 font-mono text-[11px] text-rose-300">
              {latFixed}, {lonFixed}
            </p>
          </div>

          <ul className="max-h-56 divide-y divide-white/5 overflow-y-auto">
            {validPoints.map((point) => {
              const isSelected = point.id === selected.id;
              return (
                <li key={point.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(point.id)}
                    className={`flex w-full items-start justify-between gap-2 px-4 py-2.5 text-left transition ${
                      isSelected
                        ? 'bg-[#cf1b1b]/15 text-white'
                        : 'text-neutral-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{point.label}</p>
                      {point.detail && (
                        <p className="truncate text-[10px] text-neutral-500">{point.detail}</p>
                      )}
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                      {point.latitude.toFixed(3)}, {point.longitude.toFixed(3)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
