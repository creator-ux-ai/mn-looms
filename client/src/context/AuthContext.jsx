import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, clearAdminToken, getAdminToken, setAdminToken } from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function verifySession() {
      const token = getAdminToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest('/api/admin/auth/me', { auth: true });
        setAdmin(data.admin);
      } catch {
        clearAdminToken();
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    }

    verifySession();
  }, []);

  async function login(email, password) {
    const data = await apiRequest('/api/admin/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAdminToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }

  async function setupFirstAdmin(name, email, password) {
    const data = await apiRequest('/api/admin/auth/setup', {
      method: 'POST',
      body: { name, email, password },
    });
    setAdminToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }

  function logout() {
    clearAdminToken();
    setAdmin(null);
  }

  return (
    <AuthContext.Provider value={{ admin, loading, login, setupFirstAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
