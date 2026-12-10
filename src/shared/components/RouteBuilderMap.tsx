import React, { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, RotateCcw } from 'lucide-react';

export interface IntermediateStopDraft {
  nombre: string;
  latitud: string;
  longitud: string;
}

export function parseIntermediateStops(raw: string | undefined): IntermediateStopDraft[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      nombre: typeof item?.nombre === 'string' ? item.nombre : '',
      latitud: typeof item?.latitud === 'string' ? item.latitud : String(item?.latitud ?? ''),
      longitud: typeof item?.longitud === 'string' ? item.longitud : String(item?.longitud ?? ''),
    }));
  } catch {
    return [];
  }
}

interface RouteBuilderMapProps {
  values: Record<string, string>;
  onUpdateFields: (updates: Record<string, string>) => void;
}

interface ParsedPoint {
  label: string;
  lat: number;
  lon: number;
}

function parseCoord(raw: string | undefined, min: number, max: number): number | null {
  if (!raw || !raw.trim()) return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

export const RouteBuilderMap: React.FC<RouteBuilderMapProps> = ({ values, onUpdateFields }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const latestValuesRef = useRef(values);
  const latestUpdateRef = useRef(onUpdateFields);

  latestValuesRef.current = values;
  latestUpdateRef.current = onUpdateFields;

  const points = useMemo<ParsedPoint[]>(() => {
    const list: ParsedPoint[] = [];
    const oLat = parseCoord(values.origenLatitud, -90, 90);
    const oLon = parseCoord(values.origenLongitud, -180, 180);
    if (oLat !== null && oLon !== null) {
      list.push({ label: values.paradaOrigen?.trim() || 'Origen', lat: oLat, lon: oLon });
    }

    const extras = parseIntermediateStops(values.paradasIntermediasJson);
    extras.forEach((stop, idx) => {
      const lat = parseCoord(stop.latitud, -90, 90);
      const lon = parseCoord(stop.longitud, -180, 180);
      if (lat !== null && lon !== null) {
        list.push({ label: stop.nombre.trim() || `Parada ${idx + 2}`, lat, lon });
      }
    });

    const dLat = parseCoord(values.destinoLatitud, -90, 90);
    const dLon = parseCoord(values.destinoLongitud, -180, 180);
    if (dLat !== null && dLon !== null) {
      list.push({ label: values.paradaDestino?.trim() || 'Destino', lat: dLat, lon: dLon });
    }
    return list;
  }, [
    values.origenLatitud,
    values.origenLongitud,
    values.paradaOrigen,
    values.paradasIntermediasJson,
    values.destinoLatitud,
    values.destinoLongitud,
    values.paradaDestino,
  ]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return;
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, { center: [20.06, -99.34], zoom: 12 });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    layerGroupRef.current = group;

    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = e.latlng.lat.toFixed(6);
      const lon = e.latlng.lng.toFixed(6);
      const current = latestValuesRef.current;
      const update = latestUpdateRef.current;

      const hasOrigin =
        parseCoord(current.origenLatitud, -90, 90) !== null &&
        parseCoord(current.origenLongitud, -180, 180) !== null;
      const hasDest =
        parseCoord(current.destinoLatitud, -90, 90) !== null &&
        parseCoord(current.destinoLongitud, -180, 180) !== null;

      if (!hasOrigin) {
        update({
          origenLatitud: lat,
          origenLongitud: lon,
          ...(current.paradaOrigen?.trim() ? {} : { paradaOrigen: 'Parada origen' }),
        });
        return;
      }

      if (!hasDest) {
        update({
          destinoLatitud: lat,
          destinoLongitud: lon,
          ...(current.paradaDestino?.trim() ? {} : { paradaDestino: 'Parada destino' }),
        });
        return;
      }

      const extras = parseIntermediateStops(current.paradasIntermediasJson);
      const prevDestName = current.paradaDestino?.trim() || `Parada ${extras.length + 2}`;
      const nextExtras: IntermediateStopDraft[] = [
        ...extras,
        {
          nombre: prevDestName,
          latitud: current.destinoLatitud,
          longitud: current.destinoLongitud,
        },
      ];

      update({
        paradasIntermediasJson: JSON.stringify(nextExtras),
        destinoLatitud: lat,
        destinoLongitud: lon,
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();
    if (points.length === 0) return;

    const latLngs: L.LatLngExpression[] = points.map((p) => [p.lat, p.lon]);
    if (latLngs.length >= 2) {
      L.polyline(latLngs, { color: '#ef4444', weight: 4, opacity: 0.9 }).addTo(group);
    }

    points.forEach((point, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === points.length - 1 && points.length > 1;
      const fillColor = isFirst ? '#10b981' : isLast ? '#cf1b1b' : '#38bdf8';
      L.circleMarker([point.lat, point.lon], {
        radius: isFirst || isLast ? 8 : 6,
        color: '#ffffff',
        weight: 2,
        fillColor,
        fillOpacity: 0.95,
      })
        .bindTooltip(`${idx + 1}. ${point.label}`)
        .addTo(group);
    });

    if (points.length === 1) {
      map.panTo([points[0].lat, points[0].lon]);
    }
  }, [points]);

  const clearPoints = () => {
    onUpdateFields({
      origenLatitud: '',
      origenLongitud: '',
      destinoLatitud: '',
      destinoLongitud: '',
      paradasIntermediasJson: '[]',
    });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0d0f12]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-[11px] text-neutral-300">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
          <span>
            Vista previa en tiempo real · Haz clic en el mapa o edita los campos.
          </span>
        </div>
        <button
          type="button"
          onClick={clearPoints}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-neutral-300 transition hover:border-white/20 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Limpiar ({points.length})
        </button>
      </div>
      <div ref={containerRef} className="min-h-[380px] flex-1 cursor-crosshair bg-[#0b0e14]" />
    </div>
  );
};
