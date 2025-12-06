class Meal {
  final int? id; // Локальный ID из БД (null при создании нового)
  final String name;
  final String mealType; // Завтрак, Обед, Ужин, Перекус
  final int weight; // вес в граммах
  final int calories;
  final int proteins;
  final int fats;
  final int carbohydrates;
  final String date; // YYYY-MM-DD

  Meal({
    this.id,
    required this.name,
    required this.mealType,
    required this.weight,
    required this.calories,
    required this.proteins,
    required this.fats,
    required this.carbohydrates,
    required this.date,
  });

  // Создание из JSON (для совместимости с API, если нужно)
  factory Meal.fromJson(Map<String, dynamic> json) {
    final dateValue = json['date'];
    final dateString = dateValue is String 
        ? dateValue 
        : (dateValue?.toString() ?? DateTime.now().toIso8601String().split('T')[0]);
    
    return Meal(
      id: json['id'] is int ? json['id'] : (json['id'] != null ? int.tryParse(json['id'].toString()) : null),
      name: json['name'] as String,
      mealType: json['mealType'] as String? ?? json['meal_type'] as String,
      weight: json['weight'] as int,
      calories: json['calories'] as int,
      proteins: json['proteins'] as int,
      fats: json['fats'] as int,
      carbohydrates: json['carbohydrates'] as int,
      date: dateString,
    );
  }

  // Создание из строки БД
  factory Meal.fromMap(Map<String, dynamic> map) {
    return Meal(
      id: map['id'] as int?,
      name: map['name'] as String,
      mealType: map['meal_type'] as String,
      weight: map['weight'] as int,
      calories: map['calories'] as int,
      proteins: map['proteins'] as int,
      fats: map['fats'] as int,
      carbohydrates: map['carbohydrates'] as int,
      date: map['date'] as String,
    );
  }

  // Преобразование в JSON (для API совместимости)
  Map<String, dynamic> toJson() {
    return {
      if (id != null) 'id': id,
      'name': name,
      'mealType': mealType,
      'weight': weight,
      'calories': calories,
      'proteins': proteins,
      'fats': fats,
      'carbohydrates': carbohydrates,
      'date': date,
    };
  }

  // Преобразование в Map для БД
  Map<String, dynamic> toMap() {
    return {
      if (id != null) 'id': id,
      'name': name,
      'meal_type': mealType,
      'weight': weight,
      'calories': calories,
      'proteins': proteins,
      'fats': fats,
      'carbohydrates': carbohydrates,
      'date': date,
      'created_at': DateTime.now().millisecondsSinceEpoch,
    };
  }

  // Копирование с изменением полей
  Meal copyWith({
    int? id,
    String? name,
    String? mealType,
    int? weight,
    int? calories,
    int? proteins,
    int? fats,
    int? carbohydrates,
    String? date,
  }) {
    return Meal(
      id: id ?? this.id,
      name: name ?? this.name,
      mealType: mealType ?? this.mealType,
      weight: weight ?? this.weight,
      calories: calories ?? this.calories,
      proteins: proteins ?? this.proteins,
      fats: fats ?? this.fats,
      carbohydrates: carbohydrates ?? this.carbohydrates,
      date: date ?? this.date,
    );
  }
}

