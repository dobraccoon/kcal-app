import apiClient from './client';

export const mealsApi = {
  // Добавить продукт в прием пищи (текущая дата)
  addMealFromProduct: (productId, weight) => 
    apiClient.post(`/meals/${productId}/${weight}`),
  
  // Добавить продукт в прием пищи с датой
  addMealFromProductWithDate: (productId, weight, date, mealType) => 
    apiClient.post(`/meals/${productId}/${weight}/${date}`, null, {
      params: { mealType: mealType || 'Перекус' }
    }),
  
  // Создать прием пищи (JSON, текущая дата)
  createMeal: (data) => apiClient.post('/meals', data),
  
  // Создать прием пищи с датой
  createMealWithDate: (date, data) => apiClient.post(`/meals/${date}`, data),
  
  // Получить приемы пищи за дату
  getByDate: (date) => apiClient.get(`/meals/${date}`),
  
  // Обновить прием пищи
  update: (id, data) => apiClient.put(`/meals/${id}`, data),
  
  // Удалить прием пищи
  delete: (id) => apiClient.delete(`/meals/${id}`),
  
  // Получить суммарные калории за дату
  getCaloriesByDate: (date) => apiClient.get(`/meals/calories/${date}`),
  
  // Получить калории и БЖУ за дату
  getCaloriesAndPfcByDate: (date) => apiClient.get(`/meals/calories/${date}/pfc`),
};

