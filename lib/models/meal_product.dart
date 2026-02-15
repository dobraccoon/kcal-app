class MealProduct {
  final int? id;
  final int mealId;
  final int? productId; // Nullable if it's a dish
  final int? dishId;    // Nullable if it's a product
  final int weight; // Weight in grams for this product/dish in the meal
  
  // Denormalized fields from Product or Dish (loaded via JOIN)
  final String? name; // Unified name field
  final int? baseCalories; // per 100g
  final int? baseProteins; // per 100g
  final int? baseFats; // per 100g
  final int? baseCarbs; // per 100g

  bool get isDish => dishId != null;

  MealProduct({
    this.id,
    required this.mealId,
    this.productId,
    this.dishId,
    required this.weight,
    this.name,
    this.baseCalories,
    this.baseProteins,
    this.baseFats,
    this.baseCarbs,
  }) : assert(productId != null || dishId != null, 'Either productId or dishId must be provided');

  // Calculate nutrition values for the actual weight
  int get calories => baseCalories != null ? (baseCalories! * weight / 100).round() : 0;
  int get proteins => baseProteins != null ? (baseProteins! * weight / 100).round() : 0;
  int get fats => baseFats != null ? (baseFats! * weight / 100).round() : 0;
  int get carbohydrates => baseCarbs != null ? (baseCarbs! * weight / 100).round() : 0;

  // Create from database map
  factory MealProduct.fromMap(Map<String, dynamic> map) {
    return MealProduct(
      id: map['id'] as int?,
      mealId: map['meal_id'] as int,
      productId: map['product_id'] as int?,
      dishId: map['dish_id'] as int?,
      weight: map['weight'] as int,
      name: map['product_name'] as String?, // Aliased in query to handle both tables
      baseCalories: map['base_calories'] as int?,
      baseProteins: map['base_proteins'] as int?,
      baseFats: map['base_fats'] as int?,
      baseCarbs: map['base_carbs'] as int?,
    );
  }

  // Convert to database map
  Map<String, dynamic> toMap() {
    return {
      if (id != null) 'id': id,
      'meal_id': mealId,
      'product_id': productId,
      'dish_id': dishId,
      'weight': weight,
    };
  }

  MealProduct copyWith({
    int? id,
    int? mealId,
    int? productId,
    int? dishId,
    int? weight,
    String? name,
    int? baseCalories,
    int? baseProteins,
    int? baseFats,
    int? baseCarbs,
  }) {
    return MealProduct(
      id: id ?? this.id,
      mealId: mealId ?? this.mealId,
      productId: productId ?? this.productId,
      dishId: dishId ?? this.dishId,
      weight: weight ?? this.weight,
      name: name ?? this.name,
      baseCalories: baseCalories ?? this.baseCalories,
      baseProteins: baseProteins ?? this.baseProteins,
      baseFats: baseFats ?? this.baseFats,
      baseCarbs: baseCarbs ?? this.baseCarbs,
    );
  }
}
