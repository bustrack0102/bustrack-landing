import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { saveStoredSession, clearStoredSession } from '../src/core/services/authService';
import { adminSections } from '../src/pages/admin/adminSections';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const ESTADO = {
  VersionCatalogo: '2026.02',
  ActualizadoEnUtc: '2026-02-01T10:00:00Z',
  TotalEmpresas: 42,
  TotalRutas: 120,
  TotalParadas: 340,
  TotalDestinos: 25,
};

const RESUMEN = {
  TotalOpiniones: 10,
  Promedio: 4.5,
  Estrellas5: 6,
  Estrellas4: 2,
  Estrellas3: 1,
  Estrellas2: 1,
  Estrellas1: 0,
};

const IMPORTACIONES = [
  {
    Id: 'imp-1',
    FuenteDatoId: 'f-1',
    UsuarioAdminId: 'admin.uttt',
    TipoEntidad: 'Rutas',
    RegistrosProcesados: 12,
    Estado: 'Completada',
    EjecutadoEnUtc: '2026-02-01T10:00:00Z',
  },
];

function mockDashboardApi(overrides: { failCatalog?: boolean } = {}) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = String(input);
    if (url.includes('/catalogos/estado-actualizacion')) {
      return Promise.resolve(
        overrides.failCatalog ? new Response(null, { status: 500 }) : jsonResponse(ESTADO)
      );
    }
    if (url.includes('/medios-transporte')) {
      return Promise.resolve(jsonResponse([{ id: 1, clave: 'AUT', nombre: 'Autobús' }]));
    }
    if (url.includes('/horarios')) {
      return Promise.resolve(jsonResponse([{ Id: 'h-1' }, { Id: 'h-2' }]));
    }
    if (url.includes('/tarifas')) {
      return Promise.resolve(
        jsonResponse([
          { Id: 't-1', TipoTarifa: 'General', Vigente: true },
          { Id: 't-2', TipoTarifa: 'Estudiante', Vigente: false },
        ])
      );
    }
    if (url.includes('/api/v1/usuarios')) {
      return Promise.resolve(
        jsonResponse({ totalRegistros: 7, paginaActual: 1, totalPaginas: 1, items: [] })
      );
    }
    if (url.includes('/calificaciones/resumen')) {
      return Promise.resolve(jsonResponse(RESUMEN));
    }
    if (url.includes('/destinos/categorias')) {
      return Promise.resolve(
        jsonResponse([
          { Categoria: 'Cultural', Total: 9 },
          { Categoria: 'Natural', Total: 4 },
        ])
      );
    }
    if (url.includes('/admin/importaciones')) {
      return Promise.resolve(jsonResponse(IMPORTACIONES));
    }
    if (url.includes('/health/ready')) {
      return Promise.resolve(new Response('Healthy', { status: 200 }));
    }
    if (url.includes('/api/v1/health')) {
      return Promise.resolve(
        jsonResponse({ status: 'Healthy', version: '1.0', timestampUtc: '2026-02-01T10:00:00Z' })
      );
    }
    return Promise.resolve(jsonResponse({ status: 'Pong' }));
  });
}

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={['/admin/dashboard']}>
      <App />
    </MemoryRouter>
  );
}

describe('BusTrack Admin — Estructura visual del panel', () => {
  beforeEach(() => {
    clearStoredSession();
    vi.restoreAllMocks();
    mockDashboardApi();
    saveStoredSession({
      userName: 'admin.uttt',
      bearerValue: 'demo-session-token',
      expiresAtIso: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      rememberMe: false,
    });
  });

  it('muestra el dashboard con totales reales de la API', async () => {
    renderAdmin();

    expect(screen.getByRole('heading', { level: 1, name: /Dashboard/i })).toBeInTheDocument();
    const totals = screen.getByRole('region', { name: /Totales del catálogo/i });
    expect(await within(totals).findByText('42')).toBeInTheDocument();
    expect(within(totals).getByText('120')).toBeInTheDocument();
    expect(within(totals).getByText('340')).toBeInTheDocument();
    expect(within(totals).getByText('25')).toBeInTheDocument();
    expect(within(totals).getByText('7')).toBeInTheDocument();
    expect(await screen.findByText(/API central \(Ping\)/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Actividad administrativa registrada/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Completada')).toBeInTheDocument();
    expect(screen.queryByText(/Contenido de demostración/i)).toBeNull();
  });

  it('señala datos parciales cuando una fuente falla, sin inventar cifras', async () => {
    vi.restoreAllMocks();
    mockDashboardApi({ failCatalog: true });
    renderAdmin();

    expect(await screen.findByText(/Datos parciales/i)).toBeInTheDocument();
    expect(screen.getByText(/Sin respuesta para: Catálogo/i)).toBeInTheDocument();
  });

  it('expone las 17 secciones en el menú de navegación', async () => {
    renderAdmin();

    const nav = screen.getByRole('navigation', { name: /Secciones del panel/i });
    const links = within(nav).getAllByRole('link');
    expect(links).toHaveLength(adminSections.length);
    expect(adminSections).toHaveLength(17);

    for (const section of adminSections) {
      expect(within(nav).getByText(section.label)).toBeInTheDocument();
    }
    const totals = screen.getByRole('region', { name: /Totales del catálogo/i });
    expect(await within(totals).findByText('42')).toBeInTheDocument();
  });

  it('protege /admin y redirige a /login sin sesión', () => {
    clearStoredSession();
    renderAdmin();

    expect(screen.queryByRole('navigation', { name: /Secciones del panel/i })).toBeNull();
  });
});
