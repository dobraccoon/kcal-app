import { useState, useEffect } from 'react';
import { mealsApi } from '../api/meals';
import './DailyStats.css';

function DailyStats() {
  const [stats, setStats] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePreviousDay = () => {
    const currentDate = new Date(date);
    currentDate.setDate(currentDate.getDate() - 1);
    setDate(currentDate.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const currentDate = new Date(date);
    currentDate.setDate(currentDate.getDate() + 1);
    const nextDateStr = currentDate.toISOString().split('T')[0];
    const todayStr = new Date().toISOString().split('T')[0];
    // Не позволяем переходить в будущее
    if (nextDateStr <= todayStr) {
      setDate(nextDateStr);
    }
  };

  const handleToday = () => {
    setDate(new Date().toISOString().split('T')[0]);
  };

  const isToday = () => {
    const today = new Date().toISOString().split('T')[0];
    return date === today;
  };

  const canGoNext = () => {
    const currentDate = new Date(date);
    currentDate.setDate(currentDate.getDate() + 1);
    const nextDateStr = currentDate.toISOString().split('T')[0];
    const todayStr = new Date().toISOString().split('T')[0];
    return nextDateStr <= todayStr;
  };

  useEffect(() => {
    loadStats();
  }, [date]);

  // Обработка навигации с клавиатуры
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Игнорируем, если пользователь вводит текст в input
      if (e.target.tagName === 'INPUT' && e.target.type === 'date') {
        return;
      }
      
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePreviousDay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextDay();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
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
        <button
          className="date-nav-btn"
          onClick={handlePreviousDay}
          aria-label="Предыдущий день"
          title="Предыдущий день (←)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>

        <div className="date-display">
          <div className="date-display-text">
            {new Date(date).toLocaleDateString('ru-RU', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
          <input
            type="date"
            id="date-select"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="date-input"
          />
        </div>

        <button
          className="date-nav-btn"
          onClick={handleNextDay}
          disabled={!canGoNext()}
          aria-label="Следующий день"
          title="Следующий день (→)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </button>

        {!isToday() && (
          <button
            className="date-today-btn"
            onClick={handleToday}
            title="Сегодня"
          >
            Сегодня
          </button>
        )}
      </div>

      {loading && <div className="loading">Загрузка...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && stats && (
        <div className="stats-container">
          <div className="stats-grid">
            <div className="stat-card calories">
              <div className="stat-label">Калории</div>
              <div className="stat-value">
                {Math.round(stats.caloriesSum || 0)} ккал
              </div>
            </div>
            <div className="stat-card proteins">
              <div className="stat-label">Белки</div>
              <div className="stat-value">
                {Math.round(stats.proteinsSum || 0)} г
              </div>
            </div>
            <div className="stat-card fats">
              <div className="stat-label">Жиры</div>
              <div className="stat-value">
                {Math.round(stats.fatsSum || 0)} г
              </div>
            </div>
            <div className="stat-card carbohydrates">
              <div className="stat-label">Углеводы</div>
              <div className="stat-value">
                {Math.round(stats.carbohydratesSum || 0)} г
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

