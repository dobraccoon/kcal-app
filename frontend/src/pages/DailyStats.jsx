import { useState, useEffect, useRef } from 'react';
import { productsApi } from '../api/products';
import { mealsApi } from '../api/meals';
import './DailyStats.css';

function DailyStats() {
  const [stats, setStats] = useState(null);
  const [meals, setMeals] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [mealsLoading, setMealsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [calorieLimit, setCalorieLimit] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Форма добавления
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [weight, setWeight] = useState('');
  const [mealType, setMealType] = useState('Перекус');
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showAddProductForm, setShowAddProductForm] = useState(false);
  const [newProductData, setNewProductData] = useState({
    name: '',
    weight: 100,
    calories: '',
    proteins: '',
    carbohydrates: '',
    fats: '',
  });
  const searchTimeoutRef = useRef(null);
  const resultsRef = useRef(null);

  // Форма редактирования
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
    loadData();
  }, [date]);

  // Загружаем и отслеживаем изменения лимита калорий
  useEffect(() => {
    const savedLimit = localStorage.getItem('dailyCalorieLimit');
    if (savedLimit) {
      setCalorieLimit(parseInt(savedLimit));
    }
    
    const handleStorageChange = () => {
      const limit = localStorage.getItem('dailyCalorieLimit');
      setCalorieLimit(limit ? parseInt(limit) : null);
    };
    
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

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (resultsRef.current && !resultsRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Обработка навигации с клавиатуры
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target.tagName === 'INPUT' && e.target.type === 'date') {
        return;
      }
      
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePreviousDay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (canGoNext()) {
          handleNextDay();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [date]);

  const loadData = async () => {
    await Promise.all([loadStats(), loadMeals()]);
  };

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

  const loadMeals = async () => {
    try {
      setMealsLoading(true);
      setError(null);
      const response = await mealsApi.getByDate(date);
      setMeals(response.data);
    } catch (err) {
      setError('Ошибка при загрузке приемов пищи');
      console.error(err);
    } finally {
      setMealsLoading(false);
    }
  };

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

  const searchProducts = async (query) => {
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    try {
      setSearching(true);
      const response = await productsApi.search(query.trim());
      setSearchResults(response.data);
      setShowResults(true);
    } catch (err) {
      setError('Ошибка при поиске продуктов');
      console.error(err);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    setSelectedProduct(null);
    setError(null);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      searchProducts(value);
    }, 300);
  };

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    setSearchQuery(product.name);
    setShowResults(false);
    setShowAddProductForm(false);
    setError(null);
  };

  const handleShowAddProductForm = () => {
    setShowAddProductForm(true);
    setShowResults(false);
    setNewProductData(prev => ({
      ...prev,
      name: searchQuery,
    }));
  };

  const handleNewProductChange = (e) => {
    const { name, value } = e.target;
    setNewProductData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateProduct = async () => {
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const data = {
        name: newProductData.name,
        weight: parseInt(newProductData.weight) || 0,
        calories: parseInt(newProductData.calories) || 0,
        proteins: parseInt(newProductData.proteins) || 0,
        carbohydrates: parseInt(newProductData.carbohydrates) || 0,
        fats: parseInt(newProductData.fats) || 0,
      };

      const response = await productsApi.create(data);
      const createdProduct = response.data;
      
      setSelectedProduct(createdProduct);
      setSearchQuery(createdProduct.name);
      setShowAddProductForm(false);
      setNewProductData({
        name: '',
        weight: 100,
        calories: '',
        proteins: '',
        carbohydrates: '',
        fats: '',
      });
      setMessage('Продукт успешно добавлен и выбран!');
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при добавлении продукта');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setShowAddForm(true);
    setSearchQuery('');
    setSelectedProduct(null);
    setWeight('');
    setMealType('Перекус');
    setShowAddProductForm(false);
    setError(null);
    setMessage(null);
  };

  const handleCancelAdd = () => {
    if (showAddProductForm) {
      setShowAddProductForm(false);
      setNewProductData({
        name: '',
        weight: 100,
        calories: '',
        proteins: '',
        carbohydrates: '',
        fats: '',
      });
      return;
    }
    
    setShowAddForm(false);
    setSearchQuery('');
    setSelectedProduct(null);
    setWeight('');
    setMealType('Перекус');
    setShowAddProductForm(false);
    setError(null);
    setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (showAddProductForm) {
      await handleCreateProduct();
      return;
    }

    if (!selectedProduct || !weight) {
      setError('Выберите продукт и укажите вес');
      return;
    }

    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const weightNum = parseInt(weight);
      if (isNaN(weightNum) || weightNum <= 0) {
        setError('Вес должен быть положительным числом');
        setLoading(false);
        return;
      }

      await mealsApi.addMealFromProductWithDate(selectedProduct.id, weightNum, date, mealType);
      setMessage('Продукт успешно добавлен в прием пищи!');
      
      handleCancelAdd();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при добавлении продукта в прием пищи');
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
      setMessage('Прием пищи успешно удален!');
      await loadData();
      setTimeout(() => {
        setMessage(null);
      }, 2000);
    } catch (err) {
      setError('Ошибка при удалении приема пищи');
      console.error(err);
    }
  };

  const handleEdit = (meal) => {
    setEditingMeal(meal);
    const mealDate = meal.date ? (typeof meal.date === 'string' ? meal.date.split('T')[0] : meal.date) : date;
    const normalizeNumber = (val) => {
      if (val == null) return '';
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
      setMessage('Прием пищи успешно обновлен!');
      setEditingMeal(null);
      await loadData();
      setTimeout(() => {
        setMessage(null);
      }, 2000);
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
    <div className="daily-stats">
      <div className="stats-header">
        <h1>Статистика</h1>
        {!showAddForm && !editingMeal && (
          <button onClick={handleAddClick} className="btn btn-primary add-meal-btn">
            Добавить прием пищи
          </button>
        )}
      </div>
      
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

      {message && <div className="message success">{message}</div>}
      {error && <div className="message error">{error}</div>}

      {(showAddForm || editingMeal) && (
        <div className="meal-form-container">
          <h2>{editingMeal ? 'Редактировать прием пищи' : 'Добавить прием пищи'}</h2>
          <form onSubmit={editingMeal ? handleSaveEdit : handleSubmit} className="meal-form">
            {editingMeal ? (
              <>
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

                <div className="form-actions">
                  <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                    Отмена
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Сохранение...' : 'Сохранить'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label htmlFor="meal-type">Тип приема пищи *</label>
                  <select
                    id="meal-type"
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value)}
                    required
                  >
                    <option value="Завтрак">Завтрак</option>
                    <option value="Обед">Обед</option>
                    <option value="Ужин">Ужин</option>
                    <option value="Перекус">Перекус</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="product-search">Поиск продукта *</label>
                  <div className="search-container" ref={resultsRef}>
                    <input
                      type="text"
                      id="product-search"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => {
                        if (searchResults.length > 0) {
                          setShowResults(true);
                        }
                      }}
                      placeholder="Введите название продукта (минимум 2 символа)"
                      required
                      autoComplete="off"
                    />
                    {searching && (
                      <div className="search-loading">Поиск...</div>
                    )}
                    {showResults && searchResults.length > 0 && (
                      <div className="search-results">
                        {searchResults.map((product) => (
                          <div
                            key={product.id}
                            className={`search-result-item ${
                              selectedProduct?.id === product.id ? 'selected' : ''
                            }`}
                            onClick={() => handleProductSelect(product)}
                          >
                            <div className="product-name">{product.name}</div>
                            <div className="product-info">
                              {product.calories} ккал/100г | Б: {product.proteins}г | 
                              Ж: {product.fats}г | У: {product.carbohydrates}г
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {showResults && searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                      <div className="search-results">
                        <div className="search-no-results">
                          Продукты не найдены
                          <button
                            type="button"
                            className="add-product-btn"
                            onClick={handleShowAddProductForm}
                          >
                            + Добавить свой продукт
                          </button>
                        </div>
                      </div>
                    )}
                    {selectedProduct && (
                      <div className="selected-product-info">
                        Выбран: <strong>{selectedProduct.name}</strong> ({selectedProduct.calories} ккал/100г)
                      </div>
                    )}
                  </div>
                </div>

                {showAddProductForm ? (
                  <>
                    <div className="add-product-section">
                      <h3>Добавить новый продукт</h3>
                      
                      <div className="form-group">
                        <label htmlFor="new-product-name">Название продукта *</label>
                        <input
                          type="text"
                          id="new-product-name"
                          name="name"
                          value={newProductData.name}
                          onChange={handleNewProductChange}
                          required
                          placeholder="Например: Яблоко"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="new-product-weight">Вес (граммы) *</label>
                        <input
                          type="number"
                          id="new-product-weight"
                          name="weight"
                          value={newProductData.weight}
                          onChange={handleNewProductChange}
                          required
                          min="1"
                          placeholder="100"
                        />
                        <small>Обычно указывается на 100г</small>
                      </div>

                      <div className="form-group">
                        <label htmlFor="new-product-calories">Калории (на 100г) *</label>
                        <input
                          type="number"
                          id="new-product-calories"
                          name="calories"
                          value={newProductData.calories}
                          onChange={handleNewProductChange}
                          required
                          min="0"
                          placeholder="52"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="new-product-proteins">Белки (г на 100г) *</label>
                        <input
                          type="number"
                          id="new-product-proteins"
                          name="proteins"
                          value={newProductData.proteins}
                          onChange={handleNewProductChange}
                          required
                          min="0"
                          placeholder="0"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="new-product-fats">Жиры (г на 100г) *</label>
                        <input
                          type="number"
                          id="new-product-fats"
                          name="fats"
                          value={newProductData.fats}
                          onChange={handleNewProductChange}
                          required
                          min="0"
                          placeholder="0"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="new-product-carbohydrates">Углеводы (г на 100г) *</label>
                        <input
                          type="number"
                          id="new-product-carbohydrates"
                          name="carbohydrates"
                          value={newProductData.carbohydrates}
                          onChange={handleNewProductChange}
                          required
                          min="0"
                          placeholder="14"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="form-group">
                    <label htmlFor="weight">Вес (граммы) *</label>
                    <input
                      type="number"
                      id="weight"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      required
                      min="1"
                      placeholder="150"
                    />
                  </div>
                )}

                <div className="form-actions">
                  <button type="button" onClick={handleCancelAdd} className="btn btn-secondary">
                    Отмена
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    disabled={loading || (showAddProductForm ? false : !selectedProduct)}
                  >
                    {loading 
                      ? 'Добавление...' 
                      : showAddProductForm 
                        ? 'Создать продукт и выбрать' 
                        : 'Добавить в прием пищи'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}

      {!showAddForm && !editingMeal && (
        <>
          {loading && <div className="loading">Загрузка статистики...</div>}
          
          {!loading && stats && (
            <div className="stats-container">
              {calorieLimit && (
                <div className="calorie-limit-section">
                  <div className="calorie-limit-header">
                    <span className="calorie-limit-label">Дневной лимит: {calorieLimit} ккал</span>
                    <span className="calorie-progress-text">
                      {Math.round(stats.caloriesSum || 0)} / {calorieLimit} ккал
                    </span>
                  </div>
                  <div className="calorie-progress-bar">
                    <div 
                      className="calorie-progress-fill"
                      style={{
                        width: `${Math.min(100, ((stats.caloriesSum || 0) / calorieLimit) * 100)}%`,
                        backgroundColor: (stats.caloriesSum || 0) > calorieLimit ? '#e74c3c' : '#27ae60'
                      }}
                    />
                  </div>
                  <div className="calorie-progress-percent">
                    {Math.round(((stats.caloriesSum || 0) / calorieLimit) * 100)}% от лимита
                  </div>
                </div>
              )}

              <div className="stats-grid">
                <div className="stat-card calories">
                  <div className="stat-label">Калории</div>
                  <div className="stat-value">
                    {Math.round(stats.caloriesSum || 0)} ккал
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
            </div>
          )}

          <div className="meals-section">
            <h2>Приемы пищи</h2>
            {mealsLoading ? (
              <div className="loading">Загрузка...</div>
            ) : meals.length === 0 ? (
              <div className="empty-state">
                <p>Нет приемов пищи за выбранную дату.</p>
                <button onClick={handleAddClick} className="btn btn-primary">
                  Добавить первый прием пищи
                </button>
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
                              onClick={() => handleEdit(meal)}
                              className="btn btn-primary edit-btn"
                            >
                              Редактировать
                            </button>
                            <button
                              onClick={() => handleDelete(meal.id)}
                              className="btn btn-danger delete-btn"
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
          </div>
        </>
      )}
    </div>
  );
}

export default DailyStats;
