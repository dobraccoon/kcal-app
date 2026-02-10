class NutritionStats {
  final int calories; // caloriesSum из backend
  final int proteins; // proteinsSum из backend
  final int fats; // fatsSum из backend
  final int carbohydrates; // carbohydratesSum из backend
  final String? date; // опциональная дата

  NutritionStats({
    required this.calories,
    required this.proteins,
    required this.fats,
    required this.carbohydrates,
    this.date,
  });

  factory NutritionStats.fromJson(Map<String, dynamic> json) {
    // Backend возвращает CaloriesPfcResponseDto с полями:
    // caloriesSum, proteinsSum, carbohydratesSum, fatsSum, date
    return NutritionStats(
      calories: json['caloriesSum'] as int? ?? json['calories'] as int? ?? 0,
      proteins: json['proteinsSum'] as int? ?? json['proteins'] as int? ?? 0,
      fats: json['fatsSum'] as int? ?? json['fats'] as int? ?? 0,
      carbohydrates: json['carbohydratesSum'] as int? ?? json['carbohydrates'] as int? ?? 0,
      date: json['date']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'caloriesSum': calories,
      'proteinsSum': proteins,
      'fatsSum': fats,
      'carbohydratesSum': carbohydrates,
      if (date != null) 'date': date,
    };
  }

  NutritionStats operator +(NutritionStats other) {
    return NutritionStats(
      calories: calories + other.calories,
      proteins: proteins + other.proteins,
      fats: fats + other.fats,
      carbohydrates: carbohydrates + other.carbohydrates,
      date: date ?? other.date,
    );
  }
}

