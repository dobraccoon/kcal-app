
// ══════ ios-frame.jsx ══════

// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports: IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({ dark = false, time = '9:41' }) {
  const c = dark ? '#fff' : '#000';
  return (
    <div style={{
      display: 'flex', gap: 154, alignItems: 'center', justifyContent: 'center',
      padding: '21px 24px 19px', boxSizing: 'border-box',
      position: 'relative', zIndex: 20, width: '100%',
    }}>
      <div style={{ flex: 1, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 1.5 }}>
        <span style={{
          fontFamily: '-apple-system, "SF Pro", system-ui', fontWeight: 590,
          fontSize: 17, lineHeight: '22px', color: c,
        }}>{time}</span>
      </div>
      <div style={{ flex: 1, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, paddingTop: 1, paddingRight: 1 }}>
        <svg width="19" height="12" viewBox="0 0 19 12">
          <rect x="0" y="7.5" width="3.2" height="4.5" rx="0.7" fill={c}/>
          <rect x="4.8" y="5" width="3.2" height="7" rx="0.7" fill={c}/>
          <rect x="9.6" y="2.5" width="3.2" height="9.5" rx="0.7" fill={c}/>
          <rect x="14.4" y="0" width="3.2" height="12" rx="0.7" fill={c}/>
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12">
          <path d="M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z" fill={c}/>
          <path d="M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z" fill={c}/>
          <circle cx="8.5" cy="10.5" r="1.5" fill={c}/>
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke={c} strokeOpacity="0.35" fill="none"/>
          <rect x="2" y="2" width="20" height="9" rx="2" fill={c}/>
          <path d="M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z" fill={c} fillOpacity="0.4"/>
        </svg>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({ children, dark = false, style = {} }) {
  return (
    <div style={{
      height: 44, minWidth: 44, borderRadius: 9999,
      position: 'relative', overflow: 'hidden',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: dark
        ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)'
        : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style,
    }}>
      {/* blur + tint */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 9999,
        backdropFilter: 'blur(12px) saturate(180%)',
        WebkitBackdropFilter: 'blur(12px) saturate(180%)',
        background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)',
      }} />
      {/* shine */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 9999,
        boxShadow: dark
          ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)'
          : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
        border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      }} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', padding: '0 4px' }}>
        {children}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({ title = 'Title', dark = false, trailingIcon = true }) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = (content) => (
    <IOSGlassPill dark={dark}>
      <div style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {content}
      </div>
    </IOSGlassPill>
  );
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 10,
      paddingTop: 62, paddingBottom: 10, position: 'relative', zIndex: 5,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px',
      }}>
        {/* back chevron */}
        {pillIcon(
          <svg width="12" height="20" viewBox="0 0 12 20" fill="none" style={{ marginLeft: -1 }}>
            <path d="M10 2L2 10l8 8" stroke={muted} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {/* trailing ellipsis */}
        {trailingIcon && pillIcon(
          <svg width="22" height="6" viewBox="0 0 22 6">
            <circle cx="3" cy="3" r="2.5" fill={muted}/>
            <circle cx="11" cy="3" r="2.5" fill={muted}/>
            <circle cx="19" cy="3" r="2.5" fill={muted}/>
          </svg>
        )}
      </div>
      {/* large title */}
      <div style={{
        padding: '0 16px',
        fontFamily: '-apple-system, system-ui',
        fontSize: 34, fontWeight: 700, lineHeight: '41px',
        color: text, letterSpacing: 0.4,
      }}>{title}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({ title, detail, icon, chevron = true, isLast = false, dark = false }) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return (
    <div style={{
      display: 'flex', alignItems: 'center', minHeight: 52,
      padding: '0 16px', position: 'relative',
      fontFamily: '-apple-system, system-ui', fontSize: 17,
      letterSpacing: -0.43,
    }}>
      {icon && (
        <div style={{
          width: 30, height: 30, borderRadius: 7, background: icon,
          marginRight: 12, flexShrink: 0,
        }} />
      )}
      <div style={{ flex: 1, color: text }}>{title}</div>
      {detail && <span style={{ color: sec, marginRight: 6 }}>{detail}</span>}
      {chevron && (
        <svg width="8" height="14" viewBox="0 0 8 14" style={{ flexShrink: 0 }}>
          <path d="M1 1l6 6-6 6" stroke={ter} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
      {!isLast && (
        <div style={{
          position: 'absolute', bottom: 0, right: 0,
          left: icon ? 58 : 16, height: 0.5, background: sep,
        }} />
      )}
    </div>
  );
}

function IOSList({ header, children, dark = false }) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return (
    <div>
      {header && (
        <div style={{
          fontFamily: '-apple-system, system-ui', fontSize: 13,
          color: hc, textTransform: 'uppercase',
          padding: '8px 36px 6px', letterSpacing: -0.08,
        }}>{header}</div>
      )}
      <div style={{
        background: bg, borderRadius: 26,
        margin: '0 16px', overflow: 'hidden',
      }}>{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children, width = 402, height = 874, dark = false,
  title, keyboard = false,
}) {
  return (
    <div style={{
      width, height, borderRadius: 48, overflow: 'hidden',
      position: 'relative', background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased',
    }}>
      {/* dynamic island */}
      <div style={{
        position: 'absolute', top: 11, left: '50%', transform: 'translateX(-50%)',
        width: 126, height: 37, borderRadius: 24, background: '#000', zIndex: 50,
      }} />
      {/* status bar (absolute) */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
        <IOSStatusBar dark={dark} />
      </div>
      {/* nav + content */}
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {title !== undefined && <IOSNavBar title={title} dark={dark} />}
        <div style={{ flex: 1, overflow: 'auto' }}>{children}</div>
        {keyboard && <IOSKeyboard dark={dark} />}
      </div>
      {/* home indicator — always on top */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 60,
        height: 34, display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
        paddingBottom: 8, pointerEvents: 'none',
      }}>
        <div style={{
          width: 139, height: 5, borderRadius: 100,
          background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)',
        }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({ dark = false }) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: <svg width="19" height="17" viewBox="0 0 19 17"><path d="M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z" fill={glyph}/></svg>,
    del: <svg width="23" height="17" viewBox="0 0 23 17"><path d="M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z" fill="none" stroke={glyph} strokeWidth="1.6" strokeLinejoin="round"/><path d="M10 5l7 7M17 5l-7 7" stroke={glyph} strokeWidth="1.6" strokeLinecap="round"/></svg>,
    ret: <svg width="20" height="14" viewBox="0 0 20 14"><path d="M18 1v6H4m0 0l4-4M4 7l4 4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  };

  const key = (content, { w, flex, ret, fs = 25, k } = {}) => (
    <div key={k} style={{
      height: 42, borderRadius: 8.5,
      flex: flex ? 1 : undefined, width: w, minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs, fontWeight: 458, color: ret ? '#fff' : glyph,
    }}>{content}</div>
  );

  const row = (keys, pad = 0) => (
    <div style={{ display: 'flex', gap: 6.5, justifyContent: 'center', padding: `0 ${pad}px` }}>
      {keys.map(l => key(l, { flex: true, k: l }))}
    </div>
  );

  return (
    <div style={{
      position: 'relative', zIndex: 15, borderRadius: 27, overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      boxShadow: dark
        ? '0 -2px 20px rgba(0,0,0,0.09)'
        : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)',
    }}>
      {/* liquid glass bg — same recipe as nav pills */}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 27,
        backdropFilter: 'blur(12px) saturate(180%)',
        WebkitBackdropFilter: 'blur(12px) saturate(180%)',
        background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)',
      }} />
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 27,
        boxShadow: dark
          ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)'
          : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
        border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
        pointerEvents: 'none',
      }} />

      {/* autocorrect bar */}
      <div style={{
        display: 'flex', gap: 20, alignItems: 'center',
        padding: '8px 22px 13px', width: '100%', boxSizing: 'border-box',
        position: 'relative',
      }}>
        {['"The"', 'the', 'to'].map((w, i) => (
          <React.Fragment key={i}>
            {i > 0 && <div style={{ width: 1, height: 25, background: '#ccc', opacity: 0.3 }} />}
            <div style={{
              flex: 1, textAlign: 'center',
              fontFamily: '-apple-system, system-ui', fontSize: 17,
              color: sugg, letterSpacing: -0.43, lineHeight: '22px',
            }}>{w}</div>
          </React.Fragment>
        ))}
      </div>

      {/* key layout */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 13,
        padding: '0 6.5px', width: '100%', boxSizing: 'border-box',
        position: 'relative',
      }}>
        {row(['q','w','e','r','t','y','u','i','o','p'])}
        {row(['a','s','d','f','g','h','j','k','l'], 20)}
        <div style={{ display: 'flex', gap: 14.25, alignItems: 'center' }}>
          {key(icons.shift, { w: 45, k: 'shift' })}
          <div style={{ display: 'flex', gap: 6.5, flex: 1 }}>
            {['z','x','c','v','b','n','m'].map(l => key(l, { flex: true, k: l }))}
          </div>
          {key(icons.del, { w: 45, k: 'del' })}
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {key('ABC', { w: 92.25, fs: 18, k: 'abc' })}
          {key('', { flex: true, k: 'space' })}
          {key(icons.ret, { w: 92.25, ret: true, k: 'ret' })}
        </div>
      </div>

      {/* bottom spacer (emoji+mic area, icons omitted) */}
      <div style={{ height: 56, width: '100%', position: 'relative' }} />
    </div>
  );
}

Object.assign(window, {
  IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard,
});


// ══════ browser-window.jsx ══════

// Chrome.jsx — Simplified Chrome browser window (dark theme, macOS)
// No dependencies, no image assets. All inline styles + inline SVG.

const CHROME_C = {
  barBg: '#202124',
  tabBg: '#35363a',
  text: '#e8eaed',
  dim: '#9aa0a6',
  urlBg: '#282a2d',
};

function ChromeTrafficLights() {
  return (
    <div style={{ display: 'flex', gap: 8, padding: '0 14px' }}>
      <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f57' }} />
      <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#febc2e' }} />
      <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#28c840' }} />
    </div>
  );
}

// Single tab (active has curved scoops)
function ChromeTab({ title = 'New Tab', active = false }) {
  const curve = (flip) => (
    <svg width="8" height="10" viewBox="0 0 8 10"
      style={{ position: 'absolute', bottom: 0, [flip ? 'right' : 'left']: -8, transform: flip ? 'scaleX(-1)' : 'none' }}>
      <path d="M0 10C2 9 6 8 8 0V10H0Z" fill={CHROME_C.tabBg}/>
    </svg>
  );
  return (
    <div style={{
      position: 'relative', height: 34, alignSelf: 'flex-end',
      padding: '0 12px', display: 'flex', alignItems: 'center', gap: 8,
      background: active ? CHROME_C.tabBg : 'transparent',
      borderRadius: '8px 8px 0 0', minWidth: 120, maxWidth: 220,
      fontFamily: 'system-ui, sans-serif', fontSize: 12,
      color: active ? CHROME_C.text : CHROME_C.dim,
    }}>
      {active && curve(false)}
      {active && curve(true)}
      <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#5f6368', flexShrink: 0 }} />
      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
    </div>
  );
}

