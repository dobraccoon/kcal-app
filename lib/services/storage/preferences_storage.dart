import 'package:shared_preferences/shared_preferences.dart';
import '../../utils/constants.dart';

class PreferencesStorage {
  // Calorie limit
  static Future<void> setCalorieLimit(int? limit) async {
    final prefs = await SharedPreferences.getInstance();
    if (limit != null) {
      await prefs.setInt(AppConstants.calorieLimitKey, limit);
    } else {
      await prefs.remove(AppConstants.calorieLimitKey);
    }
  }

  static Future<int?> getCalorieLimit() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(AppConstants.calorieLimitKey);
  }

  // Weight (kg)
  static Future<void> setWeightKg(double? weight) async {
    final prefs = await SharedPreferences.getInstance();
    if (weight != null) {
      await prefs.setDouble(AppConstants.weightKgKey, weight);
    } else {
      await prefs.remove(AppConstants.weightKgKey);
    }
  }

  static Future<double?> getWeightKg() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getDouble(AppConstants.weightKgKey);
  }

  // Protein per kg
  static Future<void> setProteinPerKg(double? value) async {
    final prefs = await SharedPreferences.getInstance();
    if (value != null) {
      await prefs.setDouble(AppConstants.proteinPerKgKey, value);
    } else {
      await prefs.remove(AppConstants.proteinPerKgKey);
    }
  }

  static Future<double?> getProteinPerKg() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getDouble(AppConstants.proteinPerKgKey);
  }

  // Fat per kg
  static Future<void> setFatPerKg(double? value) async {
    final prefs = await SharedPreferences.getInstance();
    if (value != null) {
      await prefs.setDouble(AppConstants.fatPerKgKey, value);
    } else {
      await prefs.remove(AppConstants.fatPerKgKey);
    }
  }

  static Future<double?> getFatPerKg() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getDouble(AppConstants.fatPerKgKey);
  }

  // Carbs per kg
  static Future<void> setCarbsPerKg(double? value) async {
    final prefs = await SharedPreferences.getInstance();
    if (value != null) {
      await prefs.setDouble(AppConstants.carbsPerKgKey, value);
    } else {
      await prefs.remove(AppConstants.carbsPerKgKey);
    }
  }

  static Future<double?> getCarbsPerKg() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getDouble(AppConstants.carbsPerKgKey);
  }
}

