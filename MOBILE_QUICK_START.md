# Быстрый старт: React Native приложение

## Краткая сводка

### Структура монорепозитория (рекомендуется)

```
kcal-app/
├── backend/          # Spring Boot (оставить как есть)
├── web/              # React Web (переименовать frontend → web, опционально)
├── mobile/           # React Native (создать новый)
└── ...
```

**Рекомендация**: Начать с простой структуры, без общих пакетов. Добавить позже при необходимости.

---

## Быстрые шаги для начала

### 1. Создать структуру mobile модуля

```bash
# Из корня проекта
mkdir mobile
cd mobile

# Инициализировать React Native проект
npx react-native init KcalAppMobile --directory .
# ИЛИ для Expo (рекомендуется для начала):
npx create-expo-app . --template blank
```

### 2. Установить основные зависимости

```bash
cd mobile
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install @react-native-async-storage/async-storage
npm install axios
```

### 3. Скопировать и адаптировать API клиенты

Скопировать из `web/src/api/` в `mobile/src/api/` и адаптировать:

- Заменить `localStorage` → `AsyncStorage`
- Заменить `window.location.href` → навигация React Navigation
- Настроить `baseURL` через переменные окружения

### 4. Создать базовую навигацию

```javascript
// mobile/src/navigation/AppNavigator.js
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} />
        {/* ... другие экраны */}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

### 5. Мигрировать экраны по приоритету

1. **Login/Register** - начать с аутентификации
2. **Dashboard** - главный экран
3. **Products** - список продуктов
4. **Meals** - приемы пищи
5. **Profile** - профиль

---

## Ключевые отличия от Web


| Web (React)       | Mobile (React Native)              |
| ----------------- | ---------------------------------- |
| `div`, `span`     | `View`, `Text`                     |
| `input`           | `TextInput`                        |
| `button`          | `Button` или `TouchableOpacity` |
| `className`       | `style` (StyleSheet)               |
| CSS файлы    | StyleSheet API                     |
| `localStorage`    | `AsyncStorage`                     |
| `window.location` | React Navigation                   |
| `onClick`         | `onPress`                          |

---

## Основные компоненты для миграции

### API Client адаптация

```javascript
// mobile/src/api/client.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const apiClient = axios.create({
  baseURL: process.env.API_BASE_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor для токена
apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor для ошибок (без window.location)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['token', 'userId', 'username']);
      // Навигация будет обработана в компонентах
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### Storage Service

```javascript
// mobile/src/services/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  async getItem(key) {
    return await AsyncStorage.getItem(key);
  },
  
  async setItem(key, value) {
    return await AsyncStorage.setItem(key, value);
  },
  
  async removeItem(key) {
    return await AsyncStorage.removeItem(key);
  },
  
  async clear() {
    return await AsyncStorage.clear();
  }
};
```

---

## Приоритетный план действий

### Неделя 1: Подготовка

- [ ]  Создать структуру mobile модуля
- [ ]  Настроить зависимости
- [ ]  Адаптировать API клиенты
- [ ]  Настроить навигацию

### Неделя 2: Базовые экраны

- [ ]  Login/Register экраны
- [ ]  Dashboard экран
- [ ]  Базовая навигация между экранами

### Неделя 3: Основной функционал

- [ ]  Products экран
- [ ]  Meals экраны
- [ ]  Profile экран

### Неделя 4: Полировка

- [ ]  Стилизация
- [ ]  Обработка ошибок
- [ ]  Тестирование
- [ ]  Оптимизация

---

## Полезные команды

```bash
# Запуск React Native (Expo)
cd mobile
npm start

# Запуск на Android
npm run android

# Запуск на iOS
npm run ios

# Сборка Android
cd android && ./gradlew assembleRelease

# Сборка iOS
cd ios && xcodebuild
```

---

## Дополнительные ресурсы

- [MOBILE_MIGRATION_PLAN.md](./MOBILE_MIGRATION_PLAN.md) - детальный план миграции
- [MONOREPO_STRUCTURE.md](./MONOREPO_STRUCTURE.md) - структура монорепо
- [React Native Docs](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)

---

## Следующие шаги

1. ✅ Прочитать детальный план в `MOBILE_MIGRATION_PLAN.md`
2. ✅ Изучить структуру монорепо в `MONOREPO_STRUCTURE.md`
3. ✅ Создать mobile директорию
4. ✅ Инициализировать React Native проект
5. ✅ Начать с миграции API клиентов