function ChromeTabBar({ tabs = [{ title: 'New Tab' }], activeIndex = 0 }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', height: 44,
      background: CHROME_C.barBg, paddingRight: 8,
    }}>
      <ChromeTrafficLights />
      <div style={{ display: 'flex', alignItems: 'flex-end', height: '100%', paddingLeft: 4, flex: 1 }}>
        {tabs.map((t, i) => <ChromeTab key={i} title={t.title} active={i === activeIndex} />)}
      </div>
    </div>
  );
}

function ChromeToolbar({ url = 'example.com' }) {
  const iconDot = (
    <div style={{
      width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ width: 16, height: 16, borderRadius: '50%', background: CHROME_C.dim, opacity: 0.4 }} />
    </div>
  );
  return (
    <div style={{
      height: 40, background: CHROME_C.tabBg,
      display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px',
    }}>
      {iconDot}
      {/* url bar */}
      <div style={{
        flex: 1, height: 30, borderRadius: 15, background: CHROME_C.urlBg,
        display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px',
        margin: '0 6px',
      }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: CHROME_C.dim, opacity: 0.4 }} />
        <span style={{
          flex: 1, color: CHROME_C.text, fontSize: 13,
          fontFamily: 'system-ui, sans-serif',
        }}>{url}</span>
      </div>
      {iconDot}
    </div>
  );
}

function ChromeWindow({
  tabs = [{ title: 'New Tab' }], activeIndex = 0, url = 'example.com',
  width = 900, height = 600, children,
}) {
  return (
    <div style={{
      width, height, borderRadius: 10, overflow: 'hidden',
      boxShadow: '0 24px 80px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,0,0,0.1)',
      display: 'flex', flexDirection: 'column', background: CHROME_C.tabBg,
    }}>
      <ChromeTabBar tabs={tabs} activeIndex={activeIndex} />
      <ChromeToolbar url={url} />
      <div style={{ flex: 1, background: '#fff', overflow: 'auto' }}>
        {children}
      </div>
    </div>
  );
}

Object.assign(window, {
  ChromeWindow, ChromeTabBar, ChromeToolbar, ChromeTab, ChromeTrafficLights,
});


// ══════ data.jsx ══════
// data.jsx — seed data, helpers, localized strings

// ─── Localization ─────────────────────────────────────────────
const STRINGS = {
  en: {
    appName: 'KCal',
    today: 'Today', yesterday: 'Yesterday',
    dashboard: 'Dashboard', stats: 'Statistics', dishes: 'Dishes',
    products: 'Products', profile: 'Profile',
    breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack',
    kcal: 'kcal', g: 'g',
    protein: 'Protein', fat: 'Fat', carbs: 'Carbs',
    of: 'of', left: 'left', over: 'over',
    addMeal: 'Add meal', newMeal: 'New meal', editMeal: 'Edit meal',
    addItem: 'Add item', save: 'Save', cancel: 'Cancel', delete: 'Delete',
    search: 'Search products & dishes', searchProducts: 'Search products',
    weight: 'Weight', grams: 'grams',
    noMeals: 'No meals logged today', noMealsSub: 'Tap + to add your first meal',
    createDish: 'Create dish', editDish: 'Edit dish', newDish: 'New dish',
    dishName: 'Dish name', ingredients: 'Ingredients',
    per100: 'per 100g', perPortion: 'per portion',
    myProducts: 'My products', catalog: 'Catalog', mine: 'Mine',
    newProduct: 'New product', productName: 'Product name',
    calories: 'Calories',
    calorieLimit: 'Daily calorie limit', macroGoals: 'Macro goals',
    bodyWeight: 'Body weight', perKg: 'per kg',
    export: 'Export', import: 'Import',
    exportAll: 'Export all history', exportRange: 'Export date range',
    from: 'From', to: 'To', download: 'Download CSV',
    selectFile: 'Select CSV file',
    signIn: 'Sign in', signUp: 'Sign up', email: 'Email', password: 'Password',
    continue: 'Continue',
    account: 'Account', signOut: 'Sign out',
    createNew: 'Create new', notFound: 'Not found?',
    quickAdd: 'Quick add',
    total: 'Total',
    settings: 'Settings',
    calendar: 'Calendar',
    refresh: 'Refresh',
    add: 'Add', done: 'Done',
    overview: 'Overview',
    meals: 'Meals',
    empty: 'Nothing here yet',
    notSet: 'Not set',
    goal: 'Goal',
    importResult: 'Import complete',
    rowsProcessed: 'Rows processed', imported: 'Imported',
    skipped: 'Skipped as duplicates', errors: 'Errors',
    home: 'Home',
  },
  ru: {
    appName: 'KCal',
    today: 'Сегодня', yesterday: 'Вчера',
    dashboard: 'Главная', stats: 'Статистика', dishes: 'Блюда',
    products: 'Продукты', profile: 'Профиль',
    breakfast: 'Завтрак', lunch: 'Обед', dinner: 'Ужин', snack: 'Перекус',
    kcal: 'ккал', g: 'г',
    protein: 'Белки', fat: 'Жиры', carbs: 'Углеводы',
    of: 'из', left: 'осталось', over: 'перебор',
    addMeal: 'Добавить приём', newMeal: 'Новый приём пищи', editMeal: 'Редактировать',
    addItem: 'Добавить', save: 'Сохранить', cancel: 'Отмена', delete: 'Удалить',
    search: 'Поиск продуктов и блюд', searchProducts: 'Поиск продуктов',
    weight: 'Вес', grams: 'граммов',
    noMeals: 'За сегодня нет записей', noMealsSub: 'Нажмите +, чтобы добавить первый приём',
    createDish: 'Создать блюдо', editDish: 'Редактировать блюдо', newDish: 'Новое блюдо',
    dishName: 'Название блюда', ingredients: 'Ингредиенты',
    per100: 'на 100 г', perPortion: 'за порцию',
    myProducts: 'Мои продукты', catalog: 'Каталог', mine: 'Мои',
    newProduct: 'Новый продукт', productName: 'Название',
    calories: 'Калории',
    calorieLimit: 'Дневной лимит калорий', macroGoals: 'Цели по БЖУ',
    bodyWeight: 'Вес тела', perKg: 'на кг',
    export: 'Экспорт', import: 'Импорт',
    exportAll: 'Вся история', exportRange: 'За период',
    from: 'С', to: 'По', download: 'Скачать CSV',
    selectFile: 'Выбрать CSV файл',
    signIn: 'Вход', signUp: 'Регистрация', email: 'Email', password: 'Пароль',
    continue: 'Продолжить',
    account: 'Аккаунт', signOut: 'Выйти',
    createNew: 'Создать', notFound: 'Не нашли?',
    quickAdd: 'Быстрое добавление',
    total: 'Итого',
    settings: 'Настройки',
    calendar: 'Календарь',
    refresh: 'Обновить',
    add: 'Добавить', done: 'Готово',
    overview: 'Обзор',
    meals: 'Приёмы пищи',
    empty: 'Пока ничего нет',
    notSet: 'Не задано',
    goal: 'Цель',
    importResult: 'Импорт завершён',
    rowsProcessed: 'Строк обработано', imported: 'Импортировано',
    skipped: 'Пропущено дубликатов', errors: 'Ошибки',
    home: 'Главная',
  },
};

// ─── Seed catalog ─────────────────────────────────────────────
// Per 100g: calories, protein, fat, carbs
const CATALOG = [
  { id: 'c1', name: { en: 'Chicken breast', ru: 'Куриная грудка' }, kcal: 165, p: 31, f: 3.6, c: 0, cat: 'meat' },
  { id: 'c2', name: { en: 'Egg', ru: 'Яйцо куриное' }, kcal: 143, p: 13, f: 10, c: 1.1, cat: 'dairy' },
  { id: 'c3', name: { en: 'White rice, cooked', ru: 'Рис белый варёный' }, kcal: 130, p: 2.7, f: 0.3, c: 28, cat: 'grain' },
  { id: 'c4', name: { en: 'Oatmeal, cooked', ru: 'Овсянка на воде' }, kcal: 71, p: 2.5, f: 1.5, c: 12, cat: 'grain' },
  { id: 'c5', name: { en: 'Broccoli', ru: 'Брокколи' }, kcal: 34, p: 2.8, f: 0.4, c: 7, cat: 'veg' },
  { id: 'c6', name: { en: 'Banana', ru: 'Банан' }, kcal: 89, p: 1.1, f: 0.3, c: 23, cat: 'fruit' },
  { id: 'c7', name: { en: 'Apple', ru: 'Яблоко' }, kcal: 52, p: 0.3, f: 0.2, c: 14, cat: 'fruit' },
  { id: 'c8', name: { en: 'Greek yogurt 2%', ru: 'Греческий йогурт 2%' }, kcal: 73, p: 9, f: 1.9, c: 3.6, cat: 'dairy' },
  { id: 'c9', name: { en: 'Olive oil', ru: 'Оливковое масло' }, kcal: 884, p: 0, f: 100, c: 0, cat: 'oil' },
  { id: 'c10', name: { en: 'Salmon', ru: 'Лосось' }, kcal: 208, p: 20, f: 13, c: 0, cat: 'fish' },
  { id: 'c11', name: { en: 'Almonds', ru: 'Миндаль' }, kcal: 579, p: 21, f: 50, c: 22, cat: 'nut' },
  { id: 'c12', name: { en: 'Tomato', ru: 'Помидор' }, kcal: 18, p: 0.9, f: 0.2, c: 3.9, cat: 'veg' },
  { id: 'c13', name: { en: 'Cucumber', ru: 'Огурец' }, kcal: 16, p: 0.7, f: 0.1, c: 3.6, cat: 'veg' },
  { id: 'c14', name: { en: 'Feta cheese', ru: 'Сыр фета' }, kcal: 264, p: 14, f: 21, c: 4, cat: 'dairy' },
  { id: 'c15', name: { en: 'Whole wheat bread', ru: 'Цельнозерновой хлеб' }, kcal: 247, p: 13, f: 3.4, c: 41, cat: 'grain' },
  { id: 'c16', name: { en: 'Avocado', ru: 'Авокадо' }, kcal: 160, p: 2, f: 15, c: 9, cat: 'fruit' },
  { id: 'c17', name: { en: 'Buckwheat, cooked', ru: 'Гречка варёная' }, kcal: 92, p: 3.4, f: 0.6, c: 20, cat: 'grain' },
  { id: 'c18', name: { en: 'Cottage cheese 5%', ru: 'Творог 5%' }, kcal: 121, p: 17, f: 5, c: 1.8, cat: 'dairy' },
  { id: 'c19', name: { en: 'Beef, lean', ru: 'Говядина постная' }, kcal: 250, p: 26, f: 15, c: 0, cat: 'meat' },
  { id: 'c20', name: { en: 'Sweet potato', ru: 'Батат' }, kcal: 86, p: 1.6, f: 0.1, c: 20, cat: 'veg' },
];

