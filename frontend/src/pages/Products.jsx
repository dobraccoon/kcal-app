import { useState, useEffect } from 'react';
import { productsApi } from '../api/products';
import './Products.css';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    weight: 100,
    calories: '',
    proteins: '',
    carbohydrates: '',
    fats: '',
  });
  const [message, setMessage] = useState(null);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsApi.getAll();
      setProducts(response.data);
    } catch (err) {
      setError('Ошибка при загрузке продуктов');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddClick = () => {
    setShowAddForm(true);
    setEditingProduct(null);
    setFormData({
      name: '',
      weight: 100,
      calories: '',
      proteins: '',
      carbohydrates: '',
      fats: '',
    });
    setMessage(null);
    setFormError(null);
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setShowAddForm(false);
    setFormData({
      name: product.name,
      weight: product.weight,
      calories: product.calories,
      proteins: product.proteins,
      carbohydrates: product.carbohydrates,
      fats: product.fats,
    });
    setMessage(null);
    setFormError(null);
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      weight: 100,
      calories: '',
      proteins: '',
      carbohydrates: '',
      fats: '',
    });
    setMessage(null);
    setFormError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setFormError(null);

    try {
      const data = {
        name: formData.name,
        weight: parseInt(formData.weight) || 0,
        calories: parseInt(formData.calories) || 0,
        proteins: parseInt(formData.proteins) || 0,
        carbohydrates: parseInt(formData.carbohydrates) || 0,
        fats: parseInt(formData.fats) || 0,
      };

      if (editingProduct) {
        await productsApi.update(editingProduct.id, data);
        setMessage('Продукт успешно обновлен!');
      } else {
        await productsApi.create(data);
        setMessage('Продукт успешно добавлен!');
      }

      await loadProducts();
      
      setTimeout(() => {
        handleCancel();
      }, 1500);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Ошибка при сохранении продукта');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот продукт?')) {
      return;
    }

    try {
      await productsApi.delete(id);
      setMessage('Продукт успешно удален!');
      await loadProducts();
      setTimeout(() => {
        setMessage(null);
      }, 2000);
    } catch (err) {
      setError('Ошибка при удалении продукта');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="products">
        <h1>Продукты</h1>
        <div className="loading">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="products">
      <div className="products-header">
        <h1>Продукты</h1>
        {!showAddForm && !editingProduct && (
          <button onClick={handleAddClick} className="btn btn-primary add-product-btn">
            Добавить продукт
          </button>
        )}
      </div>

      {message && <div className="message success">{message}</div>}
      {error && <div className="message error">{error}</div>}

      {(showAddForm || editingProduct) && (
        <div className="product-form-container">
          <h2>{editingProduct ? 'Редактировать продукт' : 'Добавить продукт'}</h2>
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
                placeholder="52"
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
                placeholder="0"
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
                placeholder="0"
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
                placeholder="14"
              />
            </div>

            {formError && <div className="message error">{formError}</div>}

            <div className="form-actions">
              <button type="button" onClick={handleCancel} className="btn btn-secondary">
                Отмена
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Сохранение...' : editingProduct ? 'Сохранить' : 'Добавить'}
              </button>
            </div>
          </form>
        </div>
      )}

      {!showAddForm && !editingProduct && (
        <>
          {products.length === 0 ? (
            <div className="empty-state">
              <p>У вас пока нет продуктов в справочнике.</p>
              <button onClick={handleAddClick} className="btn btn-primary">
                Добавить первый продукт
              </button>
            </div>
          ) : (
            <div className="products-table-container">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Название</th>
                    <th>Вес (г)</th>
                    <th>Калории</th>
                    <th>Белки</th>
                    <th>Жиры</th>
                    <th>Углеводы</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td className="product-name">{product.name}</td>
                      <td>{product.weight}</td>
                      <td>{product.calories}</td>
                      <td>{product.proteins}</td>
                      <td>{product.fats}</td>
                      <td>{product.carbohydrates}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => handleEditClick(product)}
                            className="btn btn-primary edit-btn"
                          >
                            Редактировать
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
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
        </>
      )}
    </div>
  );
}

export default Products;

