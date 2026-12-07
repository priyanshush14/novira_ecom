import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('novira_admin_token')));

  useEffect(() => {
    const token = localStorage.getItem('novira_admin_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => setAdminUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('novira_admin_token');
        setAdminUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('novira_admin_token', res.data.token);
    setAdminUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('novira_admin_token');
    setAdminUser(null);
  };

  return (
    <AuthContext.Provider value={{ adminUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
