# Инструкция по деплою приложения KCal App

## Версии используемого ПО

-  **Java**: 21 (OpenJDK 21)
-  **PostgreSQL**: 16
-  **Node.js**: 20.x LTS
-  **npm**: 10.x (входит в Node.js 20)
-  **Nginx**: последняя стабильная версия из репозитория
-  **Gradle**: 8.5+ (или через Gradle Wrapper)
-  **Spring Boot**: совместим с Java 21

## Содержание

1. [Требования к серверу](#требования-к-серверу)
2. [Установка необходимого ПО](#установка-необходимого-по)
3. [Деплой Backend](#деплой-backend)
4. [Деплой Frontend](#деплой-frontend)
5. [Настройка Nginx](#настройка-nginx)
6. [Настройка PostgreSQL](#настройка-postgresql)
7. [Настройка systemd для автозапуска](#настройка-systemd-для-автозапуска)
8. [Проверка работы](#проверка-работы)

---

## Требования к серверу

-  **ОС**: Ubuntu 22.04+ / Debian 12+ / CentOS 9+ (или другая Linux-система)
-  **RAM**: минимум 2GB (рекомендуется 4GB+)
-  **CPU**: минимум 2 ядра
-  **Диск**: минимум 10GB свободного места
-  **Сеть**: открытые порты 80, 443 (для Nginx) и 8080 (для backend, если нужен прямой доступ)

---

## Установка необходимого ПО

### 1. Обновление системы

```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Установка Java 21 (для Spring Boot)

```bash
# Установка OpenJDK 21
sudo apt install openjdk-21-jdk -y

# Проверка установки
java -version
# Должно показать: openjdk version "21.x.x"

# Установка JAVA_HOME (опционально, но рекомендуется)
echo 'export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64' | sudo tee -a /etc/profile.d/java.sh
echo 'export PATH=$JAVA_HOME/bin:$PATH' | sudo tee -a /etc/profile.d/java.sh
source /etc/profile.d/java.sh
```

### 3. Установка PostgreSQL

```bash
# Установка PostgreSQL 16 (актуальная стабильная версия)
# Добавление ключа репозитория (современный метод для Ubuntu 22.04+)
sudo mkdir -p /etc/apt/keyrings
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo gpg --dearmor -o /etc/apt/keyrings/postgresql.gpg
sudo chmod 644 /etc/apt/keyrings/postgresql.gpg

# Добавление официального репозитория PostgreSQL с использованием keyring
sudo sh -c 'echo "deb [signed-by=/etc/apt/keyrings/postgresql.gpg] http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'

# Обновление списка пакетов
sudo apt update

# Установка PostgreSQL 16
sudo apt install postgresql-16 postgresql-contrib-16 -y

# Запуск и автозапуск
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Проверка статуса
sudo systemctl status postgresql

# Проверка версии
sudo -u postgres psql -c "SELECT version();"
```

### 4. Установка Nginx (для frontend и reverse proxy)

```bash
# Установка Nginx
sudo apt install nginx -y

# Запуск и автозапуск
sudo systemctl start nginx
sudo systemctl enable nginx

# Проверка статуса
sudo systemctl status nginx
```

### 5. Установка Node.js и npm (для сборки frontend)

```bash
# Установка Node.js 20.x LTS (актуальная LTS версия)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Проверка установки
node -v
# Должно показать: v20.x.x
npm -v
# Должно показать: 10.x.x

# Опционально: установка менеджера пакетов pnpm (быстрее npm)
sudo npm install -g pnpm
```

### 6. Установка Git (для клонирования репозитория)

```bash
sudo apt install git -y

# Проверка версии
git --version
```

### 7. Установка Gradle (опционально, если не используется Gradle Wrapper)

```bash
# Gradle Wrapper обычно включен в проект, но если нужна глобальная установка:
# Скачивание последней версии Gradle
cd /tmp
wget https://services.gradle.org/distributions/gradle-8.5-bin.zip
sudo unzip -d /opt gradle-8.5-bin.zip

# Настройка переменных окружения
echo 'export GRADLE_HOME=/opt/gradle-8.5' | sudo tee -a /etc/profile.d/gradle.sh
echo 'export PATH=$GRADLE_HOME/bin:$PATH' | sudo tee -a /etc/profile.d/gradle.sh
source /etc/profile.d/gradle.sh

# Проверка установки
gradle -v
```

---

## Деплой Backend

### 1. Подготовка базы данных

```bash
# Переключение на пользователя postgres
sudo -u postgres psql

# В консоли PostgreSQL выполните:
CREATE DATABASE kcal_db;
CREATE USER kcal_user WITH PASSWORD 'ваш_надежный_пароль';
GRANT ALL PRIVILEGES ON DATABASE kcal_db TO kcal_user;
\q
```

### 2. Клонирование и подготовка проекта

```bash
# Создание директории для приложения
sudo mkdir -p /opt/kcal-app
sudo chown $USER:$USER /opt/kcal-app
cd /opt/kcal-app

# Клонирование репозитория (замените на ваш репозиторий)
git clone <ваш-репозиторий> backend
cd backend
```

### 3. Настройка конфигурации

Отредактируйте файл `src/main/resources/application.yaml`:

```yaml
spring:
   datasource:
      url: jdbc:postgresql://localhost:5432/kcal_db
      username: kcal_user
      password: ваш_надежный_пароль
      driver-class-name: org.postgresql.Driver

   jpa:
      hibernate:
         ddl-auto: validate
      show-sql: false
      properties:
         hibernate:
            dialect: org.hibernate.dialect.PostgreSQLDialect

jwt:
   secret: ваш_очень_длинный_и_случайный_секретный_ключ_минимум_256_бит
   expiration: 86400000
```

**Важно**: Сгенерируйте надежный JWT secret:

```bash
openssl rand -base64 64
```

### 4. Сборка JAR файла

```bash
# Переход в директорию backend
cd /opt/kcal-app/backend

# Сборка проекта с помощью Gradle Wrapper (рекомендуется)
# Gradle Wrapper автоматически скачает нужную версию Gradle
chmod +x gradlew
./gradlew clean build -x test

# Или если установлен Gradle глобально:
# gradle clean build -x test

# JAR файл будет в: build/libs/kcal-back-0.0.1-SNAPSHOT.jar
# Проверка наличия файла
ls -lh build/libs/*.jar
```

### 5. Создание директории для запуска

```bash
# Создание директории для приложения
sudo mkdir -p /opt/kcal-app/backend-run
sudo chown $USER:$USER /opt/kcal-app/backend-run

# Копирование JAR файла
cp build/libs/kcal-back-0.0.1-SNAPSHOT.jar /opt/kcal-app/backend-run/kcal-backend.jar
```

### 6. Создание systemd сервиса

```bash
sudo nano /etc/systemd/system/kcal-backend.service
```

Добавьте следующее содержимое:

```ini
[Unit]
Description=KCal App Backend Service
After=network.target postgresql.service
Requires=postgresql.service

[Service]
Type=simple
User=ваш_пользователь
WorkingDirectory=/opt/kcal-app/backend-run
Environment="JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64"
ExecStart=/usr/bin/java -jar -Xms512m -Xmx1024m -XX:+UseG1GC /opt/kcal-app/backend-run/kcal-backend.jar
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=kcal-backend

# Ограничения ресурсов (опционально)
LimitNOFILE=65536

[Install]
WantedBy=multi-user.target
```

**Важно**: Замените `ваш_пользователь` на ваше имя пользователя (можно узнать командой `whoami`).

### 7. Запуск backend сервиса

```bash
# Перезагрузка systemd
sudo systemctl daemon-reload

# Запуск сервиса
sudo systemctl start kcal-backend

# Автозапуск при загрузке системы
sudo systemctl enable kcal-backend

# Проверка статуса
sudo systemctl status kcal-backend

# Просмотр логов
sudo journalctl -u kcal-backend -f
```

---

## Деплой Frontend

### 1. Подготовка проекта

```bash
# Переход в директорию frontend
cd /opt/kcal-app
git clone <ваш-репозиторий> frontend-source
cd frontend-source/frontend

# Проверка версии Node.js (должна быть 20.x)
node -v
```

### 2. Установка зависимостей

```bash
# Установка зависимостей
npm install

# Или если используете pnpm (быстрее):
# pnpm install

# Проверка установки
npm list --depth=0
```

### 3. Проверка конфигурации API

В текущей конфигурации frontend использует относительный путь `/api` для запросов к backend (см. `frontend/src/api/client.js`). Это означает, что Nginx автоматически будет проксировать все запросы к `/api` на backend сервер.

**Если нужно изменить URL API**, отредактируйте `frontend/src/api/client.js`:

```javascript
const apiClient = axios.create({
   baseURL: "/api", // Относительный путь (работает с Nginx)
   // или
   // baseURL: 'https://ваш-домен.com/api',  // Абсолютный путь
   headers: {
      "Content-Type": "application/json",
   },
});
```

### 4. Сборка production версии

```bash
# Сборка production версии с оптимизацией
npm run build

# Или если используете pnpm:
# pnpm build

# После сборки будет создана директория `dist/` с готовыми файлами
# Проверка размера сборки
du -sh dist/
```

### 5. Копирование файлов в Nginx

```bash
# Создание директории для frontend
sudo mkdir -p /var/www/kcal-app

# Копирование собранных файлов
sudo cp -r dist/* /var/www/kcal-app/

# Установка прав
sudo chown -R www-data:www-data /var/www/kcal-app
sudo chmod -R 755 /var/www/kcal-app
```

---

## Настройка Nginx

### 1. Создание конфигурации Nginx

```bash
sudo nano /etc/nginx/sites-available/kcal-app
```

Добавьте следующую конфигурацию:

```nginx
server {
    listen 80;
    server_name ваш-домен.com www.ваш-домен.com;

    # Редирект на HTTPS (раскомментируйте после настройки SSL)
    # return 301 https://$server_name$request_uri;

    # Frontend
    root /var/www/kcal-app;
    index index.html;

    # SPA routing - все запросы на index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API проксирование на backend
    location /api {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Таймауты
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Статические файлы с кешированием
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip сжатие
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
}
```

### 2. Активация конфигурации

```bash
# Создание символической ссылки
sudo ln -s /etc/nginx/sites-available/kcal-app /etc/nginx/sites-enabled/

# Удаление дефолтной конфигурации (опционально)
sudo rm /etc/nginx/sites-enabled/default

# Проверка конфигурации
sudo nginx -t

# Перезагрузка Nginx
sudo systemctl reload nginx
```

### 3. Настройка SSL (Let's Encrypt) - опционально, но рекомендуется

```bash
# Установка Certbot
sudo apt install certbot python3-certbot-nginx -y

# Получение SSL сертификата
sudo certbot --nginx -d ваш-домен.com -d www.ваш-домен.com

# Автоматическое обновление сертификата
sudo certbot renew --dry-run
```

После настройки SSL раскомментируйте редирект на HTTPS в конфигурации Nginx.

---

## Настройка PostgreSQL

### 1. Настройка доступа

```bash
# Редактирование конфигурации PostgreSQL
sudo nano /etc/postgresql/*/main/postgresql.conf
```

Убедитесь, что:

```
listen_addresses = 'localhost'
```

```bash
# Редактирование pg_hba.conf
sudo nano /etc/postgresql/*/main/pg_hba.conf
```

Добавьте (если нужно):

```
host    kcal_db    kcal_user    127.0.0.1/32    md5
```

### 2. Перезапуск PostgreSQL

```bash
sudo systemctl restart postgresql
```

---

## Настройка systemd для автозапуска

Все сервисы уже настроены на автозапуск, но можно проверить:

```bash
# Проверка статуса всех сервисов
sudo systemctl status postgresql
sudo systemctl status nginx
sudo systemctl status kcal-backend

# Проверка автозапуска
sudo systemctl is-enabled postgresql
sudo systemctl is-enabled nginx
sudo systemctl is-enabled kcal-backend
```

---

## Проверка работы

### 1. Проверка Backend

```bash
# Проверка логов
sudo journalctl -u kcal-backend -n 50

# Проверка доступности API
curl http://localhost:8080/api/products
```

### 2. Проверка Frontend

Откройте в браузере: `http://ваш-домен.com` или `http://IP-адрес-сервера`

### 3. Проверка Nginx

```bash
# Проверка статуса
sudo systemctl status nginx

# Проверка логов
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log
```

---

## Обновление приложения

### Обновление Backend

```bash
cd /opt/kcal-app/backend
git pull origin main  # или master, в зависимости от вашей ветки

# Сборка новой версии
./gradlew clean build -x test

# Остановка сервиса
sudo systemctl stop kcal-backend

# Создание резервной копии старого JAR (опционально, но рекомендуется)
sudo cp /opt/kcal-app/backend-run/kcal-backend.jar /opt/kcal-app/backend-run/kcal-backend.jar.backup.$(date +%Y%m%d_%H%M%S)

# Копирование нового JAR
cp build/libs/kcal-back-0.0.1-SNAPSHOT.jar /opt/kcal-app/backend-run/kcal-backend.jar

# Запуск сервиса
sudo systemctl start kcal-backend

# Проверка статуса
sudo systemctl status kcal-backend

# Просмотр логов для проверки успешного запуска
sudo journalctl -u kcal-backend -n 50 -f
```

### Обновление Frontend

```bash
cd /opt/kcal-app/frontend-source/frontend
git pull origin main  # или master, в зависимости от вашей ветки

# Обновление зависимостей
npm install
# Или: pnpm install

# Сборка новой версии
npm run build
# Или: pnpm build

# Создание резервной копии (опционально)
sudo cp -r /var/www/kcal-app /var/www/kcal-app.backup.$(date +%Y%m%d_%H%M%S)

# Копирование новых файлов
sudo cp -r dist/* /var/www/kcal-app/

# Установка правильных прав
sudo chown -R www-data:www-data /var/www/kcal-app
sudo chmod -R 755 /var/www/kcal-app

# Перезагрузка Nginx
sudo systemctl reload nginx

# Проверка статуса Nginx
sudo systemctl status nginx
```

---

## Полезные команды

### Просмотр логов

```bash
# Backend логи
sudo journalctl -u kcal-backend -f

# Nginx логи
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# PostgreSQL логи
sudo tail -f /var/log/postgresql/postgresql-*-main.log
```

### Перезапуск сервисов

```bash
# Backend
sudo systemctl restart kcal-backend

# Nginx
sudo systemctl restart nginx

# PostgreSQL
sudo systemctl restart postgresql
```

### Проверка портов

```bash
# Проверка открытых портов
sudo netstat -tlnp | grep -E ':(80|443|8080|5432)'

# Или с помощью ss
sudo ss -tlnp | grep -E ':(80|443|8080|5432)'
```

---

## Безопасность

### 1. Настройка Firewall (UFW)

```bash
# Установка UFW
sudo apt install ufw -y

# Разрешение SSH (важно сделать первым!)
sudo ufw allow 22/tcp

# Разрешение HTTP и HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Включение firewall
sudo ufw enable

# Проверка статуса
sudo ufw status
```

### 2. Настройка fail2ban (защита от брутфорса)

```bash
# Установка
sudo apt install fail2ban -y

# Запуск
sudo systemctl start fail2ban
sudo systemctl enable fail2ban
```

---

## Резервное копирование

### Резервное копирование базы данных

```bash
# Создание директории для бэкапов
sudo mkdir -p /opt/kcal-app/backups
sudo chown $USER:$USER /opt/kcal-app/backups

# Создание резервной копии с сжатием
sudo -u postgres pg_dump -Fc kcal_db > /opt/kcal-app/backups/backup_$(date +%Y%m%d_%H%M%S).dump

# Или в формате SQL (без сжатия, но читаемый)
# sudo -u postgres pg_dump kcal_db > /opt/kcal-app/backups/backup_$(date +%Y%m%d_%H%M%S).sql

# Восстановление из резервной копии (формат dump)
sudo -u postgres pg_restore -d kcal_db /opt/kcal-app/backups/backup_YYYYMMDD_HHMMSS.dump

# Или из SQL файла
# sudo -u postgres psql kcal_db < /opt/kcal-app/backups/backup_YYYYMMDD_HHMMSS.sql
```

### Автоматическое резервное копирование (cron)

```bash
# Редактирование crontab
crontab -e

# Добавление задачи (каждый день в 2:00) с сжатием и удалением старых бэкапов (старше 30 дней)
0 2 * * * sudo -u postgres pg_dump -Fc kcal_db > /opt/kcal-app/backups/backup_$(date +\%Y\%m\%d).dump && find /opt/kcal-app/backups -name "backup_*.dump" -mtime +30 -delete

# Или в формате SQL
# 0 2 * * * sudo -u postgres pg_dump kcal_db > /opt/kcal-app/backups/backup_$(date +\%Y\%m\%d).sql && find /opt/kcal-app/backups -name "backup_*.sql" -mtime +30 -delete
```

---

## Устранение неполадок

### Backend не запускается

1. Проверьте логи: `sudo journalctl -u kcal-backend -n 100`
2. Проверьте конфигурацию: `cat /opt/kcal-app/backend/src/main/resources/application.yaml`
3. Проверьте доступность PostgreSQL: `sudo -u postgres psql -d kcal_db`

### Frontend не отображается

1. Проверьте права доступа: `ls -la /var/www/kcal-app`
2. Проверьте конфигурацию Nginx: `sudo nginx -t`
3. Проверьте логи Nginx: `sudo tail -f /var/log/nginx/error.log`

### API не работает

1. Проверьте проксирование в Nginx
2. Проверьте доступность backend: `curl http://localhost:8080/api/products`
3. Проверьте CORS настройки в backend

---

## Контакты и поддержка

При возникновении проблем проверьте:

-  Логи всех сервисов
-  Конфигурационные файлы
-  Права доступа к файлам
-  Сетевые настройки и firewall
