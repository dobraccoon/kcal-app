import axios from 'axios';
import i18n from '../i18n';

const base = import.meta.env.BASE_URL || '/';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `${base}api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kcal_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // i18n.language is the actual UI language (saved choice or browser auto-detect);
  // kcal_lang alone misses the auto-detect case.
  config.headers['Accept-Language'] = i18n.language || localStorage.getItem('kcal_lang') || 'en';
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && import.meta.env.VITE_SINGLE_USER !== 'true') {
      localStorage.removeItem('kcal_token');
      const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
      window.location.href = `${basePath}/auth`;
    }
    return Promise.reject(err);
  }
);
