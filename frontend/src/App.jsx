import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import AddProduct from './pages/AddProduct';
import AddMeal from './pages/AddMeal';
import MealsList from './pages/MealsList';
import DailyStats from './pages/DailyStats';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  const token = localStorage.getItem('token');
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    window.location.href = '/login';
  };

  return (
    <Router>
      <div className="app">
        {token && (
          <nav className="navbar">
            <div className="nav-container">
              <Link to="/" className="nav-logo">
                KCal App
              </Link>
              <div className="nav-links">
                <Link to="/" className="nav-link">Главная</Link>
                <Link to="/add-product" className="nav-link">Добавить продукт</Link>
                <Link to="/add-meal" className="nav-link">Добавить прием пищи</Link>
                <Link to="/meals" className="nav-link">Приемы пищи</Link>
                <Link to="/stats" className="nav-link">Статистика</Link>
                <Link to="/profile" className="nav-link">Профиль</Link>
                <span className="nav-user">Пользователь: {username}</span>
                <button onClick={handleLogout} className="nav-logout">Выйти</button>
              </div>
            </div>
          </nav>
        )}
        <main className="main-content">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-product"
              element={
                <ProtectedRoute>
                  <AddProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-meal"
              element={
                <ProtectedRoute>
                  <AddMeal />
                </ProtectedRoute>
              }
            />
            <Route
              path="/meals"
              element={
                <ProtectedRoute>
                  <MealsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stats"
              element={
                <ProtectedRoute>
                  <DailyStats />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

