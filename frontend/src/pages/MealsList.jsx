import { useState, useEffect } from 'react';
import { mealsApi } from '../api/meals';
import './MealsList.css';

function MealsList() {
  const [meals, setMeals] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingMeal, setEditingMeal] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    mealType: 'Перекус',
    weight: '',
    calories: '',
    proteins: '',
    fats: '',
    carbohydrates: '',
    date: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadMeals();
  }, [date]);

  const loadMeals = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await mealsApi.getByDate(date);
      setMeals(response.data);
    } catch (err) {
      setError('Ошибка при загрузке приемов пищи');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот прием пищи?')) {
      return;
    }

    try {
      await mealsApi.delete(id);
      loadMeals();
    } catch (err) {
      setError('Ошибка при удалении приема пищи');
      console.error(err);
    }
  };

  const handleEdit = (meal) => {
    setEditingMeal(meal);
    // Форматируем дату для input type="date" (YYYY-MM-DD)
    const mealDate = meal.date ? (typeof meal.date === 'string' ? meal.date.split('T')[0] : meal.date) : date;
    // Преобразуем числовые значения в целые числа
    const normalizeNumber = (val) => {
      if (val == null) return '';
      // Округляем до целого числа
      return String(Math.round(Number(val)));
    };
    setEditFormData({
      name: meal.name || '',
      mealType: meal.mealType || 'Перекус',
      weight: normalizeNumber(meal.weight),
      calories: normalizeNumber(meal.calories),
      proteins: normalizeNumber(meal.proteins),
      fats: normalizeNumber(meal.fats),
      carbohydrates: normalizeNumber(meal.carbohydrates),
      date: mealDate,
    });
    setError(null);
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const updateData = {
        name: editFormData.name,
        mealType: editFormData.mealType,
        weight: parseInt(editFormData.weight) || 0,
        calories: parseInt(editFormData.calories) || 0,
        proteins: parseInt(editFormData.proteins) || 0,
        fats: parseInt(editFormData.fats) || 0,
        carbohydrates: parseInt(editFormData.carbohydrates) || 0,
        date: editFormData.date,
      };

      await mealsApi.update(editingMeal.id, updateData);
      setEditingMeal(null);
      loadMeals();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при обновлении приема пищи');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingMeal(null);
    setEditFormData({
      name: '',
      mealType: 'Перекус',
      weight: '',
      calories: '',
      proteins: '',
      fats: '',
      carbohydrates: '',
      date: '',
    });
    setError(null);
  };

  return (
    <div className="meals-list">
      <h1>Приемы пищи</h1>
      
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

      {!loading && !error && (
        <>
          {meals.length === 0 ? (
            <div className="empty-state">
              Нет приемов пищи за выбранную дату
            </div>
          ) : (
            <div className="meals-table-container">
              <table className="meals-table">
                <thead>
                  <tr>
                    <th>Название</th>
                    <th>Тип</th>
                    <th>Вес (г)</th>
                    <th>Калории</th>
                    <th>Белки (г)</th>
                    <th>Жиры (г)</th>
                    <th>Углеводы (г)</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {meals.map((meal) => (
                    <tr key={meal.id}>
                      <td>{meal.name}</td>
                      <td>{meal.mealType || 'Перекус'}</td>
                      <td>{meal.weight}</td>
                      <td>{Math.round(meal.calories || 0)}</td>
                      <td>{Math.round(meal.proteins || 0)}</td>
                      <td>{Math.round(meal.fats || 0)}</td>
                      <td>{Math.round(meal.carbohydrates || 0)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(meal)}
                          >
                            Редактировать
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(meal.id)}
                          >
                            Удалить
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {editingMeal && (
        <div className="modal-overlay" onClick={handleCancelEdit}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Редактировать прием пищи</h2>
            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label htmlFor="edit-name">Название *</label>
                <input
                  type="text"
                  id="edit-name"
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-meal-type">Тип приема пищи *</label>
                <select
                  id="edit-meal-type"
                  name="mealType"
                  value={editFormData.mealType}
                  onChange={handleEditFormChange}
                  required
                >
                  <option value="Завтрак">Завтрак</option>
                  <option value="Обед">Обед</option>
                  <option value="Ужин">Ужин</option>
                  <option value="Перекус">Перекус</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="edit-date">Дата *</label>
                <input
                  type="date"
                  id="edit-date"
                  name="date"
                  value={editFormData.date}
                  onChange={handleEditFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-weight">Вес (граммы) *</label>
                <input
                  type="number"
                  id="edit-weight"
                  name="weight"
                  value={editFormData.weight}
                  onChange={handleEditFormChange}
                  required
                  min="1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-calories">Калории *</label>
                <input
                  type="number"
                  id="edit-calories"
                  name="calories"
                  value={editFormData.calories}
                  onChange={handleEditFormChange}
                  required
                  min="0"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-proteins">Белки (г) *</label>
                <input
                  type="number"
                  id="edit-proteins"
                  name="proteins"
                  value={editFormData.proteins}
                  onChange={handleEditFormChange}
                  required
                  min="0"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-fats">Жиры (г) *</label>
                <input
                  type="number"
                  id="edit-fats"
                  name="fats"
                  value={editFormData.fats}
                  onChange={handleEditFormChange}
                  required
                  min="0"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-carbohydrates">Углеводы (г) *</label>
                <input
                  type="number"
                  id="edit-carbohydrates"
                  name="carbohydrates"
                  value={editFormData.carbohydrates}
                  onChange={handleEditFormChange}
                  required
                  min="0"
                />
              </div>

              {error && <div className="error-message">{error}</div>}

              <div className="modal-buttons">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="save-btn"
                  disabled={saving}
                >
                  {saving ? 'Сохранение...' : 'Сохранить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MealsList;

