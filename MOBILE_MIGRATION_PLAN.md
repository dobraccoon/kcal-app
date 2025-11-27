# План миграции на React Native и структура монорепозитория

## Текущее состояние проекта

### Frontend (React + Vite)

- **Технологии**: React 18, React Router, Axios, Vite
- **Страницы**: Login, Register, Dashboard, Products, DailyStats, Profile, AddMeal, AddProduct, MealsList
- **API**: Модульная структура (auth.js, products.js, meals.js, client.js)
- **Хранение**: localStorage для токенов и настроек
- **Стили**: CSS модули

### Backend (Spring Boot)

- **Технологии**: Java 21, Spring Boot 3.5.7, PostgreSQL
- **API**: REST API с JWT аутентификацией
- **Модули**: Products, Meals, Auth

---

## Рекомендуемая структура монорепозитория

```
kcal-app/
├── backend/              # Spring Boot API (Java)
│   ├── src/
│   ├── build.gradle
│   └── ...
│
├── web/                 # React Web приложение (переименовать из frontend)
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── ...
│
├── mobile/              # React Native приложение
│   ├── src/
│   │   ├── api/         # Общий API слой (можно вынести в shared)
│   │   ├── components/
│   │   ├── screens/
│   │   ├── navigation/
│   │   ├── services/
│   │   └── utils/
│   ├── android/
│   ├── ios/
│   ├── package.json
│   └── ...
│
├── shared/              # Общий код между web и mobile (опционально)
│   ├── api/             # API клиенты
│   ├── types/           # TypeScript типы (если перейдете на TS)
│   └── utils/           # Общие утилиты
│
├── docker-compose.yml   # Общий Docker Compose
├── build.gradle         # Gradle для backend
├── settings.gradle      # Gradle настройки
└── README.md
```

### Альтернативная структура (более простая)

```
kcal-app/
├── backend/             # Spring Boot API
├── frontend/            # React Web (оставить как есть)
├── mobile/              # React Native
└── packages/            # Общие пакеты (если нужны)
    └── api-client/      # Общий API клиент
```

---

## План действий для создания React Native приложения

### Этап 1: Подготовка структуры монорепозитория

#### 1.1. Реорганизация структуры

- [ ]  Переименовать `frontend/` → `web/` (опционально, можно оставить как есть)
- [ ]  Создать директорию `mobile/` в корне проекта
- [ ]  Обновить `.gitignore` для React Native файлов
- [ ]  Обновить `README.md` с описанием новой структуры

#### 1.2. Обновление документации

- [ ]  Обновить `settings.gradle` (если нужно добавить mobile как Gradle модуль - не обязательно)
- [ ]  Создать `MOBILE_SETUP.md` с инструкциями по настройке

---

### Этап 2: Инициализация React Native проекта

#### 2.1. Создание проекта

- [ ]  Установить React Native CLI: `npm install -g react-native-cli`
- [ ]  Или использовать Expo CLI: `npm install -g expo-cli` (рекомендуется для начала)
- [ ]  Создать проект в `mobile/`:
  ```bash
  npx react-native init KcalAppMobile --directory mobile
  # или
  npx create-expo-app mobile --template blank
  ```

#### 2.2. Выбор подхода

**Вариант A: React Native CLI (нативный)**

- Полный контроль над нативным кодом
- Больше настройки, но больше гибкости

**Вариант B: Expo (рекомендуется для начала)**

- Быстрый старт
- Меньше настройки
- Ограничения по нативным модулям (но большинство можно добавить)

**Рекомендация**: Начать с Expo, при необходимости можно "eject" в нативный проект

---

### Этап 3: Настройка зависимостей

#### 3.1. Установка основных библиотек

- [ ]  **Навигация**: `@react-navigation/native`, `@react-navigation/stack`, `@react-navigation/bottom-tabs`
- [ ]  **HTTP клиент**: `axios` (уже используется в web)
- [ ]  **Хранение**: `@react-native-async-storage/async-storage` (замена localStorage)
- [ ]  **Формы**: `react-hook-form` (опционально, для валидации)
- [ ]  **UI компоненты**:
  - `react-native-paper` или `react-native-elements` (готовые компоненты)
  - Или использовать нативные компоненты React Native

#### 3.2. Установка команд

```bash
cd mobile
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install @react-native-async-storage/async-storage
npm install axios
```

---

