import { appConfig } from '../config/env';
import type {
  AuthFailureKind,
  AuthResult,
  LoginRequestDto,
  LoginResponseDto,
  ProfileActionResult,
  RegisterRequestDto,
  UserSession,
  UsuarioPerfilDetalleDto,
  UsuarioUpdateRequestDto,
  UsuarioUpdateResponseDto,
} from '../models/auth';

const SESSION_STORAGE_KEY = 'bustrack_active_session_v2';
const REMEMBERED_USER_KEY = 'bustrack_remembered_login_v1';
const MAX_SESSION_MS = 24 * 60 * 60 * 1000;

function mapFailureMessage(kind: AuthFailureKind, customMessage?: string): string {
  if (customMessage && customMessage.trim()) {
    return customMessage.trim();
  }
  switch (kind) {
    case 'RateLimited':
      return 'Demasiados intentos. Por favor, inténtalo más tarde.';
    case 'Locked':
      return 'Tu cuenta se encuentra temporalmente bloqueada por seguridad.';
    case 'Conflict':
      return 'El correo electrónico ya se encuentra registrado.';
    case 'Validation':
      return 'Verifica los datos ingresados e inténtalo nuevamente.';
    case 'Network':
      return 'No logramos conectarnos. Por favor, verifica tu conexión a internet o inténtalo más tarde.';
    case 'Invalid':
    default:
      return 'Usuario o contraseña no válidos.';
  }
}

