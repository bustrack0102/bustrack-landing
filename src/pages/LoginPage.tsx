import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../core/context/AuthContext';
import { loadRememberedLogin, saveRememberedLogin } from '../core/services/authService';
import { resolvePostLoginTarget } from '../core/services/adminAccess';
import { BusTrackLogo } from '../shared/components/BusTrackLogo';

type AuthMode = 'login' | 'register';

export const LoginPage: React.FC = () => {
  const { isAuthenticated, session, login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnUrlParam = searchParams.get('returnUrl');
  const initialMode: AuthMode = searchParams.get('modo') === 'registro' ? 'register' : 'login';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [usuario, setUsuario] = useState(() => loadRememberedLogin());
  const [claveInput, setClaveInput] = useState('');
  const [confirmClaveInput, setConfirmClaveInput] = useState('');
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);
  const [recordarme, setRecordarme] = useState(() => Boolean(loadRememberedLogin()));
  const [showClave, setShowClave] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [nameError, setNameError] = useState<string | null>(null);
  const [userError, setUserError] = useState<string | null>(null);
  const [claveError, setClaveError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [privacyError, setPrivacyError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      const target = resolvePostLoginTarget(session, returnUrlParam);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, navigate, returnUrlParam, session]);

  const clearErrors = () => {
    setNameError(null);
    setUserError(null);
    setClaveError(null);
    setConfirmError(null);
    setPrivacyError(null);
    setFormError(null);
  };

  const handleModeSwitch = (nextMode: AuthMode) => {
    setMode(nextMode);
    clearErrors();
  };

  const handleKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    const trimmedUser = usuario.trim();
    let hasValidationError = false;

    if (mode === 'register') {
      if (!nombreCompleto.trim()) {
        setNameError('El nombre completo es obligatorio.');
        hasValidationError = true;
      }

      if (!trimmedUser || !trimmedUser.includes('@')) {
        setUserError('Ingresa un correo electrónico válido.');
        hasValidationError = true;
      }

      if (claveInput.length < 8) {
        setClaveError('La contraseña debe tener al menos 8 caracteres.');
        hasValidationError = true;
      }

      if (claveInput !== confirmClaveInput) {
        setConfirmError('Las contraseñas no coinciden.');
        hasValidationError = true;
      }

      if (!aceptaPrivacidad) {
        setPrivacyError('Debes aceptar el aviso de privacidad para crear tu cuenta.');
        hasValidationError = true;
      }
    } else {
      if (!trimmedUser) {
        setUserError('El usuario es obligatorio.');
        hasValidationError = true;
      }

      if (!claveInput) {
        setClaveError('La contraseña es obligatoria.');
        hasValidationError = true;
      }
    }

    if (hasValidationError) {
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        saveRememberedLogin(trimmedUser, recordarme);
      }
      const result =
        mode === 'register'
          ? await register(
              {
                nombreCompleto: nombreCompleto.trim(),
                correo: trimmedUser,
                password: claveInput,
                confirmacionPassword: confirmClaveInput,
                aceptaAvisoPrivacidad: aceptaPrivacidad,
              },
              true
            )
          : await login(trimmedUser, claveInput, recordarme);

      if (result.succeeded) {
        const target = resolvePostLoginTarget(result.session, returnUrlParam);
        navigate(target, { replace: true });
      } else {
        setFormError(result.message || 'No se pudo completar la operación.');
      }
    } catch {
      setFormError('Ocurrió un error inesperado al procesar tu solicitud.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12 bg-[#fbf9f8]">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-block transition hover:scale-105" aria-label="Volver al inicio">
            <BusTrackLogo />
          </Link>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-xl">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff0e8] text-[#cf1b1b] border border-[#ffdbc5]">
              {mode === 'login' ? (
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              ) : (
                <UserPlus className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <h1 className="text-2xl font-extrabold text-[#1b1c1c]">
              {mode === 'login' ? 'Inicio de sesión' : 'Crear cuenta BusTrack'}
            </h1>
            <p className="mt-1.5 text-xs text-neutral-500">
              {mode === 'login'
                ? 'Accede con tu cuenta de BusTrack para administrar tu perfil.'
                : 'Regístrate para acceder y administrar tu cuenta en BusTrack.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Opciones de acceso"
            className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-neutral-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => handleModeSwitch('login')}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                mode === 'login'
                  ? 'bg-white text-[#cf1b1b] shadow-sm'
                  : 'text-neutral-600 hover:text-[#1b1c1c]'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => handleModeSwitch('register')}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                mode === 'register'
                  ? 'bg-white text-[#cf1b1b] shadow-sm'
                  : 'text-neutral-600 hover:text-[#1b1c1c]'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#cf1b1b] mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="mb-4">
                <label
                  htmlFor="input-nombre-completo"
                  className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]"
                >
                  Nombre completo
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                    aria-hidden="true"
                  />
                  <input
                    id="input-nombre-completo"
                    name="nombreCompleto"
                    type="text"
                    autoComplete="name"
                    value={nombreCompleto}
                    onChange={(e) => setNombreCompleto(e.target.value)}
                    placeholder="Tu nombre completo"
                    className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm text-[#1b1c1c] placeholder-neutral-400 focus:border-[#cf1b1b] focus:outline-none focus:ring-2 focus:ring-[#cf1b1b]/20"
                  />
                </div>
                {nameError && (
                  <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                    {nameError}
                  </p>
                )}
              </div>
            )}

            <div className="mb-4">
              <label
                htmlFor="input-usuario"
                className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]"
              >
                {mode === 'register' ? 'Correo electrónico' : 'Correo electrónico o usuario'}
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                  aria-hidden="true"
                />
                <input
                  id="input-usuario"
                  name="usuario"
                  type={mode === 'register' ? 'email' : 'text'}
                  autoComplete={mode === 'register' ? 'email' : 'username'}
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm text-[#1b1c1c] placeholder-neutral-400 focus:border-[#cf1b1b] focus:outline-none focus:ring-2 focus:ring-[#cf1b1b]/20"
                />
              </div>
              {userError && (
                <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                  {userError}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label
                htmlFor="input-clave"
                className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                  aria-hidden="true"
                />
                <input
                  id="input-clave"
                  name="clave"
                  type={showClave ? 'text' : 'password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={claveInput}
                  onChange={(e) => setClaveInput(e.target.value)}
                  onKeyUp={handleKeyEvent}
                  onKeyDown={handleKeyEvent}
                  placeholder={
                    mode === 'register'
                      ? 'Mínimo 8 caracteres (mayúscula, número y símbolo)'
                      : 'Contraseña'
                  }
                  className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-11 text-sm text-[#1b1c1c] placeholder-neutral-400 focus:border-[#cf1b1b] focus:outline-none focus:ring-2 focus:ring-[#cf1b1b]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowClave((prev) => !prev)}
                  aria-label="Mostrar u ocultar contraseña"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                >
                  {showClave ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {capsLockOn && (
                <div
                  role="status"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-amber-700"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  <span>Bloq Mayús activado</span>
                </div>
              )}

              {claveError && (
                <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                  {claveError}
                </p>
              )}
            </div>

            {mode === 'register' ? (
              <>
                <div className="mb-4">
                  <label
                    htmlFor="input-confirmar-clave"
                    className="mb-1.5 block text-xs font-semibold text-[#1b1c1c]"
                  >
                    Confirmar contraseña
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                      aria-hidden="true"
                    />
                    <input
                      id="input-confirmar-clave"
                      name="confirmarClave"
                      type={showClave ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmClaveInput}
                      onChange={(e) => setConfirmClaveInput(e.target.value)}
                      placeholder="Repite tu contraseña"
                      className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm text-[#1b1c1c] placeholder-neutral-400 focus:border-[#cf1b1b] focus:outline-none focus:ring-2 focus:ring-[#cf1b1b]/20"
                    />
                  </div>
                  {confirmError && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                      {confirmError}
                    </p>
                  )}
                </div>

                <div className="mb-5">
                  <div className="flex items-start gap-2">
                    <input
                      id="input-acepta-privacidad"
                      type="checkbox"
                      checked={aceptaPrivacidad}
                      onChange={(e) => setAceptaPrivacidad(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-[#cf1b1b] focus:ring-[#cf1b1b]"
                    />
                    <label htmlFor="input-acepta-privacidad" className="text-xs text-neutral-700">
                      Acepto el{' '}
                      <Link to="/privacidad" className="font-semibold text-[#cf1b1b] hover:underline">
                        Aviso de privacidad
                      </Link>{' '}
                      de BusTrack.
                    </label>
                  </div>
                  {privacyError && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                      {privacyError}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <input
                    id="input-recordarme"
                    type="checkbox"
                    checked={recordarme}
                    onChange={(e) => setRecordarme(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-300 text-[#cf1b1b] focus:ring-[#cf1b1b]"
                  />
                  <label htmlFor="input-recordarme" className="text-xs font-medium text-neutral-700">
                    Recordarme
                  </label>
                </div>
                <p className="mt-1 text-[11px] text-neutral-500">
                  Mantiene tu sesión activa en este equipo.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#cf1b1b] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-md shadow-red-500/20 transition hover:bg-[#900d0d] disabled:opacity-60"
            >
              {mode === 'login' ? (
                <LogIn className="h-4 w-4" aria-hidden="true" />
              ) : (
                <UserPlus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? 'Procesando...'
                  : mode === 'login'
                  ? 'Ingresar'
                  : 'Crear cuenta'}
              </span>
            </button>
          </form>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-neutral-500">
          <ShieldCheck className="h-3.5 w-3.5 text-[#cf1b1b]" aria-hidden="true" />
          <span>Datos protegidos</span>
          <span>·</span>
          <Link to="/privacidad" className="text-[#cf1b1b] font-semibold hover:underline">
            Aviso de privacidad
          </Link>
        </div>
      </div>
    </div>
  );
};
