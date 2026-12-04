import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { saveStoredSession, clearStoredSession } from '../src/core/services/authService';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderAdmin(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

const EMPRESA = {
  Id: '11111111-1111-1111-1111-111111111111',
  Nombre: 'Transportes Live',
  Siglas: 'TL',
  Descripcion: 'Empresa conectada',
  MunicipioBase: 'Tula',
  CalificacionPromedio: 4.6,
  TotalEvaluaciones: 12,
  MediosTransporte: ['Autobús'],
  TotalRutasActivas: 3,
  FechaActualizacion: '2026-02-01T00:00:00Z',
};

describe('BusTrack Admin — Módulos de recursos conectados', () => {
  beforeEach(() => {
    clearStoredSession();
    vi.restoreAllMocks();
    saveStoredSession({
      userName: 'admin.uttt',
      bearerValue: 'demo-session-token',
      expiresAtIso: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      rememberMe: false,
    });
  });

  it('carga empresas reales con paginación del backend y cabecera Bearer', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        Items: [EMPRESA],
        TotalRegistros: 1,
        Pagina: 1,
        TamanoPagina: 10,
        TotalPaginas: 1,
      })
    );

    renderAdmin('/admin/empresas');

    expect(await screen.findByText('Transportes Live')).toBeInTheDocument();
    expect(screen.getByText(/Mostrando 1–1 de 1/)).toBeInTheDocument();

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('/api/v1/empresas?');
    expect(String(url)).toContain('activo=true');
    expect(String(url)).toContain('pagina=1');
    expect(String(url)).toContain('tamanoPagina=10');
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer demo-session-token' });
  });

  it('valida campos obligatorios antes de enviar el alta de empresa', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        Items: [EMPRESA],
        TotalRegistros: 1,
        Pagina: 1,
        TamanoPagina: 10,
        TotalPaginas: 1,
      })
    );

    renderAdmin('/admin/empresas');

    await screen.findByText('Transportes Live');
    fireEvent.click(screen.getByRole('button', { name: /Nuevo/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Crear$/i }));

    expect(await screen.findByText(/Nombre es obligatorio/i)).toBeInTheDocument();
    const postCalls = fetchMock.mock.calls.filter(
      ([, init]) => (init as RequestInit | undefined)?.method === 'POST'
    );
    expect(postCalls).toHaveLength(0);
  });

  it('crea una empresa real y envía el POST a la API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((_input, init) => {
      if ((init as RequestInit | undefined)?.method === 'POST') {
        return Promise.resolve(jsonResponse({ id: 'nueva', nombre: 'Nueva Empresa' }, 201));
      }
      return Promise.resolve(
        jsonResponse({
          Items: [EMPRESA],
          TotalRegistros: 1,
          Pagina: 1,
          TamanoPagina: 10,
          TotalPaginas: 1,
        })
      );
    });

    renderAdmin('/admin/empresas');

    await screen.findByText('Transportes Live');
    fireEvent.click(screen.getByRole('button', { name: /Nuevo/i }));
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Nueva Empresa' } });
    fireEvent.click(screen.getByRole('button', { name: /^Crear$/i }));

    await waitFor(() => {
      const postCalls = fetchMock.mock.calls.filter(
        ([, init]) => (init as RequestInit | undefined)?.method === 'POST'
      );
      expect(postCalls).toHaveLength(1);
      expect(String(postCalls[0][0])).toContain('/api/v1/empresas');
    });
  });

  it('rechaza montos y descuentos fuera de rango antes de enviar la tarifa', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse([]));

    renderAdmin('/admin/tarifas');

    fireEvent.click(await screen.findByRole('button', { name: /Nuevo/i }));
    fireEvent.change(screen.getByLabelText(/Ruta \(GUID\)/i), {
      target: { value: '11111111-1111-1111-1111-111111111111' },
    });
    fireEvent.change(screen.getByLabelText(/Monto \(MXN\)/i), { target: { value: '-5' } });
    fireEvent.change(screen.getByLabelText(/Descuento estudiante/i), {
      target: { value: '150' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Crear$/i }));

    expect(await screen.findByText(/El monto debe estar entre 0 y 1,000,000/i)).toBeInTheDocument();
    expect(screen.getByText(/El descuento debe estar entre 0 y 100/i)).toBeInTheDocument();
    const postCalls = fetchMock.mock.calls.filter(
      ([, init]) => (init as RequestInit | undefined)?.method === 'POST'
    );
    expect(postCalls).toHaveLength(0);
  });

  it('expone valoraciones como módulo de solo lectura', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        TotalRegistros: 1,
        PaginaActual: 1,
        TamanoPagina: 10,
        Items: [
          {
            Id: 'c-1',
            UsuarioId: 'u-1',
            UsuarioNombre: 'ana.uttt',
            RutaId: null,
            EmpresaId: null,
            DestinoId: null,
            Puntuacion: 5,
            Comentario: 'Excelente servicio',
            ImagenUrl: null,
            FechaCreacion: '2026-02-01T00:00:00Z',
            FechaActualizacion: null,
          },
        ],
      })
    );

    renderAdmin('/admin/valoraciones');

    expect(await screen.findByText('ana.uttt')).toBeInTheDocument();
    expect(screen.getByText('Excelente servicio')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Nuevo/i })).toBeNull();
  });

  it('pagina con el backend y muestra el mapa de paradas', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;

      if (url.includes('/api/v1/catalogos/estado-actualizacion')) {
        return jsonResponse({
          VersionCatalogo: 'v1',
          ActualizadoEnUtc: '2026-02-01T00:00:00Z',
          TotalEmpresas: 1,
          TotalRutas: 1,
          TotalParadas: 1,
          TotalDestinos: 1,
        });
      }

      return jsonResponse([
        {
          Id: 'p-1',
          Codigo: 'P1',
          Nombre: 'Parada Centro',
          ReferenciaVisual: 'Frente al reloj',
          Municipio: 'Tula',
          EsTerminal: true,
          Latitud: 20.05,
          Longitud: -99.34,
          DistanciaMetros: null,
        },
      ]);
    });

    renderAdmin('/admin/paradas');

    const nombres = await screen.findAllByText('Parada Centro');
    expect(nombres.length).toBeGreaterThan(0);
    expect(screen.getByText(/Mostrando 1–1 de 1/)).toBeInTheDocument();
    expect(
      screen.getByTitle(/Mapa de Google Maps: Parada Centro/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Abrir en Google Maps/i })
    ).toHaveAttribute('href', expect.stringContaining('google.com/maps'));
  });
});
