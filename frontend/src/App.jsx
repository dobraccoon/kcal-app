import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import AddProduct from './pages/AddProduct';
import AddMeal from './pages/AddMeal';
import MealsList from './pages/MealsList';
import DailyStats from './pages/DailyStats';
import Profile from './pages/Profile';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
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
            </div>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/add-meal" element={<AddMeal />} />
            <Route path="/meals" element={<MealsList />} />
            <Route path="/stats" element={<DailyStats />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

