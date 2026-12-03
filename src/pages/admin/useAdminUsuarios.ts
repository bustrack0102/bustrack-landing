import { useCallback, useEffect, useState } from 'react';
import { AdminApiError, listUsuarios } from '../../core/services/adminApi';
import type { PagedResult, SddUsuario } from '../../core/models/admin';

export type AdminUsuariosStatus = 'loading' | 'success' | 'error';

export interface UseAdminUsuariosResult {
  data: PagedResult<SddUsuario> | null;
  status: AdminUsuariosStatus;
  error: AdminApiError | null;
  page: number;
  setPage: (page: number) => void;
  reload: () => void;
}

export function useAdminUsuarios(
  token: string | undefined,
  pageSize = 10
): UseAdminUsuariosResult {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PagedResult<SddUsuario> | null>(null);
  const [status, setStatus] = useState<AdminUsuariosStatus>('loading');
  const [error, setError] = useState<AdminApiError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setStatus('loading');
    setError(null);

    if (!token) {
      setStatus('error');
      setError(
        new AdminApiError('Unauthorized', 'No hay una sesión activa para consultar la API.', 401)
      );
      return () => {
        active = false;
      };
    }

    listUsuarios(token, page, pageSize)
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
  }, [token, page, pageSize, reloadKey]);

  return { data, status, error, page, setPage, reload };
}
