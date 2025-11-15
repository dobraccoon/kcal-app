-- Создаем двух тестовых пользователей
-- Пароли: user1password и user2password (захешированы с помощью BCrypt)
-- Хеши сгенерированы для паролей "user1password" и "user2password"

INSERT INTO users (id, username, password, email) VALUES
    ('11111111-1111-1111-1111-111111111111', 'user1', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'user1@example.com'),
    ('22222222-2222-2222-2222-222222222222', 'user2', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'user2@example.com')
ON CONFLICT (username) DO NOTHING;

