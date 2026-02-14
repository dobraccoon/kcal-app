class AppConstants {
  // Storage keys
  static const String tokenKey = 'auth_token';
  static const String userIdKey = 'user_id';
  static const String usernameKey = 'username';
  static const String calorieLimitKey = 'daily_calorie_limit';
  
  // Macro targets keys
  static const String weightKgKey = 'weight_kg';
  static const String proteinPerKgKey = 'protein_per_kg';
  static const String fatPerKgKey = 'fat_per_kg';
  static const String carbsPerKgKey = 'carbs_per_kg';
  
  // Validation ranges for macro targets
  static const double minWeightKg = 30.0;
  static const double maxWeightKg = 250.0;
  static const double minPerKg = 0.0;
  static const double maxPerKg = 10.0;
  
  // Meal types
  static const List<String> mealTypes = [
    'Завтрак',
    'Обед',
    'Ужин',
    'Перекус',
  ];
  
  // Colors
  static const int primaryColor = 0xFF4CAF50; // Green
  static const int secondaryColor = 0xFFFF9800; // Orange
  static const int backgroundColor = 0xFFF5F5F5; // Light gray
  static const int textColor = 0xFF212121; // Dark gray
  static const int errorColor = 0xFFF44336; // Red
}

