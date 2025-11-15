import { useState } from 'react';
import { productsApi } from '../api/products';
import './AddProduct.css';

function AddProduct() {
  const [formData, setFormData] = useState({
    name: '',
    weight: 100,
    calories: '',
    proteins: '',
    carbohydrates: '',
    fats: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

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
    setMessage(null);
    setError(null);

    try {
      const data = {
        name: formData.name,
        weight: parseInt(formData.weight),
        calories: parseFloat(formData.calories),
        proteins: parseFloat(formData.proteins),
        carbohydrates: parseFloat(formData.carbohydrates),
        fats: parseFloat(formData.fats),
      };

      await productsApi.create(data);
      setMessage('Продукт успешно добавлен!');
      setFormData({
        name: '',
        weight: 100,
        calories: '',
        proteins: '',
        carbohydrates: '',
        fats: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка при добавлении продукта');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product">
      <h1>Добавить продукт в справочник</h1>
      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-group">
          <label htmlFor="name">Название продукта *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Например: Яблоко"
          />
        </div>

        <div className="form-group">
          <label htmlFor="weight">Вес (граммы) *</label>
          <input
            type="number"
            id="weight"
            name="weight"
            value={formData.weight}
            onChange={handleChange}
            required
            min="1"
            placeholder="100"
          />
          <small>Обычно указывается на 100г</small>
        </div>

        <div className="form-group">
          <label htmlFor="calories">Калории (на 100г) *</label>
          <input
            type="number"
            id="calories"
            name="calories"
            value={formData.calories}
            onChange={handleChange}
            required
            min="0"
            step="0.1"
            placeholder="52.0"
          />
        </div>

        <div className="form-group">
          <label htmlFor="proteins">Белки (г на 100г) *</label>
          <input
            type="number"
            id="proteins"
            name="proteins"
            value={formData.proteins}
            onChange={handleChange}
            required
            min="0"
            step="0.1"
            placeholder="0.3"
          />
        </div>

        <div className="form-group">
          <label htmlFor="fats">Жиры (г на 100г) *</label>
          <input
            type="number"
            id="fats"
            name="fats"
            value={formData.fats}
            onChange={handleChange}
            required
            min="0"
            step="0.1"
            placeholder="0.2"
          />
        </div>

        <div className="form-group">
          <label htmlFor="carbohydrates">Углеводы (г на 100г) *</label>
          <input
            type="number"
            id="carbohydrates"
            name="carbohydrates"
            value={formData.carbohydrates}
            onChange={handleChange}
            required
            min="0"
            step="0.1"
            placeholder="13.8"
          />
        </div>

        {message && <div className="message success">{message}</div>}
        {error && <div className="message error">{error}</div>}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Добавление...' : 'Добавить продукт'}
        </button>
      </form>
    </div>
  );
}

export default AddProduct;