// Category → color (subtle swatches for product icons)
const CAT_COLOR = {
  meat: '#F0B4A8', fish: '#A8C5F0', dairy: '#F5EBC8', grain: '#E8D4A8',
  veg: '#B5D9B0', fruit: '#F4C89E', oil: '#F0E0A0', nut: '#D4B896',
  mine: '#C5B8E0', dish: '#9BC4B5',
};

// ─── Seed user data (today = a realistic day-in-progress) ─────
const TODAY_ISO = new Date().toISOString().slice(0, 10);

function seedMeals() {
  return [
    {
      id: 'm1', date: TODAY_ISO, type: 'breakfast',
      items: [
        { kind: 'product', id: 'c4', name: { en: 'Oatmeal, cooked', ru: 'Овсянка на воде' }, grams: 200, kcal: 71, p: 2.5, f: 1.5, c: 12 },
        { kind: 'product', id: 'c6', name: { en: 'Banana', ru: 'Банан' }, grams: 120, kcal: 89, p: 1.1, f: 0.3, c: 23 },
        { kind: 'product', id: 'c8', name: { en: 'Greek yogurt 2%', ru: 'Греческий йогурт 2%' }, grams: 150, kcal: 73, p: 9, f: 1.9, c: 3.6 },
      ],
    },
    {
      id: 'm2', date: TODAY_ISO, type: 'lunch',
      items: [
        { kind: 'product', id: 'c1', name: { en: 'Chicken breast', ru: 'Куриная грудка' }, grams: 180, kcal: 165, p: 31, f: 3.6, c: 0 },
        { kind: 'product', id: 'c17', name: { en: 'Buckwheat, cooked', ru: 'Гречка варёная' }, grams: 200, kcal: 92, p: 3.4, f: 0.6, c: 20 },
        { kind: 'product', id: 'c5', name: { en: 'Broccoli', ru: 'Брокколи' }, grams: 120, kcal: 34, p: 2.8, f: 0.4, c: 7 },
      ],
    },
    {
      id: 'm3', date: TODAY_ISO, type: 'snack',
      items: [
        { kind: 'product', id: 'c7', name: { en: 'Apple', ru: 'Яблоко' }, grams: 150, kcal: 52, p: 0.3, f: 0.2, c: 14 },
        { kind: 'product', id: 'c11', name: { en: 'Almonds', ru: 'Миндаль' }, grams: 20, kcal: 579, p: 21, f: 50, c: 22 },
      ],
    },
  ];
}

// Seed a few historical meals (yesterday, -2 days)
function seedHistoricalMeals() {
  const out = [];
  const d = new Date();
  for (let i = 1; i <= 6; i++) {
    const day = new Date(d); day.setDate(d.getDate() - i);
    const iso = day.toISOString().slice(0, 10);
    out.push({
      id: `h${i}a`, date: iso, type: 'breakfast',
      items: [
        { kind: 'product', id: 'c2', name: { en: 'Egg', ru: 'Яйцо куриное' }, grams: 100, kcal: 143, p: 13, f: 10, c: 1.1 },
        { kind: 'product', id: 'c15', name: { en: 'Whole wheat bread', ru: 'Цельнозерновой хлеб' }, grams: 60, kcal: 247, p: 13, f: 3.4, c: 41 },
      ],
    });
    out.push({
      id: `h${i}b`, date: iso, type: 'lunch',
      items: [
        { kind: 'product', id: 'c10', name: { en: 'Salmon', ru: 'Лосось' }, grams: 150, kcal: 208, p: 20, f: 13, c: 0 },
        { kind: 'product', id: 'c3', name: { en: 'White rice, cooked', ru: 'Рис белый варёный' }, grams: 180, kcal: 130, p: 2.7, f: 0.3, c: 28 },
      ],
    });
  }
  return out;
}

function seedDishes() {
  return [
    {
      id: 'd1', name: { en: 'Greek salad', ru: 'Греческий салат' },
      ingredients: [
        { productId: 'c12', grams: 150 }, // tomato
        { productId: 'c13', grams: 150 }, // cucumber
        { productId: 'c14', grams: 80 },  // feta
        { productId: 'c9', grams: 15 },   // olive oil
      ],
    },
    {
      id: 'd2', name: { en: 'Oatmeal with banana', ru: 'Овсянка с бананом' },
      ingredients: [
        { productId: 'c4', grams: 250 },
        { productId: 'c6', grams: 120 },
      ],
    },
  ];
}

function seedMyProducts() {
  return [
    { id: 'u1', mine: true, name: { en: 'Protein bar "Focus"', ru: 'Батончик «Фокус»' }, kcal: 380, p: 20, f: 12, c: 48 },
  ];
}

function seedProfile() {
  return {
    email: 'anna@example.com',
    calorieLimit: 2000,
    bodyWeight: 65,
    perKg: { p: 1.6, f: 1.0, c: 3.5 },
  };
}

// ─── Calculations ─────────────────────────────────────────────
function dishNutrition(dish, catalog) {
  let totalG = 0, kcal = 0, p = 0, f = 0, c = 0;
  dish.ingredients.forEach(ing => {
    const prod = catalog.find(x => x.id === ing.productId);
    if (!prod) return;
    totalG += ing.grams;
    kcal += prod.kcal * ing.grams / 100;
    p += prod.p * ing.grams / 100;
    f += prod.f * ing.grams / 100;
    c += prod.c * ing.grams / 100;
  });
  if (totalG === 0) return { kcal: 0, p: 0, f: 0, c: 0 };
  return {
    kcal: kcal * 100 / totalG,
    p: p * 100 / totalG,
    f: f * 100 / totalG,
    c: c * 100 / totalG,
  };
}

function itemCalc(item) {
  const g = item.grams / 100;
  return {
    kcal: item.kcal * g,
    p: item.p * g,
    f: item.f * g,
    c: item.c * g,
  };
}

function mealTotals(meal) {
  return meal.items.reduce((acc, it) => {
    const c = itemCalc(it);
    return { kcal: acc.kcal + c.kcal, p: acc.p + c.p, f: acc.f + c.f, c: acc.c + c.c };
  }, { kcal: 0, p: 0, f: 0, c: 0 });
}

function dayTotals(meals, dateIso) {
  const ms = meals.filter(m => m.date === dateIso);
  return ms.reduce((acc, m) => {
    const t = mealTotals(m);
    return { kcal: acc.kcal + t.kcal, p: acc.p + t.p, f: acc.f + t.f, c: acc.c + t.c };
  }, { kcal: 0, p: 0, f: 0, c: 0 });
}

function macroGoals(profile) {
  if (!profile.bodyWeight || !profile.perKg) return null;
  return {
    p: profile.bodyWeight * profile.perKg.p,
    f: profile.bodyWeight * profile.perKg.f,
    c: profile.bodyWeight * profile.perKg.c,
  };
}

// ─── Formatting ───────────────────────────────────────────────
const fmt = (n, d = 0) => {
  if (isNaN(n) || n == null) return '0';
  return n.toFixed(d).replace(/\.0+$/, '');
};
const fmt1 = n => fmt(n, 1);

function mealTypeLabel(t, L) {
  return L[t] || t;
}

function dateLabel(iso, L, lang) {
  const today = new Date().toISOString().slice(0, 10);
  const d = new Date(iso + 'T00:00:00');
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yIso = yesterday.toISOString().slice(0, 10);
  if (iso === today) return L.today;
  if (iso === yIso) return L.yesterday;
  const opts = { month: 'short', day: 'numeric', weekday: 'short' };
  return d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', opts);
}

function shiftDate(iso, delta) {
  const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

Object.assign(window, {
  STRINGS, CATALOG, CAT_COLOR, TODAY_ISO,
  seedMeals, seedHistoricalMeals, seedDishes, seedMyProducts, seedProfile,
  dishNutrition, itemCalc, mealTotals, dayTotals, macroGoals,
  fmt, fmt1, mealTypeLabel, dateLabel, shiftDate,
});


// ══════ ui.jsx ══════
// ui.jsx — shared UI primitives, icons, and theme tokens

// Theme — clean utilitarian, MyFitnessPal-adjacent but more considered
const THEME = {
  // Primary — approachable green (nutrition/health)
  brand: '#2F7D5C',
  brandDark: '#235F46',
  brandLight: '#E8F2ED',
  accent: '#E08A3C',        // warm contrast for CTAs/highlights
  // Macros
  protein: '#D96248',       // terracotta red
  fat: '#E8B23A',           // mustard yellow
  carbs: '#4A90C7',         // blue
  // Neutrals (light mode)
  bg: '#FAFAF7',            // very faint cream
  card: '#FFFFFF',
  border: '#E8E6E0',
  borderStrong: '#D8D4CC',
  text: '#1A1A17',
  textSec: '#6B6862',
  textTer: '#9A968D',
  // Status
  danger: '#C54A3E',
  over: '#C54A3E',
};

const DARK = {
  brand: '#4DA87E',
  brandDark: '#3A8D66',
  brandLight: '#1E3329',
  accent: '#F0A059',
  protein: '#E57960',
  fat: '#F0C558',
  carbs: '#6BA9D9',
  bg: '#14140F',
  card: '#1F1F1A',
  border: '#2E2E28',
  borderStrong: '#3C3C35',
  text: '#F2F0EA',
  textSec: '#A8A59B',
  textTer: '#6B6860',
  danger: '#E0695C',
  over: '#E0695C',
};

function useTheme(dark) { return dark ? DARK : THEME; }

// ─── Icons (simple, line-style) ───────────────────────────────
const Icon = {
  plus: (c = 'currentColor', s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  search: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke={c} strokeWidth="2"/><path d="M20 20l-3.5-3.5" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  chevL: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  chevR: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  chevD: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  close: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  trash: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  edit: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 20h4L19 9l-4-4L4 16v4z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/><path d="M14 6l4 4" stroke={c} strokeWidth="1.8"/></svg>,
  calendar: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="2" stroke={c} strokeWidth="1.8"/><path d="M3 9h18M8 3v4M16 3v4" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  home: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1v-9z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  chart: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  book: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4V4z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/><path d="M4 16a4 4 0 014-4h10" stroke={c} strokeWidth="1.8"/></svg>,
  user: (c, s = 20) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke={c} strokeWidth="1.8"/><path d="M4 21a8 8 0 0116 0" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  refresh: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M20 11A8 8 0 006 5.5L3 8M4 13a8 8 0 0014 5.5L21 16" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M3 3v5h5M21 21v-5h-5" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  dish: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 0118 0" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M2 12h20M5 16h14" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  apple: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 8c-1-3-4-3-4-3s1 2-1 3c-2 1-3 3-3 6 0 4 3 8 6 8 1 0 1-1 2-1s1 1 2 1c3 0 6-4 6-8 0-3-1-5-3-6-2-1-1-3-1-3s-3 0-4 3z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  download: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 3v13m0 0l-5-5m5 5l5-5M4 21h16" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  upload: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 21V8m0 0l-5 5m5-5l5 5M4 3h16" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  check: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M5 12l4 4 10-10" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  more: (c, s = 18) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="1.5" fill={c}/><circle cx="12" cy="12" r="1.5" fill={c}/><circle cx="19" cy="12" r="1.5" fill={c}/></svg>,
};

// ─── Progress bar ─────────────────────────────────────────────
function ProgressBar({ value, max, color, bg, height = 8, over }) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <div style={{
      height, borderRadius: height / 2, background: bg,
      overflow: 'hidden', position: 'relative',
    }}>
      <div style={{
        height: '100%', width: pct + '%',
        background: over ? '#C54A3E' : color,
        borderRadius: height / 2,
        transition: 'width 400ms cubic-bezier(0.4,0,0.2,1)',
      }}/>
    </div>
  );
}

