'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [baseUrl, setBaseUrl] = useState('');
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (typeof window === 'undefined') return null;
    const storedToken = localStorage.getItem('site_token');
    if (!storedToken) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return null;
    }

    setToken(storedToken);
    try {
      const { data } = await api.get('/auth/profile');
      if (data?._status && data?._data) {
        setUser(data._data);
        setBaseUrl(data._baseUrl || '');
        return data._data;
      }
      localStorage.removeItem('site_token');
      setToken(null);
      setUser(null);
      setBaseUrl('');
      return null;
    } catch (error) {
      const status = error?.response?.status;
      if ((status === 401 || status === 403) && typeof window !== 'undefined') {
        if (status === 403 && error?.response?.data?._message) {
          try {
            sessionStorage.setItem(
              'livora_blocked_message',
              error.response.data._message
            );
          } catch {
            // Ignore storage errors
          }
        }
        localStorage.removeItem('site_token');
        setToken(null);
        setUser(null);
        setBaseUrl('');
        const path = window.location.pathname;
        const isAuthPage =
          path === '/login' ||
          path === '/login-register' ||
          path === '/register' ||
          path === '/forgot-password' ||
          path === '/reset-password';
        if (!isAuthPage) {
          router.replace('/login');
        }
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    if (data?._status && data?._data?.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('site_token', data._data.token);
      }
      setToken(data._data.token);
      setUser(data._data.user || null);
      setBaseUrl(data._baseUrl || '');
    }
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
    const { data } = await api.post('/auth/register', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    if (data?._status && data?._data?.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('site_token', data._data.token);
      }
      setToken(data._data.token);
      setUser(data._data.user || null);
      setBaseUrl(data._baseUrl || '');
    }
    return data;
  }, []);

  const logout = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('site_token');
    }
    setToken(null);
    setUser(null);
    setBaseUrl('');
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    if (data?._status && data?._data) {
      setUser(data._data);
      if (data._baseUrl !== undefined) {
        setBaseUrl(data._baseUrl || '');
      }
    }
    return data;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        baseUrl,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshProfile,
        updateProfile,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
