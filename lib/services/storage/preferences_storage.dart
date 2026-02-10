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
}

