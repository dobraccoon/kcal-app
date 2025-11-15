CREATE TABLE IF NOT EXISTS meals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    weight INTEGER NOT NULL,
    calories DOUBLE PRECISION NOT NULL,
    proteins DOUBLE PRECISION NOT NULL,
    carbohydrates DOUBLE PRECISION NOT NULL,
    fats DOUBLE PRECISION NOT NULL,
    date DATE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_meals_date ON meals(date);

