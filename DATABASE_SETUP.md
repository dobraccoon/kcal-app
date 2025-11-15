# Настройка подключения к базе данных в IntelliJ IDEA

## Автоматический импорт конфигурации

IDEA может автоматически распознать настройки из `application.yaml` и предложить создать Data Source.

### Способ 1: Автоматическое создание из application.yaml

1. Откройте файл `src/main/resources/application.yaml`
2. IDEA автоматически обнаружит настройки базы данных
3. Нажмите на иконку базы данных в правом верхнем углу файла
4. Выберите "Create Data Source"
5. IDEA автоматически заполнит все параметры

### Способ 2: Ручное создание Data Source

1. Откройте Database tool window:
   - `View` → `Tool Windows` → `Database`
   - Или нажмите `Alt + 1` (Windows/Linux) / `Cmd + 1` (Mac)

2. Нажмите `+` → `Data Source` → `PostgreSQL`

3. Заполните параметры подключения:

   ```
   Host: localhost
   Port: 5432
   Database: kcal_db
   User: postgres
   Password: postgres
   URL: jdbc:postgresql://localhost:5432/kcal_db
   ```

4. Нажмите `Test Connection` для проверки подключения

5. Если драйвер не найден, IDEA предложит его скачать

6. Нажмите `OK` для сохранения

### Способ 3: Импорт из файла конфигурации

1. Откройте Database tool window
2. Нажмите на иконку настроек (шестеренка)
3. Выберите `Import from File`
4. Выберите файл `.idea/dataSources.xml` или `database.properties`

## Параметры подключения

### Локальная база данных (PostgreSQL на хосте)

```
Host: localhost
Port: 5432
Database: kcal_db
User: postgres
Password: postgres
URL: jdbc:postgresql://localhost:5432/kcal_db
```

### База данных в Docker

Если PostgreSQL запущен через Docker Compose:

```
Host: localhost
Port: 5432
Database: kcal_db
User: postgres
Password: postgres
URL: jdbc:postgresql://localhost:5432/kcal_db
```

Порт 5432 проброшен из контейнера на хост, поэтому подключение такое же.

## Переменные окружения

Вы можете переопределить параметры подключения через переменные окружения:

- `DB_HOST` - хост БД (по умолчанию: localhost)
- `DB_PORT` - порт БД (по умолчанию: 5432)
- `DB_NAME` - имя БД (по умолчанию: kcal_db)
- `DB_USER` - пользователь БД (по умолчанию: postgres)
- `DB_PASSWORD` - пароль БД (по умолчанию: postgres)

## Проверка подключения

После настройки Data Source:

1. Разверните подключение в Database tool window
2. Разверните `schemas` → `public` → `tables`
3. Вы должны увидеть таблицы `products` и `meals`
4. Двойной клик по таблице откроет данные

## Полезные функции IDEA

- **SQL Console**: Правый клик на Data Source → `New` → `Query Console`
- **Просмотр данных**: Двойной клик на таблице
- **Редактирование данных**: Правый клик на таблице → `Edit Data`
- **Экспорт данных**: Правый клик на таблице → `Export Data`

## Решение проблем

### Ошибка "Connection refused"

- Убедитесь, что PostgreSQL запущен
- Проверьте, что порт 5432 не занят другим приложением
- Если используете Docker: `docker-compose up postgres`

### Ошибка "Database does not exist"

- Создайте базу данных: `CREATE DATABASE kcal_db;`
- Или запустите миграции Flyway через приложение

### Ошибка "Driver not found"

- IDEA предложит скачать драйвер автоматически
- Или установите вручную: `File` → `Project Structure` → `Libraries` → `+` → `From Maven` → `org.postgresql:postgresql`

