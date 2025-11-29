import 'package:flutter/foundation.dart';
import '../api/api_client.dart';
import '../../config/api_config.dart';
import '../../models/meal.dart';
import '../../models/stats.dart';

class MealService {
  final ApiClient _apiClient = ApiClient();

  Future<List<Meal>> getByDate(String date) async {
    try {
      final response = await _apiClient.get('${ApiConfig.meals}/$date');
      final List<dynamic> data = response.data as List<dynamic>;
      return data.map((json) => Meal.fromJson(json as Map<String, dynamic>)).toList();
    } catch (e) {
      rethrow;
    }
  }

  Future<Meal> create(Meal meal) async {
    try {
      // MealRequestDto не содержит id и date (если не указан)
      final requestData = meal.toJson();
      final response = await _apiClient.post(
        ApiConfig.meals,
        data: requestData,
      );
      return Meal.fromJson(response.data as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  Future<Meal> createWithDate(String date, Map<String, dynamic> data) async {
    try {
      // MealRequestDto: name, weight, calories, proteins, fats, carbohydrates, mealType
      // date передается в пути, не в теле
      final response = await _apiClient.post(
        '${ApiConfig.meals}/$date',
        data: data,
      );
      return Meal.fromJson(response.data as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  Future<Meal> update(String id, Meal meal) async {
    try {
      final requestData = meal.toJson();
      debugPrint('🔄 MealService.update: id=$id, data=$requestData');
      final response = await _apiClient.put(
        '${ApiConfig.meals}/$id',
        data: requestData,
      );
      final updatedMeal = Meal.fromJson(response.data as Map<String, dynamic>);
      debugPrint('✅ MealService.update: Successfully updated meal ${updatedMeal.id}');
      return updatedMeal;
    } catch (e) {
      debugPrint('❌ MealService.update: Error updating meal $id: $e');
      rethrow;
    }
  }

  Future<void> delete(String id) async {
    try {
      await _apiClient.delete('${ApiConfig.meals}/$id');
    } catch (e) {
      rethrow;
    }
  }

  Future<NutritionStats> getStatsByDate(String date) async {
    try {
      // Backend endpoint: GET /api/meals/calories/{date}/pfc
      final response = await _apiClient.get('${ApiConfig.mealsStatsPfc}/$date/pfc');
      return NutritionStats.fromJson(response.data as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }
}

