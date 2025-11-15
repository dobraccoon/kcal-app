import { useState, useEffect } from 'react';
import { productsApi } from '../api/products';
import { mealsApi } from '../api/meals';
import './AddMeal.css';

function AddMeal() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [weight, setWeight] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const response = await productsApi.getAll();
      setProducts(response.data);
    } catch (err) {
      setError('Ошибка при загрузке продуктов');
      console.error(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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

      await mealsApi.addMealFromProductWithDate(selectedProduct, weightNum, date);
      setMessage('Продукт успешно добавлен в прием пищи!');
      setWeight('');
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
          <label htmlFor="product">Продукт *</label>
          {loadingProducts ? (
            <div className="loading">Загрузка продуктов...</div>
          ) : (
            <select
              id="product"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              required
            >
              <option value="">Выберите продукт</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.calories} ккал/100г)
                </option>
              ))}
            </select>
          )}
        </div>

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

        {message && <div className="message success">{message}</div>}
        {error && <div className="message error">{error}</div>}

        <button type="submit" className="submit-btn" disabled={loading || loadingProducts}>
          {loading ? 'Добавление...' : 'Добавить в прием пищи'}
        </button>
      </form>
    </div>
  );
}

export default AddMeal;

