import 'dart:io';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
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

class StatisticsScreen extends StatefulWidget {
  const StatisticsScreen({super.key});

  @override
  StatisticsScreenState createState() => StatisticsScreenState();
}

class StatisticsScreenState extends State<StatisticsScreen> {
  final LocalMealService _mealService = LocalMealService();
  final CsvService _csvService = CsvService();
  
  DateTime _selectedDate = DateTime.now();
  NutritionStats? _stats;
  List<Meal> _meals = [];
  bool _isLoading = false;
  bool _isMealsLoading = false;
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
    _loadCalorieLimit();
    _loadMacroTargets();
    _loadData();
  }

  // Публичный метод для обновления данных извне
  void refreshData() {
    debugPrint('🔄 Statistics: Refreshing data from external call');
    debugPrint('   Current date: ${_formatDate(_selectedDate)}');
    _loadData();
  }

  Future<void> _loadCalorieLimit() async {
    try {
      final limit = await PreferencesStorage.getCalorieLimit();
      setState(() {
        _calorieLimit = limit;
      });
    } catch (e) {
      debugPrint('❌ Statistics: Error loading calorie limit: $e');
    }
  }

  Future<void> _loadMacroTargets() async {
    try {
      final weight = await PreferencesStorage.getWeightKg();
      final protein = await PreferencesStorage.getProteinPerKg();
      final fat = await PreferencesStorage.getFatPerKg();
      final carbs = await PreferencesStorage.getCarbsPerKg();
      
      setState(() {
        _weightKg = weight;
        _proteinPerKg = protein;
        _fatPerKg = fat;
        _carbsPerKg = carbs;
      });
    } catch (e) {
      debugPrint('❌ Statistics: Error loading macro targets: $e');
    }
  }

  Future<void> _loadData() async {
    await Future.wait([_loadStats(), _loadMeals()]);
  }

  Future<void> _loadStats() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final dateStr = _formatDate(_selectedDate);
      debugPrint('📊 Statistics: Loading stats for date $dateStr');
      final stats = await _mealService.getStatsByDate(dateStr);
      debugPrint('✅ Statistics: Stats loaded - calories: ${stats.calories}, proteins: ${stats.proteins}, fats: ${stats.fats}, carbs: ${stats.carbohydrates}');
      setState(() {
        _stats = stats;
        _isLoading = false;
      });
    } catch (e) {
      debugPrint('❌ Statistics: Error loading stats: $e');
      setState(() {
        _stats = NutritionStats(
          calories: 0,
          proteins: 0,
          fats: 0,
          carbohydrates: 0,
          date: _formatDate(_selectedDate),
        );
        _isLoading = false;
      });
    }
  }

  Future<void> _loadMeals() async {
    setState(() {
      _isMealsLoading = true;
      _error = null;
    });

    try {
      final dateStr = _formatDate(_selectedDate);
      debugPrint('🍽️ Statistics: Loading meals for date $dateStr');
      final meals = await _mealService.getByDate(dateStr);
      debugPrint('✅ Statistics: Meals loaded - count: ${meals.length}');
      setState(() {
        _meals = meals;
        _isMealsLoading = false;
      });
    } catch (e) {
      debugPrint('❌ Statistics: Error loading meals: $e');
      setState(() {
        _meals = [];
        _isMealsLoading = false;
        _error = 'Ошибка при загрузке приемов пищи: ${e.toString()}';
      });
    }
  }

  String _formatDate(DateTime date) {
    return DateFormat('yyyy-MM-dd').format(date);
  }

  String _getWeekdayName(int weekday) {
    const weekdays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    return weekdays[weekday - 1];
  }

  bool _isToday() {
    final today = DateTime.now();
    return _selectedDate.year == today.year &&
        _selectedDate.month == today.month &&
        _selectedDate.day == today.day;
  }

  bool _canGoNext() {
    final nextDate = DateTime(_selectedDate.year, _selectedDate.month, _selectedDate.day + 1);
    final today = DateTime.now();
    return nextDate.isBefore(today) || nextDate.isAtSameMomentAs(DateTime(today.year, today.month, today.day));
  }

  void _handlePreviousDay() {
    setState(() {
      _selectedDate = DateTime(_selectedDate.year, _selectedDate.month, _selectedDate.day - 1);
    });
    _loadData();
  }

  void _handleNextDay() {
    if (_canGoNext()) {
      setState(() {
        _selectedDate = DateTime(_selectedDate.year, _selectedDate.month, _selectedDate.day + 1);
      });
      _loadData();
    }
  }

  void _handleToday() {
    setState(() {
      _selectedDate = DateTime.now();
    });
    _loadData();
  }

  Future<void> _handleDateChanged(DateTime? date) async {
    if (date != null) {
      final today = DateTime.now();
      // Не позволяем выбирать будущие даты
      if (date.isAfter(today)) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Нельзя выбрать будущую дату'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
        return;
      }
      setState(() {
        _selectedDate = date;
      });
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
      debugPrint('❌ Statistics: Error deleting meal: $e');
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

  Future<void> _editMeal(Meal meal) async {
    // TODO: Открыть экран редактирования
    // Пока используем существующий AddMealScreen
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

  Future<void> _addMeal() async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => AddMealScreen(date: _formatDate(_selectedDate)),
      ),
    );
    if (result == true) {
      await _loadData();
    }
  }

  // Export all meals to CSV
  Future<void> _exportAllMeals() async {
    try {
      final filePath = await _csvService.exportAllMeals();
      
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
      debugPrint('❌ Export: Error exporting all meals: $e');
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
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Статистика'),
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
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Селектор даты
            _buildDateSelector(),
            
            // Сообщения об ошибках
            if (_error != null)
              Padding(
                padding: const EdgeInsets.all(16.0),
                child: Container(
                  padding: const EdgeInsets.all(12.0),
                  decoration: BoxDecoration(
                    color: Color(AppConstants.errorColor).withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: Color(AppConstants.errorColor)),
                  ),
                  child: Text(
                    _error!,
                    style: const TextStyle(color: Color(AppConstants.errorColor)),
                  ),
                ),
              ),

            // Статистика
            if (_isLoading)
              const Padding(
                padding: EdgeInsets.all(32.0),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_stats != null)
              _buildStatsSection(),

            // Список приемов пищи
            _buildMealsSection(),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _addMeal,
        backgroundColor: Color(AppConstants.primaryColor),
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }

  Widget _buildDateSelector() {
    // Используем простой формат без локализации, чтобы избежать ошибок
    final dateText = DateFormat('d MMMM yyyy', 'ru_RU').format(_selectedDate);
    // Получаем день недели отдельно
    final weekday = _getWeekdayName(_selectedDate.weekday);

    return Container(
      margin: const EdgeInsets.all(16.0),
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withValues(alpha: 0.1),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              IconButton(
                onPressed: _handlePreviousDay,
                icon: const Icon(Icons.chevron_left),
                style: IconButton.styleFrom(
                  backgroundColor: Color(AppConstants.primaryColor),
                  foregroundColor: Colors.white,
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  children: [
                    Text(
                      '$weekday, $dateText',
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 12),
                    InkWell(
                      onTap: () async {
                        final picked = await showDatePicker(
                          context: context,
                          initialDate: _selectedDate,
                          firstDate: DateTime(2020),
                          lastDate: DateTime.now(),
                          locale: const Locale('ru', 'RU'),
                        );
                        await _handleDateChanged(picked);
                      },
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                        decoration: BoxDecoration(
                          color: Color(AppConstants.primaryColor).withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: Color(AppConstants.primaryColor).withValues(alpha: 0.3),
                            width: 1.5,
                          ),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              Icons.calendar_today,
                              color: Color(AppConstants.primaryColor),
                              size: 20,
                            ),
                            const SizedBox(width: 12),
                            Text(
                              _formatDate(_selectedDate),
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                                color: Color(AppConstants.primaryColor),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Icon(
                              Icons.arrow_drop_down,
                              color: Color(AppConstants.primaryColor),
                              size: 24,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              IconButton(
                onPressed: _canGoNext() ? _handleNextDay : null,
                icon: const Icon(Icons.chevron_right),
                style: IconButton.styleFrom(
                  backgroundColor: _canGoNext() 
                      ? Color(AppConstants.primaryColor)
                      : Colors.grey,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          ),
          if (!_isToday())
            Padding(
              padding: const EdgeInsets.only(top: 12.0),
              child: SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _handleToday,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.green,
                    foregroundColor: Colors.white,
                  ),
                  child: const Text('Сегодня'),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildStatsSection() {
    if (_stats == null) {
      return const SizedBox.shrink();
    }
    
    final stats = _stats!;
    
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Лимит калорий с прогресс-баром
          if (_calorieLimit != null) ...[
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: Colors.grey.withValues(alpha: 0.1),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Flexible(
                        child: Text(
                          'Дневной лимит: $_calorieLimit ккал',
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      Flexible(
                        child: Text(
                          '${stats.calories} / $_calorieLimit ккал',
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.bold,
                          ),
                          textAlign: TextAlign.end,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: LinearProgressIndicator(
                      value: (stats.calories / _calorieLimit!).clamp(0.0, 1.0),
                      minHeight: 24,
                      backgroundColor: Colors.grey[300],
                      valueColor: AlwaysStoppedAnimation<Color>(
                        stats.calories > _calorieLimit!
                            ? Color(AppConstants.errorColor)
                            : Color(AppConstants.primaryColor),
                      ),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Center(
                    child: Text(
                      '${((stats.calories / _calorieLimit!) * 100).round()}% от лимита',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.grey[600],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
          ],

          // Карточки статистики
          Row(
            children: [
              Expanded(
                child: NutritionCard(
                  label: 'Калории',
                  value: stats.calories,
                  unit: 'ккал',
                  icon: Icons.local_fire_department,
                  color: Color(AppConstants.secondaryColor),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: NutritionCard(
                  label: 'Белки',
                  value: stats.proteins,
                  unit: 'г',
                  icon: Icons.fitness_center,
                  color: Colors.blue,
                  target: _weightKg != null && _proteinPerKg != null
                      ? (_weightKg! * _proteinPerKg!).round()
                      : null,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: NutritionCard(
                  label: 'Жиры',
                  value: stats.fats,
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
                  value: stats.carbohydrates,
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
    );
  }

  Widget _buildMealsSection() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Приемы пищи',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 16),
          if (_isMealsLoading)
            const Center(child: CircularProgressIndicator())
          else if (_meals.isEmpty)
            Container(
              padding: const EdgeInsets.all(32.0),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: Colors.grey.withValues(alpha: 0.1),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: const Center(
                child: Column(
                  children: [
                    Icon(Icons.restaurant_menu, size: 64, color: Colors.grey),
                    SizedBox(height: 16),
                    Text(
                      'Нет приемов пищи за выбранную дату',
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
    );
  }
}

