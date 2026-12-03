export type AuthFailureKind =
  | 'None'
  | 'Invalid'
  | 'Conflict'
  | 'Validation'
  | 'Locked'
  | 'RateLimited'
  | 'Network';

export interface LoginRequestDto {
  correo?: string;
  password?: string;
  strNombreUsuario?: string;
  strPWD?: string;
}

export interface RegisterRequestDto {
  nombreCompleto: string;
  correo: string;
  password: string;
  confirmacionPassword: string;
  aceptaAvisoPrivacidad: boolean;
}

export interface UsuarioPerfilResumenDto {
  id: string;
  nombreCompleto: string;
  correo: string;
  rol: string;
}

export interface LoginResponseDto {
  strToken?: string;
  dteExpira?: string;
  usuario?: UsuarioPerfilResumenDto;
  accessToken?: string;
  refreshToken?: string;
  expiraEnSegundos?: number;
  mensaje?: string;
}

export interface UsuarioPerfilDetalleDto {
  id: string;
  nombreCompleto: string;
  correo: string;
  rol: string;
  fechaCreacion: string;
  consentimientoSensoresActivo: boolean;
  totalViajesGuardados: number;
  totalCalificaciones: number;
}

export interface UsuarioUpdateRequestDto {
  nombreCompleto: string;
  correo: string;
  passwordActual?: string;
  nuevaPassword?: string;
}

export interface UsuarioUpdateResponseDto {
  id: string;
  nombreCompleto: string;
  correo: string;
  fechaActualizacion?: string;
}

export interface ProfileActionResult<T = void> {
  succeeded: boolean;
  data?: T;
  message?: string;
}

export interface UserSession {
  userName: string;
  email?: string;
  rol?: string;
  bearerValue: string;
  refreshValue?: string;
  expiresAtIso: string;
  rememberMe: boolean;
  role?: string;
}

export interface AuthResult {
  succeeded: boolean;
  kind: AuthFailureKind;
  session?: UserSession;
  message?: string;
}