### Этап 4: Создание общей структуры API

#### 4.1. Адаптация API клиента

- [ ]  Создать `mobile/src/api/client.js` на основе `web/src/api/client.js`
- [ ]  Заменить `localStorage` на `AsyncStorage`
- [ ]  Заменить `window.location.href` на навигацию React Navigation
- [ ]  Настроить `baseURL` для API (использовать переменные окружения)

#### 4.2. Создание API модулей

- [ ]  `mobile/src/api/auth.js` - аутентификация
- [ ]  `mobile/src/api/products.js` - продукты
- [ ]  `mobile/src/api/meals.js` - приемы пищи
- [ ]  Адаптировать под React Native (заменить window события)

#### 4.3. Конфигурация окружения

- [ ]  Создать `mobile/.env` для переменных окружения
- [ ]  Использовать `react-native-config` или `expo-constants`
- [ ]  Настроить разные окружения (dev, staging, prod)

---

### Этап 5: Настройка навигации

#### 5.1. Структура навигации

- [ ]  Создать `mobile/src/navigation/AppNavigator.js`
- [ ]  Настроить Stack Navigator для:
  - Auth Stack (Login, Register)
  - Main Stack (Dashboard, Products, Stats, Profile)
- [ ]  Настроить Tab Navigator для основных экранов (опционально)

#### 5.2. Защищенные маршруты

- [ ]  Создать `mobile/src/components/ProtectedRoute.js` (аналог web версии)
- [ ]  Интегрировать с React Navigation

---

### Этап 6: Миграция экранов (Screens)

#### 6.1. Аутентификация

- [ ]  `mobile/src/screens/LoginScreen.js` - экран входа
  - Заменить HTML формы на React Native компоненты (TextInput, Button)
  - Адаптировать стили под React Native StyleSheet
- [ ]  `mobile/src/screens/RegisterScreen.js` - регистрация

#### 6.2. Основные экраны

- [ ]  `mobile/src/screens/DashboardScreen.js` - главная (статистика)
  - Заменить div на View
  - Заменить CSS на StyleSheet
  - Адаптировать графики/прогресс-бары
- [ ]  `mobile/src/screens/ProductsScreen.js` - список продуктов
  - Использовать FlatList вместо map
  - Добавить поиск и фильтрацию
- [ ]  `mobile/src/screens/AddProductScreen.js` - добавление продукта
- [ ]  `mobile/src/screens/MealsListScreen.js` - список приемов пищи
- [ ]  `mobile/src/screens/AddMealScreen.js` - добавление приема пищи
- [ ]  `mobile/src/screens/DailyStatsScreen.js` - статистика
- [ ]  `mobile/src/screens/ProfileScreen.js` - профиль

#### 6.3. Компоненты

- [ ]  Создать переиспользуемые компоненты:
  - `Button.js` - кнопка
  - `Input.js` - текстовое поле
  - `Card.js` - карточка
  - `StatCard.js` - карточка статистики
  - `LoadingSpinner.js` - индикатор загрузки

---

### Этап 7: Стилизация

#### 7.1. Адаптация стилей

- [ ]  Создать `mobile/src/styles/`:
  - `colors.js` - цветовая палитра
  - `typography.js` - типографика
  - `spacing.js` - отступы
  - `commonStyles.js` - общие стили
- [ ]  Конвертировать CSS в StyleSheet
- [ ]  Использовать responsive дизайн (Dimensions API)

#### 7.2. Темная тема (опционально)

- [ ]  Настроить поддержку темной темы
- [ ]  Использовать `react-native-paper` Theme или создать свой

---

### Этап 8: Хранение данных

#### 8.1. AsyncStorage

- [ ]  Создать `mobile/src/services/storage.js` - обертка над AsyncStorage
- [ ]  Заменить все использования localStorage:
  - Токены авторизации
  - Настройки пользователя
  - Дневной лимит калорий

#### 8.2. Кэширование (опционально)

- [ ]  Рассмотреть использование `react-query` или `redux-persist`
- [ ]  Кэширование списка продуктов

---

### Этап 9: Обработка ошибок и состояний

#### 9.1. Обработка ошибок

- [ ]  Создать глобальный обработчик ошибок
- [ ]  Показывать понятные сообщения об ошибках
- [ ]  Обрабатывать сетевые ошибки

#### 9.2. Состояния загрузки

