-- Вставляем примеры приемов пищи на разные даты
-- Используем текущую дату минус несколько дней для разнообразия

INSERT INTO meals (name, weight, calories, proteins, carbohydrates, fats, date, meal_type) VALUES
('Яблоко', 150, 78, 0, 21, 0, CURRENT_DATE - 2, 'SNACK'),
('Куриная грудка', 200, 330, 62, 0, 7, CURRENT_DATE - 2, 'LUNCH'),
('Рис', 150, 195, 5, 42, 0, CURRENT_DATE - 2, 'LUNCH'),
('Огурец', 100, 16, 1, 3, 0, CURRENT_DATE - 2, 'LUNCH'),
('Банан', 120, 107, 1, 28, 0, CURRENT_DATE - 1, 'BREAKFAST'),
('Овсянка', 100, 389, 17, 66, 7, CURRENT_DATE - 1, 'BREAKFAST'),
('Молоко', 200, 84, 6, 10, 2, CURRENT_DATE - 1, 'BREAKFAST'),
('Говядина', 150, 375, 39, 0, 26, CURRENT_DATE - 1, 'DINNER'),
('Гречка', 150, 198, 8, 38, 3, CURRENT_DATE - 1, 'DINNER'),
('Помидор', 150, 27, 2, 6, 0, CURRENT_DATE - 1, 'DINNER'),
('Яйцо куриное', 100, 155, 13, 1, 11, CURRENT_DATE, 'BREAKFAST'),
('Хлеб белый', 50, 133, 5, 25, 2, CURRENT_DATE, 'BREAKFAST'),
('Масло сливочное', 10, 75, 0, 0, 8, CURRENT_DATE, 'BREAKFAST'),
('Творог', 200, 202, 32, 7, 1, CURRENT_DATE, 'SNACK'),
('Мед', 20, 61, 0, 16, 0, CURRENT_DATE, 'SNACK');

