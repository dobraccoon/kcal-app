import '../database/database_helper.dart';
import '../../models/meal.dart';
import '../../models/meal_product.dart';
import '../../models/stats.dart';

class LocalMealService {
  final DatabaseHelper _dbHelper = DatabaseHelper.instance;

  // Get meals with products for a date
  Future<List<Meal>> getByDate(String date) async {
    final db = await _dbHelper.database;
    
    // Get all meals for the date
    final List<Map<String, dynamic>> mealMaps = await db.query(
      'meals',
      where: 'date = ?',
      whereArgs: [date],
      orderBy: 'created_at DESC',
    );

    // Load products for each meal
    final meals = <Meal>[];
    for (final mealMap in mealMaps) {
      final mealId = mealMap['id'] as int;
      final products = await _getMealProducts(mealId);
      meals.add(Meal.fromMap(mealMap, products: products));
    }

    return meals;
  }

  // Get products for a specific meal
  Future<List<MealProduct>> _getMealProducts(int mealId) async {
    final db = await _dbHelper.database;
    
    // We use LEFT JOINs to fetch data from either products or dishes table
    final List<Map<String, dynamic>> maps = await db.rawQuery('''
      SELECT 
        mp.id,
        mp.meal_id,
        mp.product_id,
        mp.dish_id,
        mp.weight,
        COALESCE(p.name, d.name) as product_name,
        COALESCE(p.calories, d.calories_per_100g) as base_calories,
        COALESCE(p.proteins, d.proteins_per_100g) as base_proteins,
        COALESCE(p.fats, d.fats_per_100g) as base_fats,
        COALESCE(p.carbohydrates, d.carbohydrates_per_100g) as base_carbs
      FROM meal_products mp
      LEFT JOIN products p ON mp.product_id = p.id
      LEFT JOIN dishes d ON mp.dish_id = d.id
      WHERE mp.meal_id = ?
    ''', [mealId]);

    return maps.map((map) => MealProduct.fromMap(map)).toList();
  }

  // Create meal with multiple products/dishes
  Future<Meal> createMealWithProducts(
    String date,
    String mealType,
    List<Map<String, dynamic>> items, // [{productId/dishId, weight}, ...]
  ) async {
    final db = await _dbHelper.database;
    
    // Create meal
    final mealId = await db.insert('meals', {
      'meal_type': mealType,
      'date': date,
      'created_at': DateTime.now().millisecondsSinceEpoch,
    });

    // Add products/dishes to meal
    for (final item in items) {
      await db.insert('meal_products', {
        'meal_id': mealId,
        'product_id': item['productId'] as int?, // Nullable
        'dish_id': item['dishId'] as int?,    // Nullable
        'weight': item['weight'] as int,
      });
    }

    // Load and return the complete meal
    final mealProducts = await _getMealProducts(mealId);
    return Meal(
      id: mealId,
      mealType: mealType,
      date: date,
      createdAt: DateTime.now().millisecondsSinceEpoch,
      products: mealProducts,
    );
  }

  // Add product/dish to existing meal
  Future<void> addItemToMeal(int mealId, int? productId, int? dishId, int weight) async {
    assert(productId != null || dishId != null);
    final db = await _dbHelper.database;
    await db.insert('meal_products', {
      'meal_id': mealId,
      'product_id': productId,
      'dish_id': dishId,
      'weight': weight,
    });
  }

  // Remove product from meal
  Future<void> removeProductFromMeal(int mealProductId) async {
    final db = await _dbHelper.database;
    await db.delete(
      'meal_products',
      where: 'id = ?',
      whereArgs: [mealProductId],
    );
  }

  // Update product weight in meal
  Future<void> updateMealProductWeight(int mealProductId, int newWeight) async {
    final db = await _dbHelper.database;
    await db.update(
      'meal_products',
      {'weight': newWeight},
      where: 'id = ?',
      whereArgs: [mealProductId],
    );
  }

  // Delete meal (will cascade delete meal_products)
  Future<void> delete(int id) async {
    final db = await _dbHelper.database;
    await db.delete(
      'meals',
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // Get nutrition stats for a date
  Future<NutritionStats> getStatsByDate(String date) async {
    final db = await _dbHelper.database;
    
    // Calculate totals from all meal products for the date
    final List<Map<String, dynamic>> result = await db.rawQuery('''
      SELECT 
        COALESCE(SUM((p.calories * mp.weight / 100.0)), 0) as caloriesSum,
        COALESCE(SUM((p.proteins * mp.weight / 100.0)), 0) as proteinsSum,
        COALESCE(SUM((p.fats * mp.weight / 100.0)), 0) as fatsSum,
        COALESCE(SUM((p.carbohydrates * mp.weight / 100.0)), 0) as carbohydratesSum
      FROM meals m
      INNER JOIN meal_products mp ON m.id = mp.meal_id
      INNER JOIN products p ON mp.product_id = p.id
      WHERE m.date = ?
    ''', [date]);

    if (result.isEmpty) {
      return NutritionStats(
        calories: 0,
        proteins: 0,
        fats: 0,
        carbohydrates: 0,
      );
    }

    final row = result.first;
    return NutritionStats(
      calories: (row['caloriesSum'] as num).round(),
      proteins: (row['proteinsSum'] as num).round(),
      fats: (row['fatsSum'] as num).round(),
      carbohydrates: (row['carbohydratesSum'] as num).round(),
    );
  }

  // Get all meals (for export)
  Future<List<Meal>> getAll() async {
    final db = await _dbHelper.database;
    
    final List<Map<String, dynamic>> mealMaps = await db.query(
      'meals',
      orderBy: 'date DESC, created_at DESC',
    );

    final meals = <Meal>[];
    for (final mealMap in mealMaps) {
      final mealId = mealMap['id'] as int;
      final products = await _getMealProducts(mealId);
      meals.add(Meal.fromMap(mealMap, products: products));
    }

    return meals;
  }

  // Get meals for date range (for export)
  Future<List<Meal>> getByDateRange(String startDate, String endDate) async {
    final db = await _dbHelper.database;
    
    final List<Map<String, dynamic>> mealMaps = await db.query(
      'meals',
      where: 'date >= ? AND date <= ?',
      whereArgs: [startDate, endDate],
      orderBy: 'date DESC, created_at DESC',
    );

    final meals = <Meal>[];
    for (final mealMap in mealMaps) {
      final mealId = mealMap['id'] as int;
      final products = await _getMealProducts(mealId);
      meals.add(Meal.fromMap(mealMap, products: products));
    }

    return meals;
  }

  // Get meals grouped by meal type for a date
  Future<Map<String, List<Meal>>> getMealsGroupedByType(String date) async {
    final meals = await getByDate(date);
    
    final grouped = <String, List<Meal>>{
      'Завтрак': [],
      'Обед': [],
      'Ужин': [],
      'Перекус': [],
    };

    for (final meal in meals) {
      if (grouped.containsKey(meal.mealType)) {
        grouped[meal.mealType]!.add(meal);
      }
    }

    return grouped;
  }
}