// ─── Progress ring (big, for calories) ────────────────────────
function ProgressRing({ value, max, size = 120, stroke = 12, color, bg, label, sublabel, over, text }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  const used = over ? c : c * (1 - pct);
  return (
    <div style={{ width: size, height: size, position: 'relative' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} stroke={bg} strokeWidth={stroke} fill="none"/>
        <circle cx={size/2} cy={size/2} r={r}
          stroke={over ? '#C54A3E' : color} strokeWidth={stroke} fill="none"
          strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={used}
          style={{ transition: 'stroke-dashoffset 400ms cubic-bezier(0.4,0,0.2,1)' }}/>
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ fontSize: size * 0.24, fontWeight: 700, color: text, letterSpacing: -0.5, lineHeight: 1 }}>{label}</div>
        {sublabel && <div style={{ fontSize: 11, color: text, opacity: 0.55, marginTop: 3 }}>{sublabel}</div>}
      </div>
    </div>
  );
}

// ─── Button ───────────────────────────────────────────────────
function Button({ children, variant = 'primary', size = 'md', onClick, disabled, full, icon, theme, style }) {
  const t = theme;
  const styles = {
    primary: { bg: t.brand, fg: '#fff', border: t.brand, hover: t.brandDark },
    secondary: { bg: t.card, fg: t.text, border: t.borderStrong, hover: t.border },
    ghost: { bg: 'transparent', fg: t.text, border: 'transparent', hover: t.border },
    danger: { bg: 'transparent', fg: t.danger, border: 'transparent', hover: t.border },
    accent: { bg: t.accent, fg: '#fff', border: t.accent, hover: t.brandDark },
  }[variant];
  const sz = {
    sm: { pad: '6px 12px', fs: 13, h: 30 },
    md: { pad: '9px 16px', fs: 14, h: 38 },
    lg: { pad: '12px 20px', fs: 15, h: 46 },
  }[size];
  return (
    <button onClick={onClick} disabled={disabled}
      style={{
        height: sz.h, padding: sz.pad, fontSize: sz.fs, fontWeight: 600,
        background: styles.bg, color: styles.fg, border: `1px solid ${styles.border}`,
        borderRadius: 10, cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1, width: full ? '100%' : undefined,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        fontFamily: 'inherit', letterSpacing: -0.1,
        transition: 'background 120ms, border-color 120ms, transform 80ms',
        ...style,
      }}
      onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
      onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
      {icon}
      {children}
    </button>
  );
}

// ─── Text input ───────────────────────────────────────────────
function Input({ value, onChange, placeholder, type = 'text', theme, style, icon, suffix, autoFocus }) {
  const t = theme;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      height: 42, padding: '0 12px',
      background: t.card, border: `1px solid ${t.border}`, borderRadius: 10,
      ...style,
    }}>
      {icon && <span style={{ color: t.textTer, display: 'flex' }}>{icon}</span>}
      <input
        autoFocus={autoFocus}
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{
          flex: 1, border: 'none', outline: 'none', background: 'transparent',
          color: t.text, fontSize: 14, fontFamily: 'inherit',
          minWidth: 0,
        }}/>
      {suffix && <span style={{ color: t.textSec, fontSize: 13 }}>{suffix}</span>}
    </div>
  );
}

// ─── Card ─────────────────────────────────────────────────────
function Card({ children, theme, style, pad = 16, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: theme.card, border: `1px solid ${theme.border}`,
      borderRadius: 14, padding: pad,
      cursor: onClick ? 'pointer' : 'default',
      ...style,
    }}>{children}</div>
  );
}

// ─── Meal type glyph — tiny colored tag ───────────────────────
const MEAL_COLORS = {
  breakfast: '#F0B87A',
  lunch: '#7AB87F',
  dinner: '#7A9BB8',
  snack: '#B88AC4',
};

function MealChip({ type, L, theme, size = 'md' }) {
  const c = MEAL_COLORS[type];
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      background: c + '22', borderRadius: 999,
      fontSize: size === 'sm' ? 11 : 12, fontWeight: 600,
      color: theme.text, letterSpacing: 0.2,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: c }}/>
      {L[type]}
    </div>
  );
}

// ─── Product "icon" — colored rounded square with initials ────
function ProdIcon({ name, lang, cat, dish, size = 36 }) {
  const bg = dish ? CAT_COLOR.dish : cat ? CAT_COLOR[cat] || CAT_COLOR.mine : CAT_COLOR.mine;
  const nm = (typeof name === 'object' ? name[lang] : name) || '';
  const initials = nm.slice(0, 1).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: 10,
      background: bg, color: 'rgba(0,0,0,0.55)',
      fontSize: size * 0.4, fontWeight: 700,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>{initials}</div>
  );
}

// ─── Macro pill — "31g P" small inline tag ────────────────────
function MacroPill({ label, value, color, unit = 'g', theme }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 12, color: theme.textSec, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: color }}/>
      <span style={{ color: theme.text, fontWeight: 600 }}>{value}{unit}</span>
      <span>{label}</span>
    </div>
  );
}

Object.assign(window, {
  THEME, DARK, useTheme, Icon,
  ProgressBar, ProgressRing, Button, Input, Card, MealChip, ProdIcon, MacroPill,
  MEAL_COLORS,
});


// ══════ store.jsx ══════
// store.jsx — shared reactive state container for mobile + web

function createStore() {
  const listeners = new Set();
  let state = {
    catalog: CATALOG,                   // read-only seed
    myProducts: seedMyProducts(),       // user-created
    dishes: seedDishes(),
    meals: [...seedMeals(), ...seedHistoricalMeals()],
    profile: seedProfile(),
    authenticated: true,                // start logged in (prototype)
    // ui state that should sync between devices
    selectedDate: TODAY_ISO,
  };
  const get = () => state;
  const set = (patch) => {
    state = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
    listeners.forEach(fn => fn(state));
  };
  const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

  // Actions
  const actions = {
    // auth
    signIn: () => set({ authenticated: true }),
    signOut: () => set({ authenticated: false }),

    // meals
    addMeal: (meal) => set(s => ({ meals: [...s.meals, { ...meal, id: 'm' + Date.now() }] })),
    updateMeal: (id, patch) => set(s => ({ meals: s.meals.map(m => m.id === id ? { ...m, ...patch } : m) })),
    deleteMeal: (id) => set(s => ({ meals: s.meals.filter(m => m.id !== id) })),

    // products
    addMyProduct: (p) => set(s => ({ myProducts: [...s.myProducts, { ...p, id: 'u' + Date.now(), mine: true }] })),
    updateMyProduct: (id, patch) => set(s => ({ myProducts: s.myProducts.map(p => p.id === id ? { ...p, ...patch } : p) })),
    deleteMyProduct: (id) => set(s => ({ myProducts: s.myProducts.filter(p => p.id !== id) })),

    // dishes
    addDish: (d) => set(s => ({ dishes: [...s.dishes, { ...d, id: 'd' + Date.now() }] })),
    updateDish: (id, patch) => set(s => ({ dishes: s.dishes.map(d => d.id === id ? { ...d, ...patch } : d) })),
    deleteDish: (id) => set(s => ({ dishes: s.dishes.filter(d => d.id !== id) })),

    // profile
    updateProfile: (patch) => set(s => ({ profile: { ...s.profile, ...patch } })),

    // date navigation (shared)
    setDate: (iso) => set({ selectedDate: iso }),
  };

  return { get, set, subscribe, ...actions };
}

function useStore(store) {
  const [state, setState] = React.useState(store.get());
  React.useEffect(() => store.subscribe(setState), [store]);
  return state;
}

// Helpers that combine catalog + my products + dishes into one searchable list
function searchableList(state, lang) {
  const products = [
    ...state.catalog.map(p => ({ ...p, kind: 'product', source: 'catalog' })),
    ...state.myProducts.map(p => ({ ...p, kind: 'product', source: 'mine' })),
  ];
  const dishes = state.dishes.map(d => {
    const n = dishNutrition(d, [...state.catalog, ...state.myProducts]);
    return { ...d, kind: 'dish', kcal: n.kcal, p: n.p, f: n.f, c: n.c };
  });
  return [...products, ...dishes];
}

function filterByQuery(list, query, lang) {
  if (!query) return list;
  const q = query.toLowerCase();
  return list.filter(x => {
    const nm = typeof x.name === 'object' ? (x.name[lang] + ' ' + x.name.en).toLowerCase() : String(x.name).toLowerCase();
    return nm.includes(q);
  });
}

// Convert list item (product/dish) → meal item shape
function toMealItem(src, grams) {
  return {
    kind: src.kind,
    id: src.id,
    name: src.name,
    grams,
    kcal: src.kcal, p: src.p, f: src.f, c: src.c,
  };
}

// CSV export
function exportCSV(meals, catalog, myProducts, dishes, range, lang) {
  const rows = [['type', 'date', 'name', 'grams', 'kcal', 'p', 'f', 'c']];
  const filtered = range
    ? meals.filter(m => m.date >= range.from && m.date <= range.to)
    : meals;
  filtered.sort((a, b) => a.date.localeCompare(b.date));
  filtered.forEach(m => {
    m.items.forEach(it => {
      const c = itemCalc(it);
      const nm = typeof it.name === 'object' ? it.name[lang] : it.name;
      rows.push([m.type, m.date, `"${nm}"`, it.grams, fmt(c.kcal), fmt1(c.p), fmt1(c.f), fmt1(c.c)]);
    });
  });
  return rows.map(r => r.join(',')).join('\n');
}

