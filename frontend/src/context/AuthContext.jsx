import { createContext, useContext, useState, useCallback } from 'react';
import { loginUser, registerUser } from '../api/authApi';

const AuthContext = createContext(null);

function loadStoredUser() {
  const raw = localStorage.getItem('kaithari_user');
  return raw ? JSON.parse(raw) : null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser());
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  const persistSession = (authResponse) => {
    const sessionUser = {
      userId: authResponse.userId,
      fullName: authResponse.fullName,
      role: authResponse.role,
    };
    localStorage.setItem('kaithari_token', authResponse.token);
    localStorage.setItem('kaithari_user', JSON.stringify(sessionUser));
    setUser(sessionUser);
  };

  const login = useCallback(async (email, password) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const response = await loginUser({ email, password });
      persistSession(response);
      return response;
    } catch (err) {
      const message = err.response?.data?.error || 'Could not sign in. Check your details and try again.';
      setAuthError(message);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const response = await registerUser(payload);
      persistSession(response);
      return response;
    } catch (err) {
      const message = err.response?.data?.error || 'Could not create your account. Please try again.';
      setAuthError(message);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('kaithari_token');
    localStorage.removeItem('kaithari_user');
    setUser(null);
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    isWeaver: user?.role === 'WEAVER',
    isBuyer: user?.role === 'BUYER',
    authError,
    authLoading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
