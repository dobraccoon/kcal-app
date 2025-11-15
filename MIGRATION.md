# Миграция в монорепозиторий

Проект был успешно преобразован в монорепозиторий.

## Что изменилось

1. **Структура проекта:**
   - Проект перемещен из `kcal-back/` в `kcal-app/backend/`
   - Создана папка `kcal-app/frontend/` для будущего React приложения
   - Добавлены корневые файлы для управления монорепозиторием

2. **Новая структура:**
   ```
   kcal-app/
   ├── backend/          # Spring Boot API (бывший kcal-back)
   ├── frontend/         # React UI (готово к созданию)
   ├── build.gradle      # Корневой build файл
   ├── settings.gradle   # Настройки Gradle
   ├── gradlew           # Gradle wrapper
   └── docker-compose.yml # Docker Compose для всего стека
   ```

## Как работать с проектом

### Запуск backend

**Из корня проекта:**
```bash
cd /Users/atomddavydov/Documents/justCode/kcal-app
./gradlew :backend:bootRun
```

**Или из папки backend:**
```bash
cd backend
./gradlew bootRun
```

### Сборка

**Все модули:**
```bash
./gradlew build
```

**Только backend:**
```bash
./gradlew :backend:build
```

### Тесты

```bash
./gradlew test
```

### Docker Compose

**Из корня проекта:**
```bash
docker-compose up
```

**Или из папки backend (старый способ):**
```bash
cd backend
docker-compose up
```

## Создание React приложения

Теперь можно создать React приложение в папке `frontend/`:

```bash
cd frontend
npx create-react-app . --template typescript
# или
npm create vite@latest . -- --template react
```

## Важные замечания

- Все пути в backend остались без изменений
- Docker Compose файл в `backend/` продолжает работать
- Добавлен корневой Docker Compose для всего стека
- Gradle wrapper доступен как в корне, так и в backend

