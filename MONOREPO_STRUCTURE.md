# Рекомендации по структуре монорепозитория

## Текущая структура

```
kcal-app/
├── backend/          # Spring Boot (Gradle)
├── frontend/         # React Web (npm)
├── build.gradle      # Корневой Gradle
├── settings.gradle   # Gradle настройки
└── docker-compose.yml
```

## Рекомендуемая структура (Простой вариант)

```
kcal-app/
├── backend/              # Spring Boot API
│   ├── src/
│   ├── build.gradle
│   └── settings.gradle
│
├── web/                  # React Web приложение (переименовать frontend)
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
│
├── mobile/               # React Native приложение
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── navigation/
│   │   ├── services/
│   │   └── utils/
│   ├── android/
│   ├── ios/
│   ├── package.json
│   └── app.json (для Expo)
│
├── .gitignore           # Общий .gitignore
├── README.md            # Главный README
├── docker-compose.yml   # Общий Docker Compose
├── build.gradle         # Корневой Gradle (для backend)
└── settings.gradle      # Gradle настройки
```

## Детальная структура модулей

### Backend (без изменений)
```
backend/
├── src/
│   ├── main/java/com/dobraccoon/kcal_back/
│   └── main/resources/
├── build.gradle
└── settings.gradle
```

### Web (переименовать frontend → web)
```
web/
├── src/
│   ├── api/              # API клиенты
│   ├── components/        # React компоненты
│   ├── pages/            # Страницы
│   ├── styles/           # Стили
│   ├── App.jsx
│   └── main.jsx
├── public/
├── package.json
├── vite.config.js
└── Dockerfile
```

### Mobile (новый модуль)
```
mobile/
├── src/
│   ├── api/              # API клиенты (адаптированные)
│   │   ├── client.js
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── meals.js
│   │
│   ├── components/        # Переиспользуемые компоненты
│   │   ├── ui/
│   │   │   ├── Button.js
│   │   │   ├── Input.js
│   │   │   ├── Card.js
│   │   │   └── LoadingSpinner.js
│   │   └── ProtectedRoute.js
│   │
│   ├── screens/          # Экраны (аналог pages в web)
│   │   ├── auth/
│   │   │   ├── LoginScreen.js
│   │   │   └── RegisterScreen.js
│   │   ├── DashboardScreen.js
│   │   ├── ProductsScreen.js
│   │   ├── AddProductScreen.js
│   │   ├── MealsListScreen.js
│   │   ├── AddMealScreen.js
│   │   ├── DailyStatsScreen.js
│   │   └── ProfileScreen.js
│   │
│   ├── navigation/       # Навигация
│   │   ├── AppNavigator.js
│   │   ├── AuthNavigator.js
│   │   └── MainNavigator.js
│   │
│   ├── services/         # Сервисы
│   │   ├── storage.js    # AsyncStorage обертка
│   │   └── auth.js       # Логика аутентификации
│   │
│   ├── styles/           # Стили
│   │   ├── colors.js
│   │   ├── typography.js
│   │   ├── spacing.js
│   │   └── commonStyles.js
│   │
│   ├── utils/            # Утилиты
│   │   └── helpers.js
│   │
│   └── App.js            # Главный компонент
│
├── android/              # Android нативный код
├── ios/                  # iOS нативный код
├── assets/               # Изображения, шрифты
├── package.json
├── app.json              # Expo конфигурация (если используется)
└── .env                  # Переменные окружения
```

## Общий .gitignore

```gitignore
# Backend
backend/build/
backend/.gradle/
backend/out/
*.class
*.jar
*.war
*.ear

# Web
web/node_modules/
web/dist/
web/.vite/

# Mobile
mobile/node_modules/
mobile/.expo/
mobile/.expo-shared/
mobile/android/app/build/
mobile/android/.gradle/
mobile/ios/build/
mobile/ios/Pods/
mobile/.env.local

# IDE
.idea/
.vscode/
*.iml
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment
.env
.env.local
.env.*.local
```

## Управление зависимостями

### Backend (Gradle)
Остается как есть - управляется через `build.gradle`

### Web и Mobile (npm)
Каждый модуль имеет свой `package.json` и управляет зависимостями независимо.

**Альтернатива**: Использовать npm workspaces для общего управления:

```json
// package.json в корне
{
  "name": "kcal-app",
  "private": true,
  "workspaces": [
    "web",
    "mobile"
  ]
}
```

## Docker Compose структура

