class MealProduct {
  final int? id;
  final int mealId;
  final int productId;
  final int weight; // Weight in grams for this product in the meal
  
  // Denormalized fields from Product (loaded via JOIN)
  final String? productName;
  final int? baseCalories; // per 100g
  final int? baseProteins; // per 100g
  final int? baseFats; // per 100g
  final int? baseCarbs; // per 100g

  MealProduct({
    this.id,
    required this.mealId,
    required this.productId,
    required this.weight,
    this.productName,
    this.baseCalories,
    this.baseProteins,
    this.baseFats,
    this.baseCarbs,
  });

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
      productId: map['product_id'] as int,
      weight: map['weight'] as int,
      productName: map['product_name'] as String?,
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
      'weight': weight,
    };
  }

  MealProduct copyWith({
    int? id,
    int? mealId,
    int? productId,
    int? weight,
    String? productName,
    int? baseCalories,
    int? baseProteins,
    int? baseFats,
    int? baseCarbs,
  }) {
    return MealProduct(
      id: id ?? this.id,
      mealId: mealId ?? this.mealId,
      productId: productId ?? this.productId,
      weight: weight ?? this.weight,
      productName: productName ?? this.productName,
      baseCalories: baseCalories ?? this.baseCalories,
      baseProteins: baseProteins ?? this.baseProteins,
      baseFats: baseFats ?? this.baseFats,
      baseCarbs: baseCarbs ?? this.baseCarbs,
    );
  }
}
