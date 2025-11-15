import { useState, useEffect } from 'react';
import './Profile.css';

function Profile() {
  const [dailyCalorieLimit, setDailyCalorieLimit] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Загружаем сохраненный лимит из localStorage
    const savedLimit = localStorage.getItem('dailyCalorieLimit');
    if (savedLimit) {
      setDailyCalorieLimit(savedLimit);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const limit = parseInt(dailyCalorieLimit);
    
    if (isNaN(limit) || limit <= 0) {
      setError('Лимит калорий должен быть положительным числом');
      return;
    }

    // Сохраняем в localStorage
    localStorage.setItem('dailyCalorieLimit', limit.toString());
    setMessage('Дневной лимит калорий успешно сохранен!');
    
    // Отправляем кастомное событие для обновления Dashboard
    window.dispatchEvent(new Event('calorieLimitUpdated'));
    
    // Очищаем сообщение через 3 секунды
    setTimeout(() => {
      setMessage(null);
    }, 3000);
  };

  const handleClear = () => {
    localStorage.removeItem('dailyCalorieLimit');
    setDailyCalorieLimit('');
    setMessage('Лимит калорий удален');
    
    // Отправляем кастомное событие для обновления Dashboard
    window.dispatchEvent(new Event('calorieLimitUpdated'));
    
    setTimeout(() => {
      setMessage(null);
    }, 3000);
  };

  return (
    <div className="profile">
      <h1>Профиль</h1>
      
      <div className="profile-section">
        <h2>Дневной лимит калорий</h2>
        <p className="section-description">
          Установите максимальное количество калорий, которое вы хотите потреблять в день.
          Этот лимит будет отображаться на главной странице для отслеживания прогресса.
        </p>

        <form onSubmit={handleSubmit} className="limit-form">
          <div className="form-group">
            <label htmlFor="calorie-limit">Лимит калорий (ккал) *</label>
            <input
              type="number"
              id="calorie-limit"
              value={dailyCalorieLimit}
              onChange={(e) => setDailyCalorieLimit(e.target.value)}
              required
              min="1"
              placeholder="2000"
            />
          </div>

          {message && <div className="message success">{message}</div>}
          {error && <div className="message error">{error}</div>}

          <div className="form-actions">
            <button type="submit" className="save-btn">
              Сохранить
            </button>
            {dailyCalorieLimit && (
              <button 
                type="button" 
                className="clear-btn"
                onClick={handleClear}
              >
                Удалить лимит
              </button>
            )}
          </div>
        </form>

        {dailyCalorieLimit && (
          <div className="current-limit">
            <strong>Текущий лимит:</strong> {dailyCalorieLimit} ккал/день
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;

