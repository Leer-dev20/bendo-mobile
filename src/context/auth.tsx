import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, clearToken, getToken, setToken } from '@/lib/api';

export type User = { id: number; name: string; email: string; role: string | null };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (token) {
          const res = await api<{ user: User }>('/me');
          setUser(res.user);
        }
      } catch (e) {
        // On n'efface le jeton que s'il est refusé (pas si le serveur est simplement injoignable)
        if (e instanceof ApiError && e.status === 401) await clearToken();
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api<{ token: string; user: User }>('/login', {
      method: 'POST',
      body: { email, password },
    });
    await setToken(res.token);
    setUser(res.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await api<{ token: string; user: User }>('/register', {
      method: 'POST',
      body: { name, email, password },
    });
    await setToken(res.token);
    setUser(res.user);
  };

  const logout = async () => {
    try {
      await api('/logout', { method: 'POST' });
    } catch {
      // On déconnecte quand même côté téléphone
    }
    await clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
}