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
