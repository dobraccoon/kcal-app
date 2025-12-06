#!/bin/bash

# Скрипт для запуска приложения на iOS эмуляторе

echo "📱 Запуск приложения на iOS эмуляторе..."

# Проверяем, запущен ли эмулятор
BOOTED_SIMULATOR=$(xcrun simctl list devices | grep "Booted" | grep "iPhone" | head -1)

if [ -z "$BOOTED_SIMULATOR" ]; then
    echo "⚠️  Эмулятор не запущен. Запускаю эмулятор..."
    flutter emulators --launch apple_ios_simulator
    echo "⏳ Ожидание запуска эмулятора..."
    sleep 8
fi

# Получаем ID первого симулятора из списка Flutter
# Формат: iPhone 15 Pro (mobile) • 5EE8AF3C-... • ios • ... (simulator)
SIMULATOR_ID=$(flutter devices | grep "simulator" | head -1 | awk -F'•' '{print $2}' | xargs)

if [ -n "$SIMULATOR_ID" ]; then
    echo "✅ Используется симулятор: $SIMULATOR_ID"
    flutter run -d "$SIMULATOR_ID"
else
    echo "❌ Симулятор не найден. Попробуйте запустить вручную:"
    echo "   flutter emulators --launch apple_ios_simulator"
    echo "   flutter run"
    exit 1
fi