export function decodeJwtRole(token?: string): string | undefined {
  if (!token) {
    return undefined;
  }
  const segments = token.split('.');
  if (segments.length < 2 || !segments[1]) {
    return undefined;
  }

  try {
    const normalized = segments[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { role?: unknown };
    const role = payload.role;
    if (typeof role === 'string' && role.trim().length > 0) {
      return role;
    }
    if (Array.isArray(role) && typeof role[0] === 'string') {
      return role[0];
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function computeBoundedExpiry(
  remoteExpiryIso?: string,
  expiresInSeconds?: number
): string | null {
  const nowMs = Date.now();
  const maxMs = nowMs + MAX_SESSION_MS;

  if (typeof expiresInSeconds === 'number' && expiresInSeconds > 0) {
    const boundedMs = Math.min(nowMs + expiresInSeconds * 1000, maxMs);
    return new Date(boundedMs).toISOString();
  }

  if (!remoteExpiryIso) {
    return new Date(maxMs).toISOString();
  }

  const parsedMs = Date.parse(remoteExpiryIso);
  if (Number.isNaN(parsedMs)) {
    return new Date(maxMs).toISOString();
  }

  if (parsedMs <= nowMs) {
    return null;
  }

  const boundedMs = Math.min(parsedMs, maxMs);
  return new Date(boundedMs).toISOString();
}

function parseStoredSession(raw: string | null): UserSession | null {
  if (!raw) {
    return null;
  }
  const parsed = JSON.parse(raw) as UserSession;
  if (
    !parsed ||
    typeof parsed.userName !== 'string' ||
    typeof parsed.bearerValue !== 'string' ||
    typeof parsed.expiresAtIso !== 'string'
  ) {
    return null;
  }

  if (Date.parse(parsed.expiresAtIso) <= Date.now()) {
    return null;
  }

  if (parsed.role !== undefined && typeof parsed.role !== 'string') {
    delete parsed.role;
  }

  return parsed;
}

export function loadStoredSession(): UserSession | null {
  try {
    const fromSession = parseStoredSession(window.sessionStorage.getItem(SESSION_STORAGE_KEY));
    if (fromSession) {
      return fromSession;
    }

    const fromLocal = parseStoredSession(window.localStorage?.getItem(SESSION_STORAGE_KEY) ?? null);
    if (fromLocal) {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(fromLocal));
      return fromLocal;
    }

    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    window.localStorage?.removeItem?.(SESSION_STORAGE_KEY);
    return null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: UserSession): void {
  const serialized = JSON.stringify(session);
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch {
    // Fallback silent if sessionStorage is restricted
  }

  try {
    if (session.rememberMe) {
      window.localStorage?.setItem?.(SESSION_STORAGE_KEY, serialized);
    } else {
      window.localStorage?.removeItem?.(SESSION_STORAGE_KEY);
    }
  } catch {
    // Fallback silent if localStorage is restricted
  }
}

export function clearStoredSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup error
  }
  try {
    window.localStorage?.removeItem?.(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup error
  }
}

export function loadRememberedLogin(): string {
  try {
    return (window.localStorage?.getItem?.(REMEMBERED_USER_KEY) ?? '').trim();
  } catch {
    return '';
  }
}

export function saveRememberedLogin(loginValue: string, remember: boolean): void {
  try {
    if (remember && loginValue.trim()) {
      window.localStorage?.setItem?.(REMEMBERED_USER_KEY, loginValue.trim());
    } else {
      window.localStorage?.removeItem?.(REMEMBERED_USER_KEY);
    }
  } catch {
    // Ignore storage write error
  }
}

async function readApiErrorMessage(response: Response): Promise<string | undefined> {
  try {
    const data = (await response.json()) as {
      detail?: string;
      message?: string;
      mensaje?: string;
      title?: string;
    };
    return data?.detail || data?.mensaje || data?.message || data?.title;
  } catch {
    return undefined;
  }
}

function buildSessionFromAuthResponse(
  body: LoginResponseDto,
  fallbackUser: string,
  rememberMe: boolean
): UserSession | null {
  const bearerCandidate = (body.accessToken ?? body.strToken)?.trim();
  if (!bearerCandidate) {
    return null;
  }

  const boundedExpiry = computeBoundedExpiry(body.dteExpira, body.expiraEnSegundos);
  if (!boundedExpiry) {
    return null;
  }

  const displayName = body.usuario?.nombreCompleto?.trim() || fallbackUser;
  const email = body.usuario?.correo?.trim() || (fallbackUser.includes('@') ? fallbackUser : undefined);

  return {
    userName: displayName,
    email,
    rol: body.usuario?.rol,
    role: body.usuario?.rol ?? decodeJwtRole(bearerCandidate),
    bearerValue: bearerCandidate,
    refreshValue: body.refreshToken?.trim() || undefined,
    expiresAtIso: boundedExpiry,
    rememberMe,
  };
}

export async function loginWithApi(
  rawUser: string,
  rawPass: string,
  rememberMe: boolean
): Promise<AuthResult> {
  const cleanUser = rawUser.trim();
  if (!cleanUser || rawPass.length === 0) {
    return {
      succeeded: false,
      kind: 'Invalid',
      message: mapFailureMessage('Invalid'),
    };
  }

  const payload: LoginRequestDto = cleanUser.includes('@')
    ? { correo: cleanUser, password: rawPass }
    : { strNombreUsuario: cleanUser, strPWD: rawPass };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/Auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (response.status === 200) {
      let body: LoginResponseDto | null = null;
      try {
        body = (await response.json()) as LoginResponseDto;
      } catch {
        return {
          succeeded: false,
          kind: 'Network',
          message: mapFailureMessage('Network'),
        };
      }

      const session = body ? buildSessionFromAuthResponse(body, cleanUser, rememberMe) : null;
      if (!session) {
        return {
          succeeded: false,
          kind: 'Network',
          message: mapFailureMessage('Network'),
        };
      }

      saveStoredSession(session);
      return {
        succeeded: true,
        kind: 'None',
        session,
      };
    }

    if (
      response.status === 400 ||
      response.status === 401 ||
      response.status === 403 ||
      response.status === 404 ||
      response.status === 422
    ) {
      return {
        succeeded: false,
        kind: 'Invalid',
        message: mapFailureMessage('Invalid'),
      };
    }

    if (response.status === 423) {
      return {
        succeeded: false,
        kind: 'Locked',
        message: mapFailureMessage('Locked'),
      };
    }

    if (response.status === 429) {
      return {
        succeeded: false,
        kind: 'RateLimited',
        message: mapFailureMessage('RateLimited'),
      };
    }

    return {
      succeeded: false,
      kind: 'Network',
      message: mapFailureMessage('Network'),
    };
  } catch {
    return {
      succeeded: false,
      kind: 'Network',
      message: mapFailureMessage('Network'),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function registerWithApi(
  request: RegisterRequestDto,
  rememberMe = true
): Promise<AuthResult> {
  const payload: RegisterRequestDto = {
    nombreCompleto: request.nombreCompleto.trim(),
    correo: request.correo.trim().toLowerCase(),
    password: request.password,
    confirmacionPassword: request.confirmacionPassword,
    aceptaAvisoPrivacidad: request.aceptaAvisoPrivacidad,
  };

  if (
    !payload.nombreCompleto ||
    !payload.correo ||
    !payload.password ||
    payload.password !== payload.confirmacionPassword ||
    !payload.aceptaAvisoPrivacidad
  ) {
    return {
      succeeded: false,
      kind: 'Validation',
      message: mapFailureMessage('Validation'),
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/Auth/registro`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (response.status === 201 || response.status === 200) {
      let body: LoginResponseDto | null = null;
      try {
        body = (await response.json()) as LoginResponseDto;
      } catch {
        return {
          succeeded: false,
          kind: 'Network',
          message: mapFailureMessage('Network'),
        };
      }

      const session = body
        ? buildSessionFromAuthResponse(body, payload.nombreCompleto, rememberMe)
        : null;
      if (!session) {
        return {
          succeeded: false,
          kind: 'Network',
          message: mapFailureMessage('Network'),
        };
      }

      saveStoredSession(session);
      return {
        succeeded: true,
        kind: 'None',
        session,
      };
    }

    if (response.status === 409) {
      const serverMsg = await readApiErrorMessage(response);
      return {
        succeeded: false,
        kind: 'Conflict',
        message: mapFailureMessage('Conflict', serverMsg),
      };
    }

    if (response.status === 400 || response.status === 422) {
      const serverMsg = await readApiErrorMessage(response);
      return {
        succeeded: false,
        kind: 'Validation',
        message: mapFailureMessage('Validation', serverMsg),
      };
    }

    if (response.status === 429) {
      return {
        succeeded: false,
        kind: 'RateLimited',
        message: mapFailureMessage('RateLimited'),
      };
    }

    return {
      succeeded: false,
      kind: 'Network',
      message: mapFailureMessage('Network'),
    };
  } catch {
    return {
      succeeded: false,
      kind: 'Network',
      message: mapFailureMessage('Network'),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function getMyProfileFromApi(
  bearerValue?: string
): Promise<ProfileActionResult<UsuarioPerfilDetalleDto>> {
  if (!bearerValue || !bearerValue.trim()) {
    return { succeeded: false, message: 'Sesión no disponible.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/usuarios/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${bearerValue}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      const serverMsg = await readApiErrorMessage(response);
      return {
        succeeded: false,
        message: serverMsg || 'No se pudo cargar la información de tu cuenta.',
      };
    }

    const profile = (await response.json()) as UsuarioPerfilDetalleDto;
    return { succeeded: true, data: profile };
  } catch {
    return {
      succeeded: false,
      message: mapFailureMessage('Network'),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function updateMyProfileFromApi(
  bearerValue: string | undefined,
  dto: UsuarioUpdateRequestDto
): Promise<ProfileActionResult<UsuarioUpdateResponseDto>> {
  if (!bearerValue || !bearerValue.trim()) {
    return { succeeded: false, message: 'Sesión no disponible.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/usuarios/me`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${bearerValue}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        nombreCompleto: dto.nombreCompleto.trim(),
        correo: dto.correo.trim().toLowerCase(),
        passwordActual: dto.passwordActual?.trim() || undefined,
        nuevaPassword: dto.nuevaPassword?.trim() || undefined,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const serverMsg = await readApiErrorMessage(response);
      return {
        succeeded: false,
        message: serverMsg || 'No se pudo actualizar tu perfil. Verifica los datos ingresados.',
      };
    }

    const updated = (await response.json()) as UsuarioUpdateResponseDto;
    return { succeeded: true, data: updated };
  } catch {
    return {
      succeeded: false,
      message: mapFailureMessage('Network'),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function logoutFromApi(
  bearerValue?: string,
  refreshValue?: string
): Promise<boolean> {
  clearStoredSession();

  if (!bearerValue || !bearerValue.trim()) {
    return true;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/Auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${bearerValue}`,
        ...(refreshValue ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(refreshValue
        ? { body: JSON.stringify({ refreshToken: refreshValue, cerrarTodosLosDispositivos: false }) }
        : {}),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function deleteAccountFromApi(
  bearerValue?: string,
  confirmationPass?: string
): Promise<ProfileActionResult> {
  if (!bearerValue || !bearerValue.trim()) {
    return { succeeded: false, message: 'Sesión no disponible.' };
  }

  if (!confirmationPass || !confirmationPass.trim()) {
    return {
      succeeded: false,
      message: 'Ingresa tu contraseña actual para confirmar la eliminación.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), appConfig.requestTimeoutMs);

  try {
    const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/usuarios/me`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${bearerValue}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ passwordConfirmacion: confirmationPass }),
      signal: controller.signal,
    });

    if (response.ok) {
      clearStoredSession();
      return { succeeded: true };
    }

    const serverMsg = await readApiErrorMessage(response);
    return {
      succeeded: false,
      message:
        serverMsg ||
        'No se pudo eliminar la cuenta. Verifica que tu contraseña sea correcta.',
    };
  } catch {
    return {
      succeeded: false,
      message: mapFailureMessage('Network'),
    };
  } finally {
    clearTimeout(timer);
  }
}
