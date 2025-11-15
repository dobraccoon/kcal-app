import { useState, useEffect } from 'react';
import { mealsApi } from '../api/meals';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [calorieLimit, setCalorieLimit] = useState(null);

  useEffect(() => {
    loadTodayData();
    // Загружаем лимит калорий из localStorage
    const savedLimit = localStorage.getItem('dailyCalorieLimit');
    if (savedLimit) {
      setCalorieLimit(parseInt(savedLimit));
    }
    // Слушаем изменения в localStorage (если лимит изменится в другой вкладке)
    const handleStorageChange = () => {
      const limit = localStorage.getItem('dailyCalorieLimit');
      setCalorieLimit(limit ? parseInt(limit) : null);
    };
    
    // Слушаем кастомное событие для обновления в той же вкладке
    const handleCalorieLimitUpdate = () => {
      const limit = localStorage.getItem('dailyCalorieLimit');
      setCalorieLimit(limit ? parseInt(limit) : null);
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('calorieLimitUpdated', handleCalorieLimitUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('calorieLimitUpdated', handleCalorieLimitUpdate);
    };
  }, []);

  const loadTodayData = async () => {
    try {
      setLoading(true);
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      
      // Загружаем статистику и список приемов пищи параллельно
      const [statsResponse, mealsResponse] = await Promise.all([
        mealsApi.getCaloriesAndPfcByDate(today),
        mealsApi.getByDate(today)
      ]);
      
      setStats(statsResponse.data);
      setMeals(mealsResponse.data);
    } catch (err) {
      // Если ошибка, показываем нули вместо ошибки
      const today = new Date().toISOString().split('T')[0];
      setStats({
        caloriesSum: 0,
        proteinsSum: 0,
        carbohydratesSum: 0,
        fatsSum: 0,
        date: today,
      });
      setMeals([]);
      console.error('Ошибка при загрузке данных:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <h1>Главная</h1>
        <div className="loading">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1>Статистика за сегодня</h1>
      {calorieLimit && (
        <div className="calorie-limit-section">
          <div className="calorie-limit-header">
            <span className="calorie-limit-label">Дневной лимит: {calorieLimit} ккал</span>
            <span className="calorie-progress-text">
              {Math.round(stats?.caloriesSum || 0)} / {calorieLimit} ккал
            </span>
          </div>
          <div className="calorie-progress-bar">
            <div 
              className="calorie-progress-fill"
              style={{
                width: `${Math.min(100, ((stats?.caloriesSum || 0) / calorieLimit) * 100)}%`,
                backgroundColor: (stats?.caloriesSum || 0) > calorieLimit ? '#e74c3c' : '#27ae60'
              }}
            />
          </div>
          <div className="calorie-progress-percent">
            {Math.round(((stats?.caloriesSum || 0) / calorieLimit) * 100)}% от лимита
          </div>
        </div>
      )}
      
      <div className="stats-grid">
        <div className="stat-card calories">
          <div className="stat-label">Калории</div>
          <div className="stat-value">
            {Math.round(stats?.caloriesSum || 0)} ккал
          </div>
          {calorieLimit && (
            <div className="stat-sublabel">
              из {calorieLimit} ккал
            </div>
          )}
        </div>
        <div className="stat-card proteins">
          <div className="stat-label">Белки</div>
          <div className="stat-value">
            {Math.round(stats?.proteinsSum || 0)} г
          </div>
        </div>
        <div className="stat-card fats">
          <div className="stat-label">Жиры</div>
          <div className="stat-value">
            {Math.round(stats?.fatsSum || 0)} г
          </div>
        </div>
        <div className="stat-card carbohydrates">
          <div className="stat-label">Углеводы</div>
          <div className="stat-value">
            {Math.round(stats?.carbohydratesSum || 0)} г
          </div>
        </div>
      </div>
      <div className="date-info">
        Дата: {stats?.date ? new Date(stats.date).toLocaleDateString('ru-RU') : new Date().toLocaleDateString('ru-RU')}
      </div>

      <div className="meals-section">
        <h2>Приемы пищи за сегодня</h2>
        {meals.length === 0 ? (
          <div className="empty-meals">
            Нет приемов пищи за сегодня
          </div>
        ) : (
          <div className="meals-list">
            {meals.map((meal) => (
              <div key={meal.id} className="meal-item">
                <div className="meal-info">
                  <div className="meal-name">{meal.name}</div>
                  <div className="meal-type">{meal.mealType || 'Перекус'}</div>
                </div>
                <div className="meal-values">
                  <div className="meal-value">
                    <span className="meal-value-label">Вес:</span>
                    <span className="meal-value-number">{meal.weight} г</span>
                  </div>
                  <div className="meal-value">
                    <span className="meal-value-label">Ккал:</span>
                    <span className="meal-value-number">{Math.round(meal.calories || 0)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;

