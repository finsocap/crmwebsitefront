import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setAuth, clearAuth } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [rights, setRights] = useState([]);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    try {
      const data = await api.me();
      setAuth(sessionStorage.getItem('fcms_token'), data.csrf || sessionStorage.getItem('fcms_csrf'));
      setUser(data.user);
      setRights(data.rights || []);
    } catch {
      clearAuth();
      setUser(null);
      setRights([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { bootstrap(); }, [bootstrap]);

  const login = async (email, password) => {
    const { token, csrf } = await api.login(email, password);
    setAuth(token, csrf);
    await bootstrap();
  };

  const logout = async () => {
    try { await api.logout(); } catch {}
    clearAuth();
    setUser(null);
    setRights([]);
  };

  const can = useCallback((perm) => !perm || rights.includes('admin') || rights.includes(perm), [rights]);

  return (
    <AuthContext.Provider value={{ user, rights, loading, login, logout, can, refresh: bootstrap }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
