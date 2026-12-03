export interface SddUsuario {
  id: number;
  strNombreUsuario: string;
  strCorreoElectronico: string;
  strRol: string;
  dteFechaRegistro: string | null;
  RowVersion: string;
}

export interface PagedResult<T> {
  Items: T[];
  TotalCount: number;
  Page: number;
  PageSize: number;
}

export type AdminApiErrorKind =
  | 'Unauthorized'
  | 'Forbidden'
  | 'NotFound'
  | 'Conflict'
  | 'Validation'
  | 'RateLimited'
  | 'Server'
  | 'Network';

export interface ServiceProbe {
  key: 'api' | 'database' | 'health';
  name: string;
  ok: boolean;
  latencyMs: number;
  detail: string;
}
