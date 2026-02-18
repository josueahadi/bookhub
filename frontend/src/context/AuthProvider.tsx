import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { AuthContext } from '@/context/AuthContext';
import { loginApi, registerApi } from '@/api/auth.api';
import type { User, AuthTokenPayload } from '@/types';

const TOKEN_KEY = 'bookhub_token';

const getStoredUser = (): { user: User; token: string } | null => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    const payload = jwtDecode<AuthTokenPayload>(token);
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    const user: User = { _id: payload.id, name: '', email: payload.email, role: payload.role };
    return { user, token };
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const stored = getStoredUser();
  const [user, setUser] = useState<User | null>(stored?.user ?? null);
  const [token, setToken] = useState<string | null>(stored?.token ?? null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await loginApi(email, password);
      setUser(res.data.user);
      setToken(res.data.token);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await registerApi(name, email, password);
      setUser(res.data.user);
      setToken(res.data.token);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  const isAdmin = useCallback(() => user?.role === 'admin', [user]);

  return (
    <AuthContext
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        isAdmin,
      }}
    >
      {children}
    </AuthContext>
  );
};
