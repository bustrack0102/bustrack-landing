import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  AuthResult,
  ProfileActionResult,
  RegisterRequestDto,
  UserSession,
} from '../models/auth';
import {
  loadStoredSession,
  saveStoredSession,
  loginWithApi,
  registerWithApi,
  logoutFromApi,
  deleteAccountFromApi,
} from '../services/authService';

interface AuthContextValue {
  session: UserSession | null;
  isAuthenticated: boolean;
  login: (userName: string, credentialInput: string, rememberMe: boolean) => Promise<AuthResult>;
  register: (request: RegisterRequestDto, rememberMe?: boolean) => Promise<AuthResult>;
  updateSessionIdentity: (userName: string, email: string) => void;
  logout: () => Promise<void>;
  deleteAccount: (confirmationPass: string) => Promise<ProfileActionResult>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<UserSession | null>(() => loadStoredSession());

  const login = useCallback(
    async (userName: string, credentialInput: string, rememberMe: boolean): Promise<AuthResult> => {
      const result = await loginWithApi(userName, credentialInput, rememberMe);
      if (result.succeeded && result.session) {
        setSession(result.session);
      }
      return result;
    },
    []
  );

  const register = useCallback(
    async (request: RegisterRequestDto, rememberMe = true): Promise<AuthResult> => {
      const result = await registerWithApi(request, rememberMe);
      if (result.succeeded && result.session) {
        setSession(result.session);
      }
      return result;
    },
    []
  );

  const updateSessionIdentity = useCallback((userName: string, email: string) => {
    setSession((prev) => {
      if (!prev) return prev;
      const updated: UserSession = {
        ...prev,
        userName: userName.trim() || prev.userName,
        email: email.trim().toLowerCase() || prev.email,
      };
      saveStoredSession(updated);
      return updated;
    });
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    const activeBearer = session?.bearerValue;
    const activeRefresh = session?.refreshValue;
    setSession(null);
    await logoutFromApi(activeBearer, activeRefresh);
  }, [session]);

  const deleteAccount = useCallback(
    async (confirmationPass: string): Promise<ProfileActionResult> => {
      const activeBearer = session?.bearerValue;
      const result = await deleteAccountFromApi(activeBearer, confirmationPass);
      if (result.succeeded) {
        setSession(null);
      }
      return result;
    },
    [session]
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        login,
        register,
        updateSessionIdentity,
        logout,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return ctx;
}
