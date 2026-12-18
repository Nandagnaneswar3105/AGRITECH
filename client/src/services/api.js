import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// Derive backend origin for static /uploads when deployed separately (e.g. Vercel -> Render)
const BACKEND_ORIGIN = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
  : import.meta.env.VITE_SOCKET_URL || '';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agritech_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('agritech_token')) {
      if (err.response?.data?.message?.toLowerCase().includes('token')) {
        localStorage.removeItem('agritech_token');
      }
    }
    return Promise.reject(err);
  }
);

export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const normalizedPath = url.startsWith('/uploads/') ? url : `/uploads/${url}`;
  if (BACKEND_ORIGIN && !BACKEND_ORIGIN.startsWith('/')) {
    return `${BACKEND_ORIGIN}${normalizedPath}`;
  }
  return normalizedPath;
};

export default api;
