import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { saveStoredSession, clearStoredSession } from '../src/core/services/authService';

const PAGE_ONE = [
  {
    id: 1,
    strNombreUsuario: 'ana.uttt',
    strCorreoElectronico: 'ana@uttt.edu.mx',
    strRol: 'Admin',
    dteFechaRegistro: '2026-01-10T12:00:00Z',
    RowVersion: 'AAAAAAAAB9E=',
  },
  {
    id: 2,
    strNombreUsuario: 'luis.uttt',
    strCorreoElectronico: 'luis@uttt.edu.mx',
    strRol: 'Usuario',
    dteFechaRegistro: '2026-02-10T12:00:00Z',
    RowVersion: 'AAAAAAAAB9F=',
  },
];

const PAGE_TWO = [
  {
    id: 11,
    strNombreUsuario: 'zoe.uttt',
    strCorreoElectronico: 'zoe@uttt.edu.mx',
    strRol: 'Usuario',
    dteFechaRegistro: '2026-03-10T12:00:00Z',
    RowVersion: 'AAAAAAAAB9Z=',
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
      const page = Number(new URL(url).searchParams.get('page') ?? '1');
      const items = page === 1 ? PAGE_ONE : PAGE_TWO;
      return Promise.resolve(
        jsonResponse({ Items: items, TotalCount: 12, Page: page, PageSize: 10 })
      );
    });

    renderAdmin('/admin/usuarios');

    expect(await screen.findByText('ana.uttt')).toBeInTheDocument();
    expect(screen.getByText('ana@uttt.edu.mx')).toBeInTheDocument();
    expect(screen.getByText(/Mostrando 1–10 de 12/)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/SDDUsuarios?page=1&pageSize=10'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer demo-session-token' }),
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Siguiente/i }));

    expect(await screen.findByText('zoe.uttt')).toBeInTheDocument();
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('?page=2&pageSize=10'),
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

  it('verifica API central y readiness con sondas reales', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('/health/ready')) {
        return Promise.resolve(new Response('Healthy', { status: 200 }));
      }
      return Promise.resolve(jsonResponse({ status: 'Pong' }));
    });

    renderAdmin('/admin/estado-servicios');

    const operativos = await screen.findAllByText('Operativo');
    expect(operativos).toHaveLength(2);
    expect(screen.getByText(/API central \(Ping\)/)).toBeInTheDocument();
    expect(screen.getByText(/Base de datos \(Readiness\)/)).toBeInTheDocument();
  });

  it('marca la base de datos como degradada cuando readiness responde 503', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('/health/ready')) {
        return Promise.resolve(new Response('Unhealthy', { status: 503 }));
      }
      return Promise.resolve(jsonResponse({ status: 'Pong' }));
    });

    renderAdmin('/admin/estado-servicios');

    expect(await screen.findByText('Degradado')).toBeInTheDocument();
    expect(screen.getAllByText('Operativo')).toHaveLength(1);
  });
});