```yaml
version: '3.8'

services:
  postgres:
    # ... существующая конфигурация

  backend:
    # ... существующая конфигурация
    build:
      context: ./backend

  web:
    build:
      context: ./web
    ports:
      - "3000:80"
    depends_on:
      - backend

  # mobile не нужен в Docker, так как это нативное приложение
```

## Скрипты для удобства работы

### Корневой package.json (опционально)

```json
{
  "name": "kcal-app",
  "private": true,
  "scripts": {
    "install:all": "cd web && npm install && cd ../mobile && npm install",
    "dev:backend": "cd backend && ./gradlew bootRun",
    "dev:web": "cd web && npm run dev",
    "dev:mobile": "cd mobile && npm start",
    "build:all": "cd backend && ./gradlew build && cd ../web && npm run build",
    "test:backend": "cd backend && ./gradlew test",
    "clean": "cd backend && ./gradlew clean && cd ../web && rm -rf node_modules dist && cd ../mobile && rm -rf node_modules"
  }
}
```

## Переиспользование кода между Web и Mobile

### Вариант 1: Дублирование (простой)
- Каждый модуль имеет свою копию API клиентов
- Просто, но требует синхронизации изменений

### Вариант 2: Общий пакет (продвинутый)

Создать `packages/api-client/`:

```
packages/
└── api-client/
    ├── src/
    │   ├── client.js
    │   ├── auth.js
    │   ├── products.js
    │   └── meals.js
    ├── package.json
    └── README.md
```

Использовать в web и mobile:
```javascript
// web/src/api/client.js
import { createClient } from '@kcal-app/api-client';

// mobile/src/api/client.js
import { createClient } from '@kcal-app/api-client';
```

**Настройка npm workspaces:**
```json
// package.json в корне
{
  "workspaces": [
    "web",
    "mobile",
    "packages/*"
  ]
}
```

## Рекомендации по версионированию

### Backend
- Версионирование через Gradle: `version = '1.0.0-SNAPSHOT'`
- Теги Git: `backend-v1.0.0`

### Web и Mobile
- Версионирование через package.json
- Синхронизировать версии для релизов: `1.0.0`
- Теги Git: `web-v1.0.0`, `mobile-v1.0.0`

## CI/CD структура

### GitHub Actions пример

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Backend
        run: cd backend && ./gradlew build

  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Web
        run: cd web && npm install && npm run build

  mobile:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Mobile
        run: cd mobile && npm install
```

## Документация

### Структура README файлов

```
kcal-app/
├── README.md              # Главный README с обзором
├── backend/README.md      # Документация backend
├── web/README.md          # Документация web
└── mobile/README.md       # Документация mobile
```

### Главный README должен содержать:

1. Описание проекта
2. Структуру монорепо
3. Быстрый старт для каждого модуля
4. Ссылки на детальную документацию модулей
5. Инструкции по разработке
6. Инструкции по деплою

## Миграция текущей структуры

### Шаги для реорганизации:

1. **Переименовать frontend → web** (опционально)
   ```bash
   git mv frontend web
   ```

2. **Создать директорию mobile**
   ```bash
   mkdir mobile
   ```

3. **Обновить .gitignore**
   - Добавить правила для mobile
   - Добавить правила для web (если переименовали)

4. **Обновить docker-compose.yml**
   - Изменить пути к web модулю

5. **Обновить документацию**
   - README.md
   - Создать MOBILE_SETUP.md

6. **Обновить CI/CD** (если есть)
   - Изменить пути к модулям

## Преимущества предложенной структуры

✅ **Простота**: Каждый модуль независим и понятен  
✅ **Масштабируемость**: Легко добавлять новые модули  
✅ **Изоляция**: Изменения в одном модуле не влияют на другие  
✅ **Гибкость**: Каждый модуль может использовать свои инструменты  
✅ **Понятность**: Структура интуитивно понятна новым разработчикам  

## Недостатки и решения

❌ **Дублирование кода**: API клиенты в web и mobile  
✅ **Решение**: Создать общий пакет `packages/api-client` при необходимости

❌ **Управление зависимостями**: Разные package.json  
✅ **Решение**: Использовать npm workspaces или управлять независимо

❌ **Синхронизация версий**: Нужно следить за версиями  
✅ **Решение**: Использовать semantic versioning и теги Git

## Рекомендации

1. **Начать с простой структуры** (без packages/)
2. **Добавить общий код позже**, когда появится реальная необходимость
3. **Использовать npm workspaces** только если нужно переиспользование кода
4. **Документировать изменения** в структуре
5. **Использовать единый стиль кода** между модулями (ESLint, Prettier)

