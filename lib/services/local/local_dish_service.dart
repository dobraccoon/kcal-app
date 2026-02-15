import 'package:flutter/foundation.dart';
import '../../models/dish.dart';
import '../../models/dish_ingredient.dart';
import '../../models/product.dart';
import '../database/database_helper.dart';

/// Service for managing dishes (recipes made from products)
class LocalDishService {
  final DatabaseHelper _dbHelper = DatabaseHelper.instance;

  /// Create a new dish with ingredients
  /// Automatically calculates nutrition per 100g
  Future<int> createDish({
    required String name,
    String? description,
    required List<Map<String, dynamic>> ingredients, // [{productId: int, weight: int}]
  }) async {
    if (ingredients.isEmpty) {
      throw ArgumentError('Dish must have at least one ingredient');
    }

    debugPrint('📝 Creating dish: $name with ${ingredients.length} ingredients');

    final db = await _dbHelper.database;

    // Load all ingredients with product data for nutrition calculation
    final List<DishIngredient> ingredientsList = [];
    for (final ing in ingredients) {
      final productId = ing['productId'] as int;
      final weight = ing['weight'] as int;

      if (weight <= 0) {
        throw ArgumentError('Ingredient weight must be greater than 0');
      }

      // Load product
      final productData = await db.query(
        'products',
        where: 'id = ?',
        whereArgs: [productId],
      );

      if (productData.isEmpty) {
        throw ArgumentError('Product with id $productId not found');
      }

      final product = Product.fromMap(productData.first);
      ingredientsList.add(DishIngredient(
        dishId: 0, // Temporary, will be set after dish creation
        productId: productId,
        weight: weight,
        product: product,
      ));
    }

    // Calculate nutrition per 100g
    final nutrition = Dish.calculateNutritionPer100g(ingredientsList);

    // Create dish
    int dishId;
    try {
      dishId = await db.insert(
        'dishes',
        {
          'name': name,
          'description': description,
          'total_weight': nutrition['totalWeight'],
          'calories_per_100g': nutrition['caloriesPer100g'],
          'proteins_per_100g': nutrition['proteinsPer100g'],
          'fats_per_100g': nutrition['fatsPer100g'],
          'carbohydrates_per_100g': nutrition['carbohydratesPer100g'],
          'created_at': DateTime.now().millisecondsSinceEpoch,
        },
      );
    } catch (e) {
      if (e.toString().contains('UNIQUE constraint failed')) {
        throw Exception('Блюдо с таким названием уже существует');
      }
      rethrow;
    }

    // Insert ingredients
    for (final ingredient in ingredients) {
      await db.insert(
        'dish_ingredients',
        {
          'dish_id': dishId,
          'product_id': ingredient['productId'],
          'weight': ingredient['weight'],
        },
      );
    }

    debugPrint('✅ Dish created with id: $dishId');
    return dishId;
  }

  /// Update an existing dish
  /// Recalculates nutrition based on new ingredients
  Future<void> updateDish({
    required int dishId,
    required String name,
    String? description,
    required List<Map<String, dynamic>> ingredients,
  }) async {
    if (ingredients.isEmpty) {
      throw ArgumentError('Dish must have at least one ingredient');
    }

    debugPrint('📝 Updating dish: $dishId');

    final db = await _dbHelper.database;

    // Calculate new nutrition
    final List<DishIngredient> ingredientsList = [];
    for (final ing in ingredients) {
      final productId = ing['productId'] as int;
      final weight = ing['weight'] as int;

      if (weight <= 0) {
        throw ArgumentError('Ingredient weight must be greater than 0');
      }

      final productData = await db.query(
        'products',
        where: 'id = ?',
        whereArgs: [productId],
      );

      if (productData.isEmpty) {
        throw ArgumentError('Product with id $productId not found');
      }

      final product = Product.fromMap(productData.first);
      ingredientsList.add(DishIngredient(
        dishId: dishId,
        productId: productId,
        weight: weight,
        product: product,
      ));
    }

    final nutrition = Dish.calculateNutritionPer100g(ingredientsList);

    // Update dish
    try {
      await db.update(
        'dishes',
        {
          'name': name,
          'description': description,
          'total_weight': nutrition['totalWeight'],
          'calories_per_100g': nutrition['caloriesPer100g'],
          'proteins_per_100g': nutrition['proteinsPer100g'],
          'fats_per_100g': nutrition['fatsPer100g'],
          'carbohydrates_per_100g': nutrition['carbohydratesPer100g'],
        },
        where: 'id = ?',
        whereArgs: [dishId],
      );
    } catch (e) {
      if (e.toString().contains('UNIQUE constraint failed')) {
        throw Exception('Блюдо с таким названием уже существует');
      }
      rethrow;
    }

    // Delete old ingredients
    await db.delete(
      'dish_ingredients',
      where: 'dish_id = ?',
      whereArgs: [dishId],
    );

    // Insert new ingredients
    for (final ingredient in ingredients) {
      await db.insert(
        'dish_ingredients',
        {
          'dish_id': dishId,
          'product_id': ingredient['productId'],
          'weight': ingredient['weight'],
        },
      );
    }

    debugPrint('✅ Dish updated');
  }

  /// Delete a dish and all its ingredients (cascade)
  Future<void> deleteDish(int dishId) async {
    debugPrint('🗑️ Deleting dish: $dishId');
    final db = await _dbHelper.database;

    await db.delete(
      'dishes',
      where: 'id = ?',
      whereArgs: [dishId],
    );

    // Ingredients are automatically deleted by CASCADE
    debugPrint('✅ Dish deleted');
  }

  /// Get a dish by ID with all ingredients loaded
  Future<Dish?> getDishById(int id) async {
    final db = await _dbHelper.database;

    final dishData = await db.query(
      'dishes',
      where: 'id = ?',
      whereArgs: [id],
    );

    if (dishData.isEmpty) {
      return null;
    }

    final dish = Dish.fromMap(dishData.first);

    // Load ingredients
    final ingredientsData = await db.rawQuery('''
      SELECT di.*, p.name as product_name, p.calories, p.proteins, p.fats, p.carbohydrates, p.weight
      FROM dish_ingredients di
      JOIN products p ON di.product_id = p.id
      WHERE di.dish_id = ?
    ''', [id]);

    dish.ingredients = ingredientsData.map((row) {
      final ingredient = DishIngredient.fromMap(row);
      ingredient.product = Product(
        id: row['product_id'] as int,
        name: row['product_name'] as String,
        weight: row['weight'] as int,
        calories: row['calories'] as int,
        proteins: row['proteins'] as int,
        fats: row['fats'] as int,
        carbohydrates: row['carbohydrates'] as int,
      );
      return ingredient;
    }).toList();

    return dish;
  }

  /// Get all dishes
  Future<List<Dish>> getAllDishes() async {
    final db = await _dbHelper.database;

    final dishesData = await db.query('dishes', orderBy: 'name ASC');

    return dishesData.map((data) => Dish.fromMap(data)).toList();
  }

  /// Search dishes by name
  Future<List<Dish>> searchDishes(String query) async {
    final db = await _dbHelper.database;

    final dishesData = await db.query(
      'dishes',
      where: 'name LIKE ?',
      whereArgs: ['%$query%'],
      orderBy: 'name ASC',
    );

    return dishesData.map((data) => Dish.fromMap(data)).toList();
  }
}
