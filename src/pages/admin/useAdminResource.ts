import { useCallback, useEffect, useState } from 'react';
import { AdminApiError } from '../../core/services/adminApi';
import type { AdminListResult } from '../../core/models/adminResources';
import type { ResourceConfig } from './adminResourceTypes';

export type ResourceStatus = 'loading' | 'success' | 'error';

export interface UseAdminResourceResult<T> {
  data: AdminListResult<T> | null;
  status: ResourceStatus;
  error: AdminApiError | null;
  page: number;
  pageSize: number;
  q: string;
  filters: Record<string, string>;
  setPage: (page: number) => void;
  setQ: (q: string) => void;
  setFilter: (name: string, value: string) => void;
  reload: () => void;
}

export function useAdminResource<T>(
  config: ResourceConfig<T>,
  token: string | undefined,
  pageSize = 10
): UseAdminResourceResult<T> {
  const [page, setPageState] = useState(1);
  const [q, setQState] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    (config.filters ?? []).forEach((filter) => {
      initial[filter.name] = filter.defaultValue ?? '';
    });
    return initial;
  });
  const [data, setData] = useState<AdminListResult<T> | null>(null);
  const [status, setStatus] = useState<ResourceStatus>('loading');
  const [error, setError] = useState<AdminApiError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const filtersKey = JSON.stringify(filters);

  useEffect(() => {
    let active = true;

    if (!token) {
      setStatus('error');
      setError(
        new AdminApiError('Unauthorized', 'No hay una sesión activa para consultar la API.', 401)
      );
      return () => {
        active = false;
      };
    }

    setStatus('loading');
    setError(null);

    config
      .load(token, { page, pageSize, q, filters })
      .then((result) => {
        if (!active) {
          return;
        }
        setData(result);
        setStatus('success');
      })
      .catch((cause: unknown) => {
        if (!active) {
          return;
        }
        setError(
          cause instanceof AdminApiError
            ? cause
            : new AdminApiError('Network', 'No se pudo contactar la API central.', 0)
        );
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [config, token, page, pageSize, q, filtersKey, reloadKey]);

  const setPage = useCallback((next: number) => {
    setPageState(Math.max(1, Math.trunc(next)));
  }, []);

  const setQ = useCallback((next: string) => {
    setQState(next);
    setPageState(1);
  }, []);

  const setFilter = useCallback((name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPageState(1);
  }, []);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { data, status, error, page, pageSize, q, filters, setPage, setQ, setFilter, reload };
}
