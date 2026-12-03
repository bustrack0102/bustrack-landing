import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../core/context/AuthContext';
import { canAccessAdmin } from '../../core/services/adminAccess';

export const RequireAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useAuth();
  const location = useLocation();

  if (!canAccessAdmin(session)) {
    return <Navigate to="/denegado" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};
