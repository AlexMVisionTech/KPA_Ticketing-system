import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add trailing slash ONLY to single-segment root paths (e.g. /tickets → /tickets/).
    // Sub-paths like /dashboard/stats or /tickets/{id} already match their backend
    // routes directly — adding a slash causes a 307 redirect, which strips the
    // Authorization header when the browser follows it cross-origin (5173 → 8000).
    const pathOnly = (config.url || '').split('?')[0];
    const segments = pathOnly.split('/').filter(Boolean);
    if (!pathOnly.endsWith('/') && segments.length <= 1) {
      config.url = config.url + '/';
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only auto-logout if not on the login endpoint itself
      const url = error.config?.url || '';
      if (!url.includes('/auth/login')) {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(error);
  }
);

export default api;
