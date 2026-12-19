import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/services';
import type { AuthResponse, UserSummary } from '../types';

interface AuthContextValue {
  user: UserSummary | null;
  loading: boolean;
  setSession: (auth: AuthResponse) => void;
  logout: () => void;
  isAdminOrMod: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sc_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('sc_access_token');
        localStorage.removeItem('sc_refresh_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const setSession = (auth: AuthResponse) => {
    localStorage.setItem('sc_access_token', auth.accessToken);
    localStorage.setItem('sc_refresh_token', auth.refreshToken);
    setUser(auth.user);
  };

  const logout = () => {
    localStorage.removeItem('sc_access_token');
    localStorage.removeItem('sc_refresh_token');
    setUser(null);
  };

  const isAdminOrMod = Boolean(
    user?.roles.some((r) => r === 'ADMIN' || r === 'MODERATOR')
  );

  return (
    <AuthContext.Provider value={{ user, loading, setSession, logout, isAdminOrMod }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
