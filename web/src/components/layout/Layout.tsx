import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import styles from './Layout.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '⊞', end: true },
  { to: '/stats', label: 'Statistics', icon: '📊' },
  { to: '/products', label: 'Products', icon: '🥗' },
  { to: '/dishes', label: 'Dishes', icon: '🍽' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

export default function Layout() {
  const { clearAuth, user } = useAuth();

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
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <div className={styles.userEmail}>{user?.email}</div>
          <button className={styles.signOut} onClick={clearAuth}>Sign out</button>
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