Object.assign(window, {
  createStore, useStore, searchableList, filterByQuery, toMealItem, exportCSV,
});


// ══════ screens-dashboard.jsx ══════
// screens-shared.jsx — screen components that adapt to mobile/web via `mode` prop

// ════════════════════════════════════════════════════════════════
// DASHBOARD
// ════════════════════════════════════════════════════════════════
function DashboardScreen({ store, state, L, lang, theme, mode, onOpenAddMeal, onOpenMeal, onOpenCalendar }) {
  const date = state.selectedDate;
  const dayMeals = state.meals.filter(m => m.date === date);
  const totals = dayTotals(state.meals, date);
  const limit = state.profile.calorieLimit;
  const goals = macroGoals(state.profile);
  const over = limit && totals.kcal > limit;
  const isMobile = mode === 'mobile';

  const byType = ['breakfast', 'lunch', 'dinner', 'snack']
    .map(t => ({ type: t, meals: dayMeals.filter(m => m.type === t) }))
    .filter(g => g.meals.length > 0);

  return (
    <div style={{ padding: isMobile ? '0 16px 96px' : '24px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header for web (mobile has nav bar) */}
      {!isMobile && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 4 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: theme.textSec, letterSpacing: 0.8, textTransform: 'uppercase' }}>{L.overview}</div>
            <h1 style={{ fontSize: 32, fontWeight: 700, margin: '4px 0 0', color: theme.text, letterSpacing: -0.6 }}>
              {dateLabel(date, L, lang)}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button theme={theme} variant="secondary" size="md" icon={Icon.calendar(theme.text)} onClick={onOpenCalendar}>{L.calendar}</Button>
            <Button theme={theme} variant="primary" size="md" icon={Icon.plus('#fff')} onClick={() => onOpenAddMeal()}>{L.addMeal}</Button>
          </div>
        </div>
      )}

      {/* Calorie hero card */}
      <Card theme={theme} pad={isMobile ? 20 : 24} style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 18 : 32 }}>
        <ProgressRing
          value={totals.kcal} max={limit || 2000}
          size={isMobile ? 112 : 140} stroke={isMobile ? 11 : 13}
          color={theme.brand} bg={theme.border}
          over={over}
          label={fmt(totals.kcal)}
          sublabel={limit ? `${L.of} ${limit}` : L.kcal}
          text={theme.text}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase' }}>
            {L.calories}
          </div>
          <div style={{ fontSize: 14, color: theme.textSec }}>
            {limit ? (
              over
                ? <><b style={{ color: theme.danger }}>{fmt(totals.kcal - limit)} {L.kcal}</b> {L.over}</>
                : <><b style={{ color: theme.text }}>{fmt(limit - totals.kcal)} {L.kcal}</b> {L.left}</>
            ) : <span>{L.notSet}</span>}
          </div>
          {/* Macros mini bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            <MacroRow label={L.protein} value={totals.p} goal={goals?.p} color={theme.protein} theme={theme} L={L}/>
            <MacroRow label={L.fat} value={totals.f} goal={goals?.f} color={theme.fat} theme={theme} L={L}/>
            <MacroRow label={L.carbs} value={totals.c} goal={goals?.c} color={theme.carbs} theme={theme} L={L}/>
          </div>
        </div>
      </Card>

      {/* Meals list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: isMobile ? '4px 4px' : '4px 0' }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase' }}>{L.meals}</div>
          {dayMeals.length > 0 && (
            <div style={{ fontSize: 12, color: theme.textTer }}>{dayMeals.length} {dayMeals.length === 1 ? '' : ''}</div>
          )}
        </div>
        {dayMeals.length === 0 && (
          <Card theme={theme} pad={28} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8, opacity: 0.3 }}>🍽</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>{L.noMeals}</div>
            <div style={{ fontSize: 13, color: theme.textSec, marginTop: 4 }}>{L.noMealsSub}</div>
          </Card>
        )}
        {['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
          const meals = dayMeals.filter(m => m.type === type);
          if (meals.length === 0) return null;
          return (
            <MealGroup key={type} type={type} meals={meals} L={L} lang={lang} theme={theme}
              onEdit={onOpenMeal}
              onDelete={(id) => { if (confirm('Delete meal?')) store.deleteMeal(id); }}
              onAdd={() => onOpenAddMeal(type)}/>
          );
        })}

        {/* Add meal type buttons for missing types */}
        {dayMeals.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            {['breakfast', 'lunch', 'dinner', 'snack']
              .filter(t => !dayMeals.some(m => m.type === t))
              .map(t => (
                <button key={t} onClick={() => onOpenAddMeal(t)}
                  style={{
                    padding: '8px 14px', background: 'transparent',
                    border: `1px dashed ${theme.borderStrong}`, borderRadius: 999,
                    fontSize: 13, color: theme.textSec, cursor: 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    fontFamily: 'inherit',
                  }}>
                  {Icon.plus(theme.textSec, 14)} {L[t]}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MacroRow({ label, value, goal, color, theme, L }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 60, fontSize: 12, color: theme.textSec }}>{label}</div>
      <div style={{ flex: 1 }}>
        <ProgressBar value={value} max={goal || value || 1} color={color} bg={theme.border} height={6} over={goal && value > goal}/>
      </div>
      <div style={{ fontSize: 12, color: theme.text, fontWeight: 600, minWidth: 72, textAlign: 'right' }}>
        {fmt(value)}{goal ? ` / ${fmt(goal)}` : ''} {L.g}
      </div>
    </div>
  );
}

function MealGroup({ type, meals, L, lang, theme, onEdit, onDelete, onAdd }) {
  return (
    <Card theme={theme} pad={0}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px 10px', borderBottom: `1px solid ${theme.border}`,
      }}>
        <MealChip type={type} L={L} theme={theme}/>
        <button onClick={onAdd} style={{
          background: 'transparent', border: 'none', cursor: 'pointer',
          color: theme.brand, fontSize: 13, fontWeight: 600,
          display: 'inline-flex', alignItems: 'center', gap: 4,
          fontFamily: 'inherit',
        }}>
          {Icon.plus(theme.brand, 14)} {L.add}
        </button>
      </div>
      {meals.map((meal, i) => (
        <MealRow key={meal.id} meal={meal} L={L} lang={lang} theme={theme}
          onEdit={() => onEdit(meal)} onDelete={() => onDelete(meal.id)}
          isLast={i === meals.length - 1}/>
      ))}
    </Card>
  );
}

function MealRow({ meal, L, lang, theme, onEdit, onDelete, isLast }) {
  const totals = mealTotals(meal);
  const [hover, setHover] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        padding: '12px 16px',
        borderBottom: isLast ? 'none' : `1px solid ${theme.border}`,
        background: hover ? theme.bg : 'transparent',
        transition: 'background 120ms',
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={onEdit}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 14, color: theme.text, fontWeight: 500,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {meal.items.map(it => `${typeof it.name === 'object' ? it.name[lang] : it.name} ${it.grams}${L.g}`).join(' · ')}
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: theme.text, fontWeight: 700 }}>{fmt(totals.kcal)} {L.kcal}</span>
            <MacroPill label="P" value={fmt(totals.p)} color={theme.protein} theme={theme}/>
            <MacroPill label="F" value={fmt(totals.f)} color={theme.fat} theme={theme}/>
            <MacroPill label="C" value={fmt(totals.c)} color={theme.carbs} theme={theme}/>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 2, opacity: hover ? 1 : 0.4, transition: 'opacity 150ms' }}>
          <button onClick={(e) => { e.stopPropagation(); onEdit(); }} style={iconBtn(theme)}>{Icon.edit(theme.textSec)}</button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} style={iconBtn(theme)}>{Icon.trash(theme.textSec)}</button>
        </div>
      </div>
    </div>
  );
}

function iconBtn(theme) {
  return {
    width: 28, height: 28, borderRadius: 8, border: 'none',
    background: 'transparent', cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  };
}

Object.assign(window, {
  DashboardScreen, MacroRow, MealGroup, MealRow, iconBtn,
});


// ══════ screens-addmeal.jsx ══════
// screens-addmeal.jsx — Add/Edit meal flow (the HERO screen)

