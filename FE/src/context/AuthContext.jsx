import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, getToken, getStoredUser, clearSession } from '../services/api.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [authLoading, setAuthLoading] = useState(false);
  const toast = useToast();

  const isAuthenticated = Boolean(getToken() && user);

  const refreshUser = useCallback(async () => {
    if (!getToken()) return null;
    try {
      const fresh = await authApi.getMe();
      setUser(fresh);
      return fresh;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (getToken()) {
      refreshUser();
    }
  }, [refreshUser]);

  useEffect(() => {
    const handleExpired = () => {
      clearSession();
      setUser(null);
      toast.error('Session expired. Please sign in again.');
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [toast]);

  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const res = await authApi.login(email, password);
      setUser(res.user);
      toast.success(`Welcome back, ${res.user?.name || 'User'}!`);
      return res;
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (payload) => {
    setAuthLoading(true);
    try {
      const res = await authApi.register(payload);
      setUser(res.user);
      toast.success('Workspace created! Welcome to TaxPulse Pro.');
      return res;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
    toast.info('Logged out successfully.');
  }, [toast]);

  const updateUserState = useCallback((updated) => {
    setUser(updated);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        authLoading,
        login,
        register,
        logout,
        refreshUser,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
