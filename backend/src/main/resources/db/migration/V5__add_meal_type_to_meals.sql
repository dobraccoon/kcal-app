-- Добавляем поле meal_type в таблицу meals
ALTER TABLE meals ADD COLUMN IF NOT EXISTS meal_type VARCHAR(20);

-- Обновляем существующие записи значением по умолчанию
UPDATE meals SET meal_type = 'SNACK' WHERE meal_type IS NULL;

-- Устанавливаем NOT NULL после обновления данных
ALTER TABLE meals ALTER COLUMN meal_type SET NOT NULL;
ALTER TABLE meals ALTER COLUMN meal_type SET DEFAULT 'SNACK';

-- Создаем индекс для быстрого поиска по типу приема пищи
CREATE INDEX IF NOT EXISTS idx_meals_meal_type ON meals(meal_type);

