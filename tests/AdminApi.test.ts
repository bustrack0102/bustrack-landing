import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  clampPage,
  clampPageSize,
  listUsuarios,
  probeApiCore,
  probeApiReadiness,
} from '../src/core/services/adminApi';

describe('AdminApi — Cliente de la API central', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('consulta usuarios con paginación y cabecera Bearer', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({ Items: [], TotalCount: 0, Page: 2, PageSize: 10 }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const result = await listUsuarios('token-abc', 2, 10);

    expect(result.Page).toBe(2);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/SDDUsuarios?page=2&pageSize=10'),
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ Authorization: 'Bearer token-abc' }),
      })
    );
  });

  it('acota page y pageSize al rango válido del backend (1–100)', async () => {
    expect(clampPage(0)).toBe(1);
    expect(clampPage(Number.NaN as unknown as number)).toBe(1);
    expect(clampPageSize(0)).toBe(1);
    expect(clampPageSize(500)).toBe(100);
    expect(clampPageSize(Number.NaN as unknown as number)).toBe(20);

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ Items: [], TotalCount: 0, Page: 1, PageSize: 100 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    await listUsuarios('token-abc', 0, 999);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/SDDUsuarios?page=1&pageSize=100'),
      expect.anything()
    );
  });

  it('mapea 401 y 403 a errores de autorización tipados sin filtrar detalles', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 401 }));
    await expect(listUsuarios('bad-token')).rejects.toMatchObject({
      kind: 'Unauthorized',
      status: 401,
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(listUsuarios('user-token')).rejects.toMatchObject({
      kind: 'Forbidden',
      status: 403,
    });
  });

  it('mapea 429 y fallos de red', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 429 }));
    await expect(listUsuarios('token')).rejects.toMatchObject({
      kind: 'RateLimited',
      status: 429,
    });

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('offline'));
    await expect(listUsuarios('token')).rejects.toMatchObject({
      kind: 'Network',
      status: 0,
    });
  });

  it('sonda Ping y readiness reportan estado y latencia', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('{"status":"Pong"}', { status: 200 }))
      .mockResolvedValueOnce(new Response('Healthy', { status: 503 }));

    const api = await probeApiCore();
    const readiness = await probeApiReadiness();

    expect(api.ok).toBe(true);
    expect(api.key).toBe('api');
    expect(api.detail).toBe('HTTP 200');
    expect(readiness.ok).toBe(false);
    expect(readiness.key).toBe('database');
    expect(readiness.detail).toBe('HTTP 503');
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/Ping'),
      expect.anything()
    );
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/health/ready'),
      expect.anything()
    );
  });
});
