import '../../models/product.dart';

/// Represents an ingredient in a dish
/// Links a dish to a product with a specific weight
class DishIngredient {
  final int? id;
  final int dishId;
  final int productId;
  final int weight; // Weight in grams

  // Denormalized product info for display (not stored in DB)
  Product? product;

  DishIngredient({
    this.id,
    required this.dishId,
    required this.productId,
    required this.weight,
    this.product,
  });

  /// Convert to database map
  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'dish_id': dishId,
      'product_id': productId,
      'weight': weight,
    };
  }

  /// Create from database map
  factory DishIngredient.fromMap(Map<String, dynamic> map) {
    return DishIngredient(
      id: map['id'] as int?,
      dishId: map['dish_id'] as int,
      productId: map['product_id'] as int,
      weight: map['weight'] as int,
    );
  }

  /// Calculate nutrition for this ingredient based on product
  Map<String, int> calculateNutrition() {
    if (product == null) {
      return {
        'calories': 0,
        'proteins': 0,
        'fats': 0,
        'carbohydrates': 0,
      };
    }

    // Product nutrition is per 100g, calculate for actual weight
    return {
      'calories': (product!.calories * weight / 100).round(),
      'proteins': (product!.proteins * weight / 100).round(),
      'fats': (product!.fats * weight / 100).round(),
      'carbohydrates': (product!.carbohydrates * weight / 100).round(),
    };
  }

  DishIngredient copyWith({
    int? id,
    int? dishId,
    int? productId,
    int? weight,
    Product? product,
  }) {
    return DishIngredient(
      id: id ?? this.id,
      dishId: dishId ?? this.dishId,
      productId: productId ?? this.productId,
      weight: weight ?? this.weight,
      product: product ?? this.product,
    );
  }
}
