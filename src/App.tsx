import React, { useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider } from './core/context/AuthContext';
import { trackPageView } from './core/analytics/gtag';
import { Navbar } from './shared/components/Navbar';
import { Footer } from './shared/components/Footer';
import { RequireAuth } from './shared/components/RequireAuth';
import { RequireAdmin } from './shared/components/RequireAdmin';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { DataHandlingPage } from './pages/DataHandlingPage';
import { DeniedPage } from './pages/DeniedPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { adminSections } from './pages/admin/adminSections';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminSectionPage } from './pages/admin/AdminSectionPage';
import { AdminUsuariosPage } from './pages/admin/AdminUsuariosPage';
import { AdminServiceStatusPage } from './pages/admin/AdminServiceStatusPage';
import { AdminGenAiPage } from './pages/admin/AdminGenAiPage';
import { AdminMlPage } from './pages/admin/AdminMlPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminNotFoundPage } from './pages/admin/AdminNotFoundPage';
import {
  AdminConnectedResourcePage,
  isConnectedResourceKey,
} from './pages/admin/AdminConnectedResourcePage';

const RouteAnalyticsTracker: React.FC = () => {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);
  return null;
};

export const AppRoutes: React.FC = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isAccountSession = location.pathname.startsWith('/panel');
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <>
        <RouteAnalyticsTracker />
        <RequireAuth>
          <RequireAdmin>
            <Routes>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                {adminSections
                  .filter((section) => section.kind !== 'dashboard')
                  .map((section) => {
                    const element =
                      section.key === 'usuarios' ? (
                        <AdminUsuariosPage />
                      ) : section.key === 'estado-servicios' ? (
                        <AdminServiceStatusPage />
                      ) : section.key === 'inteligencia-artificial' ? (
                        <AdminGenAiPage />
                      ) : section.key === 'machine-learning' ? (
                        <AdminMlPage />
                      ) : section.key === 'actividad-auditoria' ? (
                        <AdminAuditPage />
                      ) : section.key === 'configuracion' ? (
                        <AdminSettingsPage />
                      ) : isConnectedResourceKey(section.key) ? (
                        <AdminConnectedResourcePage resourceKey={section.key} />
                      ) : (
                        <AdminSectionPage sectionKey={section.key} />
                      );
                    return <Route key={section.key} path={section.path} element={element} />;
                  })}
                <Route path="paradas" element={<AdminConnectedResourcePage resourceKey="paradas" />} />
                <Route path="*" element={<AdminNotFoundPage />} />
              </Route>
            </Routes>
          </RequireAdmin>
        </RequireAuth>
      </>
    );
  }

  return (
    <div
      className={`flex min-h-screen flex-col ${
        isAccountSession ? 'bg-[#fbf9f8] text-[#1b1c1c]' : 'bg-[#0c0e12] text-neutral-100'
      }`}
    >
      <RouteAnalyticsTracker />
      {!isHome && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/panel"
            element={
              <RequireAuth>
                <DashboardPage />
              </RequireAuth>
            }
          />
          <Route path="/privacidad" element={<PrivacyPage />} />
          <Route path="/manejo-datos" element={<DataHandlingPage />} />
          <Route path="/denegado" element={<DeniedPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isHome && !isAccountSession && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
};

export default App;
