class Product {
  final String id; // UUID из backend
  final String name;
  final int weight; // вес в граммах (обычно 100г)
  final int calories; // Integer из backend
  final int proteins; // Integer из backend
  final int fats; // Integer из backend
  final int carbohydrates; // Integer из backend

  Product({
    required this.id,
    required this.name,
    required this.weight,
    required this.calories,
    required this.proteins,
    required this.fats,
    required this.carbohydrates,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id']?.toString() ?? '',
      name: json['name'] as String,
      weight: json['weight'] as int,
      calories: json['calories'] as int,
      proteins: json['proteins'] as int,
      fats: json['fats'] as int,
      carbohydrates: json['carbohydrates'] as int,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'weight': weight,
      'calories': calories,
      'proteins': proteins,
      'fats': fats,
      'carbohydrates': carbohydrates,
    };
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

