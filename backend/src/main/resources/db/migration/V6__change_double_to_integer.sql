-- Изменяем типы данных с DOUBLE/REAL на INTEGER для всех числовых полей

-- Изменяем типы в таблице products
ALTER TABLE products 
    ALTER COLUMN calories TYPE INTEGER USING ROUND(calories)::INTEGER,
    ALTER COLUMN proteins TYPE INTEGER USING ROUND(proteins)::INTEGER,
    ALTER COLUMN carbohydrates TYPE INTEGER USING ROUND(carbohydrates)::INTEGER,
    ALTER COLUMN fats TYPE INTEGER USING ROUND(fats)::INTEGER;

-- Изменяем типы в таблице meals
ALTER TABLE meals 
    ALTER COLUMN calories TYPE INTEGER USING ROUND(calories)::INTEGER,
    ALTER COLUMN proteins TYPE INTEGER USING ROUND(proteins)::INTEGER,
    ALTER COLUMN carbohydrates TYPE INTEGER USING ROUND(carbohydrates)::INTEGER,
    ALTER COLUMN fats TYPE INTEGER USING ROUND(fats)::INTEGER;

