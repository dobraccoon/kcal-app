# KCal App - Flutter

**Cross-Platform Calorie and Nutrition Tracking Application**

Track your daily food intake, monitor calories and macronutrients (proteins, fats, carbohydrates) with a beautiful, offline-first Flutter application.

## ✨ Features

- 📊 **Daily Statistics** - Real-time tracking of calories and macros
- 🍎 **Product Management** - Extensive pre-loaded product database with search
- 🍽️ **Meal Tracking** - Track breakfast, lunch, dinner, and snacks
- 📈 **Progress Monitoring** - Set and track daily calorie goals
- 💾 **Offline First** - All data stored locally with SQLite
- 🎨 **Material Design 3** - Modern, clean user interface
- 📱 **Multi-Platform** - iOS, Android, and macOS desktop support

## 🚀 Quick Start

### Prerequisites

- [Flutter SDK](https://flutter.dev/docs/get-started/install) (latest stable version)
- For iOS: Xcode (macOS only)
- For Android: Android Studio
- For macOS desktop: Xcode Command Line Tools

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd kcal-app

# Install dependencies
flutter pub get

# Run the app
flutter run
```

### Platform-Specific Setup

#### iOS

```bash
# Open iOS simulator
open -a Simulator

# Run on iOS
flutter run -d ios
```

#### Android

```bash
# List available devices
flutter devices

# Run on Android emulator or device
flutter run -d <device-id>
```

#### macOS Desktop

```bash
# Run on macOS
flutter run -d macos
```

## 📱 Supported Platforms

- ✅ iOS 12.0+
- ✅ Android 5.0+ (API 21+)
- ✅ macOS 10.14+
- ✅ Linux (experimental)
- ✅ Windows (experimental)

## 🏗️ Project Structure

```
lib/
├── main.dart                 # App entry point
├── app.dart                  # Main app widget
├── config/                   # Configuration
├── models/                   # Data models
│   ├── product.dart
│   ├── meal.dart
│   └── stats.dart
├── services/                 # Business logic
│   ├── database/            # SQLite database
│   ├── local/               # Local services
│   └── storage/             # Preferences & secure storage
├── screens/                  # UI screens
│   ├── dashboard/
│   ├── products/
│   ├── meals/
│   ├── profile/
│   └── statistics/
├── widgets/                  # Reusable widgets
│   └── common/
└── utils/                    # Utilities
```

## 💾 Data Storage

The app uses **SQLite** for local data storage:

- **Products**: Pre-loaded database with hundreds of common foods
- **Meals**: Your daily meal history
- **Preferences**: User settings and calorie limits

All data is stored locally on your device - no internet connection required!

## 🔨 Building for Production

### iOS

```bash
# Build IPA
flutter build ios --release

# The build will be in: build/ios/archive/Runner.xcarchive
```

### Android

```bash
# Build APK
flutter build apk --release

# Build App Bundle (recommended for Play Store)
flutter build appbundle --release
```

### macOS

```bash
# Build macOS app
flutter build macos --release

# The app will be in: build/macos/Build/Products/Release/mobile.app
```

## 🧪 Testing

```bash
# Run all tests
flutter test

# Run tests with coverage
flutter test --coverage

# Analyze code
flutter analyze
```

## 🎨 Key Dependencies

- `sqflite` & `sqflite_common_ffi` - Cross-platform SQLite database
- `shared_preferences` - Local preferences storage
- `flutter_secure_storage` - Secure credential storage
- `flutter_slidable` - Swipe-to-delete functionality
- `pull_to_refresh` - Pull-to-refresh gestures
- `intl` - Internationalization and date formatting

## 📚 Documentation

- [iOS Installation Guide](IOS_INSTALL.md) - Detailed iOS setup instructions
- [Progress Tracker](PROGRESS.md) - Development progress and features

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests.

## 📄 License

[Add your license here]

## 🙏 Acknowledgments

- Product database sourced from publicly available nutritional data
- Built with Flutter and Material Design

---

**Made with ❤️ using Flutter**
