import { useState, useEffect, useRef } from 'react';
import { productsApi } from '../api/products';
import { mealsApi } from '../api/meals';
import './AddMeal.css';

function AddMeal() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [weight, setWeight] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealType, setMealType] = useState('Перекус');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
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

  useEffect(() => {
    // Закрываем результаты при клике вне области
    const handleClickOutside = (event) => {
      if (resultsRef.current && !resultsRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      // Очищаем таймер при размонтировании
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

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

    // Очищаем предыдущий таймер
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Устанавливаем новый таймер для debounce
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
      name: searchQuery, // Заполняем название из поиска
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
        weight: parseInt(newProductData.weight),
        calories: parseFloat(newProductData.calories),
        proteins: parseFloat(newProductData.proteins),
        carbohydrates: parseFloat(newProductData.carbohydrates),
        fats: parseFloat(newProductData.fats),
      };

      const response = await productsApi.create(data);
      const createdProduct = response.data;
      
      // Автоматически выбираем созданный продукт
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Если показывается форма добавления продукта, создаем продукт
    if (showAddProductForm) {
      await handleCreateProduct();
      return;
    }

    // Иначе добавляем продукт в прием пищи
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
      setWeight('');
      setSearchQuery('');
      setSelectedProduct(null);
      setSearchResults([]);
      setMealType('Перекус');
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при добавлении продукта в прием пищи');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-meal">
      <h1>Добавить продукт в прием пищи</h1>
      <form onSubmit={handleSubmit} className="meal-form">
        <div className="form-group">
          <label htmlFor="date">Дата *</label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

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
                  step="0.1"
                  placeholder="52.0"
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
                  step="0.1"
                  placeholder="0.3"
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
                  step="0.1"
                  placeholder="0.2"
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
                  step="0.1"
                  placeholder="13.8"
                />
              </div>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setShowAddProductForm(false);
                  setNewProductData({
                    name: '',
                    weight: 100,
                    calories: '',
                    proteins: '',
                    carbohydrates: '',
                    fats: '',
                  });
                }}
              >
                Отмена
              </button>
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

        {message && <div className="message success">{message}</div>}
        {error && <div className="message error">{error}</div>}

        <button 
          type="submit" 
          className={`submit-btn ${showAddProductForm ? 'submit-btn-after-form' : ''}`}
          disabled={loading || (showAddProductForm ? false : !selectedProduct)}
        >
          {loading 
            ? 'Добавление...' 
            : showAddProductForm 
              ? 'Создать продукт и выбрать' 
              : 'Добавить в прием пищи'}
        </button>
      </form>
    </div>
  );
}

export default AddMeal;

