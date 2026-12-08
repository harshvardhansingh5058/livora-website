'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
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
      return null;
    } catch (error) {
      if (error?.response?.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('site_token');
        setToken(null);
        setUser(null);
        setBaseUrl('');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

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