function AddMealScreen({ store, state, L, lang, theme, mode, initial, onClose, onSaveCallback }) {
  const isEdit = !!initial?.id;
  const isMobile = mode === 'mobile';
  const [type, setType] = React.useState(initial?.type || 'breakfast');
  const [items, setItems] = React.useState(initial?.items || []);
  const [search, setSearch] = React.useState('');
  const [showPicker, setShowPicker] = React.useState(!isEdit);
  const [editingIdx, setEditingIdx] = React.useState(null);

  const allItems = searchableList(state, lang);
  const results = filterByQuery(allItems, search, lang).slice(0, 30);
  const totals = items.reduce((acc, it) => {
    const c = itemCalc(it);
    return { kcal: acc.kcal + c.kcal, p: acc.p + c.p, f: acc.f + c.f, c: acc.c + c.c };
  }, { kcal: 0, p: 0, f: 0, c: 0 });

  const addItem = (src, grams) => {
    setItems(prev => [...prev, toMealItem(src, grams)]);
    setSearch('');
    setShowPicker(false);
  };
  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));
  const updateGrams = (idx, grams) => setItems(prev => prev.map((it, i) => i === idx ? { ...it, grams } : it));

  const save = () => {
    if (items.length === 0) return;
    if (isEdit) {
      store.updateMeal(initial.id, { type, items });
    } else {
      store.addMeal({ date: state.selectedDate, type, items });
    }
    onClose();
    onSaveCallback && onSaveCallback();
  };

  const del = () => {
    if (!isEdit) return;
    if (confirm('Delete meal?')) {
      store.deleteMeal(initial.id);
      onClose();
    }
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100%', background: theme.bg, overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: isMobile ? '14px 16px' : '16px 24px',
        borderBottom: `1px solid ${theme.border}`, background: theme.card,
        flexShrink: 0,
      }}>
        <button onClick={onClose} style={{
          ...iconBtn(theme), width: 36, height: 36,
        }}>{Icon.close(theme.text)}</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: isMobile ? 17 : 18, fontWeight: 700, color: theme.text, letterSpacing: -0.2 }}>
            {isEdit ? L.editMeal : L.newMeal}
          </div>
        </div>
        {isEdit && (
          <button onClick={del} style={iconBtn(theme)}>{Icon.trash(theme.danger)}</button>
        )}
        <Button theme={theme} variant="primary" size="md" onClick={save} disabled={items.length === 0}>
          {L.save}
        </Button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflow: 'auto', padding: isMobile ? 16 : 24 }}>
        {/* Meal type selector — segmented */}
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase', marginBottom: 8 }}>
          {L.newMeal}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 20 }}>
          {['breakfast', 'lunch', 'dinner', 'snack'].map(t => {
            const active = type === t;
            return (
              <button key={t} onClick={() => setType(t)}
                style={{
                  padding: '10px 8px', borderRadius: 10,
                  border: `1px solid ${active ? MEAL_COLORS[t] : theme.border}`,
                  background: active ? MEAL_COLORS[t] + '22' : theme.card,
                  color: theme.text, cursor: 'pointer',
                  fontSize: 13, fontWeight: 600,
                  fontFamily: 'inherit',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  transition: 'all 120ms',
                }}>
                <span style={{ width: 10, height: 10, borderRadius: 5, background: MEAL_COLORS[t] }}/>
                {L[t]}
              </button>
            );
          })}
        </div>

        {/* Items list */}
        {items.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase', marginBottom: 8 }}>
              {L.ingredients}
            </div>
            <Card theme={theme} pad={0}>
              {items.map((it, idx) => (
                <div key={idx} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 14px',
                  borderBottom: idx === items.length - 1 ? 'none' : `1px solid ${theme.border}`,
                }}>
                  <ProdIcon name={it.name} lang={lang} dish={it.kind === 'dish'} size={36}/>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, color: theme.text, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {typeof it.name === 'object' ? it.name[lang] : it.name}
                    </div>
                    <div style={{ fontSize: 12, color: theme.textSec, marginTop: 2 }}>
                      {fmt(itemCalc(it).kcal)} {L.kcal} · P {fmt1(itemCalc(it).p)} · F {fmt1(itemCalc(it).f)} · C {fmt1(itemCalc(it).c)}
                    </div>
                  </div>
                  <GramInput value={it.grams} onChange={(v) => updateGrams(idx, v)} theme={theme} L={L}/>
                  <button onClick={() => removeItem(idx)} style={iconBtn(theme)}>
                    {Icon.close(theme.textSec, 16)}
                  </button>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* Running total */}
        {items.length > 0 && (
          <Card theme={theme} pad={14} style={{
            display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16,
            background: theme.brandLight, border: `1px solid ${theme.brand}33`,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: theme.textSec, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {L.total}
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: theme.text, letterSpacing: -0.5, marginTop: 2 }}>
                {fmt(totals.kcal)} <span style={{ fontSize: 14, color: theme.textSec, fontWeight: 500 }}>{L.kcal}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <MacroTile label="P" value={fmt1(totals.p)} color={theme.protein} theme={theme}/>
              <MacroTile label="F" value={fmt1(totals.f)} color={theme.fat} theme={theme}/>
              <MacroTile label="C" value={fmt1(totals.c)} color={theme.carbs} theme={theme}/>
            </div>
          </Card>
        )}

        {/* Search + picker */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase', marginBottom: 8 }}>
            {L.addItem}
          </div>
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setShowPicker(true); }}
            placeholder={L.search}
            theme={theme}
            icon={Icon.search(theme.textTer)}
            style={{ marginBottom: 10 }}/>

          {showPicker && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {results.length === 0 && (
                <Card theme={theme} pad={16} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 13, color: theme.textSec, marginBottom: 10 }}>{L.notFound}</div>
                  <Button theme={theme} variant="secondary" size="sm" icon={Icon.plus(theme.text, 14)}>
                    {L.createNew} "{search}"
                  </Button>
                </Card>
              )}
              {results.map(src => (
                <PickerRow key={src.kind + src.id} src={src} lang={lang} L={L} theme={theme}
                  onAdd={(grams) => addItem(src, grams)}/>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MacroTile({ label, value, color, theme }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 10, color: theme.textSec, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 14, color: color, fontWeight: 700, marginTop: 2 }}>{value}g</div>
    </div>
  );
}

function GramInput({ value, onChange, theme, L }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      background: theme.bg, border: `1px solid ${theme.border}`,
      borderRadius: 8, padding: '0 8px', height: 32, width: 84,
    }}>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)}
        style={{
          width: '100%', border: 'none', outline: 'none', background: 'transparent',
          fontSize: 13, color: theme.text, fontFamily: 'inherit', textAlign: 'right',
        }}/>
      <span style={{ fontSize: 11, color: theme.textSec, marginLeft: 4 }}>{L.g}</span>
    </div>
  );
}

