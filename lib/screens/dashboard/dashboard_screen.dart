import 'dart:io';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:pull_to_refresh/pull_to_refresh.dart';
import '../../models/meal.dart';
import '../../models/stats.dart';
import '../../services/local/local_meal_service.dart';
import '../../services/local/csv_service.dart';
import '../../services/storage/preferences_storage.dart';
import '../../utils/constants.dart';
import '../../widgets/common/meal_card.dart';
import '../../widgets/common/nutrition_card.dart';
import '../meals/add_meal_screen.dart';
import '../profile/profile_screen.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => DashboardScreenState();
}

class DashboardScreenState extends State<DashboardScreen> with WidgetsBindingObserver {
  final LocalMealService _mealService = LocalMealService();
  final CsvService _csvService = CsvService();
  final RefreshController _refreshController = RefreshController(initialRefresh: false);

  NutritionStats? _stats;
  List<Meal> _meals = [];
  bool _isLoading = true;
  String? _error;
  int? _calorieLimit;
  
  // Macro targets
  double? _weightKg;
  double? _proteinPerKg;
  double? _fatPerKg;
  double? _carbsPerKg;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _loadData();
    _loadCalorieLimit();
    _loadMacroTargets();
  }


  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      // Обновляем лимит при возврате в приложение
      _loadCalorieLimit();
      _loadMacroTargets();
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

  Future<void> _loadMacroTargets() async {
    try {
      final weight = await PreferencesStorage.getWeightKg();
      final protein = await PreferencesStorage.getProteinPerKg();
      final fat = await PreferencesStorage.getFatPerKg();
      final carbs = await PreferencesStorage.getCarbsPerKg();
      
      debugPrint('✅ Dashboard: Loaded macro targets - weight: $weight, protein: $protein, fat: $fat, carbs: $carbs');
      
      setState(() {
        _weightKg = weight;
        _proteinPerKg = protein;
        _fatPerKg = fat;
        _carbsPerKg = carbs;
      });
    } catch (e) {
      debugPrint('❌ Dashboard: Error loading macro targets: $e');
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
    // TODO: Implement edit screen for multi-product meals
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Редактирование временно недоступно'),
        duration: Duration(seconds: 2),
      ),
    );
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

  // Export all meals to CSV
  Future<void> _exportAllMeals() async {
    try {
      final filePath = await _csvService.exportAllMeals();
      
      // On macOS/desktop, use save dialog; on mobile, use share sheet
      if (Platform.isMacOS || Platform.isWindows || Platform.isLinux) {
        final savedPath = await _csvService.saveExportedFileWithDialog(filePath);
        
        if (mounted) {
          if (savedPath != null) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('Meals exported to: ${savedPath.split('/').last}'),
                backgroundColor: Color(AppConstants.primaryColor),
              ),
            );
          } else {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Export cancelled'),
                backgroundColor: Colors.grey,
              ),
            );
          }
        }
      } else {
        await _csvService.shareExportedFile(filePath);
        
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Meals exported successfully'),
              backgroundColor: Color(AppConstants.primaryColor),
            ),
          );
        }
      }
    } catch (e) {
      debugPrint('❌ Export: Error exporting meals: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Export failed: ${e.toString()}'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
      }
    }
  }

  // Export meals by date range
  Future<void> _exportByDateRange() async {
    // Show date range picker dialog
    final now = DateTime.now();
    final firstDate = DateTime(2020, 1, 1);
    final lastDate = DateTime(2100, 12, 31);

    final dateRange = await showDateRangePicker(
      context: context,
      firstDate: firstDate,
      lastDate: lastDate,
      initialDateRange: DateTimeRange(
        start: DateTime(now.year, now.month, 1),
        end: now,
      ),
    );

    if (dateRange == null) return;

    try {
      final startDate = DateFormat('yyyy-MM-dd').format(dateRange.start);
      final endDate = DateFormat('yyyy-MM-dd').format(dateRange.end);
      
      final filePath = await _csvService.exportMealsByDateRange(startDate, endDate);
      
      // On macOS/desktop, use save dialog; on mobile, use share sheet
      if (Platform.isMacOS || Platform.isWindows || Platform.isLinux) {
        final savedPath = await _csvService.saveExportedFileWithDialog(filePath);
        
        if (mounted) {
          if (savedPath != null) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('Exported meals from $startDate to $endDate'),
                backgroundColor: Color(AppConstants.primaryColor),
              ),
            );
          } else {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Export cancelled'),
                backgroundColor: Colors.grey,
              ),
            );
          }
        }
      } else {
        await _csvService.shareExportedFile(filePath);
        
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Exported meals from $startDate to $endDate'),
              backgroundColor: Color(AppConstants.primaryColor),
            ),
          );
        }
      }
    } catch (e) {
      debugPrint('❌ Export: Error exporting meals by date range: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Export failed: ${e.toString()}'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
      }
    }
  }

  // Import meals from CSV
  Future<void> _importMeals() async {
    try {
      final result = await _csvService.importMealsFromCsv();
      
      if (!mounted) return;
      
      // Show import result dialog
      await showDialog(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('Import Results'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Total rows: ${result.totalRows}'),
                const SizedBox(height: 8),
                Text(
                  'Imported: ${result.importedCount}',
                  style: const TextStyle(
                    color: Colors.green,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                if (result.hasDuplicates) ...[
                  const SizedBox(height: 8),
                  Text(
                    'Duplicates skipped: ${result.duplicates.length}',
                    style: const TextStyle(color: Colors.orange),
                  ),
                ],
                if (result.hasErrors) ...[
                  const SizedBox(height: 8),
                  Text(
                    'Errors: ${result.errors.length}',
                    style: const TextStyle(color: Colors.red),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Error details:',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  ...result.errors.take(5).map(
                    (error) => Padding(
                      padding: const EdgeInsets.only(left: 8, top: 4),
                      child: Text(
                        '• $error',
                        style: const TextStyle(fontSize: 12),
                      ),
                    ),
                  ),
                  if (result.errors.length > 5)
                    Padding(
                      padding: const EdgeInsets.only(left: 8, top: 4),
                      child: Text(
                        '... and ${result.errors.length - 5} more',
                        style: const TextStyle(fontSize: 12, fontStyle: FontStyle.italic),
                      ),
                    ),
                ],
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('OK'),
            ),
          ],
        ),
      );
      
      // Reload data if any meals were imported
      if (result.importedCount > 0) {
        await _loadData();
      }
    } catch (e) {
      debugPrint('❌ Import: Error importing meals: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Import failed: ${e.toString()}'),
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
        actions: [
          PopupMenuButton<String>(
            icon: const Icon(Icons.more_vert),
            onSelected: (value) async {
              switch (value) {
                case 'export_all':
                  await _exportAllMeals();
                  break;
                case 'export_range':
                  await _exportByDateRange();
                  break;
                case 'import':
                  await _importMeals();
                  break;
                case 'profile':
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (context) => const ProfileScreen()),
                  );
                  break;
              }
            },
            itemBuilder: (context) => [
              const PopupMenuItem(
                value: 'export_all',
                child: Row(
                  children: [
                    Icon(Icons.upload_file, size: 20),
                    SizedBox(width: 12),
                    Text('Export All Meals'),
                  ],
                ),
              ),
              const PopupMenuItem(
                value: 'export_range',
                child: Row(
                  children: [
                    Icon(Icons.date_range, size: 20),
                    SizedBox(width: 12),
                    Text('Export Date Range'),
                  ],
                ),
              ),
              const PopupMenuDivider(),
              const PopupMenuItem(
                value: 'import',
                child: Row(
                  children: [
                    Icon(Icons.download, size: 20),
                    SizedBox(width: 12),
                    Text('Import Meals'),
                  ],
                ),
              ),
              const PopupMenuDivider(),
              const PopupMenuItem(
                value: 'profile',
                child: Row(
                  children: [
                    Icon(Icons.person, size: 20),
                    SizedBox(width: 12),
                    Text('Profile'),
                  ],
                ),
              ),
            ],
          ),
        ],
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
                                        target: _weightKg != null && _proteinPerKg != null
                                            ? (_weightKg! * _proteinPerKg!).round()
                                            : null,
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
                                        target: _weightKg != null && _fatPerKg != null
                                            ? (_weightKg! * _fatPerKg!).round()
                                            : null,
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
                                        target: _weightKg != null && _carbsPerKg != null
                                            ? (_weightKg! * _carbsPerKg!).round()
                                            : null,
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
      floatingActionButton: FloatingActionButton(
        onPressed: () async {
          final result = await Navigator.push(
            context,
            MaterialPageRoute(builder: (context) => const AddMealScreen()),
          );
          if (result == true) {
            await _loadData();
          }
        },
        backgroundColor: Color(AppConstants.primaryColor),
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}
