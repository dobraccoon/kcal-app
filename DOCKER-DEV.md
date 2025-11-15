# Простой деплой для разработки (Docker Compose)

Этот способ позволяет запустить все приложение одной командой с помощью Docker Compose. Идеально для разработки и тестирования.

⚠️ **Это dev-конфигурация, не используйте в production!**

## Требования

-  **Docker**: версия 20.10+
-  **Docker Compose**: версия 2.0+ (обычно входит в Docker Desktop)

## Установка Docker

### Ubuntu/Debian

```bash
# Установка Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Добавление пользователя в группу docker (чтобы не использовать sudo)
sudo usermod -aG docker $USER

# Выход и повторный вход для применения изменений
# Или выполните: newgrp docker

# Установка Docker Compose (обычно уже включен в Docker Desktop)
sudo apt install docker-compose-plugin -y

# Проверка установки
docker --version
docker compose version
```

### macOS

Скачайте и установите [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Windows

Скачайте и установите [Docker Desktop](https://www.docker.com/products/docker-desktop/)

## Быстрый старт

1. **Клонируйте репозиторий** (если еще не сделали):

```bash
git clone <ваш-репозиторий>
cd kcal-app
```

2. **Запустите все сервисы одной командой**:

```bash
docker compose up -d
```

Эта команда:

-  Скачает необходимые образы (PostgreSQL, Nginx)
-  Соберет образы для backend и frontend
-  Запустит все контейнеры в фоновом режиме

3. **Проверьте статус**:

```bash
docker compose ps
```

4. **Откройте приложение в браузере**:

-  Frontend: http://localhost:3000
-  Backend API: http://localhost:8080/api

## Полезные команды

### Просмотр логов

```bash
# Все сервисы
docker compose logs -f

# Только backend
docker compose logs -f backend

# Только frontend
docker compose logs -f frontend

# Только база данных
docker compose logs -f postgres
```

### Остановка сервисов

```bash
# Остановка без удаления контейнеров
docker compose stop

# Остановка и удаление контейнеров (данные БД сохраняются в volume)
docker compose down

# Остановка и удаление всего, включая volumes (удалит данные БД!)
docker compose down -v
```

### Перезапуск сервисов

```bash
# Перезапуск всех сервисов
docker compose restart

# Перезапуск конкретного сервиса
docker compose restart backend
```

### Пересборка после изменений кода

```bash
# Пересборка и перезапуск
docker compose up -d --build

# Пересборка только backend
docker compose up -d --build backend

# Пересборка только frontend
docker compose up -d --build frontend
```

### Подключение к базе данных

```bash
# Подключение к PostgreSQL
docker compose exec postgres psql -U kcal_user -d kcal_db
```

### Выполнение команд в контейнере

```bash
# Выполнение команды в backend контейнере
docker compose exec backend sh

# Выполнение команды в frontend контейнере
docker compose exec frontend sh
```

## Структура

```
kcal-app/
├── docker-compose.yml    # Конфигурация всех сервисов
├── backend/
│   └── Dockerfile        # Образ для backend
├── frontend/
│   └── Dockerfile        # Образ для frontend
└── .dockerignore         # Исключения для сборки
```

## Что запускается

1. **PostgreSQL 16** - база данных на порту 5432
2. **Backend (Spring Boot)** - API на порту 8080
3. **Frontend (React + Nginx)** - веб-интерфейс на порту 3000

## Настройка

### Изменение портов

Отредактируйте `docker-compose.yml`:

```yaml
services:
   backend:
      ports:
         - "8080:8080" # Измените первый порт (внешний)

   frontend:
      ports:
         - "3000:80" # Измените первый порт (внешний)
```

### Изменение пароля БД

Отредактируйте `docker-compose.yml`:

```yaml
services:
   postgres:
      environment:
         POSTGRES_PASSWORD: ваш_новый_пароль

   backend:
      environment:
         DB_PASSWORD: ваш_новый_пароль
```

### Изменение JWT секрета

Отредактируйте `docker-compose.yml`:

```yaml
services:
   backend:
      environment:
         JWT_SECRET: ваш_новый_секретный_ключ
```

## Решение проблем

### Порт уже занят

Если порт 3000, 8080 или 5432 уже используется:

1. Остановите конфликтующий сервис
2. Или измените порты в `docker-compose.yml`

### Ошибка при сборке

```bash
# Очистка и пересборка
docker compose down
docker compose build --no-cache
docker compose up -d
```

### Ошибка "load metadata for docker.io/library/gradle"

Если возникает ошибка с загрузкой образа Gradle:

```bash
# Попробуйте вручную скачать образ
docker pull gradle:8-jdk21

# Или используйте более новую версию
# Отредактируйте backend/Dockerfile и замените:
# FROM gradle:8-jdk21 AS build
# на
# FROM gradle:jdk21 AS build
```

### Проблемы с правами доступа

```bash
# Проверка прав на Docker
docker ps

# Если ошибка "permission denied", добавьте пользователя в группу docker:
sudo usermod -aG docker $USER
# Затем выйдите и войдите снова
```

### Просмотр логов для диагностики

```bash
# Детальные логи backend
docker compose logs backend

# Последние 100 строк логов
docker compose logs --tail=100 backend
```

## Первый запуск

При первом запуске:

1. Docker скачает базовые образы (может занять несколько минут)
2. Соберет образы для backend и frontend
3. Создаст базу данных и выполнит миграции Flyway
4. Запустит все сервисы

**Время первого запуска**: 5-10 минут (зависит от скорости интернета)

**Последующие запуски**: 30-60 секунд

## Остановка и очистка

```bash
# Остановка всех сервисов
docker compose down

# Остановка и удаление volumes (удалит данные БД!)
docker compose down -v

# Удаление всех образов проекта
docker compose down --rmi all
```

## Тестовые пользователи

После первого запуска в базе данных будут созданы тестовые пользователи (из миграций):

-  **user1** / **user1password**
-  **user2** / **user2password**

## Примечания

⚠️ **Это dev-конфигурация, не используйте в production!**

-  Пароли хранятся в открытом виде в `docker-compose.yml`
-  JWT secret - простой для разработки
-  Нет SSL/TLS
-  Нет ограничений ресурсов
-  Данные БД хранятся в локальном volume

Для production используйте инструкцию из `DEPLOY.md`.
