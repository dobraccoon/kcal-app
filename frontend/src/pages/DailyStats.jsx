import { useState, useEffect } from 'react';
import { mealsApi } from '../api/meals';
import './DailyStats.css';

function DailyStats() {
  const [stats, setStats] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, [date]);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await mealsApi.getCaloriesAndPfcByDate(date);
      setStats(response.data);
    } catch (err) {
      setError('Ошибка при загрузке статистики');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="daily-stats">
      <h1>Статистика за дату</h1>
      
      <div className="date-selector">
        <label htmlFor="date-select">Выберите дату:</label>
        <input
          type="date"
          id="date-select"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {loading && <div className="loading">Загрузка...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && stats && (
        <div className="stats-container">
          <div className="stats-grid">
            <div className="stat-card calories">
              <div className="stat-label">Калории</div>
              <div className="stat-value">
                {stats.caloriesSum?.toFixed(1) || '0.0'} ккал
              </div>
            </div>
            <div className="stat-card proteins">
              <div className="stat-label">Белки</div>
              <div className="stat-value">
                {stats.proteinsSum?.toFixed(1) || '0.0'} г
              </div>
            </div>
            <div className="stat-card carbohydrates">
              <div className="stat-label">Углеводы</div>
              <div className="stat-value">
                {stats.carbohydratesSum?.toFixed(1) || '0.0'} г
              </div>
            </div>
            <div className="stat-card fats">
              <div className="stat-label">Жиры</div>
              <div className="stat-value">
                {stats.fatsSum?.toFixed(1) || '0.0'} г
              </div>
            </div>
          </div>
          <div className="date-info">
            Дата: {new Date(stats.date).toLocaleDateString('ru-RU')}
          </div>
        </div>
      )}

      {!loading && !error && !stats && (
        <div className="empty-state">
          Нет данных за выбранную дату
        </div>
      )}
    </div>
  );
}

export default DailyStats;

