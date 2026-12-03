import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';
import { saveStoredSession, clearStoredSession } from '../src/core/services/authService';
import type { UserSession } from '../src/core/models/auth';
import {
  DEMO_ADMIN_USERNAME,
  isAdminUserName,
  parseAdminUsernames,
} from '../src/core/config/env';

function sessionFor(userName: string): UserSession {
  return {
    userName,
    bearerValue: 'demo-session-token',
    expiresAtIso: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    rememberMe: false,
  };
}

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={['/admin/dashboard']}>
      <App />
    </MemoryRouter>
  );
}

describe('BusTrack Admin — Control de acceso al panel', () => {
  beforeEach(() => {
    clearStoredSession();
    vi.restoreAllMocks();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } })
    );
  });

  it('permite el panel al usuario administrador autorizado', () => {
    saveStoredSession(sessionFor(DEMO_ADMIN_USERNAME));
    renderAdmin();

    expect(screen.getByRole('heading', { level: 1, name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Secciones del panel/i })).toBeInTheDocument();
  });

  it('niega el panel a un usuario autenticado sin permiso y lo envía a /denegado', () => {
    saveStoredSession(sessionFor('conductor.demo'));
    renderAdmin();

    expect(screen.queryByRole('navigation', { name: /Secciones del panel/i })).toBeNull();
    expect(screen.getByRole('heading', { name: /Acceso denegado/i })).toBeInTheDocument();
  });

  it('redirige a /login sin sesión (fail-closed)', () => {
    renderAdmin();

    expect(screen.queryByRole('navigation', { name: /Secciones del panel/i })).toBeNull();
    expect(screen.queryByRole('heading', { name: /Acceso denegado/i })).toBeNull();
  });

  it('parseAdminUsernames es fail-closed sin allowlist ni cuenta demo', () => {
    expect(parseAdminUsernames(undefined, false)).toEqual([]);
    expect(parseAdminUsernames('', false)).toEqual([]);
    expect(isAdminUserName('admin.uttt', [])).toBe(false);
  });

  it('parseAdminUsernames normaliza, deduplica e incluye la cuenta demo', () => {
    const list = parseAdminUsernames(' Ops.Lead , admin.uttt ,, ', true);
    expect(list).toEqual(['ops.lead', 'admin.uttt']);
  });

  it('isAdminUserName es insensible a mayúsculas/espacios y rechaza vacíos', () => {
    expect(isAdminUserName('  OPS.LEAD ', ['ops.lead'])).toBe(true);
    expect(isAdminUserName('otro.usuario', ['ops.lead'])).toBe(false);
    expect(isAdminUserName('', ['ops.lead'])).toBe(false);
    expect(isAdminUserName(undefined, ['ops.lead'])).toBe(false);
  });
});
