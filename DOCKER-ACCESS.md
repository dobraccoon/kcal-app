# Доступ к приложению на сервере

## Быстрый доступ

После запуска Docker Compose приложение доступно по адресу:

**Frontend (UI)**: http://176.123.168.157:3000

**Backend API**: http://176.123.168.157:8080/api

## Проверка доступности

### 1. Проверка работы контейнеров

```bash
# Проверка статуса всех контейнеров
docker ps

# Проверка логов frontend
docker logs kcal-frontend

# Проверка логов backend
docker logs kcal-backend

# Проверка логов postgres
docker logs kcal-postgres
```

### 2. Проверка портов на сервере

```bash
# Проверка, слушают ли порты
sudo netstat -tlnp | grep -E ':(3000|8080|5432)'

# Или с помощью ss
sudo ss -tlnp | grep -E ':(3000|8080|5432)'
```

### 3. Настройка Firewall (если порты закрыты)

```bash
# Установка UFW (если не установлен)
sudo apt install ufw -y

# Разрешение портов
sudo ufw allow 3000/tcp
sudo ufw allow 8080/tcp

# Проверка статуса
sudo ufw status

# Если firewall активен, но порты не открыты, включите их:
sudo ufw enable
```

### 4. Проверка из браузера

Откройте в браузере:
- http://176.123.168.157:3000

Если страница не загружается, проверьте:

1. **Firewall блокирует порт**:
   ```bash
   sudo ufw allow 3000/tcp
   ```

2. **Проверьте логи frontend**:
   ```bash
   docker logs kcal-frontend
   ```

3. **Проверьте, что frontend контейнер работает**:
   ```bash
   docker ps | grep frontend
   ```

## Настройка Nginx на сервере (опционально)

Если хотите использовать стандартные порты 80/443 вместо 3000:

### Вариант 1: Изменить порт в docker-compose.yml

Отредактируйте `docker-compose.yml`:

```yaml
frontend:
  ports:
    - "80:80"  # Вместо "3000:80"
```

Затем перезапустите:
```bash
docker compose down
docker compose up -d
```

### Вариант 2: Настроить Nginx как reverse proxy

Создайте конфигурацию Nginx:

```bash
sudo nano /etc/nginx/sites-available/kcal-app
```

Добавьте:

```nginx
server {
    listen 80;
    server_name 176.123.168.157;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Активируйте:
```bash
sudo ln -s /etc/nginx/sites-available/kcal-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

Тогда приложение будет доступно по: http://176.123.168.157

## Тестирование API

```bash
# Проверка доступности backend
curl http://176.123.168.157:8080/api/products

# Или через frontend (должен проксировать)
curl http://176.123.168.157:3000/api/products
```

## Решение проблем

### Frontend не открывается

1. Проверьте логи:
   ```bash
   docker logs kcal-frontend
   ```

2. Проверьте firewall:
   ```bash
   sudo ufw status
   sudo ufw allow 3000/tcp
   ```

3. Проверьте, что контейнер запущен:
   ```bash
   docker ps | grep frontend
   ```

### API не работает

1. Проверьте логи backend:
   ```bash
   docker logs kcal-backend
   ```

2. Проверьте подключение к БД:
   ```bash
   docker logs kcal-postgres
   ```

3. Проверьте, что backend доступен:
   ```bash
   curl http://localhost:8080/api/products
   ```

### Проблемы с проксированием /api

Если запросы к `/api` не проксируются на backend, проверьте конфигурацию Nginx в frontend контейнере:

```bash
# Войдите в контейнер
docker exec -it kcal-frontend sh

# Проверьте конфигурацию Nginx
cat /etc/nginx/conf.d/default.conf

# Перезапустите Nginx в контейнере
nginx -s reload
```

Или пересоберите frontend контейнер:
```bash
docker compose up -d --build frontend
```

