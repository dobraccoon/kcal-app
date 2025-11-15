import apiClient from './client';

export const productsApi = {
  // Получить все продукты
  getAll: () => apiClient.get('/products'),
  
  // Получить продукт по ID
  getById: (id) => apiClient.get(`/products/${id}`),
  
  // Поиск продуктов по названию
  search: (name) => apiClient.get(`/products/search/${encodeURIComponent(name)}`),
  
  // Создать продукт
  create: (data) => apiClient.post('/products', data),
  
  // Обновить продукт
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  
  // Удалить продукт
  delete: (id) => apiClient.delete(`/products/${id}`),
};

