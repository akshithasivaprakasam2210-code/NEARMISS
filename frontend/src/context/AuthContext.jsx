import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, notificationApi } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nearmiss_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('nearmiss_token'));
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(Boolean(token));

  const refreshUnreadCount = useCallback(async () => {
    if (!localStorage.getItem('nearmiss_token')) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await notificationApi.getUnreadCount();
      setUnreadCount(res.count || 0);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const profile = await authApi.getProfile();
        if (active) {
          setUser(profile);
          localStorage.setItem('nearmiss_user', JSON.stringify(profile));
          await refreshUnreadCount();
        }
      } catch {
        if (active) {
          localStorage.removeItem('nearmiss_token');
          localStorage.removeItem('nearmiss_user');
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token, refreshUnreadCount]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    localStorage.setItem('nearmiss_token', data.token);
    localStorage.setItem('nearmiss_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    localStorage.setItem('nearmiss_token', data.token);
    localStorage.setItem('nearmiss_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('nearmiss_token');
    localStorage.removeItem('nearmiss_user');
    setToken(null);
    setUser(null);
    setUnreadCount(0);
  };

  const updateUserState = (updated) => {
    setUser(updated);
    localStorage.setItem('nearmiss_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'ADMIN',
        unreadCount,
        refreshUnreadCount,
        login,
        register,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
