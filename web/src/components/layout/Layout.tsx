import { Outlet, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { IconHome, IconChart, IconApple, IconDish, IconUser } from '../ui/Icons';
import styles from './Layout.module.css';

export default function Layout() {
  const { clearAuth, user } = useAuth();
  const { t } = useTranslation();

  const NAV_ITEMS = [
    { to: '/', label: t('nav.dashboard'), Icon: IconHome, end: true },
    { to: '/stats', label: t('nav.statistics'), Icon: IconChart },
    { to: '/products', label: t('nav.products'), Icon: IconApple },
    { to: '/dishes', label: t('nav.dishes'), Icon: IconDish },
    { to: '/profile', label: t('nav.profile'), Icon: IconUser },
  ];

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
          <button className={styles.signOut} onClick={clearAuth}>{t('nav.signOut')}</button>
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
