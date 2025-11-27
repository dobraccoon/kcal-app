# 📱 Установка приложения на iPhone как постоянного

## 🎯 Способ 1: Через Xcode (Рекомендуется для разработки)

### Шаг 1: Создайте Release Build

1. **Откройте проект в Xcode:**
   ```bash
   cd mobile
   open ios/Runner.xcworkspace
   ```

2. **Выберите схему:**
   - В верхней панели Xcode выберите **"Runner"** рядом с устройством
   - Выберите **"Any iOS Device (arm64)"** или ваш iPhone

3. **Настройте Signing:**
   - Выберите проект **Runner** в левой панели
   - Выберите **Target: Runner**
   - Перейдите на вкладку **"Signing & Capabilities"**
   - Убедитесь, что выбрана ваша **Team**
   - Xcode автоматически создаст/обновит Provisioning Profile

4. **Создайте Archive:**
   - В меню Xcode: **Product → Archive**
   - Дождитесь завершения сборки (может занять несколько минут)

5. **Установите на устройство:**
   - Откроется окно **Organizer** с вашим Archive
   - Нажмите **"Distribute App"**
   - Выберите **"Development"** (для разработки) или **"Ad Hoc"** (для тестирования)
   - Нажмите **"Next"**
   - Выберите **"Automatically manage signing"**
   - Нажмите **"Next"**
   - Выберите ваш iPhone в списке устройств
   - Нажмите **"Export"**
   - Выберите место для сохранения
   - После экспорта откройте папку и дважды кликните на `.ipa` файл
   - Или перетащите `.ipa` файл в окно **Devices and Simulators** в Xcode

---

## 🎯 Способ 2: Через Flutter CLI + Xcode

### Шаг 1: Создайте iOS Build

```bash
cd mobile
flutter build ios --release
```

### Шаг 2: Откройте в Xcode и установите

1. **Откройте проект:**
   ```bash
   open ios/Runner.xcworkspace
   ```

2. **Выберите ваше устройство** в верхней панели

3. **Нажмите ▶️ Run** (или Cmd+R)

   Приложение установится на iPhone и останется там!

---

## 🎯 Способ 3: Через Flutter CLI напрямую (Самый простой)

```bash
cd mobile
flutter install --release
```

Или просто:
```bash
cd mobile
flutter run --release
```

После запуска приложение останется на iPhone!

---

## 🔧 Настройка для постоянной установки

### Важно: Настройте Bundle Identifier

1. **Откройте Xcode:**
   ```bash
   cd mobile
   open ios/Runner.xcworkspace
   ```

2. **Измените Bundle Identifier:**
   - Выберите проект **Runner**
   - Выберите **Target: Runner**
   - Перейдите на вкладку **"General"**
   - Найдите **"Bundle Identifier"**
   - Убедитесь, что он уникальный (например: `com.dobraccoon.kcalapp`)

### Настройте Signing

1. **В Xcode:**
   - **Signing & Capabilities** → Выберите вашу **Team**
   - Xcode автоматически создаст Provisioning Profile

2. **Если возникают ошибки с подписью:**
   - Убедитесь, что ваш Apple ID добавлен в Xcode → Settings → Accounts
   - Выберите Team в Signing & Capabilities
   - Xcode автоматически создаст необходимые сертификаты

---

## 📱 После установки

### Приложение останется на iPhone

- Иконка появится на главном экране
- Приложение будет работать без подключения к Mac
- Можно запускать в любое время

### Ограничения бесплатного Apple ID

- Приложение будет работать **7 дней** без переустановки
- После 7 дней нужно переустановить (просто запустить `flutter run --release` снова)
- Для более длительного использования нужен **платный Apple Developer Account** ($99/год)

---

## 🔄 Обновление приложения

Когда вы внесете изменения в код:

```bash
cd mobile
flutter run --release
```

Или через Xcode:
1. Откройте `ios/Runner.xcworkspace`
2. Нажмите ▶️ Run

---

## 🚀 Для постоянной установки (более 7 дней)

### Вариант 1: Платный Apple Developer Account

1. Зарегистрируйтесь на [developer.apple.com](https://developer.apple.com)
2. Оплатите $99/год
3. Создайте App ID и Provisioning Profile
4. Установите через Xcode → Archive → Distribute App

### Вариант 2: TestFlight (для тестирования)

1. Загрузите приложение в App Store Connect
2. Добавьте тестировщиков
3. Они смогут установить через TestFlight

### Вариант 3: Enterprise Distribution (для компаний)

Требует Enterprise Developer Account ($299/год)

---

## ⚠️ Решение проблем

### Ошибка: "No signing certificate found"

**Решение:**
1. Xcode → Settings → Accounts
2. Выберите ваш Apple ID
3. Нажмите "Download Manual Profiles"
4. В проекте выберите Team в Signing & Capabilities

### Ошибка: "Provisioning profile doesn't match"

**Решение:**
1. Xcode → Settings → Accounts → Ваш Apple ID
2. Нажмите "Download Manual Profiles"
3. В проекте: Signing & Capabilities → Выберите "Automatically manage signing"

### Ошибка: "Device not registered"

**Решение:**
1. Подключите iPhone к Mac
2. Xcode → Window → Devices and Simulators
3. Выберите ваш iPhone
4. Нажмите "Use for Development"

### Приложение исчезло через 7 дней

**Это нормально для бесплатного Apple ID!**

Просто переустановите:
```bash
cd mobile
flutter run --release
```

---

## 💡 Полезные команды

```bash
# Создать Release build
flutter build ios --release

# Установить на подключенное устройство
flutter install

# Запустить в Release режиме
flutter run --release

# Проверить подключенные устройства
flutter devices

# Очистить build
flutter clean
```

---

## 📚 Дополнительная информация

- [Flutter iOS Deployment](https://docs.flutter.dev/deployment/ios)
- [Xcode Documentation](https://developer.apple.com/xcode/)

