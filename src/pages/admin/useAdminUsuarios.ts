import { useCallback, useEffect, useState } from 'react';
import {
  AdminApiError,
  deleteUsuarioAdmin,
  listUsuariosAdmin,
  setUsuarioEstadoAdmin,
} from '../../core/services/adminApi';
import type { PagedUsuariosAdminResponse } from '../../core/models/adminResources';

export type AdminUsuariosStatus = 'loading' | 'success' | 'error';

export interface UseAdminUsuariosResult {
  data: PagedUsuariosAdminResponse | null;
  status: AdminUsuariosStatus;
  error: AdminApiError | null;
  page: number;
  setPage: (page: number) => void;
  search: string;
  setSearch: (q: string) => void;
  rolFilter: string;
  setRolFilter: (rol: string) => void;
  activoFilter: string;
  setActivoFilter: (activo: string) => void;
  busyUserId: string | null;
  actionError: string | null;
  toggleEstado: (id: string, nextActivo: boolean) => Promise<boolean>;
  removeUsuario: (id: string) => Promise<boolean>;
  reload: () => void;
}

export function useAdminUsuarios(
  token: string | undefined,
  pageSize = 10
): UseAdminUsuariosResult {
  const [page, setPage] = useState(1);
  const [search, setSearchState] = useState('');
  const [rolFilter, setRolFilterState] = useState('');
  const [activoFilter, setActivoFilterState] = useState('');
  const [data, setData] = useState<PagedUsuariosAdminResponse | null>(null);
  const [status, setStatus] = useState<AdminUsuariosStatus>('loading');
  const [error, setError] = useState<AdminApiError | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const setSearch = useCallback((q: string) => {
    setSearchState(q);
    setPage(1);
  }, []);

  const setRolFilter = useCallback((rol: string) => {
    setRolFilterState(rol);
    setPage(1);
  }, []);

  const setActivoFilter = useCallback((activo: string) => {
    setActivoFilterState(activo);
    setPage(1);
  }, []);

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

    listUsuariosAdmin(token, {
      q: search.trim() || undefined,
      rol: rolFilter || undefined,
      activo: activoFilter === '' ? undefined : activoFilter === 'true',
      pagina: page,
      tamanoPagina: pageSize,
    })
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
  }, [token, page, pageSize, search, rolFilter, activoFilter, reloadKey]);

  const toggleEstado = useCallback(
    async (id: string, nextActivo: boolean): Promise<boolean> => {
      if (!token) {
        return false;
      }
      setBusyUserId(id);
      setActionError(null);
      try {
        const updated = await setUsuarioEstadoAdmin(token, id, nextActivo);
        setData((prev) =>
          prev
            ? {
                ...prev,
                items: prev.items.map((u) => (u.id === id ? updated : u)),
              }
            : prev
        );
        return true;
      } catch (cause) {
        setActionError(
          cause instanceof AdminApiError
            ? cause.message
            : 'No se pudo actualizar el estado de la cuenta.'
        );
        return false;
      } finally {
        setBusyUserId(null);
      }
    },
    [token]
  );

  const removeUsuario = useCallback(
    async (id: string): Promise<boolean> => {
      if (!token) {
        return false;
      }
      setBusyUserId(id);
      setActionError(null);
      try {
        await deleteUsuarioAdmin(token, id);
        reload();
        return true;
      } catch (cause) {
        setActionError(
          cause instanceof AdminApiError
            ? cause.message
            : 'No se pudo eliminar la cuenta.'
        );
        return false;
      } finally {
        setBusyUserId(null);
      }
    },
    [token, reload]
  );

  return {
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
  };
}