function PickerRow({ src, lang, L, theme, onAdd }) {
  const [grams, setGrams] = React.useState(100);
  const [expanded, setExpanded] = React.useState(false);
  const c = itemCalc({ ...src, grams });
  return (
    <div style={{
      background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 10,
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
        cursor: 'pointer',
      }} onClick={() => setExpanded(!expanded)}>
        <ProdIcon name={src.name} lang={lang} cat={src.cat} dish={src.kind === 'dish'} size={34}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, color: theme.text, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {typeof src.name === 'object' ? src.name[lang] : src.name}
            {src.kind === 'dish' && (
              <span style={{ fontSize: 10, fontWeight: 600, color: theme.brand, marginLeft: 6, padding: '1px 6px', background: theme.brandLight, borderRadius: 4 }}>
                {L.dishes.slice(0, 4).toUpperCase()}
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: theme.textSec, marginTop: 2 }}>
            {fmt(src.kcal)} {L.kcal} · P {fmt1(src.p)} · F {fmt1(src.f)} · C {fmt1(src.c)} · {L.per100}
          </div>
        </div>
        <div style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}>
          {Icon.chevD(theme.textTer)}
        </div>
      </div>
      {expanded && (
        <div style={{ padding: '0 12px 12px', borderTop: `1px solid ${theme.border}`, paddingTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
          <GramInput value={grams} onChange={setGrams} theme={theme} L={L}/>
          <div style={{ flex: 1, fontSize: 12, color: theme.textSec }}>
            = <b style={{ color: theme.text }}>{fmt(c.kcal)} {L.kcal}</b> · P {fmt1(c.p)} · F {fmt1(c.f)} · C {fmt1(c.c)}
          </div>
          <Button theme={theme} variant="primary" size="sm" onClick={() => onAdd(grams)}>
            {L.add}
          </Button>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { AddMealScreen, MacroTile, GramInput, PickerRow });


// ══════ screens-other.jsx ══════
// screens-other.jsx — Stats, Dishes, Products, Profile, Export/Import, Auth

// ════════════════════════════════════════════════════════════════
// STATISTICS (date navigation)
// ════════════════════════════════════════════════════════════════
function StatsScreen({ store, state, L, lang, theme, mode, onOpenAddMeal, onOpenMeal }) {
  const isMobile = mode === 'mobile';
  const date = state.selectedDate;
  const today = TODAY_ISO;
  const [showCalendar, setShowCalendar] = React.useState(false);

  const canGoForward = date < today;
  const prev = () => store.setDate(shiftDate(date, -1));
  const next = () => { if (canGoForward) store.setDate(shiftDate(date, 1)); };
  const toToday = () => store.setDate(today);

  return (
    <div style={{ padding: isMobile ? '0 16px 96px' : '24px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {!isMobile && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0, color: theme.text, letterSpacing: -0.6 }}>{L.stats}</h1>
          <Button theme={theme} variant="primary" size="md" icon={Icon.plus('#fff')} onClick={() => onOpenAddMeal()}>{L.addMeal}</Button>
        </div>
      )}
      <Card theme={theme} pad={12} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button onClick={prev} style={iconBtn(theme)}>{Icon.chevL(theme.text)}</button>
        <button onClick={() => setShowCalendar(!showCalendar)} style={{
          flex: 1, border: 'none', background: 'transparent', cursor: 'pointer',
          fontSize: 15, fontWeight: 700, color: theme.text, fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>
          {Icon.calendar(theme.textSec, 16)}
          {dateLabel(date, L, lang)}
        </button>
        <button onClick={next} disabled={!canGoForward} style={{
          ...iconBtn(theme), opacity: canGoForward ? 1 : 0.3, cursor: canGoForward ? 'pointer' : 'not-allowed',
        }}>{Icon.chevR(theme.text)}</button>
        {date !== today && (
          <Button theme={theme} variant="secondary" size="sm" onClick={toToday}>{L.today}</Button>
        )}
      </Card>

      {showCalendar && (
        <MiniCalendar date={date} today={today} onPick={(iso) => { store.setDate(iso); setShowCalendar(false); }} theme={theme} lang={lang} L={L}/>
      )}

      <DashboardScreen store={store} state={state} L={L} lang={lang} theme={theme} mode={mode}
        onOpenAddMeal={onOpenAddMeal} onOpenMeal={onOpenMeal} onOpenCalendar={() => setShowCalendar(true)}/>
    </div>
  );
}

function MiniCalendar({ date, today, onPick, theme, lang, L }) {
  const d = new Date(date + 'T00:00:00');
  const year = d.getFullYear(), month = d.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDow = (first.getDay() + 6) % 7; // Mon=0
  const days = [];
  for (let i = 0; i < startDow; i++) days.push(null);
  for (let i = 1; i <= last.getDate(); i++) days.push(i);

  const monthLabel = d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { month: 'long', year: 'numeric' });
  const dow = lang === 'ru' ? ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'] : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  return (
    <Card theme={theme} pad={16}>
      <div style={{ fontSize: 14, fontWeight: 700, color: theme.text, marginBottom: 12, textAlign: 'center', textTransform: 'capitalize' }}>{monthLabel}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, fontSize: 11 }}>
        {dow.map(d => <div key={d} style={{ textAlign: 'center', color: theme.textTer, fontWeight: 600, padding: '4px 0' }}>{d}</div>)}
        {days.map((day, i) => {
          if (day === null) return <div key={i}/>;
          const iso = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const isToday = iso === today;
          const isSelected = iso === date;
          const isFuture = iso > today;
          return (
            <button key={i} disabled={isFuture} onClick={() => onPick(iso)}
              style={{
                aspectRatio: '1', border: 'none', borderRadius: 8,
                background: isSelected ? theme.brand : (isToday ? theme.brandLight : 'transparent'),
                color: isSelected ? '#fff' : (isFuture ? theme.textTer : theme.text),
                fontSize: 13, fontWeight: isSelected ? 700 : 500, cursor: isFuture ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', opacity: isFuture ? 0.4 : 1,
              }}>{day}</button>
          );
        })}
      </div>
    </Card>
  );
}

// ════════════════════════════════════════════════════════════════
// DISHES
// ════════════════════════════════════════════════════════════════
function DishesScreen({ store, state, L, lang, theme, mode }) {
  const isMobile = mode === 'mobile';
  const [editing, setEditing] = React.useState(null);
  const catalog = [...state.catalog, ...state.myProducts];

  if (editing) {
    return <DishEditor store={store} state={state} L={L} lang={lang} theme={theme} mode={mode} dish={editing} onClose={() => setEditing(null)}/>;
  }

  return (
    <div style={{ padding: isMobile ? '0 16px 96px' : '24px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {!isMobile && <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0, color: theme.text, letterSpacing: -0.6 }}>{L.dishes}</h1>}
        <Button theme={theme} variant="primary" size={isMobile ? 'sm' : 'md'} icon={Icon.plus('#fff')} onClick={() => setEditing({ name: { en: '', ru: '' }, ingredients: [] })}>
          {L.createDish}
        </Button>
      </div>
      {state.dishes.length === 0 && (
        <Card theme={theme} pad={28} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 8, opacity: 0.3 }}>🥗</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>{L.empty}</div>
        </Card>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
        {state.dishes.map(d => {
          const n = dishNutrition(d, catalog);
          return (
            <Card key={d.id} theme={theme} pad={14} onClick={() => setEditing(d)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ProdIcon name={d.name} lang={lang} dish size={40}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: theme.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {d.name[lang]}
                  </div>
                  <div style={{ fontSize: 12, color: theme.textSec, marginTop: 2 }}>
                    {d.ingredients.length} {lang === 'ru' ? 'ингр.' : 'ingr.'} · {fmt(n.kcal)} {L.kcal}/100{L.g}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <MacroPill label="P" value={fmt1(n.p)} color={theme.protein} theme={theme}/>
                  <MacroPill label="F" value={fmt1(n.f)} color={theme.fat} theme={theme}/>
                  <MacroPill label="C" value={fmt1(n.c)} color={theme.carbs} theme={theme}/>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function DishEditor({ store, state, L, lang, theme, mode, dish, onClose }) {
  const isMobile = mode === 'mobile';
  const isNew = !dish.id;
  const [name, setName] = React.useState(dish.name[lang] || '');
  const [ings, setIngs] = React.useState(dish.ingredients || []);
  const [search, setSearch] = React.useState('');
  const catalog = [...state.catalog, ...state.myProducts];
  const filtered = filterByQuery(catalog, search, lang).slice(0, 20);
  const n = dishNutrition({ ingredients: ings }, catalog);

  const save = () => {
    if (!name.trim() || ings.length === 0) return;
    const data = { name: { en: name, ru: name }, ingredients: ings };
    if (isNew) store.addDish(data); else store.updateDish(dish.id, data);
    onClose();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: theme.bg }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: isMobile ? '14px 16px' : '16px 24px',
        borderBottom: `1px solid ${theme.border}`, background: theme.card,
      }}>
        <button onClick={onClose} style={{ ...iconBtn(theme), width: 36, height: 36 }}>{Icon.close(theme.text)}</button>
        <div style={{ flex: 1, fontSize: 17, fontWeight: 700, color: theme.text }}>{isNew ? L.newDish : L.editDish}</div>
        {!isNew && <button onClick={() => { if (confirm('Delete dish?')) { store.deleteDish(dish.id); onClose(); } }} style={iconBtn(theme)}>{Icon.trash(theme.danger)}</button>}
        <Button theme={theme} variant="primary" size="md" onClick={save} disabled={!name.trim() || ings.length === 0}>{L.save}</Button>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: isMobile ? 16 : 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase', marginBottom: 8 }}>{L.dishName}</div>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder={lang === 'ru' ? 'Греческий салат' : 'Greek salad'} theme={theme}/>
        </div>

        <Card theme={theme} pad={14} style={{ background: theme.brandLight, border: `1px solid ${theme.brand}33` }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: theme.textSec, textTransform: 'uppercase', letterSpacing: 0.5 }}>{L.per100}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 4 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: theme.text, letterSpacing: -0.4 }}>{fmt(n.kcal)} <span style={{ fontSize: 13, fontWeight: 500, color: theme.textSec }}>{L.kcal}</span></div>
            <MacroPill label="P" value={fmt1(n.p)} color={theme.protein} theme={theme}/>
            <MacroPill label="F" value={fmt1(n.f)} color={theme.fat} theme={theme}/>
            <MacroPill label="C" value={fmt1(n.c)} color={theme.carbs} theme={theme}/>
          </div>
        </Card>

        <div>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase', marginBottom: 8 }}>{L.ingredients}</div>
          {ings.length > 0 && (
            <Card theme={theme} pad={0} style={{ marginBottom: 10 }}>
              {ings.map((ing, idx) => {
                const prod = catalog.find(x => x.id === ing.productId);
                if (!prod) return null;
                return (
                  <div key={idx} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                    borderBottom: idx === ings.length - 1 ? 'none' : `1px solid ${theme.border}`,
                  }}>
                    <ProdIcon name={prod.name} lang={lang} cat={prod.cat} size={32}/>
                    <div style={{ flex: 1, fontSize: 14, color: theme.text, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {prod.name[lang]}
                    </div>
                    <GramInput value={ing.grams} onChange={v => setIngs(ings.map((x, i) => i === idx ? { ...x, grams: v } : x))} theme={theme} L={L}/>
                    <button onClick={() => setIngs(ings.filter((_, i) => i !== idx))} style={iconBtn(theme)}>{Icon.close(theme.textSec, 16)}</button>
                  </div>
                );
              })}
            </Card>
          )}
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={L.searchProducts} theme={theme} icon={Icon.search(theme.textTer)}/>
          {search && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
              {filtered.slice(0, 6).map(p => (
                <button key={p.id} onClick={() => { setIngs([...ings, { productId: p.id, grams: 100 }]); setSearch(''); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px',
                    background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 8,
                    cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                  }}>
                  <ProdIcon name={p.name} lang={lang} cat={p.cat} size={28}/>
                  <div style={{ flex: 1, fontSize: 13, color: theme.text }}>{p.name[lang]}</div>
                  <div style={{ fontSize: 12, color: theme.textSec }}>{fmt(p.kcal)} {L.kcal}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// PRODUCTS (catalog + mine)
// ════════════════════════════════════════════════════════════════
function ProductsScreen({ store, state, L, lang, theme, mode }) {
  const isMobile = mode === 'mobile';
  const [tab, setTab] = React.useState('catalog');
  const [search, setSearch] = React.useState('');
  const [editing, setEditing] = React.useState(null);
  const list = tab === 'catalog' ? state.catalog : state.myProducts;
  const filtered = filterByQuery(list, search, lang);

  if (editing) {
    return <ProductEditor store={store} L={L} lang={lang} theme={theme} mode={mode} product={editing} onClose={() => setEditing(null)}/>;
  }

  return (
    <div style={{ padding: isMobile ? '0 16px 96px' : '24px 32px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {!isMobile && <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0, color: theme.text, letterSpacing: -0.6 }}>{L.products}</h1>}
        <Button theme={theme} variant="primary" size={isMobile ? 'sm' : 'md'} icon={Icon.plus('#fff')} onClick={() => setEditing({ name: { en: '', ru: '' }, kcal: 0, p: 0, f: 0, c: 0 })}>
          {L.newProduct}
        </Button>
      </div>
      <div style={{ display: 'flex', gap: 6, background: theme.card, padding: 4, borderRadius: 10, border: `1px solid ${theme.border}`, alignSelf: 'flex-start' }}>
        {['catalog', 'mine'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              padding: '6px 14px', border: 'none', borderRadius: 7,
              background: tab === t ? theme.bg : 'transparent',
              color: theme.text, fontWeight: tab === t ? 700 : 500, fontSize: 13,
              cursor: 'pointer', fontFamily: 'inherit',
            }}>{L[t]}</button>
        ))}
      </div>
      <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={L.searchProducts} theme={theme} icon={Icon.search(theme.textTer)}/>
      <Card theme={theme} pad={0}>
        {filtered.map((p, idx) => (
          <div key={p.id}
            onClick={() => tab === 'mine' && setEditing(p)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
              borderBottom: idx === filtered.length - 1 ? 'none' : `1px solid ${theme.border}`,
              cursor: tab === 'mine' ? 'pointer' : 'default',
            }}>
            <ProdIcon name={p.name} lang={lang} cat={p.cat} size={36}/>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, color: theme.text, fontWeight: 500 }}>{typeof p.name === 'object' ? p.name[lang] : p.name}</div>
              <div style={{ fontSize: 12, color: theme.textSec, marginTop: 2 }}>
                {fmt(p.kcal)} {L.kcal} · P {fmt1(p.p)} · F {fmt1(p.f)} · C {fmt1(p.c)} · {L.per100}
              </div>
            </div>
            {tab === 'mine' && Icon.chevR(theme.textTer)}
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 28, textAlign: 'center', fontSize: 13, color: theme.textSec }}>{L.empty}</div>
        )}
      </Card>
    </div>
  );
}

function ProductEditor({ store, L, lang, theme, mode, product, onClose }) {
  const isMobile = mode === 'mobile';
  const isNew = !product.id;
  const [name, setName] = React.useState(product.name[lang] || product.name.en || '');
  const [kcal, setKcal] = React.useState(product.kcal || '');
  const [p, setP] = React.useState(product.p || '');
  const [f, setF] = React.useState(product.f || '');
  const [c, setC] = React.useState(product.c || '');
  const save = () => {
    if (!name.trim()) return;
    const data = { name: { en: name, ru: name }, kcal: +kcal||0, p: +p||0, f: +f||0, c: +c||0 };
    if (isNew) store.addMyProduct(data); else store.updateMyProduct(product.id, data);
    onClose();
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: theme.bg }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: isMobile ? '14px 16px' : '16px 24px', borderBottom: `1px solid ${theme.border}`, background: theme.card }}>
        <button onClick={onClose} style={{ ...iconBtn(theme), width: 36, height: 36 }}>{Icon.close(theme.text)}</button>
        <div style={{ flex: 1, fontSize: 17, fontWeight: 700, color: theme.text }}>{isNew ? L.newProduct : product.name[lang]}</div>
        {!isNew && <button onClick={() => { if (confirm('Delete product?')) { store.deleteMyProduct(product.id); onClose(); } }} style={iconBtn(theme)}>{Icon.trash(theme.danger)}</button>}
        <Button theme={theme} variant="primary" size="md" onClick={save} disabled={!name.trim()}>{L.save}</Button>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: isMobile ? 16 : 24, display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 520 }}>
        <Field label={L.productName} theme={theme}>
          <Input value={name} onChange={e => setName(e.target.value)} theme={theme}/>
        </Field>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase' }}>{L.per100}</div>
        <Field label={L.calories} theme={theme}>
          <Input value={kcal} onChange={e => setKcal(e.target.value)} theme={theme} suffix={L.kcal} type="number"/>
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <Field label={L.protein} theme={theme}><Input value={p} onChange={e => setP(e.target.value)} theme={theme} suffix={L.g} type="number"/></Field>
          <Field label={L.fat} theme={theme}><Input value={f} onChange={e => setF(e.target.value)} theme={theme} suffix={L.g} type="number"/></Field>
          <Field label={L.carbs} theme={theme}><Input value={c} onChange={e => setC(e.target.value)} theme={theme} suffix={L.g} type="number"/></Field>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, theme }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 12, color: theme.textSec, fontWeight: 500 }}>{label}</span>
      {children}
    </label>
  );
}

