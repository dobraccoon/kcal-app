import { useState, useEffect } from 'react';
import { mealsApi } from '../api/meals';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTodayStats();
  }, []);

  const loadTodayStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      const response = await mealsApi.getCaloriesAndPfcByDate(today);
      setStats(response.data);
    } catch (err) {
      setError('Ошибка при загрузке данных');
      console.error(err);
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

  if (error) {
    return (
      <div className="dashboard">
        <h1>Главная</h1>
        <div className="error">{error}</div>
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
            {stats?.caloriesSum?.toFixed(1) || '0.0'} ккал
          </div>
        </div>
        <div className="stat-card proteins">
          <div className="stat-label">Белки</div>
          <div className="stat-value">
            {stats?.proteinsSum?.toFixed(1) || '0.0'} г
          </div>
        </div>
        <div className="stat-card carbohydrates">
          <div className="stat-label">Углеводы</div>
          <div className="stat-value">
            {stats?.carbohydratesSum?.toFixed(1) || '0.0'} г
          </div>
        </div>
        <div className="stat-card fats">
          <div className="stat-label">Жиры</div>
          <div className="stat-value">
            {stats?.fatsSum?.toFixed(1) || '0.0'} г
          </div>
        </div>
      </div>
      <div className="date-info">
        Дата: {stats?.date || new Date().toLocaleDateString('ru-RU')}
      </div>
    </div>
  );
}

export default Dashboard;

