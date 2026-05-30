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
