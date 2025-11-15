-- Добавляем user_id в таблицу products
ALTER TABLE products ADD COLUMN IF NOT EXISTS user_id UUID;

-- Добавляем user_id в таблицу meals
ALTER TABLE meals ADD COLUMN IF NOT EXISTS user_id UUID;

-- Добавляем внешние ключи (пока без NOT NULL, так как данные еще не заполнены)
-- NOT NULL будет установлен в следующей миграции после заполнения данных

