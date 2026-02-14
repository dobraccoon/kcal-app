import '../database/database_helper.dart';
import '../../models/meal.dart';
import '../../models/stats.dart';

class LocalMealService {
  final DatabaseHelper _dbHelper = DatabaseHelper.instance;

  // Получить все приемы пищи за дату
  Future<List<Meal>> getByDate(String date) async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'meals',
      where: 'date = ?',
      whereArgs: [date],
      orderBy: 'created_at DESC',
    );
    return List.generate(maps.length, (i) => Meal.fromMap(maps[i]));
  }

  // Создать прием пищи
  Future<Meal> create(Meal meal) async {
    final db = await _dbHelper.database;
    final mealMap = meal.toMap();
    mealMap.remove('id'); // Убираем id для автоинкремента
    final id = await db.insert('meals', mealMap);
    return meal.copyWith(id: id);
  }

  // Создать прием пищи с указанной датой
  Future<Meal> createWithDate(String date, Map<String, dynamic> data) async {
    final meal = Meal(
      name: data['name'] as String,
      mealType: data['mealType'] as String,
      weight: data['weight'] as int,
      calories: data['calories'] as int,
      proteins: data['proteins'] as int,
      fats: data['fats'] as int,
      carbohydrates: data['carbohydrates'] as int,
      date: date,
    );
    return await create(meal);
  }

  // Обновить прием пищи
  Future<Meal> update(int id, Meal meal) async {
    final db = await _dbHelper.database;
    final mealMap = meal.toMap();
    mealMap.remove('id'); // Убираем id из данных для обновления
    mealMap.remove('created_at'); // Не обновляем created_at
    await db.update(
      'meals',
      mealMap,
      where: 'id = ?',
      whereArgs: [id],
    );
    return meal.copyWith(id: id);
  }

  // Удалить прием пищи
  Future<void> delete(int id) async {
    final db = await _dbHelper.database;
    await db.delete(
      'meals',
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // Получить статистику за дату
  Future<NutritionStats> getStatsByDate(String date) async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> result = await db.rawQuery('''
      SELECT 
        COALESCE(SUM(calories), 0) as caloriesSum,
        COALESCE(SUM(proteins), 0) as proteinsSum,
        COALESCE(SUM(fats), 0) as fatsSum,
        COALESCE(SUM(carbohydrates), 0) as carbohydratesSum
      FROM meals
      WHERE date = ?
    ''', [date]);

    if (result.isEmpty) {
      return NutritionStats(
        calories: 0,
        proteins: 0,
        fats: 0,
        carbohydrates: 0,
        date: date,
      );
    }

    final row = result.first;
    return NutritionStats(
      calories: row['caloriesSum'] as int? ?? 0,
      proteins: row['proteinsSum'] as int? ?? 0,
      fats: row['fatsSum'] as int? ?? 0,
      carbohydrates: row['carbohydratesSum'] as int? ?? 0,
      date: date,
    );
  }

  // Get all meals from database (for export)
  Future<List<Meal>> getAllMeals() async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'meals',
      orderBy: 'date DESC, created_at DESC',
    );
    return List.generate(maps.length, (i) => Meal.fromMap(maps[i]));
  }

  // Get meals within a date range (for export)
  Future<List<Meal>> getMealsByDateRange(String startDate, String endDate) async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'meals',
      where: 'date >= ? AND date <= ?',
      whereArgs: [startDate, endDate],
      orderBy: 'date ASC, created_at DESC',
    );
    return List.generate(maps.length, (i) => Meal.fromMap(maps[i]));
  }

  // Check if a duplicate meal exists (for import)
  Future<bool> checkDuplicateMeal(Meal meal) async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> result = await db.query(
      'meals',
      where: 'name = ? AND meal_type = ? AND weight = ? AND date = ?',
      whereArgs: [meal.name, meal.mealType, meal.weight, meal.date],
      limit: 1,
    );
    return result.isNotEmpty;
  }

  // Bulk insert meals (for import)
  Future<int> bulkInsert(List<Meal> meals) async {
    final db = await _dbHelper.database;
    final batch = db.batch();
    
    for (final meal in meals) {
      final mealMap = meal.toMap();
      mealMap.remove('id'); // Remove ID for auto-increment
      batch.insert('meals', mealMap);
    }
    
    final results = await batch.commit();
    return results.length;
  }
}

