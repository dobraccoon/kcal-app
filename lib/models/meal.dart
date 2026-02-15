import 'meal_product.dart';

class Meal {
  final int? id;
  final String mealType; // Breakfast, Lunch, Dinner, Snack
  final String date; // YYYY-MM-DD
  final int createdAt;
  
  // Products in this meal (loaded separately via JOIN)
  final List<MealProduct>? products;

  Meal({
    this.id,
    required this.mealType,
    required this.date,
    required this.createdAt,
    this.products,
  });

  // Calculated nutrition values (sum of all products)
  int get totalCalories => products?.fold<int>(0, (sum, p) => sum + p.calories) ?? 0;
  int get totalProteins => products?.fold<int>(0, (sum, p) => sum + p.proteins) ?? 0;
  int get totalFats => products?.fold<int>(0, (sum, p) => sum + p.fats) ?? 0;
  int get totalCarbohydrates => products?.fold<int>(0, (sum, p) => sum + p.carbohydrates) ?? 0;
  int get totalWeight => products?.fold<int>(0, (sum, p) => sum + p.weight) ?? 0;

  // Create from database map
  factory Meal.fromMap(Map<String, dynamic> map, {List<MealProduct>? products}) {
    return Meal(
      id: map['id'] as int?,
      mealType: map['meal_type'] as String,
      date: map['date'] as String,
      createdAt: map['created_at'] as int,
      products: products,
    );
  }

  // Convert to database map
  Map<String, dynamic> toMap() {
    return {
      if (id != null) 'id': id,
      'meal_type': mealType,
      'date': date,
      'created_at': createdAt,
    };
  }

  // Copy with new values
  Meal copyWith({
    int? id,
    String? mealType,
    String? date,
    int? createdAt,
    List<MealProduct>? products,
  }) {
    return Meal(
      id: id ?? this.id,
      mealType: mealType ?? this.mealType,
      date: date ?? this.date,
      createdAt: createdAt ?? this.createdAt,
      products: products ?? this.products,
    );
  }

  // Convert to CSV rows (one row per product)
  List<List<String>> toCsvRows() {
    if (products == null || products!.isEmpty) {
      return [];
    }
    
    return products!.map((product) {
      return [
        id?.toString() ?? '',
        mealType,
        date,
        (product.productId ?? product.dishId).toString(),
        product.name ?? '',
        product.weight.toString(),
        product.calories.toString(),
        product.proteins.toString(),
        product.fats.toString(),
        product.carbohydrates.toString(),
      ];
    }).toList();
  }
}
