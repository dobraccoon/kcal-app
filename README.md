# KCal App - Монорепозиторий

Монорепозиторий для приложения управления калориями и БЖУ.

## Структура проекта

```
kcal-app/
├── backend/          # Spring Boot API (Java)
├── frontend/         # React UI (будущий модуль)
├── build.gradle      # Корневой build файл
└── settings.gradle   # Настройки Gradle для монорепозитория
```

## Модули

### Backend (`backend/`)

Spring Boot приложение с REST API для управления продуктами и приемами пищи.

**Технологии:**
- Java 21
- Spring Boot 3.5.7
- PostgreSQL 15
- Gradle
- Lombok
- JPA/Hibernate
- Flyway
- OpenAPI/Swagger

**Запуск:**
```bash
cd backend
./gradlew bootRun
```

**Документация:** См. [backend/README.md](backend/README.md)

### Frontend (`frontend/`)

React приложение для пользовательского интерфейса (будущий модуль).

## Запуск всего проекта

### Backend

Из корня проекта:
```bash
./gradlew :backend:bootRun
```

Или из папки backend:
```bash
cd backend
./gradlew bootRun
```

### Frontend (когда будет создан)
```bash
cd frontend
npm install
npm start
```

## Docker Compose

Для запуска всего стека через Docker из корня проекта:

```bash
docker-compose up
```

Или только backend:
```bash
cd backend
docker-compose up
```

## Разработка

### Сборка всех модулей
```bash
./gradlew build
```

### Запуск тестов
```bash
./gradlew test
```

### Сборка конкретного модуля
```bash
./gradlew :backend:build
```

### Запуск backend
```bash
./gradlew :backend:bootRun
```

