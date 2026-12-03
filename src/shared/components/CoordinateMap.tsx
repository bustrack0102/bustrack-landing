import React, { useMemo, useRef, useState } from 'react';
import { MapPin, Minus, Plus, RotateCcw } from 'lucide-react';
import type { MapPoint } from '../../pages/admin/adminResourceTypes';

const SIZE = 100;
const ZOOM_LEVELS = [1, 2, 4, 8];

interface CoordinateMapProps {
  title: string;
  description?: string;
  points: MapPoint[];
  emptyLabel?: string;
}

interface Bounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

function computeBounds(points: MapPoint[]): Bounds {
  const lats = points.map((point) => point.latitude);
  const lons = points.map((point) => point.longitude);
  let minLat = Math.min(...lats);
  let maxLat = Math.max(...lats);
  let minLon = Math.min(...lons);
  let maxLon = Math.max(...lons);

  if (maxLat - minLat < 1e-6) {
    minLat -= 0.01;
    maxLat += 0.01;
  }
  if (maxLon - minLon < 1e-6) {
    minLon -= 0.01;
    maxLon += 0.01;
  }

  const latPad = (maxLat - minLat) * 0.08;
  const lonPad = (maxLon - minLon) * 0.08;
  return {
    minLat: minLat - latPad,
    maxLat: maxLat + latPad,
    minLon: minLon - lonPad,
    maxLon: maxLon + lonPad,
  };
}

function project(point: MapPoint, bounds: Bounds): { x: number; y: number } {
  const x = ((point.longitude - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * SIZE;
  const y = SIZE - ((point.latitude - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * SIZE;
  return { x, y };
}

export const CoordinateMap: React.FC<CoordinateMapProps> = ({
  title,
  description,
  points,
  emptyLabel,
}) => {
  const validPoints = useMemo(
    () =>
      points.filter(
        (point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude)
      ),
    [points]
  );
  const bounds = useMemo(() => computeBounds(validPoints), [validPoints]);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dragRef = useRef<{ x: number; y: number; pan: { x: number; y: number } } | null>(null);

  const zoom = ZOOM_LEVELS[zoomIndex];
  const selected = validPoints.find((point) => point.id === selectedId) ?? null;

  const zoomBy = (direction: 1 | -1) => {
    setZoomIndex((current) =>
      Math.min(ZOOM_LEVELS.length - 1, Math.max(0, current + direction))
    );
  };

  const resetView = () => {
    setZoomIndex(0);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    dragRef.current = { x: event.clientX, y: event.clientY, pan };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = ((event.clientX - drag.x) * SIZE) / Math.max(1, rect.width);
    const dy = ((event.clientY - drag.y) * SIZE) / Math.max(1, rect.height);
    setPan({ x: drag.pan.x + dx, y: drag.pan.y + dy });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <MapPin className="h-4 w-4 text-rose-400" aria-hidden="true" />
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-400">
            {description ?? 'Plano de coordenadas (latitud/longitud) de los registros mostrados.'}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => zoomBy(-1)}
            disabled={zoomIndex === 0}
            aria-label="Alejar mapa"
            className="rounded-lg border border-white/10 p-1.5 text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1)}
            disabled={zoomIndex === ZOOM_LEVELS.length - 1}
            aria-label="Acercar mapa"
            className="rounded-lg border border-white/10 p-1.5 text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={resetView}
            aria-label="Restablecer vista del mapa"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1.5 text-[10px] font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {validPoints.length === 0 ? (
        <p className="px-5 py-8 text-center text-xs text-neutral-400">
          {emptyLabel ?? 'No hay coordenadas válidas para los registros de esta página.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-0 lg:grid-cols-[1fr_16rem]">
          <div className="relative">
            <svg
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              role="img"
              aria-label={`${title}: ${validPoints.length} marcadores`}
              className="h-72 w-full cursor-grab touch-none bg-[#0a0c10] active:cursor-grabbing sm:h-80"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerLeave={endDrag}
            >
              <rect x="0" y="0" width={SIZE} height={SIZE} fill="#0a0c10" />
              {[25, 50, 75].map((line) => (
                <g key={line} stroke="rgba(255,255,255,0.06)" strokeWidth="0.3">
                  <line x1={line} y1="0" x2={line} y2={SIZE} />
                  <line x1="0" y1={line} x2={SIZE} y2={line} />
                </g>
              ))}
              <g
                transform={`translate(${pan.x} ${pan.y}) translate(50 50) scale(${zoom}) translate(-50 -50)`}
              >
                {validPoints.map((point) => {
                  const { x, y } = project(point, bounds);
                  const isSelected = point.id === selectedId;
                  return (
                    <circle
                      key={point.id}
                      cx={x}
                      cy={y}
                      r={isSelected ? 2.4 / zoom : 1.6 / zoom}
                      fill={isSelected ? '#fde68a' : '#cf1b1b'}
                      stroke="#fff"
                      strokeWidth={0.35 / zoom}
                      className="cursor-pointer"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedId(point.id);
                      }}
                    >
                      <title>{point.label}</title>
                    </circle>
                  );
                })}
              </g>
            </svg>
            <p className="pointer-events-none absolute bottom-2 left-3 text-[10px] text-neutral-500">
              Arrastra para mover · usa +/− para acercar
            </p>
          </div>

          <div className="border-t border-white/10 lg:border-l lg:border-t-0">
            <p className="border-b border-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Marcadores ({validPoints.length})
            </p>
            <ul className="max-h-60 overflow-y-auto p-2 lg:max-h-80">
              {validPoints.map((point) => {
                const isSelected = point.id === selectedId;
                return (
                  <li key={point.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(point.id)}
                      className={`w-full rounded-lg px-2 py-1.5 text-left text-[11px] transition ${
                        isSelected
                          ? 'bg-[#cf1b1b]/15 text-white ring-1 ring-inset ring-[#cf1b1b]/40'
                          : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="block truncate font-semibold">{point.label}</span>
                      {point.detail && (
                        <span className="block truncate text-[10px] text-neutral-500">
                          {point.detail}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      <p aria-live="polite" className="border-t border-white/10 px-5 py-3 text-[11px] text-neutral-400">
        {selected
          ? `${selected.label} · ${selected.latitude.toFixed(5)}, ${selected.longitude.toFixed(5)}${
              selected.detail ? ` · ${selected.detail}` : ''
            }`
          : 'Selecciona un marcador para ver su detalle.'}
      </p>
    </section>
  );
};
