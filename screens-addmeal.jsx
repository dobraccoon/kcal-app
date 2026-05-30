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
