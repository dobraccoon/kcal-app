-- Users
CREATE TABLE users (
    id         BIGSERIAL PRIMARY KEY,
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- User profiles (calorie limit, macro goals)
CREATE TABLE user_profiles (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT       NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
    calorie_limit   INTEGER,
    body_weight     NUMERIC(6, 2),
    protein_per_kg  NUMERIC(5, 2),
    fat_per_kg      NUMERIC(5, 2),
    carbs_per_kg    NUMERIC(5, 2),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Products (catalog = is_catalog TRUE, user's own = is_catalog FALSE with user_id)
CREATE TABLE products (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT       REFERENCES users (id) ON DELETE CASCADE,
    is_catalog BOOLEAN      NOT NULL DEFAULT FALSE,
    name       VARCHAR(255) NOT NULL,
    kcal       NUMERIC(7, 2) NOT NULL,
    protein    NUMERIC(6, 2) NOT NULL,
    fat        NUMERIC(6, 2) NOT NULL,
    carbs      NUMERIC(6, 2) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_catalog ON products (is_catalog);
CREATE INDEX idx_products_user ON products (user_id);
CREATE INDEX idx_products_name ON products USING gin (to_tsvector('simple', name));

-- Dishes (user-created recipes)
CREATE TABLE dishes (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT       NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name       VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dishes_user ON dishes (user_id);

-- Dish ingredients
CREATE TABLE dish_ingredients (
    id         BIGSERIAL PRIMARY KEY,
    dish_id    BIGINT       NOT NULL REFERENCES dishes (id) ON DELETE CASCADE,
    product_id BIGINT       NOT NULL REFERENCES products (id),
    grams      NUMERIC(7, 2) NOT NULL
);

CREATE INDEX idx_dish_ingredients_dish ON dish_ingredients (dish_id);

-- Meals
CREATE TABLE meals (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    meal_date  DATE        NOT NULL,
    meal_type  VARCHAR(20) NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_meals_user_date ON meals (user_id, meal_date);

-- Meal items (snapshot of product/dish nutrition at time of logging)
CREATE TABLE meal_items (
    id           BIGSERIAL PRIMARY KEY,
    meal_id      BIGINT       NOT NULL REFERENCES meals (id) ON DELETE CASCADE,
    item_kind    VARCHAR(10)  NOT NULL CHECK (item_kind IN ('product', 'dish')),
    reference_id BIGINT,
    name         VARCHAR(255) NOT NULL,
    grams        NUMERIC(7, 2) NOT NULL,
    kcal_per100  NUMERIC(7, 2) NOT NULL,
    protein_per100 NUMERIC(6, 2) NOT NULL,
    fat_per100   NUMERIC(6, 2) NOT NULL,
    carbs_per100 NUMERIC(6, 2) NOT NULL
);

CREATE INDEX idx_meal_items_meal ON meal_items (meal_id);
