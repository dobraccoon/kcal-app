import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ToastHost from '../ui/Toast';
import { useAuth } from '../../hooks/useAuth';
import { IconHome, IconChart, IconApple, IconDish, IconUser, IconPlus } from '../ui/Icons';
import styles from './Layout.module.css';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'nav.dashboard',
  '/stats': 'nav.statistics',
  '/products': 'nav.products',
  '/dishes': 'nav.dishes',
  '/profile': 'nav.profile',
};

export default function Layout() {
  const { clearAuth, user, singleUser } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  const NAV_ITEMS = [
    { to: '/', label: t('nav.dashboard'), Icon: IconHome, end: true },
    { to: '/stats', label: t('nav.statistics'), Icon: IconChart },
    { to: '/dishes', label: t('nav.dishes'), Icon: IconDish },
    { to: '/products', label: t('nav.products'), Icon: IconApple },
    { to: '/profile', label: t('nav.profile'), Icon: IconUser },
  ];

  const pageTitle = ROUTE_TITLES[location.pathname] || 'nav.dashboard';

  const handleFab = () => {
    let event = 'kcal-open-add-meal';
    if (location.pathname === '/dishes') event = 'kcal-open-add-dish';
    else if (location.pathname === '/products') event = 'kcal-open-add-product';
    window.dispatchEvent(new CustomEvent(event));
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>K</span>
          <span className={styles.logoText}>KCal</span>
        </div>
        <nav className={styles.nav}>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              {({ isActive }) => (
                <>
                  <span className={styles.navIcon}>
                    <item.Icon color={isActive ? 'var(--brand)' : 'var(--text-ter)'} size={20} />
                  </span>
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <div className={styles.userEmail}>{user?.email}</div>
          {!singleUser && (
            <button className={styles.signOut} onClick={clearAuth}>{t('nav.signOut')}</button>
          )}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className={styles.mobileTopBar}>
        <h1 className={styles.mobileTitle}>{t(pageTitle)}</h1>
        <NavLink to="/profile" className={styles.mobileProfileBtn}>
          <IconUser color={location.pathname === '/profile' ? 'var(--brand)' : 'var(--text-ter)'} size={22} />
        </NavLink>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <ToastHost />

      {/* Mobile bottom tab bar */}
      <nav className={styles.mobileTabBar}>
        <NavLink to="/" end className={({ isActive }) => `${styles.tabItem} ${isActive ? styles.tabActive : ''}`}>
          <IconHome color="currentColor" size={22} />
          <span>{t('nav.dashboard')}</span>
        </NavLink>
        <NavLink to="/products" className={({ isActive }) => `${styles.tabItem} ${isActive ? styles.tabActive : ''}`}>
          <IconApple color="currentColor" size={22} />
          <span>{t('nav.products')}</span>
        </NavLink>
        <button className={styles.tabFab} onClick={handleFab} aria-label={t('dashboard.addMeal')}>
          <IconPlus color="#fff" size={24} />
        </button>
        <NavLink to="/dishes" className={({ isActive }) => `${styles.tabItem} ${isActive ? styles.tabActive : ''}`}>
          <IconDish color="currentColor" size={22} />
          <span>{t('nav.dishes')}</span>
        </NavLink>
        <NavLink to="/stats" className={({ isActive }) => `${styles.tabItem} ${isActive ? styles.tabActive : ''}`}>
          <IconChart color="currentColor" size={22} />
          <span>{t('nav.statistics')}</span>
        </NavLink>
      </nav>
    </div>
  );
}
