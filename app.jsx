// app.jsx — the App component; reusable across mobile + web

function App({ mode, store, lang, setLang, darkMode, setDarkMode }) {
  const state = useStore(store);
  const theme = useTheme(darkMode);
  const L = STRINGS[lang];
  const isMobile = mode === 'mobile';

  const [tab, setTab] = React.useState('dashboard');
  const [modal, setModal] = React.useState(null); // { kind, ...props }

  if (!state.authenticated) {
    return <AuthScreen store={store} L={L} lang={lang} theme={theme} mode={mode}/>;
  }

  const openAddMeal = (type) => setModal({ kind: 'addMeal', initial: type ? { type } : null });
  const openMeal = (meal) => setModal({ kind: 'addMeal', initial: meal });
  const openExport = (k) => setModal({ kind: 'export', subkind: k });
  const closeModal = () => setModal(null);

  const commonProps = { store, state, L, lang, theme, mode };

  let content = null;
  if (tab === 'dashboard')
    content = <DashboardScreen {...commonProps} onOpenAddMeal={openAddMeal} onOpenMeal={openMeal}/>;
  else if (tab === 'stats')
    content = <StatsScreen {...commonProps} onOpenAddMeal={openAddMeal} onOpenMeal={openMeal}/>;
  else if (tab === 'dishes')
    content = <DishesScreen {...commonProps}/>;
  else if (tab === 'products')
    content = <ProductsScreen {...commonProps}/>;
  else if (tab === 'profile')
    content = <ProfileScreen {...commonProps} onOpenExport={openExport}/>;

  return (
    <div style={{
      display: 'flex', flexDirection: isMobile ? 'column' : 'row',
      height: '100%', background: theme.bg, color: theme.text,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    }}>
      {!isMobile && <WebSidebar tab={tab} setTab={setTab} L={L} theme={theme} store={store} lang={lang}
        setLang={setLang} darkMode={darkMode} setDarkMode={setDarkMode}/>}

      {isMobile && <MobileTopBar tab={tab} L={L} theme={theme} state={state} store={store} lang={lang}/>}

      <div style={{
        flex: 1, overflow: 'auto', position: 'relative',
        paddingTop: isMobile ? 0 : 0,
      }}>
        {content}
      </div>

      {isMobile && <MobileTabBar tab={tab} setTab={setTab} L={L} theme={theme} onAdd={() => openAddMeal()}/>}

      {/* Modal overlay */}
      {modal && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 100,
          background: theme.bg,
        }}>
          {modal.kind === 'addMeal' && (
            <AddMealScreen {...commonProps} initial={modal.initial} onClose={closeModal}/>
          )}
          {modal.kind === 'export' && (
            <ExportImportScreen {...commonProps} kind={modal.subkind} onClose={closeModal}/>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Mobile top bar (large title) ─────────────────────────────
function MobileTopBar({ tab, L, theme, state, store, lang }) {
  const titles = { dashboard: L.home, stats: L.stats, dishes: L.dishes, products: L.products, profile: L.profile };
  const title = titles[tab];
  const sub = tab === 'dashboard' ? dateLabel(state.selectedDate, L, lang) : null;
  return (
    <div style={{
      padding: '16px 20px 10px', flexShrink: 0,
      background: theme.bg, borderBottom: `1px solid ${theme.border}`,
    }}>
      {sub && <div style={{ fontSize: 12, fontWeight: 600, color: theme.textSec, letterSpacing: 0.5, textTransform: 'uppercase' }}>{sub}</div>}
      <h1 style={{
        fontSize: 28, fontWeight: 700, color: theme.text,
        margin: sub ? '2px 0 0' : 0, letterSpacing: -0.5,
      }}>{title}</h1>
    </div>
  );
}

// ─── Mobile tab bar ───────────────────────────────────────────
function MobileTabBar({ tab, setTab, L, theme, onAdd }) {
  const items = [
    { id: 'dashboard', label: L.home, icon: Icon.home },
    { id: 'stats', label: L.stats, icon: Icon.chart },
    { id: '_add', label: '', icon: null },
    { id: 'dishes', label: L.dishes, icon: Icon.dish },
    { id: 'profile', label: L.profile, icon: Icon.user },
  ];
  return (
    <div style={{
      flexShrink: 0, background: theme.card,
      borderTop: `1px solid ${theme.border}`,
      display: 'flex', padding: '6px 4px 30px', position: 'relative',
    }}>
      {items.map(it => {
        if (it.id === '_add') {
          return (
            <div key="_add" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
              <button onClick={onAdd} style={{
                width: 52, height: 52, borderRadius: 26, background: theme.brand,
                border: 'none', cursor: 'pointer', marginTop: -16,
                boxShadow: `0 6px 14px ${theme.brand}55`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{Icon.plus('#fff', 26)}</button>
            </div>
          );
        }
        const active = tab === it.id;
        return (
          <button key={it.id} onClick={() => setTab(it.id)} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            padding: '8px 0', border: 'none', background: 'transparent', cursor: 'pointer',
            color: active ? theme.brand : theme.textTer, fontFamily: 'inherit',
          }}>
            {it.icon(active ? theme.brand : theme.textTer, 22)}
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 500 }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Web sidebar ──────────────────────────────────────────────
function WebSidebar({ tab, setTab, L, theme, store, lang, setLang, darkMode, setDarkMode }) {
  const items = [
    { id: 'dashboard', label: L.home, icon: Icon.home },
    { id: 'stats', label: L.stats, icon: Icon.chart },
    { id: 'dishes', label: L.dishes, icon: Icon.dish },
    { id: 'products', label: L.products, icon: Icon.book },
    { id: 'profile', label: L.profile, icon: Icon.user },
  ];
  return (
    <div style={{
      width: 220, flexShrink: 0,
      background: theme.card, borderRight: `1px solid ${theme.border}`,
      display: 'flex', flexDirection: 'column',
      padding: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 10px 18px' }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8, background: theme.brand,
          color: '#fff', fontWeight: 700, fontSize: 17,
          display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: -0.5,
        }}>K</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: theme.text, letterSpacing: -0.3 }}>KCal</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map(it => {
          const active = tab === it.id;
          return (
            <button key={it.id} onClick={() => setTab(it.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px',
              border: 'none', borderRadius: 8, cursor: 'pointer',
              background: active ? theme.brandLight : 'transparent',
              color: active ? theme.brand : theme.textSec,
              fontSize: 14, fontWeight: active ? 600 : 500,
              fontFamily: 'inherit', textAlign: 'left',
            }}>
              {it.icon(active ? theme.brand : theme.textSec, 18)}
              {it.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

Object.assign(window, { App, MobileTopBar, MobileTabBar, WebSidebar });
