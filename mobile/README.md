# KCal App - Flutter Mobile

Мобильное приложение для отслеживания калорий и питания.

## 🚀 Быстрый старт

### Предварительные требования

- Flutter SDK (последняя стабильная версия)
- Android Studio / Xcode (для iOS)
- Backend API должен быть запущен на `http://localhost:8080`

### Установка

```bash
cd mobile
flutter pub get
```

### Запуск

```bash
# Android
flutter run

# iOS (только на macOS)
flutter run -d ios

# Конкретное устройство
flutter devices  # показать доступные устройства
flutter run -d <device_id>
```

## 📁 Структура проекта

```
lib/
├── main.dart                 # Точка входа
├── app.dart                  # Главный виджет приложения
├── config/
│   └── api_config.dart      # Конфигурация API
├── models/
│   ├── user.dart            # Модель пользователя
│   ├── product.dart         # Модель продукта
│   ├── meal.dart            # Модель приема пищи
│   └── stats.dart           # Модель статистики
├── services/
│   ├── api/
│   │   ├── api_client.dart  # HTTP клиент
│   │   ├── auth_service.dart
│   │   ├── product_service.dart
│   │   └── meal_service.dart
│   ├── storage/
│   │   └── secure_storage.dart
│   └── auth/
│       └── auth_provider.dart
├── screens/
│   ├── auth/
│   │   ├── login_screen.dart
│   │   └── register_screen.dart
│   └── dashboard/
│       └── dashboard_screen.dart
├── widgets/
│   ├── common/
│   └── charts/
└── utils/
    └── constants.dart
```

## 🔧 Конфигурация

### API URL

По умолчанию используется `http://10.0.2.2:8080/api` для Android эмулятора.

Для изменения URL отредактируйте `lib/config/api_config.dart`:

```dart
static const String baseUrl = 'http://YOUR_IP:8080/api';
```

- **Android Emulator:** `http://10.0.2.2:8080/api`
- **iOS Simulator:** `http://localhost:8080/api`
- **Физическое устройство:** `http://YOUR_COMPUTER_IP:8080/api`

## 📦 Зависимости

- `dio` - HTTP клиент
- `provider` - State management
- `flutter_secure_storage` - Безопасное хранение токенов
- `shared_preferences` - Хранение настроек
- `intl` - Форматирование
- `flutter_slidable` - Swipe to delete
- `pull_to_refresh` - Pull to refresh

## 🎨 UI/UX

- Material Design 3
- Цветовая схема: Зеленый (#4CAF50) как primary цвет
- Bottom Navigation для основных экранов

## 📝 TODO

- [x] Настройка проекта
- [x] API клиент и модели
- [x] Аутентификация (базовая)
- [ ] Dashboard с статистикой
- [ ] Управление продуктами
- [ ] Добавление приемов пищи
- [ ] Профиль пользователя
- [ ] Навигация между экранами

## 🔗 Связанные документы

- `FLUTTER_MIGRATION_PLAN.md` - Полный план миграции
- `FLUTTER_QUICK_START.md` - Быстрый старт
