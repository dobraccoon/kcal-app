import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import './Login.css';

function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await authApi.login(formData.username, formData.password);
      const { token, userId, username } = response.data;

      // Сохраняем токен и информацию о пользователе
      localStorage.setItem('token', token);
      localStorage.setItem('userId', userId);
      localStorage.setItem('username', username);

      // Отправляем событие для обновления состояния в App
      window.dispatchEvent(new Event('authStateChanged'));

      // Перенаправляем на главную страницу
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при входе. Проверьте имя пользователя и пароль.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <div className="login-container">
        <h1>Вход в систему</h1>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Имя пользователя *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Введите имя пользователя"
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Пароль *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Введите пароль"
              autoComplete="current-password"
            />
          </div>

          {error && <div className="message error">{error}</div>}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Вход...' : 'Войти'}
          </button>

          <div className="login-footer">
            <p>Нет аккаунта? <a href="/register">Зарегистрироваться</a></p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;

