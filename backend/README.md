# KCal Back API

API для управления продуктами и приемами пищи с подсчетом калорий и БЖУ.

## Технологии

- Java 21
- Spring Boot 3.5.7
- PostgreSQL 15
- Gradle
- Lombok
- JPA/Hibernate
- Flyway (миграции БД)
- OpenAPI/Swagger
- Docker & Docker Compose
- Testcontainers (для тестов)

## Запуск приложения

### Через Docker Compose (рекомендуется)

1. Убедитесь, что Docker и Docker Compose установлены
2. Запустите приложение:
```bash
docker-compose up --build
```

Приложение будет доступно по адресу: http://localhost:8080
Swagger UI: http://localhost:8080/swagger-ui.html
API Docs: http://localhost:8080/api-docs

### Локальный запуск

1. Убедитесь, что PostgreSQL запущен на порту 5432
2. Создайте базу данных:
```sql
CREATE DATABASE kcal_db;
```

3. Запустите приложение:
```bash
./gradlew bootRun
```

## API Endpoints

### Продукты

- `GET /api/products` - получить список всех продуктов
- `GET /api/products/{id}` - получить продукт по ID
- `GET /api/products/search/{name}` - поиск продукта по названию
- `POST /api/products` - добавить новый продукт
- `PUT /api/products/{id}` - обновить продукт
- `DELETE /api/products/{id}` - удалить продукт

### Приемы пищи

- `POST /api/meals/{productId}/{weight}` - добавить продукт в прием пищи (текущая дата)
- `POST /api/meals/{productId}/{weight}/{date}` - добавить продукт в прием пищи с датой
- `POST /api/meals` - добавить прием пищи с данными (текущая дата)
- `POST /api/meals/{date}` - добавить прием пищи с данными и датой
- `GET /api/meals/{date}` - получить список приемов пищи за дату
- `PUT /api/meals/{id}` - обновить прием пищи
- `DELETE /api/meals/{id}` - удалить прием пищи
- `GET /api/meals/calories/{date}` - получить суммарные калории за дату
- `GET /api/meals/calories/{date}/pfc` - получить суммарные калории и БЖУ за дату

## Тестирование

Запуск тестов:
```bash
./gradlew test
```

## Структура базы данных

### Таблица products
- id (UUID)
- name (String)
- weight (Integer) - вес в граммах на 100г
- calories (Double) - калории на 100г
- proteins (Double) - белки на 100г
- carbohydrates (Double) - углеводы на 100г
- fats (Double) - жиры на 100г

### Таблица meals
- id (UUID)
- name (String)
- weight (Integer) - вес в граммах
- calories (Double) - калории
- proteins (Double) - белки
- carbohydrates (Double) - углеводы
- fats (Double) - жиры
- date (LocalDate) - дата приема пищи

## Миграции

Миграции Flyway находятся в `src/main/resources/db/migration/`:
- V1__create_products_table.sql - создание таблицы продуктов
- V2__create_meals_table.sql - создание таблицы приемов пищи
- V3__insert_products.sql - предзаполнение продуктов
- V4__insert_meals.sql - предзаполнение приемов пищи

## Переменные окружения

- `DB_HOST` - хост БД (по умолчанию: localhost)
- `DB_PORT` - порт БД (по умолчанию: 5432)
- `DB_NAME` - имя БД (по умолчанию: kcal_db)
- `DB_USER` - пользователь БД (по умолчанию: postgres)
- `DB_PASSWORD` - пароль БД (по умолчанию: postgres)

