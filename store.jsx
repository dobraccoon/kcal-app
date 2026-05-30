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
