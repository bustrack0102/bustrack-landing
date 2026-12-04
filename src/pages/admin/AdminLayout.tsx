import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, ChevronDown, ExternalLink, LogOut, Menu, RefreshCw, Search, X } from 'lucide-react';
import { useAuth } from '../../core/context/AuthContext';
import { BusTrackLogo } from '../../shared/components/BusTrackLogo';
import { ADMIN_MENU_GROUPS, adminSections, DEMO_NOTICE } from './adminSections';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AdminErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Error inesperado en el módulo.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-100"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-white">No se pudo renderizar este módulo</h2>
              <p className="mt-1 text-xs text-rose-200/80">{this.state.message}</p>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500/30"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Reintentar módulo
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const AdminLayout: React.FC = () => {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const currentSection = adminSections.find(
    (section) =>
      location.pathname === `/admin/${section.path}` ||
      location.pathname.startsWith(`/admin/${section.path}/`)
  );

  const userName = session?.userName ?? 'Invitado';
  const initials = userName.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0c0e12] text-neutral-100">
      <a
        href="#contenido-admin"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-[#cf1b1b] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Saltar al contenido del panel
      </a>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Cerrar menú de navegación"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        aria-label="Navegación del panel administrativo"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#0d0f12] transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-2"
            aria-label="BusTrack Admin, ir al dashboard"
          >
            <BusTrackLogo isDark={true} withTagline={true} />
            <span className="rounded-md border border-[#cf1b1b]/40 bg-[#cf1b1b]/10 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-rose-300">
              Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar menú"
            className="rounded-lg p-2 text-neutral-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Secciones del panel" className="flex-1 overflow-y-auto px-3 py-4">
          {ADMIN_MENU_GROUPS.map((group) => {
            const items = adminSections.filter((section) => section.menuGroup === group);
            if (items.length === 0) {
              return null;
            }
            return (
              <div key={group} className="mb-5 last:mb-0">
                <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  {group}
                </p>
                <ul className="space-y-1">
                  {items.map((section) => {
                    const Icon = section.icon;
                    return (
                      <li key={section.key}>
                        <NavLink
                          to={`/admin/${section.path}`}
                          className={({ isActive }) =>
                            `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                              isActive
                                ? 'bg-[#cf1b1b]/15 text-white ring-1 ring-inset ring-[#cf1b1b]/40'
                                : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  isActive
                                    ? 'text-rose-400'
                                    : 'text-neutral-500 group-hover:text-rose-300'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{section.label}</span>
                              {isActive && (
                                <span
                                  className="ml-auto h-1.5 w-1.5 rounded-full bg-rose-400"
                                  aria-hidden="true"
                                />
                              )}
                            </>
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5 text-[10px] leading-relaxed text-amber-200/80">
            {DEMO_NOTICE}
          </p>
          <Link
            to="/"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-neutral-300 transition hover:border-[#cf1b1b]/40 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Ver sitio público
          </Link>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0c0e12]/85 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú de navegación"
              className="rounded-lg p-2 text-neutral-300 hover:bg-white/5 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                Panel administrativo · Demo
              </p>
              <p className="truncate text-sm font-bold text-white sm:text-base">
                {currentSection?.label ?? 'Panel'}
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-neutral-400 md:flex">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <input
                type="text"
                readOnly
                value=""
                placeholder="Buscar (demo)"
                aria-label="Buscar en el panel, demostración sin funcionalidad"
                className="w-40 bg-transparent text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none xl:w-56"
              />
            </div>

            <button
              type="button"
              aria-label="Notificaciones, demostración sin funcionalidad"
              className="relative rounded-lg p-2 text-neutral-400 hover:bg-white/5 hover:text-white"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-label="Menú de usuario"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2 py-1.5 text-left transition hover:border-[#cf1b1b]/40"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#cf1b1b] to-[#900d0d] text-[11px] font-extrabold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[9rem] truncate text-xs font-semibold text-neutral-200 sm:block">
                  {userName}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-neutral-400 transition ${userMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#14171e] shadow-2xl"
                >
                  <div className="border-b border-white/10 px-3 py-2.5">
                    <p className="truncate text-xs font-bold text-white">{userName}</p>
                    <p className="text-[10px] uppercase tracking-wider text-neutral-500">
                      Sesión autenticada
                    </p>
                  </div>
                  <Link
                    to="/"
                    role="menuitem"
                    className="flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-neutral-300 transition hover:bg-white/5 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Ver sitio público
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          id="contenido-admin"
          className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          <AdminErrorBoundary key={location.pathname}>
            <Outlet />
          </AdminErrorBoundary>
        </main>

        <footer className="border-t border-white/10 px-4 py-6 text-center text-[11px] text-neutral-500 sm:px-6">
          BusTrack Admin · Panel conectado a la API central en producción.
        </footer>
      </div>
    </div>
  );
};
