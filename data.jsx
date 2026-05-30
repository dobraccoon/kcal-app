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
