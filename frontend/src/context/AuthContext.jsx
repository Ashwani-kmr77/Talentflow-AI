import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('talentflow_user')); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('talentflow_token')));

  useEffect(() => {
    if (!localStorage.getItem('talentflow_token')) { setLoading(false); return; }
    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem('talentflow_user', JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem('talentflow_token');
        localStorage.removeItem('talentflow_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const storeSession = (data) => {
    localStorage.setItem('talentflow_token', data.token);
    localStorage.setItem('talentflow_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return storeSession(data);
  };

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details);
    return storeSession(data);
  };

  const logout = () => {
    localStorage.removeItem('talentflow_token');
    localStorage.removeItem('talentflow_user');
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
