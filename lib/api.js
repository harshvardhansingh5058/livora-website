import axios from 'axios';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('site_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if ((status === 401 || status === 403) && typeof window !== 'undefined') {
      localStorage.removeItem('site_token');
      const requestUrl = error?.config?.url || '';
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register') ||
        requestUrl.includes('/auth/change-password') ||
        requestUrl.includes('/auth/profile');

      if (status === 403 && !requestUrl.includes('/auth/login')) {
        const msg = error?.response?.data?._message;
        if (msg) {
          try {
            sessionStorage.setItem('livora_blocked_message', msg);
          } catch {
            // Ignore storage errors
          }
        }
      }

      if (
        !isAuthEndpoint &&
        window.location.pathname !== '/login-register' &&
        window.location.pathname !== '/login'
      ) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?._message ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export default api;
