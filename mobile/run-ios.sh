#!/bin/bash

# Скрипт для запуска приложения на iOS эмуляторе

echo "📱 Запуск приложения на iOS эмуляторе..."

cd mobile || exit 1

# Проверяем, запущен ли эмулятор
if ! xcrun simctl list devices | grep -q "Booted"; then
    echo "⚠️  Эмулятор не запущен. Запускаю эмулятор..."
    flutter emulators --launch apple_ios_simulator
    echo "⏳ Ожидание запуска эмулятора..."
    sleep 5
fi

# Запускаем приложение
flutter run -d ios

