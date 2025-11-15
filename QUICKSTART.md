# Быстрый старт (Docker Compose)

Самый простой способ запустить приложение для разработки.

## Что нужно

- Docker и Docker Compose (установите [Docker Desktop](https://www.docker.com/products/docker-desktop/))

## Запуск

```bash
# Перейдите в корневую директорию проекта
cd kcal-app

# Запустите все сервисы
docker compose up -d
```

Готово! Приложение доступно:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api

## Тестовые пользователи

- **user1** / **user1password**
- **user2** / **user2password**

## Полезные команды

```bash
# Просмотр логов
docker compose logs -f

# Остановка
docker compose down

# Перезапуск после изменений кода
docker compose up -d --build
```

Подробная инструкция: [DOCKER-DEV.md](./DOCKER-DEV.md)