// ════════════════════════════════════════════════════════════════
// PROFILE / SETTINGS
// ════════════════════════════════════════════════════════════════
function ProfileScreen({ store, state, L, lang, theme, mode, onOpenExport }) {
  const isMobile = mode === 'mobile';
  const p = state.profile;
  const goals = macroGoals(p);
  return (
    <div style={{ padding: isMobile ? '0 16px 96px' : '24px 32px', display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 640 }}>
      {!isMobile && <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0, color: theme.text, letterSpacing: -0.6 }}>{L.profile}</h1>}
      <Card theme={theme} pad={16} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{
          width: 56, height: 56, borderRadius: 28, background: theme.brandLight,
          color: theme.brand, fontWeight: 700, fontSize: 22,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{p.email[0].toUpperCase()}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>{p.email}</div>
          <div style={{ fontSize: 12, color: theme.textSec, marginTop: 2 }}>{L.account}</div>
        </div>
        <Button theme={theme} variant="ghost" size="sm" onClick={() => store.signOut()}>{L.signOut}</Button>
      </Card>
      <Card theme={theme} pad={16}>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase', marginBottom: 10 }}>{L.calorieLimit}</div>
        <Input value={p.calorieLimit || ''} onChange={e => store.updateProfile({ calorieLimit: Number(e.target.value) || null })} theme={theme} suffix={L.kcal} type="number"/>
      </Card>
      <Card theme={theme} pad={16}>
        <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.5, color: theme.textSec, textTransform: 'uppercase', marginBottom: 10 }}>{L.macroGoals}</div>
        <Field label={L.bodyWeight} theme={theme}>
          <Input value={p.bodyWeight || ''} onChange={e => store.updateProfile({ bodyWeight: Number(e.target.value) || 0 })} theme={theme} suffix="kg" type="number"/>
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 10 }}>
          <Field label={`${L.protein} ${L.perKg}`} theme={theme}>
            <Input value={p.perKg.p} onChange={e => store.updateProfile({ perKg: { ...p.perKg, p: Number(e.target.value) || 0 } })} theme={theme} suffix="g/kg" type="number"/>
          </Field>
          <Field label={`${L.fat} ${L.perKg}`} theme={theme}>
            <Input value={p.perKg.f} onChange={e => store.updateProfile({ perKg: { ...p.perKg, f: Number(e.target.value) || 0 } })} theme={theme} suffix="g/kg" type="number"/>
          </Field>
          <Field label={`${L.carbs} ${L.perKg}`} theme={theme}>
            <Input value={p.perKg.c} onChange={e => store.updateProfile({ perKg: { ...p.perKg, c: Number(e.target.value) || 0 } })} theme={theme} suffix="g/kg" type="number"/>
          </Field>
        </div>
        {goals && (
          <div style={{ marginTop: 14, padding: 12, background: theme.brandLight, borderRadius: 10, display: 'flex', gap: 16, justifyContent: 'space-around' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: theme.textSec }}>{L.protein} {L.goal}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: theme.protein }}>{fmt(goals.p)}{L.g}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: theme.textSec }}>{L.fat} {L.goal}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: theme.fat }}>{fmt(goals.f)}{L.g}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: theme.textSec }}>{L.carbs} {L.goal}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: theme.carbs }}>{fmt(goals.c)}{L.g}</div>
            </div>
          </div>
        )}
      </Card>
      <Card theme={theme} pad={0}>
        <button onClick={() => onOpenExport('export')} style={settingsRow(theme)}>
          <span style={{ color: theme.text, display: 'inline-flex', alignItems: 'center', gap: 10 }}>{Icon.download(theme.textSec)} {L.export}</span>
          {Icon.chevR(theme.textTer)}
        </button>
        <div style={{ height: 1, background: theme.border, margin: '0 14px' }}/>
        <button onClick={() => onOpenExport('import')} style={settingsRow(theme)}>
          <span style={{ color: theme.text, display: 'inline-flex', alignItems: 'center', gap: 10 }}>{Icon.upload(theme.textSec)} {L.import}</span>
          {Icon.chevR(theme.textTer)}
        </button>
      </Card>
    </div>
  );
}

function settingsRow(theme) {
  return {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', padding: '14px 16px', border: 'none', background: 'transparent',
    cursor: 'pointer', fontSize: 14, fontFamily: 'inherit',
  };
}

// ════════════════════════════════════════════════════════════════
// EXPORT / IMPORT
// ════════════════════════════════════════════════════════════════
function ExportImportScreen({ store, state, L, lang, theme, mode, kind, onClose }) {
  const isMobile = mode === 'mobile';
  const [mode2, setMode2] = React.useState('all');
  const [from, setFrom] = React.useState(shiftDate(TODAY_ISO, -30));
  const [to, setTo] = React.useState(TODAY_ISO);
  const [importResult, setImportResult] = React.useState(null);

  const doExport = () => {
    const csv = exportCSV(state.meals, state.catalog, state.myProducts, state.dishes,
      mode2 === 'range' ? { from, to } : null, lang);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `kcal-export-${TODAY_ISO}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const doImport = () => {
    // simulated
    setImportResult({ processed: 42, imported: 38, skipped: 4, errors: 0 });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: theme.bg }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: isMobile ? '14px 16px' : '16px 24px', borderBottom: `1px solid ${theme.border}`, background: theme.card }}>
        <button onClick={onClose} style={{ ...iconBtn(theme), width: 36, height: 36 }}>{Icon.close(theme.text)}</button>
        <div style={{ flex: 1, fontSize: 17, fontWeight: 700, color: theme.text }}>{kind === 'export' ? L.export : L.import}</div>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: isMobile ? 16 : 24, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 520 }}>
        {kind === 'export' ? (
          <>
            <Card theme={theme} pad={0}>
              <button onClick={() => setMode2('all')} style={{ ...settingsRow(theme), borderBottom: `1px solid ${theme.border}` }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Radio selected={mode2 === 'all'} theme={theme}/>
                  <span style={{ color: theme.text }}>{L.exportAll}</span>
                </span>
                <span style={{ fontSize: 12, color: theme.textSec }}>{state.meals.length} {lang === 'ru' ? 'записей' : 'entries'}</span>
              </button>
              <button onClick={() => setMode2('range')} style={settingsRow(theme)}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Radio selected={mode2 === 'range'} theme={theme}/>
                  <span style={{ color: theme.text }}>{L.exportRange}</span>
                </span>
              </button>
            </Card>
            {mode2 === 'range' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Field label={L.from} theme={theme}><Input value={from} onChange={e => setFrom(e.target.value)} theme={theme} type="date"/></Field>
                <Field label={L.to} theme={theme}><Input value={to} onChange={e => setTo(e.target.value)} theme={theme} type="date"/></Field>
              </div>
            )}
            <Button theme={theme} variant="primary" size="lg" icon={Icon.download('#fff')} onClick={doExport} full>{L.download}</Button>
          </>
        ) : (
          <>
            <Card theme={theme} pad={24} style={{ textAlign: 'center', border: `2px dashed ${theme.borderStrong}` }}>
              <div style={{ marginBottom: 10 }}>{Icon.upload(theme.textSec, 32)}</div>
              <div style={{ fontSize: 14, color: theme.text, marginBottom: 4 }}>{L.selectFile}</div>
              <div style={{ fontSize: 12, color: theme.textSec, marginBottom: 14 }}>CSV · {lang === 'ru' ? 'до 10 МБ' : 'up to 10 MB'}</div>
              <Button theme={theme} variant="secondary" size="md" onClick={doImport}>{L.selectFile}</Button>
            </Card>
            {importResult && (
              <Card theme={theme} pad={16} style={{ background: theme.brandLight, border: `1px solid ${theme.brand}33` }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: theme.text, marginBottom: 10, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  {Icon.check(theme.brand, 16)} {L.importResult}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
                  <div style={{ color: theme.textSec }}>{L.rowsProcessed}</div><div style={{ color: theme.text, fontWeight: 600 }}>{importResult.processed}</div>
                  <div style={{ color: theme.textSec }}>{L.imported}</div><div style={{ color: theme.brand, fontWeight: 600 }}>{importResult.imported}</div>
                  <div style={{ color: theme.textSec }}>{L.skipped}</div><div style={{ color: theme.textSec, fontWeight: 600 }}>{importResult.skipped}</div>
                  <div style={{ color: theme.textSec }}>{L.errors}</div><div style={{ color: theme.text, fontWeight: 600 }}>{importResult.errors}</div>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Radio({ selected, theme }) {
  return (
    <div style={{
      width: 18, height: 18, borderRadius: 9,
      border: `2px solid ${selected ? theme.brand : theme.borderStrong}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {selected && <div style={{ width: 8, height: 8, borderRadius: 4, background: theme.brand }}/>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// AUTH
// ════════════════════════════════════════════════════════════════
function AuthScreen({ store, L, lang, theme, mode }) {
  const isMobile = mode === 'mobile';
  const [isSignup, setIsSignup] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%', background: theme.bg,
      alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 360 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14, background: theme.brand,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 26, letterSpacing: -0.5,
          }}>K</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: theme.text, marginTop: 14, letterSpacing: -0.5 }}>
            {isSignup ? L.signUp : L.signIn}
          </div>
          <div style={{ fontSize: 13, color: theme.textSec, marginTop: 6 }}>
            {lang === 'ru' ? 'Отслеживай питание с KCal' : 'Track your nutrition with KCal'}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Input value={email} onChange={e => setEmail(e.target.value)} placeholder={L.email} theme={theme} type="email"/>
          <Input value={password} onChange={e => setPassword(e.target.value)} placeholder={L.password} theme={theme} type="password"/>
          <Button theme={theme} variant="primary" size="lg" onClick={() => store.signIn()} full>
            {L.continue}
          </Button>
          <button onClick={() => setIsSignup(!isSignup)} style={{
            background: 'transparent', border: 'none', color: theme.brand,
            fontSize: 13, cursor: 'pointer', marginTop: 8, fontFamily: 'inherit',
          }}>
            {isSignup ? (lang === 'ru' ? 'Уже есть аккаунт?' : 'Already have an account?') : (lang === 'ru' ? 'Создать аккаунт' : 'Create account')}
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  StatsScreen, MiniCalendar, DishesScreen, DishEditor,
  ProductsScreen, ProductEditor, Field, ProfileScreen, settingsRow,
  ExportImportScreen, Radio, AuthScreen,
});


// ══════ app.jsx ══════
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

