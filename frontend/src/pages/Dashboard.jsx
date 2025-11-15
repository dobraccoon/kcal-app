import { useState, useEffect } from 'react';
import { mealsApi } from '../api/meals';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTodayData();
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
      <div className="stats-grid">
        <div className="stat-card calories">
          <div className="stat-label">Калории</div>
          <div className="stat-value">
            {Math.round(stats?.caloriesSum || 0)} ккал
          </div>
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

