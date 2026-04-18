import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { IconHome, IconChart, IconApple, IconDish, IconUser } from '../ui/Icons';
import styles from './Layout.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: IconHome, end: true },
  { to: '/stats', label: 'Statistics', Icon: IconChart },
  { to: '/products', label: 'Products', Icon: IconApple },
  { to: '/dishes', label: 'Dishes', Icon: IconDish },
  { to: '/profile', label: 'Profile', Icon: IconUser },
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
          <button className={styles.signOut} onClick={clearAuth}>Sign out</button>
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
