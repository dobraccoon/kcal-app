package com.dobraccoon.kcal_back.service;

import com.dobraccoon.kcal_back.entity.Meal;
import com.dobraccoon.kcal_back.entity.MealType;
import com.dobraccoon.kcal_back.entity.Product;
import com.dobraccoon.kcal_back.entity.User;
import com.dobraccoon.kcal_back.repository.MealRepository;
import com.dobraccoon.kcal_back.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserInitializationService {
    private final ProductRepository productRepository;
    private final MealRepository mealRepository;

    @Transactional
    public void initializeUserData(User user) {
        // Создаем типичный набор продуктов
        List<Product> products = createDefaultProducts(user);
        productRepository.saveAll(products);

        // Создаем приемы пищи на сегодня
        LocalDate today = LocalDate.now();
        List<Meal> meals = createDefaultMeals(user, products, today);
        mealRepository.saveAll(meals);
    }

    private List<Product> createDefaultProducts(User user) {
        List<Product> products = new ArrayList<>();

        // Завтрак
        products.add(createProduct(user, "Овсянка", 100, 389, 17, 7, 66));
        products.add(createProduct(user, "Яйцо куриное", 100, 157, 13, 12, 1));
        products.add(createProduct(user, "Хлеб белый", 100, 266, 8, 3, 51));
        products.add(createProduct(user, "Масло сливочное", 100, 748, 1, 83, 1));
        products.add(createProduct(user, "Молоко 2.5%", 100, 52, 3, 2, 5));

        // Обед
        products.add(createProduct(user, "Куриная грудка", 100, 165, 31, 4, 0));
        products.add(createProduct(user, "Рис отварной", 100, 130, 3, 0, 28));
        products.add(createProduct(user, "Гречка отварная", 100, 101, 4, 1, 20));
        products.add(createProduct(user, "Огурец свежий", 100, 16, 1, 0, 3));
        products.add(createProduct(user, "Помидор свежий", 100, 20, 1, 0, 4));
        products.add(createProduct(user, "Масло подсолнечное", 100, 884, 0, 100, 0));

        // Ужин
        products.add(createProduct(user, "Творог 5%", 100, 121, 16, 5, 3));
        products.add(createProduct(user, "Рыба (треска)", 100, 78, 18, 1, 0));
        products.add(createProduct(user, "Овощной салат", 100, 30, 1, 0, 6));

        // Перекусы
        products.add(createProduct(user, "Яблоко", 100, 52, 0, 0, 12));
        products.add(createProduct(user, "Банан", 100, 89, 1, 0, 21));
        products.add(createProduct(user, "Йогурт натуральный 2%", 100, 60, 4, 2, 6));
        products.add(createProduct(user, "Орехи грецкие", 100, 654, 15, 65, 7));

        return products;
    }

    private Product createProduct(User user, String name, Integer weight, Integer calories, 
                                  Integer proteins, Integer fats, Integer carbohydrates) {
        return Product.builder()
                .name(name)
                .weight(weight)
                .calories(calories)
                .proteins(proteins)
                .fats(fats)
                .carbohydrates(carbohydrates)
                .user(user)
                .build();
    }

    private List<Meal> createDefaultMeals(User user, List<Product> products, LocalDate date) {
        List<Meal> meals = new ArrayList<>();

        // Находим продукты по имени
        Product oatmeal = findProduct(products, "Овсянка");
        Product egg = findProduct(products, "Яйцо куриное");
        Product bread = findProduct(products, "Хлеб белый");
        Product butter = findProduct(products, "Масло сливочное");
        Product milk = findProduct(products, "Молоко 2.5%");

        Product chicken = findProduct(products, "Куриная грудка");
        Product rice = findProduct(products, "Рис отварной");
        Product cucumber = findProduct(products, "Огурец свежий");
        Product tomato = findProduct(products, "Помидор свежий");
        Product oil = findProduct(products, "Масло подсолнечное");

        Product cottageCheese = findProduct(products, "Творог 5%");
        Product fish = findProduct(products, "Рыба (треска)");
        Product salad = findProduct(products, "Овощной салат");

        Product apple = findProduct(products, "Яблоко");
        Product yogurt = findProduct(products, "Йогурт натуральный 2%");

        // Завтрак: Овсянка с яйцом и молоком (около 550 ккал)
        meals.add(createMealFromProduct(user, oatmeal, 60, date, MealType.BREAKFAST)); // 60г овсянки (233 ккал)
        meals.add(createMealFromProduct(user, egg, 100, date, MealType.BREAKFAST)); // 2 яйца (157 ккал)
        meals.add(createMealFromProduct(user, milk, 200, date, MealType.BREAKFAST)); // 200мл молока (104 ккал)
        meals.add(createMealFromProduct(user, bread, 30, date, MealType.BREAKFAST)); // 30г хлеба (80 ккал)
        meals.add(createMealFromProduct(user, butter, 5, date, MealType.BREAKFAST)); // 5г масла (37 ккал)
        // Итого завтрак: ~611 ккал, Б: 35г, Ж: 24г, У: 58г

        // Обед: Курица с рисом и овощами (около 600 ккал)
        meals.add(createMealFromProduct(user, chicken, 150, date, MealType.LUNCH)); // 150г курицы (248 ккал, Б: 47г)
        meals.add(createMealFromProduct(user, rice, 150, date, MealType.LUNCH)); // 150г риса (195 ккал, У: 42г)
        meals.add(createMealFromProduct(user, cucumber, 100, date, MealType.LUNCH)); // 100г огурца (16 ккал)
        meals.add(createMealFromProduct(user, tomato, 100, date, MealType.LUNCH)); // 100г помидора (20 ккал)
        meals.add(createMealFromProduct(user, oil, 10, date, MealType.LUNCH)); // 10г масла для заправки (88 ккал)
        // Итого обед: ~567 ккал, Б: 50г, Ж: 14г, У: 45г

        // Ужин: Рыба с овощами и творог (около 400 ккал)
        meals.add(createMealFromProduct(user, fish, 150, date, MealType.DINNER)); // 150г рыбы (117 ккал, Б: 27г)
        meals.add(createMealFromProduct(user, salad, 150, date, MealType.DINNER)); // 150г салата (45 ккал)
        meals.add(createMealFromProduct(user, cottageCheese, 150, date, MealType.DINNER)); // 150г творога (182 ккал, Б: 24г)
        // Итого ужин: ~344 ккал, Б: 52г, Ж: 9г, У: 14г

        // Перекус: Яблоко и йогурт (около 200 ккал)
        meals.add(createMealFromProduct(user, apple, 150, date, MealType.SNACK)); // 150г яблока (78 ккал, У: 18г)
        meals.add(createMealFromProduct(user, yogurt, 200, date, MealType.SNACK)); // 200г йогурта (120 ккал, Б: 8г)
        // Итого перекус: ~198 ккал, Б: 8г, Ж: 4г, У: 24г
        
        // Общий итог дня: ~1720 ккал, Б: ~145г, Ж: ~51г, У: ~141г

        return meals;
    }

    private Product findProduct(List<Product> products, String name) {
        return products.stream()
                .filter(p -> p.getName().equals(name))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("Продукт " + name + " не найден"));
    }

    private Meal createMealFromProduct(User user, Product product, Integer weight, 
                                       LocalDate date, MealType mealType) {
        // Рассчитываем калории и БЖУ на основе веса
        double ratio = weight / 100.0;
        Integer calories = (int) Math.round(product.getCalories() * ratio);
        Integer proteins = (int) Math.round(product.getProteins() * ratio);
        Integer carbohydrates = (int) Math.round(product.getCarbohydrates() * ratio);
        Integer fats = (int) Math.round(product.getFats() * ratio);

        return Meal.builder()
                .name(product.getName())
                .weight(weight)
                .calories(calories)
                .proteins(proteins)
                .carbohydrates(carbohydrates)
                .fats(fats)
                .date(date)
                .mealType(mealType)
                .user(user)
                .build();
    }
}

