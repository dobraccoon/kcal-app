class Meal {
  final String id; // UUID из backend
  final String name;
  final String mealType; // Завтрак, Обед, Ужин, Перекус
  final int weight; // вес в граммах
  final int calories; // Integer из backend
  final int proteins; // Integer из backend
  final int fats; // Integer из backend
  final int carbohydrates; // Integer из backend
  final String date; // YYYY-MM-DD

  Meal({
    required this.id,
    required this.name,
    required this.mealType,
    required this.weight,
    required this.calories,
    required this.proteins,
    required this.fats,
    required this.carbohydrates,
    required this.date,
  });

  factory Meal.fromJson(Map<String, dynamic> json) {
    // Backend возвращает LocalDate как строку в формате YYYY-MM-DD
    final dateValue = json['date'];
    final dateString = dateValue is String 
        ? dateValue 
        : (dateValue?.toString() ?? DateTime.now().toIso8601String().split('T')[0]);
    
    return Meal(
      id: json['id']?.toString() ?? '',
      name: json['name'] as String,
      mealType: json['mealType'] as String,
      weight: json['weight'] as int,
      calories: json['calories'] as int,
      proteins: json['proteins'] as int,
      fats: json['fats'] as int,
      carbohydrates: json['carbohydrates'] as int,
      date: dateString,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'mealType': mealType,
      'weight': weight,
      'calories': calories,
      'proteins': proteins,
      'fats': fats,
      'carbohydrates': carbohydrates,
    };
  }
}

