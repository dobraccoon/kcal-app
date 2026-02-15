import 'dish_ingredient.dart';

/// Represents a dish (recipe) created from multiple products
/// Nutrition is automatically calculated per 100g based on ingredients
class Dish {
  final int? id;
  final String name;
  final String? description;
  final int totalWeight; // Sum of all ingredient weights
  final int caloriesPer100g;
  final int proteinsPer100g;
  final int fatsPer100g;
  final int carbohydratesPer100g;
  final int createdAt;

  // Ingredients list (loaded separately)
  List<DishIngredient>? ingredients;

  Dish({
    this.id,
    required this.name,
    this.description,
    required this.totalWeight,
    required this.caloriesPer100g,
    required this.proteinsPer100g,
    required this.fatsPer100g,
    required this.carbohydratesPer100g,
    required this.createdAt,
    this.ingredients,
  });

  /// Calculate nutrition for a specific weight of this dish
  /// Same interface as Product for consistency
  Map<String, int> calculateForWeight(int grams) {
    return {
      'calories': (caloriesPer100g * grams / 100).round(),
      'proteins': (proteinsPer100g * grams / 100).round(),
      'fats': (fatsPer100g * grams / 100).round(),
      'carbohydrates': (carbohydratesPer100g * grams / 100).round(),
    };
  }

  /// Calculate nutrition per 100g from a list of ingredients
  /// This is the core business logic for dish nutrition
  static Map<String, int> calculateNutritionPer100g(
    List<DishIngredient> ingredients,
  ) {
    if (ingredients.isEmpty) {
      return {
        'totalWeight': 0,
        'caloriesPer100g': 0,
        'proteinsPer100g': 0,
        'fatsPer100g': 0,
        'carbohydratesPer100g': 0,
      };
    }

    int totalWeight = 0;
    int totalCalories = 0;
    int totalProteins = 0;
    int totalFats = 0;
    int totalCarbohydrates = 0;

    // Sum nutrition from all ingredients
    for (final ingredient in ingredients) {
      totalWeight += ingredient.weight;
      final nutrition = ingredient.calculateNutrition();
      totalCalories += nutrition['calories']!;
      totalProteins += nutrition['proteins']!;
      totalFats += nutrition['fats']!;
      totalCarbohydrates += nutrition['carbohydrates']!;
    }

    // Normalize to per 100g
    return {
      'totalWeight': totalWeight,
      'caloriesPer100g': totalWeight > 0 
          ? (totalCalories * 100 / totalWeight).round() 
          : 0,
      'proteinsPer100g': totalWeight > 0 
          ? (totalProteins * 100 / totalWeight).round() 
          : 0,
      'fatsPer100g': totalWeight > 0 
          ? (totalFats * 100 / totalWeight).round() 
          : 0,
      'carbohydratesPer100g': totalWeight > 0 
          ? (totalCarbohydrates * 100 / totalWeight).round() 
          : 0,
    };
  }

  /// Convert to database map
  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'total_weight': totalWeight,
      'calories_per_100g': caloriesPer100g,
      'proteins_per_100g': proteinsPer100g,
      'fats_per_100g': fatsPer100g,
      'carbohydrates_per_100g': carbohydratesPer100g,
      'created_at': createdAt,
    };
  }

  /// Create from database map
  factory Dish.fromMap(Map<String, dynamic> map) {
    return Dish(
      id: map['id'] as int?,
      name: map['name'] as String,
      description: map['description'] as String?,
      totalWeight: map['total_weight'] as int,
      caloriesPer100g: map['calories_per_100g'] as int,
      proteinsPer100g: map['proteins_per_100g'] as int,
      fatsPer100g: map['fats_per_100g'] as int,
      carbohydratesPer100g: map['carbohydrates_per_100g'] as int,
      createdAt: map['created_at'] as int,
    );
  }

  Dish copyWith({
    int? id,
    String? name,
    String? description,
    int? totalWeight,
    int? caloriesPer100g,
    int? proteinsPer100g,
    int? fatsPer100g,
    int? carbohydratesPer100g,
    int? createdAt,
    List<DishIngredient>? ingredients,
  }) {
    return Dish(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      totalWeight: totalWeight ?? this.totalWeight,
      caloriesPer100g: caloriesPer100g ?? this.caloriesPer100g,
      proteinsPer100g: proteinsPer100g ?? this.proteinsPer100g,
      fatsPer100g: fatsPer100g ?? this.fatsPer100g,
      carbohydratesPer100g: carbohydratesPer100g ?? this.carbohydratesPer100g,
      createdAt: createdAt ?? this.createdAt,
      ingredients: ingredients ?? this.ingredients,
    );
  }
}
