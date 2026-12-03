import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  computeBoundedExpiry,
  loadStoredSession,
  saveStoredSession,
  clearStoredSession,
  loadRememberedLogin,
  saveRememberedLogin,
  loginWithApi,
  registerWithApi,
  getMyProfileFromApi,
  updateMyProfileFromApi,
  logoutFromApi,
  deleteAccountFromApi,
} from '../src/core/services/authService';

describe('AuthService — Contratos y Seguridad de Sesión', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    if (typeof window.localStorage?.clear === 'function') {
      window.localStorage.clear();
    }
    vi.restoreAllMocks();
  });

  it('acota la expiración a un máximo de 24 horas', () => {
    const future48h = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
    const bounded = computeBoundedExpiry(future48h);
    expect(bounded).not.toBeNull();
    const diffHours = (Date.parse(bounded!) - Date.now()) / (3600 * 1000);
    expect(diffHours).toBeLessThanOrEqual(24.05);
    expect(diffHours).toBeGreaterThan(23.9);
  });

  it('rechaza fechas de expiración en el pasado devolviendo null', () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    expect(computeBoundedExpiry(pastIso)).toBeNull();
  });

  it('almacena, recupera y limpia la sesión en sessionStorage', () => {
    const futureIso = new Date(Date.now() + 3600 * 1000).toISOString();
    saveStoredSession({
      userName: 'operador01',
      bearerValue: 'jwt-valid-sample',
      expiresAtIso: futureIso,
      rememberMe: true,
    });

    const loaded = loadStoredSession();
    expect(loaded).not.toBeNull();
    expect(loaded?.userName).toBe('operador01');

    clearStoredSession();
    expect(loadStoredSession()).toBeNull();
  });

  it('persiste la sesión y el usuario recordado en localStorage cuando Recordarme está activo', () => {
    const store = new Map<string, string>();
    const memoryStorage: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
    };
    Object.defineProperty(window, 'localStorage', {
      value: memoryStorage,
      configurable: true,
    });

    const futureIso = new Date(Date.now() + 3600 * 1000).toISOString();
    saveStoredSession({
      userName: 'Ana Torres',
      email: 'ana@uttt.edu.mx',
      bearerValue: 'jwt-remembered',
      expiresAtIso: futureIso,
      rememberMe: true,
    });
    saveRememberedLogin('ana@uttt.edu.mx', true);

    window.sessionStorage.clear();
    const restored = loadStoredSession();
    expect(restored?.bearerValue).toBe('jwt-remembered');
    expect(loadRememberedLogin()).toBe('ana@uttt.edu.mx');

    saveRememberedLogin('ana@uttt.edu.mx', false);
    expect(loadRememberedLogin()).toBe('');
  });

  it('procesa login exitoso 200 OK desde la API central', async () => {
    const futureIso = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          strToken: 'bearer-xyz-987',
          dteExpira: futureIso,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const res = await loginWithApi('usuario.uttt', 'ClaveValida1!', false);
    expect(res.succeeded).toBe(true);
    expect(res.kind).toBe('None');
    expect(res.session?.userName).toBe('usuario.uttt');
  });

  it('mapea 401 Unauthorized como Invalid sin filtrar detalles internos', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(null, { status: 401 })
    );

    const res = await loginWithApi('usuario.uttt', 'Incorrecta', false);
    expect(res.succeeded).toBe(false);
    expect(res.kind).toBe('Invalid');
    expect(res.message).toBe('Usuario o contraseña no válidos.');
  });

  it('mapea 429 Too Many Requests como RateLimited', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(null, { status: 429 })
    );

    const res = await loginWithApi('usuario.uttt', 'Incorrecta', false);
    expect(res.succeeded).toBe(false);
    expect(res.kind).toBe('RateLimited');
    expect(res.message).toContain('Demasiados intentos');
  });

  it('garantiza limpieza local en logout incluso si la red falla', async () => {
    const futureIso = new Date(Date.now() + 3600 * 1000).toISOString();
    saveStoredSession({
      userName: 'operador01',
      bearerValue: 'jwt-to-revoke',
      expiresAtIso: futureIso,
      rememberMe: false,
    });

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

    const ok = await logoutFromApi('jwt-to-revoke');
    expect(ok).toBe(false);
    expect(loadStoredSession()).toBeNull();
  });

  it('procesa login V2 con accessToken y datos de usuario', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          usuario: {
            id: '11111111-1111-1111-1111-111111111111',
            nombreCompleto: 'Ana Torres',
            correo: 'ana@uttt.edu.mx',
            rol: 'Usuario',
          },
          accessToken: 'jwt-v2-access',
          refreshToken: 'refresh-v2',
          expiraEnSegundos: 3600,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const res = await loginWithApi('ana@uttt.edu.mx', 'ClaveValida1!', true);
    expect(res.succeeded).toBe(true);
    expect(res.session?.userName).toBe('Ana Torres');
    expect(res.session?.email).toBe('ana@uttt.edu.mx');
    expect(res.session?.bearerValue).toBe('jwt-v2-access');
    expect(res.session?.refreshValue).toBe('refresh-v2');
  });

  it('mapea 422 Unprocessable Entity como Invalid sin reportar error de red', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'validation', status: 422 }), { status: 422 })
    );

    const res = await loginWithApi('usuario', 'Incorrecta', false);
    expect(res.succeeded).toBe(false);
    expect(res.kind).toBe('Invalid');
  });

  it('registra cuenta nueva con POST /api/v1/Auth/registro y maneja 409 Conflict', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          usuario: {
            id: '22222222-2222-2222-2222-222222222222',
            nombreCompleto: 'Carlos Ruiz',
            correo: 'carlos@uttt.edu.mx',
            rol: 'Usuario',
          },
          accessToken: 'jwt-register-access',
          refreshToken: 'refresh-reg',
          expiraEnSegundos: 3600,
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const created = await registerWithApi({
      nombreCompleto: 'Carlos Ruiz',
      correo: 'carlos@uttt.edu.mx',
      password: 'Password#2026',
      confirmacionPassword: 'Password#2026',
      aceptaAvisoPrivacidad: true,
    });
    expect(created.succeeded).toBe(true);
    expect(created.session?.userName).toBe('Carlos Ruiz');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'El correo electrónico ya se encuentra registrado.' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    const conflict = await registerWithApi({
      nombreCompleto: 'Carlos Ruiz',
      correo: 'carlos@uttt.edu.mx',
      password: 'Password#2026',
      confirmacionPassword: 'Password#2026',
      aceptaAvisoPrivacidad: true,
    });
    expect(conflict.succeeded).toBe(false);
    expect(conflict.kind).toBe('Conflict');
  });

  it('consulta y actualiza el perfil en /api/v1/usuarios/me', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: '33333333-3333-3333-3333-333333333333',
          nombreCompleto: 'Ana Torres',
          correo: 'ana@uttt.edu.mx',
          rol: 'Usuario',
          fechaCreacion: '2026-12-03T00:00:00Z',
          consentimientoSensoresActivo: false,
          totalViajesGuardados: 2,
          totalCalificaciones: 1,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const me = await getMyProfileFromApi('jwt-valid');
    expect(me.succeeded).toBe(true);
    expect(me.data?.totalViajesGuardados).toBe(2);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          id: '33333333-3333-3333-3333-333333333333',
          nombreCompleto: 'Ana T. Actualizada',
          correo: 'ana.nueva@uttt.edu.mx',
          fechaActualizacion: '2026-12-03T12:00:00Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const updated = await updateMyProfileFromApi('jwt-valid', {
      nombreCompleto: 'Ana T. Actualizada',
      correo: 'ana.nueva@uttt.edu.mx',
    });
    expect(updated.succeeded).toBe(true);
    expect(updated.data?.nombreCompleto).toBe('Ana T. Actualizada');
  });

  it('elimina definitivamente la cuenta con Bearer y contraseña de confirmación', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ mensaje: 'Cuenta eliminada' }), { status: 200 }));

    const res = await deleteAccountFromApi('jwt-to-delete', 'ClaveSegura#2026');
    expect(res.succeeded).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/usuarios/me'),
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-to-delete',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ passwordConfirmacion: 'ClaveSegura#2026' }),
      })
    );

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));
    const failed = await deleteAccountFromApi('jwt-to-delete', 'ClaveSegura#2026');
    expect(failed.succeeded).toBe(false);
  });
});
