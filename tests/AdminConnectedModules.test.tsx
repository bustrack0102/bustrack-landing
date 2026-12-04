import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { saveStoredSession, clearStoredSession } from '../src/core/services/authService';

const PAGE_ONE = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    nombreCompleto: 'ana.uttt',
    correo: 'ana@uttt.edu.mx',
    rol: 'Admin',
    activo: true,
    ultimoAcceso: '2026-01-10T12:00:00Z',
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    nombreCompleto: 'luis.uttt',
    correo: 'luis@uttt.edu.mx',
    rol: 'Usuario',
    activo: true,
    ultimoAcceso: '2026-02-10T12:00:00Z',
  },
];

const PAGE_TWO = [
  {
    id: '00000000-0000-0000-0000-000000000011',
    nombreCompleto: 'zoe.uttt',
    correo: 'zoe@uttt.edu.mx',
    rol: 'Usuario',
    activo: true,
    ultimoAcceso: '2026-03-10T12:00:00Z',
  },
];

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

describe('BusTrack Admin — Módulos conectados a la API', () => {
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

  it('lista usuarios reales con paginación del backend y navega a la página siguiente', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      const page = Number(new URL(url).searchParams.get('pagina') ?? '1');
      const items = page === 1 ? PAGE_ONE : PAGE_TWO;
      return Promise.resolve(
        jsonResponse({ items, totalRegistros: 12, paginaActual: page, totalPaginas: 2 })
      );
    });

    renderAdmin('/admin/usuarios');

    expect(await screen.findByText('ana.uttt')).toBeInTheDocument();
    expect(screen.getByText('ana@uttt.edu.mx')).toBeInTheDocument();
    expect(screen.getByText(/Mostrando 1–10 de 12/)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/usuarios?pagina=1&tamanoPagina=10'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer demo-session-token' }),
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Siguiente/i }));

    expect(await screen.findByText('zoe.uttt')).toBeInTheDocument();
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('pagina=2&tamanoPagina=10'),
        expect.anything()
      )
    );
  });

  it('muestra un estado de error controlado cuando la API rechaza la sesión', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 401 }));

    renderAdmin('/admin/usuarios');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/No se pudieron cargar los usuarios/i);
    expect(alert).toHaveTextContent(/Tu sesión no es válida para consultar la API/i);
    expect(screen.getByRole('button', { name: /Reintentar/i })).toBeInTheDocument();
  });

  it('verifica API central, DB, GenAI y ML con sonda consolidada de bajo consumo', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        EstadoGlobal: 'Healthy',
        DesdeCache: false,
        ConsultadoEnUtc: '2026-04-01T12:00:00Z',
        CacheTtlSegundos: 15,
        Servicios: [
          { Nombre: 'API Core (.NET)', Categoria: 'Backend', Estado: 'Healthy', LatenciaMs: 1, Detalle: 'OK' },
          { Nombre: 'Almacén NoSQL (MongoDB)', Categoria: 'Persistencia', Estado: 'Healthy', LatenciaMs: 8, Detalle: 'OK' },
        ],
      })
    );

    renderAdmin('/admin/estado-servicios');

    const operativos = await screen.findAllByText('Operativo');
    expect(operativos).toHaveLength(2);
    expect(screen.getByText(/API Core \(\.NET\)/)).toBeInTheDocument();
    expect(screen.getByText(/Almacén NoSQL \(MongoDB\)/)).toBeInTheDocument();
  });

  it('marca un servicio como degradado cuando la sonda consolidada reporta Degraded', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        EstadoGlobal: 'Degraded',
        DesdeCache: false,
        ConsultadoEnUtc: '2026-04-01T12:00:00Z',
        CacheTtlSegundos: 15,
        Servicios: [
          { Nombre: 'API Core (.NET)', Categoria: 'Backend', Estado: 'Healthy', LatenciaMs: 1, Detalle: 'OK' },
          { Nombre: 'BusTrack GenAI', Categoria: 'Inteligencia Artificial', Estado: 'Degraded', LatenciaMs: 42, Detalle: 'Modo respaldo' },
        ],
      })
    );

    renderAdmin('/admin/estado-servicios');

    expect(await screen.findByText('Degradado')).toBeInTheDocument();
    expect(screen.getAllByText('Operativo')).toHaveLength(1);
  });
});
