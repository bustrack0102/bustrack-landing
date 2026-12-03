import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  UserCheck,
  Lock,
  LogOut,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Trash2,
  AlertTriangle,
  Save,
  Mail,
  User,
  Pencil,
  X,
} from 'lucide-react';
import { useAuth } from '../core/context/AuthContext';
import {
  getMyProfileFromApi,
  updateMyProfileFromApi,
} from '../core/services/authService';
import type { UsuarioPerfilDetalleDto } from '../core/models/auth';

export const DashboardPage: React.FC = () => {
  const { session, updateSessionIdentity, logout, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<UsuarioPerfilDetalleDto | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [nombreCompleto, setNombreCompleto] = useState(session?.userName ?? '');
  const [correo, setCorreo] = useState(session?.email ?? '');
  const [currentSecret, setCurrentSecret] = useState('');
  const [newSecret, setNewSecret] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [dangerUnlocked, setDangerUnlocked] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmIrreversible, setConfirmIrreversible] = useState(false);
  const [deleteSecret, setDeleteSecret] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      setLoadingProfile(true);
      setProfileError(null);
      const res = await getMyProfileFromApi(session?.bearerValue);
      if (!active) return;

      if (res.succeeded && res.data) {
        setProfile(res.data);
        setNombreCompleto(res.data.nombreCompleto);
        setCorreo(res.data.correo);
      } else if (res.message) {
        setProfileError(res.message);
      }
      setLoadingProfile(false);
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [session?.bearerValue]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    if (!nombreCompleto.trim() || !correo.trim()) {
      setSaveError('El nombre completo y el correo electrónico son obligatorios.');
      return;
    }

    if (newSecret.trim() && !currentSecret.trim()) {
      setSaveError('Ingresa tu contraseña actual para establecer una nueva contraseña.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await updateMyProfileFromApi(session?.bearerValue, {
        nombreCompleto: nombreCompleto.trim(),
        correo: correo.trim(),
        passwordActual: currentSecret.trim() || undefined,
        nuevaPassword: newSecret.trim() || undefined,
      });

      if (res.succeeded && res.data) {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                nombreCompleto: res.data!.nombreCompleto,
                correo: res.data!.correo,
              }
            : prev
        );
        updateSessionIdentity(res.data.nombreCompleto, res.data.correo);
        setCurrentSecret('');
        setNewSecret('');
        setIsEditingProfile(false);
        setSaveMessage('Tu perfil se actualizó correctamente.');
      } else {
        setSaveError(res.message || 'No pudimos actualizar tu perfil.');
      }
    } catch {
      setSaveError('Ocurrió un error inesperado al actualizar tu perfil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setNombreCompleto(profile?.nombreCompleto ?? session?.userName ?? '');
    setCorreo(profile?.correo ?? session?.email ?? '');
    setCurrentSecret('');
    setNewSecret('');
    setSaveError(null);
    setIsEditingProfile(false);
  };

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    if (!confirmIrreversible) {
      setDeleteError('Confirma que entiendes que esta acción es permanente e irreversible.');
      return;
    }
    if (!deleteSecret.trim()) {
      setDeleteError('Ingresa tu contraseña actual para confirmar la eliminación.');
      return;
    }

    setDeletingAccount(true);
    try {
      const result = await deleteAccount(deleteSecret);
      if (result.succeeded) {
        navigate('/login', { replace: true });
      } else {
        setDeleteError(
          result.message ||
            'No pudimos eliminar la cuenta. Verifica tu contraseña e inténtalo nuevamente.'
        );
      }
    } catch {
      setDeleteError('Ocurrió un error inesperado al eliminar la cuenta.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const displayName = profile?.nombreCompleto || session?.userName;
  const displayEmail = profile?.correo || session?.email || 'No especificado';

  return (
    <div className="w-full bg-[#fbf9f8] min-h-[calc(100vh-72px)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-[#fff0e8] via-white to-[#fff8f4] p-6 sm:p-8 shadow-warm-md">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cf1b1b]/30 bg-[#fff0e8] px-3 py-1 text-xs font-bold text-[#900d0d]">
              <Lock className="h-3.5 w-3.5 text-[#cf1b1b]" aria-hidden="true" />
              Sesión protegida
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-[#1b1c1c] sm:text-3xl">
              Bienvenido, {displayName}
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              Administra los datos de tu cuenta en el Portal BusTrack.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#cf1b1b] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-red-500/20 transition hover:bg-[#900d0d]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </div>

      {profileError && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>{profileError}</span>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e8] text-[#cf1b1b]">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#1b1c1c]">Cuenta</h2>
          <p className="mt-1 text-sm text-neutral-700">
            Nombre: <span className="font-bold text-[#cf1b1b]">{displayName}</span>
          </p>
          <p className="mt-1 text-xs text-neutral-600">Correo: {displayEmail}</p>
          <p className="mt-1 text-xs text-neutral-500">
            Rol: {profile?.rol || session?.rol || 'Usuario'}
          </p>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e8] text-[#cf1b1b]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#1b1c1c]">Seguridad</h2>
          <p className="mt-1 text-xs leading-relaxed text-neutral-600">
            Tu sesión está protegida con token Bearer y expiración acotada a 24 horas.
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#900d0d]">
            <Clock className="h-3.5 w-3.5 text-[#cf1b1b]" aria-hidden="true" />
            Expira:{' '}
            {session?.expiresAtIso
              ? new Date(session.expiresAtIso).toLocaleString('es-MX')
              : '24h'}
          </p>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e8] text-[#cf1b1b]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#1b1c1c]">Actividad de la cuenta</h2>
          {loadingProfile ? (
            <p className="mt-2 text-xs text-neutral-500">Cargando información de la cuenta...</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-xs text-neutral-600">
              <li>
                Viajes guardados:{' '}
                <strong className="text-[#1b1c1c]">{profile?.totalViajesGuardados ?? 0}</strong>
              </li>
              <li>
                Calificaciones:{' '}
                <strong className="text-[#1b1c1c]">{profile?.totalCalificaciones ?? 0}</strong>
              </li>
              <li>
                Telemetría sensores:{' '}
                <strong className="text-[#1b1c1c]">
                  {profile?.consentimientoSensoresActivo ? 'Activa' : 'Desactivada'}
                </strong>
              </li>
            </ul>
          )}
        </div>
      </div>

      <section className="mt-8 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#1b1c1c]">Administrar perfil</h2>
              {!isEditingProfile && (
                <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-600">
                  <Lock className="h-3 w-3 text-[#cf1b1b]" aria-hidden="true" />
                  Campos protegidos
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-neutral-600">
              {isEditingProfile
                ? 'Edita tus datos y guarda los cambios. Al finalizar volverán a bloquearse.'
                : 'Tus datos están bloqueados para evitar cambios accidentales. Desbloquéalos solo si deseas editarlos.'}
            </p>
          </div>
          {!isEditingProfile && (
            <button
              type="button"
              onClick={() => {
                setSaveMessage(null);
                setSaveError(null);
                setIsEditingProfile(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#1b1c1c] transition hover:border-[#cf1b1b] hover:text-[#cf1b1b]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Editar datos</span>
            </button>
          )}
        </div>

        {saveMessage && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800"
          >
            {saveMessage}
          </div>
        )}

        {saveError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800"
          >
            {saveError}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]">
              Nombre completo
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="profile-name"
                type="text"
                value={nombreCompleto}
                onChange={(e) => setNombreCompleto(e.target.value)}
                disabled={!isEditingProfile}
                readOnly={!isEditingProfile}
                className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm focus:outline-none ${
                  isEditingProfile
                    ? 'border-neutral-300 bg-white text-[#1b1c1c] focus:border-[#cf1b1b] focus:ring-2 focus:ring-[#cf1b1b]/20'
                    : 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-600'
                }`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-email" className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="profile-email"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                disabled={!isEditingProfile}
                readOnly={!isEditingProfile}
                className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm focus:outline-none ${
                  isEditingProfile
                    ? 'border-neutral-300 bg-white text-[#1b1c1c] focus:border-[#cf1b1b] focus:ring-2 focus:ring-[#cf1b1b]/20'
                    : 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-600'
                }`}
              />
            </div>
          </div>

          {isEditingProfile && (
            <>
              <div>
                <label
                  htmlFor="profile-current-password"
                  className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]"
                >
                  Contraseña actual (opcional para cambiar contraseña)
                </label>
                <input
                  id="profile-current-password"
                  type="password"
                  value={currentSecret}
                  onChange={(e) => setCurrentSecret(e.target.value)}
                  placeholder="Solo si deseas cambiarla"
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm text-[#1b1c1c] focus:border-[#cf1b1b] focus:outline-none focus:ring-2 focus:ring-[#cf1b1b]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-new-password"
                  className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]"
                >
                  Nueva contraseña (opcional)
                </label>
                <input
                  id="profile-new-password"
                  type="password"
                  value={newSecret}
                  onChange={(e) => setNewSecret(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm text-[#1b1c1c] focus:border-[#cf1b1b] focus:outline-none focus:ring-2 focus:ring-[#cf1b1b]/20"
                />
              </div>

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1b1c1c] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{savingProfile ? 'Guardando...' : 'Guardar cambios'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={savingProfile}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs font-bold text-[#1b1c1c] transition hover:bg-neutral-100 disabled:opacity-60"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Cancelar</span>
                </button>
              </div>
            </>
          )}
        </form>
      </section>

      <section className="mt-8 rounded-3xl border border-rose-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#1b1c1c]">
              <Trash2 className="h-4 w-4 text-[#cf1b1b]" aria-hidden="true" />
              Eliminar cuenta permanentemente
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neutral-600">
              Esta acción anonimiza tu perfil, revoca tus sesiones activas y elimina tus datos asociados. No se puede deshacer.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDangerUnlocked((prev) => !prev);
                setShowDeleteConfirm(false);
                setConfirmIrreversible(false);
                setDeleteSecret('');
                setDeleteError(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-xs font-bold text-neutral-700 transition hover:bg-neutral-100"
            >
              <Lock className="h-3.5 w-3.5 text-[#cf1b1b]" aria-hidden="true" />
              <span>{dangerUnlocked ? 'Bloquear eliminación' : 'Desbloquear eliminación'}</span>
            </button>
            <button
              type="button"
              disabled={!dangerUnlocked}
              onClick={() => {
                setDeleteError(null);
                setConfirmIrreversible(false);
                setDeleteSecret('');
                setShowDeleteConfirm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#cf1b1b] px-4 py-2.5 text-xs font-bold text-[#cf1b1b] transition hover:bg-[#fff0e8] disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Eliminar mi cuenta</span>
            </button>
          </div>
        </div>

        {showDeleteConfirm && (
          <div
            className="mt-5 rounded-2xl border border-rose-200 bg-[#fff5f5] p-5"
            role="group"
            aria-labelledby="delete-account-confirm-title"
          >
            <h3 id="delete-account-confirm-title" className="flex items-center gap-2 text-sm font-bold text-[#900d0d]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              Confirmar eliminación definitiva
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-700">
              ¿Eliminar permanentemente la cuenta de <span className="font-bold">{displayName}</span> y todos sus datos? Esta acción es irreversible.
            </p>
            <div className="mt-3 flex items-start gap-2">
              <input
                id="delete-confirm-irreversible"
                type="checkbox"
                checked={confirmIrreversible}
                onChange={(e) => setConfirmIrreversible(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-rose-300 text-[#cf1b1b] focus:ring-[#cf1b1b]"
              />
              <label htmlFor="delete-confirm-irreversible" className="text-xs font-medium text-neutral-700">
                Entiendo que esta acción es permanente e irreversible.
              </label>
            </div>
            <div className="mt-3 max-w-sm">
              <label
                htmlFor="delete-account-password"
                className="mb-1 block text-xs font-semibold text-[#1b1c1c]"
              >
                Confirma tu contraseña actual
              </label>
              <input
                id="delete-account-password"
                type="password"
                value={deleteSecret}
                onChange={(e) => setDeleteSecret(e.target.value)}
                placeholder="Contraseña actual"
                className="w-full rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-xs text-[#1b1c1c] focus:border-[#cf1b1b] focus:outline-none focus:ring-2 focus:ring-[#cf1b1b]/20"
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deletingAccount || !confirmIrreversible || !deleteSecret.trim()}
                className="inline-flex items-center justify-center rounded-xl bg-[#cf1b1b] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#900d0d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingAccount ? 'Eliminando...' : 'Sí, eliminar permanentemente'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setConfirmIrreversible(false);
                  setDeleteSecret('');
                }}
                disabled={deletingAccount}
                className="inline-flex items-center justify-center rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-[#1b1c1c] transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {deleteError && (
          <p role="alert" className="mt-4 text-xs font-semibold text-[#900d0d]">
            {deleteError}
          </p>
        )}
      </section>

      <div className="mt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#cf1b1b] hover:text-[#900d0d]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al inicio de BusTrack</span>
        </Link>
      </div>
      </div>
    </div>
  );
};
