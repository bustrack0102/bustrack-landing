import { useCallback, useEffect, useState } from 'react';
import {
  getCalificacionesResumen,
  getDestinoCategorias,
  getEstadoActualizacion,
  listHorarios,
  listImportaciones,
  listMedios,
  listTarifas,
  listUsuariosAdmin,
  probeApiCore,
  probeApiHealth,
  probeApiReadiness,
} from '../../core/services/adminApi';
import type {
  CalificacionResumenWire,
  DestinoCategoriaCount,
  EstadoActualizacion,
  ImportacionItem,
  TarifaItem,
} from '../../core/models/adminResources';
import type { ServiceProbe } from '../../core/models/admin';

export interface DashboardMetrics {
  estado: EstadoActualizacion | null;
  medios: number | null;
  horarios: number | null;
  tarifas: TarifaItem[] | null;
  usuariosTotal: number | null;
  resumen: CalificacionResumenWire | null;
  categorias: DestinoCategoriaCount[] | null;
  importaciones: ImportacionItem[] | null;
  services: ServiceProbe[];
}

export type DashboardStatus = 'loading' | 'ready' | 'error';

export interface UseAdminDashboardResult {
  metrics: DashboardMetrics;
  status: DashboardStatus;
  error: string | null;
  failedSections: string[];
  reload: () => void;
}

const EMPTY_METRICS: DashboardMetrics = {
  estado: null,
  medios: null,
  horarios: null,
  tarifas: null,
  usuariosTotal: null,
  resumen: null,
  categorias: null,
  importaciones: null,
  services: [],
};

function pick<T>(
  result: PromiseSettledResult<T>,
  failed: string[],
  label: string
): T | null {
  if (result.status === 'fulfilled') {
    return result.value;
  }
  failed.push(label);
  return null;
}

function sortByExecutedDesc(items: ImportacionItem[]): ImportacionItem[] {
  return [...items].sort((a, b) => Date.parse(b.EjecutadoEnUtc) - Date.parse(a.EjecutadoEnUtc));
}

export function useAdminDashboard(token: string | undefined): UseAdminDashboardResult {
  const [metrics, setMetrics] = useState<DashboardMetrics>(EMPTY_METRICS);
  const [status, setStatus] = useState<DashboardStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [failedSections, setFailedSections] = useState<string[]>([]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    if (!token) {
      setStatus('error');
      setError('No hay una sesión activa para consultar la API central.');
      setFailedSections([]);
      return () => {
        active = false;
      };
    }

    setStatus('loading');
    setError(null);

    const dataPromise = Promise.allSettled([
      getEstadoActualizacion(token),
      listMedios(token),
      listHorarios(token),
      listTarifas(token, { soloVigentes: false }),
      listUsuariosAdmin(token, { pagina: 1, tamanoPagina: 1 }),
      getCalificacionesResumen(token),
      getDestinoCategorias(token),
      listImportaciones(token),
    ]);

    const probesPromise = Promise.all([probeApiCore(), probeApiReadiness(), probeApiHealth()]);

    Promise.all([dataPromise, probesPromise])
      .then(([data, services]) => {
        if (!active) {
          return;
        }
        const failed: string[] = [];
        const estado = pick(data[0], failed, 'Catálogo');
        const medios = pick(data[1], failed, 'Medios de transporte');
        const horarios = pick(data[2], failed, 'Horarios');
        const tarifas = pick(data[3], failed, 'Tarifas');
        const usuarios = pick(data[4], failed, 'Usuarios');
        const resumen = pick(data[5], failed, 'Valoraciones');
        const categorias = pick(data[6], failed, 'Categorías de destinos');
        const importaciones = pick(data[7], failed, 'Importaciones');

        setMetrics({
          estado,
          medios: medios ? medios.length : null,
          horarios: horarios ? horarios.length : null,
          tarifas,
          usuariosTotal: usuarios ? usuarios.totalRegistros : null,
          resumen,
          categorias,
          importaciones: importaciones ? sortByExecutedDesc(importaciones) : null,
          services,
        });
        setFailedSections(failed);
        setStatus('ready');
      })
      .catch(() => {
        if (!active) {
          return;
        }
        setStatus('error');
        setError('No se pudo consultar la API central.');
      });

    return () => {
      active = false;
    };
  }, [token, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { metrics, status, error, failedSections, reload };
}
