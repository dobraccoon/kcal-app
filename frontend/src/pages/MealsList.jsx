import { useState, useEffect } from 'react';
import { mealsApi } from '../api/meals';
import './MealsList.css';

function MealsList() {
  const [meals, setMeals] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
                      <td>{meal.calories?.toFixed(1)}</td>
                      <td>{meal.proteins?.toFixed(1)}</td>
                      <td>{meal.fats?.toFixed(1)}</td>
                      <td>{meal.carbohydrates?.toFixed(1)}</td>
                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(meal.id)}
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MealsList;

