import { useState, useCallback, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { AuthContext } from '@/context/AuthContext';
import { loginApi, registerApi } from '@/api/auth.api';
import type { User, AuthTokenPayload } from '@/types';

const TOKEN_KEY = 'bookhub_token';

// Reads the JWT from localStorage, validates it hasn't expired, and
// reconstructs a User object from the token payload. Returns null if
// the token is missing, malformed, or expired (and cleans up storage).
const getStoredUser = (): { user: User; token: string } | null => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    const payload = jwtDecode<AuthTokenPayload>(token);
    // JWT exp is in seconds; Date.now() is in milliseconds — multiply to compare
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
    const user: User = { _id: payload.id, name: '', email: payload.email, role: payload.role };
    return { user, token };
  } catch {
    // Token is malformed — remove it to avoid a broken auth state
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Lazy initializers: getStoredUser() runs once on mount, not on every render
  const [user, setUser] = useState<User | null>(() => getStoredUser()?.user ?? null);
  const [token, setToken] = useState<string | null>(() => getStoredUser()?.token ?? null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await loginApi(email, password);
      localStorage.setItem(TOKEN_KEY, res.data.token);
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
      localStorage.setItem(TOKEN_KEY, res.data.token);
      setUser(res.data.user);
      setToken(res.data.token);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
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
