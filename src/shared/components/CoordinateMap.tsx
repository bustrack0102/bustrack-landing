import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ExternalLink, MapPin, Minus, Plus, RotateCcw } from 'lucide-react';
import type { MapPoint } from '../../pages/admin/adminResourceTypes';

interface CoordinateMapProps {
  title: string;
  description?: string;
  points: MapPoint[];
  emptyLabel?: string;
  routeMode?: boolean;
}

export const CoordinateMap: React.FC<CoordinateMapProps> = ({
  title,
  description,
  points,
  emptyLabel,
  routeMode = false,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusPoint, setFocusPoint] = useState(false);
  const [zoom, setZoom] = useState(14);
  const leafletContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markerMapRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const listItemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const boundsRef = useRef<L.LatLngBounds | null>(null);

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
    setFocusPoint(false);
  }, [validPoints]);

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

  const zoomIn = () => {
    if (routeMode && leafletMapRef.current) {
      leafletMapRef.current.zoomIn();
      return;
    }
    setZoom((current) => Math.min(18, current + 1));
  };
  const zoomOut = () => {
    if (routeMode && leafletMapRef.current) {
      leafletMapRef.current.zoomOut();
      return;
    }
    setZoom((current) => Math.max(9, current - 1));
  };
  const resetZoom = () => {
    if (routeMode && leafletMapRef.current && boundsRef.current) {
      setFocusPoint(false);
      leafletMapRef.current.fitBounds(boundsRef.current, { padding: [28, 28] });
      return;
    }
    setZoom(14);
  };

  useEffect(() => {
    if (!routeMode || validPoints.length === 0) return;
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;
    const container = leafletContainerRef.current;
    if (!container) return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const map = L.map(container, { zoomControl: false });
    leafletMapRef.current = map;
    markerMapRef.current.clear();

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const latLngs: L.LatLngExpression[] = validPoints.map((p) => [p.latitude, p.longitude]);
    if (latLngs.length >= 2) {
      L.polyline(latLngs, { color: '#ef4444', weight: 4, opacity: 0.9 }).addTo(map);
    }

    validPoints.forEach((point, index) => {
      const isFirst = index === 0;
      const isLast = index === validPoints.length - 1;
      const fillColor = isFirst ? '#10b981' : isLast ? '#cf1b1b' : '#38bdf8';
      const marker = L.circleMarker([point.latitude, point.longitude], {
        radius: isFirst || isLast ? 8 : 6,
        color: '#ffffff',
        weight: 2,
        fillColor,
        fillOpacity: 0.95,
      }).addTo(map);

      const popupEl = document.createElement('div');
      const strongEl = document.createElement('strong');
      strongEl.textContent = `${index + 1}. ${point.label}`;
      popupEl.appendChild(strongEl);
      popupEl.appendChild(document.createElement('br'));
      popupEl.appendChild(
        document.createTextNode(`${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`)
      );
      marker.bindPopup(popupEl);
      marker.on('click', () => {
        setSelectedId(point.id);
        setFocusPoint(true);
      });
      markerMapRef.current.set(point.id, marker);
    });

    const bounds = L.latLngBounds(latLngs);
    boundsRef.current = bounds;
    map.fitBounds(bounds, { padding: [28, 28] });

    return () => {
      map.remove();
      leafletMapRef.current = null;
      markerMapRef.current.clear();
    };
  }, [routeMode, validPoints]);

  useEffect(() => {
    if (!routeMode || !leafletMapRef.current) return;

    validPoints.forEach((point, index) => {
      const marker = markerMapRef.current.get(point.id);
      if (!marker) return;
      const isFirst = index === 0;
      const isLast = index === validPoints.length - 1;
      const isSelected = focusPoint && selected?.id === point.id;

      if (isSelected) {
        marker.setStyle({
          radius: 11,
          color: '#111827',
          weight: 3,
          fillColor: '#facc15',
          fillOpacity: 1,
        });
        marker.bringToFront();
      } else {
        marker.setStyle({
          radius: isFirst || isLast ? 8 : 6,
          color: '#ffffff',
          weight: 2,
          fillColor: isFirst ? '#10b981' : isLast ? '#cf1b1b' : '#38bdf8',
          fillOpacity: 0.95,
        });
      }
    });

    if (!focusPoint && boundsRef.current) {
      leafletMapRef.current.fitBounds(boundsRef.current, { padding: [28, 28] });
      return;
    }
    if (focusPoint && selected) {
      leafletMapRef.current.setView([selected.latitude, selected.longitude], 16, { animate: true });
      markerMapRef.current.get(selected.id)?.openPopup();
      const btn = listItemRefs.current.get(selected.id);
      if (btn && typeof btn.scrollIntoView === 'function') {
        btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [routeMode, focusPoint, selected, validPoints]);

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
  const isRouteView = routeMode && !focusPoint && validPoints.length >= 2;

  const sampledIntermediates = useMemo(() => {
    if (validPoints.length <= 2) return [];
    const middle = validPoints.slice(1, -1);
    if (middle.length <= 10) return middle;
    const step = (middle.length - 1) / 9;
    return Array.from({ length: 10 }, (_, idx) => middle[Math.round(idx * step)]);
  }, [validPoints]);

  const origin = validPoints[0];
  const destination = validPoints[validPoints.length - 1];
  const daddrStops = [...sampledIntermediates, destination]
    .map((p) => `${p.latitude.toFixed(6)},${p.longitude.toFixed(6)}`)
    .join('+to:');

  const embedUrl = isRouteView
    ? `https://maps.google.com/maps?saddr=${origin.latitude.toFixed(6)},${origin.longitude.toFixed(6)}&daddr=${daddrStops}&z=${zoom}&output=embed`
    : `https://maps.google.com/maps?q=${latFixed},${lonFixed}&z=${zoom}&output=embed`;

  const externalUrl = isRouteView
    ? `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude.toFixed(6)},${origin.longitude.toFixed(6)}&destination=${destination.latitude.toFixed(6)},${destination.longitude.toFixed(6)}${
        sampledIntermediates.length > 0
          ? `&waypoints=${sampledIntermediates
              .map((p) => `${p.latitude.toFixed(6)},${p.longitude.toFixed(6)}`)
              .join('|')}`
          : ''
      }`
    : `https://www.google.com/maps/search/?api=1&query=${latFixed},${lonFixed}`;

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
              {routeMode ? `Google Maps · Recorrido (${validPoints.length} paradas)` : `Google Maps · ${validPoints.length} ubicaciones`}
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
        <div className={routeMode ? 'relative h-80 bg-[#0b0e14] lg:col-span-2 lg:h-96' : 'relative h-72 bg-[#0b0e14] lg:col-span-2 lg:h-80'}>
          {routeMode ? (
            <div
              ref={leafletContainerRef}
              aria-label={`Mapa de recorrido: ${title}`}
              className="h-full w-full"
            />
          ) : (
            <iframe
              title={`Mapa de Google Maps: ${selected.label}`}
              src={embedUrl}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          )}
        </div>

        <div className="flex flex-col border-t border-white/10 bg-[#0d1016] lg:border-l lg:border-t-0">
          <div className="border-b border-white/10 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                {isRouteView ? 'Recorrido completo' : 'Ubicación seleccionada'}
              </p>
              {routeMode && focusPoint && validPoints.length >= 2 && (
                <button
                  type="button"
                  onClick={() => setFocusPoint(false)}
                  className="text-[10px] font-semibold text-sky-400 hover:text-sky-300"
                >
                  Ver recorrido completo
                </button>
              )}
            </div>
            <p className="mt-1 truncate text-xs font-bold text-white">
              {isRouteView ? `${origin.label} → ${destination.label}` : selected.label}
            </p>
            {!isRouteView && selected.detail && (
              <p className="truncate text-[11px] text-neutral-400">{selected.detail}</p>
            )}
            <p className="mt-1 font-mono text-[11px] text-rose-300">
              {isRouteView
                ? `${validPoints.length} paradas en orden`
                : `${latFixed}, ${lonFixed}`}
            </p>
          </div>

          <ul className={routeMode ? 'max-h-72 divide-y divide-white/5 overflow-y-auto lg:max-h-80' : 'max-h-56 divide-y divide-white/5 overflow-y-auto'}>
            {validPoints.map((point, index) => {
              const isSelected = !isRouteView && point.id === selected.id;
              const isFirst = index === 0;
              const isLast = index === validPoints.length - 1;
              const badgeColor = isFirst
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                : isLast
                  ? 'border-rose-400/60 bg-[#cf1b1b]/25 text-rose-200'
                  : 'border-sky-400/40 bg-sky-500/15 text-sky-300';
              return (
                <li key={point.id}>
                  <button
                    ref={(el) => {
                      if (el) listItemRefs.current.set(point.id, el);
                      else listItemRefs.current.delete(point.id);
                    }}
                    type="button"
                    onClick={() => {
                      setSelectedId(point.id);
                      if (routeMode) setFocusPoint(true);
                    }}
                    className={`flex w-full items-center justify-between gap-2.5 px-4 py-2.5 text-left transition ${
                      isSelected
                        ? 'border-l-4 border-amber-400 bg-[#cf1b1b]/25 text-white'
                        : 'text-neutral-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {routeMode && (
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${badgeColor}`}
                        >
                          {index + 1}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p
                            className={`truncate text-xs font-semibold ${
                              isSelected
                                ? 'text-amber-300 underline decoration-amber-400 underline-offset-4'
                                : 'text-white'
                            }`}
                          >
                            {point.label}
                          </p>
                          {routeMode && (isFirst || isLast) && (
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                isFirst
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-[#cf1b1b]/25 text-rose-200'
                              }`}
                            >
                              {isFirst ? 'Origen' : 'Destino'}
                            </span>
                          )}
                        </div>
                        {point.detail && (
                          <p className="truncate text-[10px] text-neutral-400">{point.detail}</p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-neutral-300">
                      {point.latitude.toFixed(4)}, {point.longitude.toFixed(4)}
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
