class Product {
  final int? id; // Локальный ID из БД (null при создании нового)
  final String name;
  final int weight; // вес в граммах (обычно 100г)
  final int calories;
  final int proteins;
  final int fats;
  final int carbohydrates;

  Product({
    this.id,
    required this.name,
    required this.weight,
    required this.calories,
    required this.proteins,
    required this.fats,
    required this.carbohydrates,
  });

  // Создание из JSON (для совместимости с API, если нужно)
  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] is int ? json['id'] : (json['id'] != null ? int.tryParse(json['id'].toString()) : null),
      name: json['name'] as String,
      weight: json['weight'] as int,
      calories: json['calories'] as int,
      proteins: json['proteins'] as int,
      fats: json['fats'] as int,
      carbohydrates: json['carbohydrates'] as int,
    );
  }

  // Создание из строки БД
  factory Product.fromMap(Map<String, dynamic> map) {
    return Product(
      id: map['id'] as int?,
      name: map['name'] as String,
      weight: map['weight'] as int,
      calories: map['calories'] as int,
      proteins: map['proteins'] as int,
      fats: map['fats'] as int,
      carbohydrates: map['carbohydrates'] as int,
    );
  }

  // Преобразование в JSON (для API совместимости)
  Map<String, dynamic> toJson() {
    return {
      if (id != null) 'id': id,
      'name': name,
      'weight': weight,
      'calories': calories,
      'proteins': proteins,
      'fats': fats,
      'carbohydrates': carbohydrates,
    };
  }

  // Преобразование в Map для БД
  Map<String, dynamic> toMap() {
    return {
      if (id != null) 'id': id,
      'name': name,
      'weight': weight,
      'calories': calories,
      'proteins': proteins,
      'fats': fats,
      'carbohydrates': carbohydrates,
      'created_at': DateTime.now().millisecondsSinceEpoch,
    };
  }

  // Копирование с изменением полей
  Product copyWith({
    int? id,
    String? name,
    int? weight,
    int? calories,
    int? proteins,
    int? fats,
    int? carbohydrates,
  }) {
    return Product(
      id: id ?? this.id,
      name: name ?? this.name,
      weight: weight ?? this.weight,
      calories: calories ?? this.calories,
      proteins: proteins ?? this.proteins,
      fats: fats ?? this.fats,
      carbohydrates: carbohydrates ?? this.carbohydrates,
    );
  }

  // Вычисляет калории и БЖУ для указанного веса
  Map<String, dynamic> calculateForWeight(int targetWeight) {
    final ratio = targetWeight / weight;
    return {
      'name': name,
      'weight': targetWeight,
      'calories': (calories * ratio).round(),
      'proteins': (proteins * ratio).round(),
      'fats': (fats * ratio).round(),
      'carbohydrates': (carbohydrates * ratio).round(),
    };
  }
}