- [ ]  Добавить индикаторы загрузки на всех экранах
- [ ]  Использовать скелетоны или спиннеры

---

### Этап 10: Тестирование и отладка

#### 10.1. Настройка окружений

- [ ]  Настроить подключение к backend API
- [ ]  Протестировать на эмуляторах (Android/iOS)
- [ ]  Протестировать на реальных устройствах

#### 10.2. Отладка

- [ ]  Настроить React Native Debugger
- [ ]  Настроить логирование
- [ ]  Протестировать все основные сценарии

---

### Этап 11: Дополнительные функции для мобильного

#### 11.1. Мобильные возможности

- [ ]  Камера для сканирования штрих-кодов продуктов (опционально)
- [ ]  Push-уведомления для напоминаний
- [ ]  Офлайн режим (опционально)
- [ ]  Биометрическая аутентификация (Face ID / Touch ID)

#### 11.2. UX улучшения

- [ ]  Pull-to-refresh на списках
- [ ]  Swipe actions (удаление свайпом)
- [ ]  Вибрация при действиях
- [ ]  Анимации переходов

---

### Этап 12: Сборка и деплой

#### 12.1. Android

- [ ]  Настроить `android/app/build.gradle`
- [ ]  Создать keystore для подписи
- [ ]  Настроить версионирование
- [ ]  Собрать APK/AAB

#### 12.2. iOS

- [ ]  Настроить Xcode проект
- [ ]  Настроить App ID и сертификаты
- [ ]  Собрать IPA
- [ ]  Настроить TestFlight (опционально)

#### 12.3. CI/CD (опционально)

- [ ]  Настроить автоматическую сборку
- [ ]  Интеграция с Fastlane
- [ ]  Автоматическая публикация в магазины

---

## Рекомендации по структуре монорепозитория

### Вариант 1: Простая структура (рекомендуется)

```
kcal-app/
├── backend/          # Spring Boot (Gradle модуль)
├── web/              # React Web (npm проект)
├── mobile/           # React Native (npm проект)
├── .gitignore
├── README.md
└── docker-compose.yml
```

**Преимущества:**

- Простота
- Каждый модуль независим
- Легко понять структуру

**Недостатки:**

- Дублирование кода API клиентов

### Вариант 2: С общим кодом

```
kcal-app/
├── backend/
├── web/
├── mobile/
├── packages/
│   └── api-client/   # Общий API клиент (npm пакет)
└── ...
```

**Преимущества:**

- Переиспользование кода
- Единая точка изменений API

**Недостатки:**

- Больше сложности
- Нужен npm workspace или lerna

### Вариант 3: Monorepo с инструментами

Использовать инструменты:

- **Nx** - для управления монорепо
- **Turborepo** - для ускорения сборки
- **Lerna** - для управления пакетами

**Рекомендация**: Начать с Варианта 1, при необходимости перейти к Варианту 2.

---

## Полезные ресурсы

### React Native

- [React Native Docs](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Expo Docs](https://docs.expo.dev/)

### Монорепозитории

- [Nx](https://nx.dev/)
- [Turborepo](https://turbo.build/repo)
- [Lerna](https://lerna.js.org/)

---

## Приоритеты реализации

### MVP (Минимально жизнеспособный продукт)

1. ✅ Настройка структуры монорепо
2. ✅ Инициализация React Native проекта
3. ✅ Настройка навигации
4. ✅ Миграция экранов Login/Register
5. ✅ Миграция Dashboard
6. ✅ Миграция Products
7. ✅ Миграция Meals
8. ✅ Базовое тестирование

### Дополнительные функции

- Статистика и графики
- Профиль пользователя
- Push-уведомления
- Офлайн режим
- Сканирование штрих-кодов

---

## Оценка времени

- **Подготовка структуры**: 1-2 дня
- **Настройка React Native**: 1-2 дня
- **Миграция API слоя**: 2-3 дня
- **Миграция экранов**: 5-7 дней
- **Стилизация и UX**: 3-5 дней
- **Тестирование и багфиксы**: 3-5 дней
- **Дополнительные функции**: 5-10 дней

**Итого для MVP**: ~15-25 дней разработки

---

## Следующие шаги

1. Решить, какую структуру монорепо использовать
2. Выбрать React Native CLI или Expo
3. Создать базовую структуру проекта
4. Начать с миграции API клиента
5. Постепенно мигрировать экраны
