import 'package:flutter/material.dart';
import 'package:pull_to_refresh/pull_to_refresh.dart';
import '../../models/meal.dart';
import '../../models/stats.dart';
import '../../services/local/local_meal_service.dart';
import '../../services/storage/preferences_storage.dart';
import '../../utils/constants.dart';
import '../../widgets/common/meal_card.dart';
import '../../widgets/common/nutrition_card.dart';
import '../meals/add_meal_screen.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => DashboardScreenState();
}

class DashboardScreenState extends State<DashboardScreen> with WidgetsBindingObserver {
  final LocalMealService _mealService = LocalMealService();
  final RefreshController _refreshController = RefreshController(initialRefresh: false);

  NutritionStats? _stats;
  List<Meal> _meals = [];
  bool _isLoading = true;
  String? _error;
  int? _calorieLimit;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _loadData();
    _loadCalorieLimit();
  }


  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      // Обновляем лимит при возврате в приложение
      _loadCalorieLimit();
    }
  }

  Future<void> _loadCalorieLimit() async {
    try {
      final limit = await PreferencesStorage.getCalorieLimit();
      debugPrint('✅ Dashboard: Loaded calorie limit: $limit');
      setState(() {
        _calorieLimit = limit;
      });
    } catch (e) {
      debugPrint('❌ Dashboard: Error loading calorie limit: $e');
    }
  }

  // Публичный метод для обновления лимита извне
  void refreshCalorieLimit() {
    debugPrint('🔄 Dashboard: Refreshing calorie limit from external call');
    _loadCalorieLimit();
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final today = DateTime.now().toIso8601String().split('T')[0];
      
      // Загружаем статистику и список приемов пищи
      // Если статистика не загрузится, показываем нули
      NutritionStats? stats;
      List<Meal> meals = [];
      
      // Загружаем статистику и список приемов пищи
      stats = await _mealService.getStatsByDate(today);
      meals = await _mealService.getByDate(today);
      
      debugPrint('✅ Dashboard: Stats loaded - calories: ${stats.calories}, proteins: ${stats.proteins}, fats: ${stats.fats}, carbs: ${stats.carbohydrates}');
      debugPrint('✅ Dashboard: Meals loaded - count: ${meals.length}');

      setState(() {
        _stats = stats;
        _meals = meals;
        _isLoading = false;
      });
    } catch (e) {
      debugPrint('❌ Dashboard: Error loading data: $e');
      setState(() {
        _error = 'Ошибка загрузки данных: ${e.toString()}';
        _isLoading = false;
      });
    }
  }

  Future<void> _onRefresh() async {
    await _loadData();
    _refreshController.refreshCompleted();
  }

  Future<void> _editMeal(Meal meal) async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => AddMealScreen(meal: meal),
      ),
    );
    if (result == true) {
      await _loadData();
    }
  }

  Future<void> _deleteMeal(int mealId) async {
    try {
      await _mealService.delete(mealId);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Прием пищи удален')),
        );
        await _loadData();
      }
    } catch (e) {
      debugPrint('❌ Delete Meal: Error: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Ошибка удаления: ${e.toString()}'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _refreshController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('KCal App'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.error_outline, size: 64, color: Color(AppConstants.errorColor)),
                      const SizedBox(height: 16),
                      Text('Ошибка: $_error'),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: _loadData,
                        child: const Text('Повторить'),
                      ),
                    ],
                  ),
                )
              : SmartRefresher(
                  controller: _refreshController,
                  onRefresh: _onRefresh,
                  child: SingleChildScrollView(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        // Статистика
                        if (_stats != null) ...[
                          Padding(
                            padding: const EdgeInsets.all(16.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'Сегодня',
                                  style: TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                const SizedBox(height: 16),
                                // Калории с прогресс-баром
                                Card(
                                  elevation: 2,
                                  child: Padding(
                                    padding: const EdgeInsets.all(16.0),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Flexible(
                                              child: Row(
                                                mainAxisSize: MainAxisSize.min,
                                                children: const [
                                                  Icon(Icons.local_fire_department, color: Color(AppConstants.secondaryColor)),
                                                  SizedBox(width: 8),
                                                  Text(
                                                    'Калории',
                                                    style: TextStyle(fontSize: 14),
                                                    overflow: TextOverflow.ellipsis,
                                                  ),
                                                ],
                                              ),
                                            ),
                                            Flexible(
                                              child: Text(
                                                '${_stats!.calories.toStringAsFixed(0)} / ${_calorieLimit ?? "—"} ккал',
                                                style: const TextStyle(
                                                  fontSize: 18,
                                                  fontWeight: FontWeight.bold,
                                                  color: Color(AppConstants.secondaryColor),
                                                ),
                                                textAlign: TextAlign.end,
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                            ),
                                          ],
                                        ),
                                        if (_calorieLimit != null) ...[
                                          const SizedBox(height: 8),
                                          LinearProgressIndicator(
                                            value: (_stats!.calories / _calorieLimit!).clamp(0.0, 1.0),
                                            backgroundColor: Colors.grey[300],
                                            valueColor: AlwaysStoppedAnimation<Color>(
                                              _stats!.calories > _calorieLimit!
                                                  ? Color(AppConstants.errorColor)
                                                  : Color(AppConstants.primaryColor),
                                            ),
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 16),
                                // БЖУ
                                Row(
                                  children: [
                                    Expanded(
                                      child: NutritionCard(
                                        label: 'Белки',
                                        value: _stats!.proteins,
                                        unit: 'г',
                                        icon: Icons.fitness_center,
                                        color: Colors.blue,
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: NutritionCard(
                                        label: 'Жиры',
                                        value: _stats!.fats,
                                        unit: 'г',
                                        icon: Icons.water_drop,
                                        color: Colors.orange,
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: NutritionCard(
                                        label: 'Углеводы',
                                        value: _stats!.carbohydrates,
                                        unit: 'г',
                                        icon: Icons.grain,
                                        color: Colors.purple,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ],
                        // Список приемов пищи
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16.0),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Flexible(
                                child: Text(
                                  'Приемы пищи',
                                  style: TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.bold,
                                  ),
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                              Text(
                                '${_meals.length}',
                                style: const TextStyle(
                                  fontSize: 16,
                                  color: Color(AppConstants.textColor),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 8),
                        if (_meals.isEmpty)
                          const Padding(
                            padding: EdgeInsets.all(32.0),
                            child: Center(
                              child: Column(
                                children: [
                                  Icon(Icons.restaurant_menu, size: 64, color: Colors.grey),
                                  SizedBox(height: 16),
                                  Text(
                                    'Нет приемов пищи за сегодня',
                                    style: TextStyle(color: Colors.grey),
                                  ),
                                ],
                              ),
                            ),
                          )
                        else
                          ..._meals.map(
                            (meal) => MealCard(
                              meal: meal,
                              onDelete: () => _deleteMeal(meal.id!),
                              onEdit: () => _editMeal(meal),
                            ),
                          ),
                        const SizedBox(height: 80), // Отступ для FAB
                      ],
                    ),
                  ),
                ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(builder: (context) => const AddMealScreen()),
          );
          if (result == true) {
            await _loadData();
          }
        },
        icon: const Icon(Icons.add),
        label: const Text('Добавить прием пищи'),
        backgroundColor: Color(AppConstants.primaryColor),
      ),
    );
  }
}
