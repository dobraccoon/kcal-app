-- Add Russian name column for catalog products
ALTER TABLE products ADD COLUMN name_ru VARCHAR(255);

-- Add language preference to user profiles
ALTER TABLE user_profiles ADD COLUMN language VARCHAR(5) DEFAULT 'en';
