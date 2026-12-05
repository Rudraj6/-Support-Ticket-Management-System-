import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authMessage, setAuthMessage] = useState('');

  const signOut = useCallback(() => {
    setUser(null);
  }, []);
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setAuthMessage('Your session expired. Please log in again.');
    });
    authApi
      .getMe()
      .then(({ data }) => setUser(data.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (values) => {
    const { data } = await authApi.login(values);
    setUser(data.data.user);
    setAuthMessage('');
    return data.data.user;
  }, []);
  const register = useCallback(async (values) => authApi.register(values), []);
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const clearAuthMessage = useCallback(() => setAuthMessage(''), []);
  const value = useMemo(
    () => ({ user, loading, login, register, logout, authMessage, clearAuthMessage }),
    [user, loading, login, register, logout, authMessage, clearAuthMessage],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
