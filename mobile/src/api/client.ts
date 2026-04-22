import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api';

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('kcal_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const lang = await SecureStore.getItemAsync('kcal_lang');
  config.headers['Accept-Language'] = lang || 'en';
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await SecureStore.deleteItemAsync('kcal_token');
    }
    return Promise.reject(err);
  }
);
