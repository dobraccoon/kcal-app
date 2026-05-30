import axios from 'axios';

const base = import.meta.env.BASE_URL || '/';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `${base}api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kcal_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers['Accept-Language'] = localStorage.getItem('kcal_lang') || 'en';
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('kcal_token');
      const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
      window.location.href = `${basePath}/auth`;
    }
    return Promise.reject(err);
  }
);
