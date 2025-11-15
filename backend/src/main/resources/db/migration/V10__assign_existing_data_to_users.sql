-- Привязываем существующие продукты и приемы пищи к пользователям
-- Распределяем данные между двумя пользователями

-- Привязываем первые 20 продуктов к user1
UPDATE products 
SET user_id = '11111111-1111-1111-1111-111111111111'
WHERE user_id IS NULL 
AND id IN (
    SELECT id FROM products WHERE user_id IS NULL LIMIT 20
);

-- Привязываем оставшиеся продукты к user2
UPDATE products 
SET user_id = '22222222-2222-2222-2222-222222222222'
WHERE user_id IS NULL;

-- Привязываем первые 7 приемов пищи к user1
UPDATE meals 
SET user_id = '11111111-1111-1111-1111-111111111111'
WHERE user_id IS NULL 
AND id IN (
    SELECT id FROM meals WHERE user_id IS NULL LIMIT 7
);

-- Привязываем оставшиеся приемы пищи к user2
UPDATE meals 
SET user_id = '22222222-2222-2222-2222-222222222222'
WHERE user_id IS NULL;

-- Устанавливаем NOT NULL для user_id после заполнения данных
ALTER TABLE products ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE meals ALTER COLUMN user_id SET NOT NULL;

-- Добавляем внешние ключи
ALTER TABLE products 
    ADD CONSTRAINT fk_products_user 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

ALTER TABLE meals 
    ADD CONSTRAINT fk_meals_user 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Создаем индексы для улучшения производительности
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_meals_user_id ON meals(user_id);
CREATE INDEX IF NOT EXISTS idx_meals_user_date ON meals(user_id, date);

