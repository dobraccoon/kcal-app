import 'package:flutter/material.dart';
import '../../models/product.dart';
import '../../models/meal.dart';
import '../../services/api/product_service.dart';
import '../../services/api/meal_service.dart';
import '../../utils/constants.dart';

class AddMealScreen extends StatefulWidget {
  final Meal? meal; // Если передан, то режим редактирования

  const AddMealScreen({super.key, this.meal});

  @override
  State<AddMealScreen> createState() => _AddMealScreenState();
}

class _AddMealScreenState extends State<AddMealScreen> {
  final ProductService _productService = ProductService();
  final MealService _mealService = MealService();
  final TextEditingController _searchController = TextEditingController();
  final TextEditingController _weightController = TextEditingController(text: '100');
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _caloriesController = TextEditingController();
  final TextEditingController _proteinsController = TextEditingController();
  final TextEditingController _fatsController = TextEditingController();
  final TextEditingController _carbohydratesController = TextEditingController();

  List<Product> _searchResults = [];
  Product? _selectedProduct;
  String _selectedMealType = AppConstants.mealTypes[3]; // Перекус по умолчанию
  bool _isSearching = false;
  bool _isSaving = false;
  bool _isEditMode = false;

  @override
  void initState() {
    super.initState();
    _isEditMode = widget.meal != null;
    if (_isEditMode && widget.meal != null) {
      final meal = widget.meal!;
      _nameController.text = meal.name;
      _weightController.text = meal.weight.toString();
      _caloriesController.text = meal.calories.toString();
      _proteinsController.text = meal.proteins.toString();
      _fatsController.text = meal.fats.toString();
      _carbohydratesController.text = meal.carbohydrates.toString();
      _selectedMealType = meal.mealType;
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
    _weightController.dispose();
    _nameController.dispose();
    _caloriesController.dispose();
    _proteinsController.dispose();
    _fatsController.dispose();
    _carbohydratesController.dispose();
    super.dispose();
  }

  Future<void> _searchProducts(String query) async {
    if (query.isEmpty) {
      setState(() {
        _searchResults = [];
      });
      return;
    }

    setState(() {
      _isSearching = true;
    });

    try {
      final results = await _productService.search(query);
      setState(() {
        _searchResults = results;
        _isSearching = false;
      });
    } catch (e) {
      setState(() {
        _isSearching = false;
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Ошибка поиска: ${e.toString()}'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
      }
    }
  }

  void _selectProduct(Product product) {
    setState(() {
      _selectedProduct = product;
      _searchController.text = product.name;
      _searchResults = [];
    });
  }

  Map<String, dynamic>? _calculateNutrition() {
    if (_selectedProduct == null) return null;
    final weight = int.tryParse(_weightController.text);
    if (weight == null || weight <= 0) return null;
    return _selectedProduct!.calculateForWeight(weight);
  }

  Future<void> _saveMeal() async {
    if (_isEditMode) {
      // Режим редактирования
      final weight = int.tryParse(_weightController.text);
      final calories = int.tryParse(_caloriesController.text);
      final proteins = int.tryParse(_proteinsController.text);
      final fats = int.tryParse(_fatsController.text);
      final carbohydrates = int.tryParse(_carbohydratesController.text);

      if (weight == null || weight <= 0) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Введите корректный вес'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
        return;
      }

      if (calories == null || calories < 0 ||
          proteins == null || proteins < 0 ||
          fats == null || fats < 0 ||
          carbohydrates == null || carbohydrates < 0) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Введите корректные значения калорий и БЖУ'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
        return;
      }

      if (_nameController.text.trim().isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Введите название продукта'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
        return;
      }

      setState(() {
        _isSaving = true;
      });

      try {
        final updatedMeal = Meal(
          id: widget.meal!.id,
          name: _nameController.text.trim(),
          mealType: _selectedMealType,
          weight: weight,
          calories: calories,
          proteins: proteins,
          fats: fats,
          carbohydrates: carbohydrates,
          date: widget.meal!.date,
        );

        await _mealService.update(widget.meal!.id, updatedMeal);

        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Прием пищи обновлен'),
              backgroundColor: Color(AppConstants.primaryColor),
            ),
          );
          Navigator.pop(context, true);
        }
      } catch (e) {
        setState(() {
          _isSaving = false;
        });
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Ошибка: ${e.toString()}'),
              backgroundColor: Color(AppConstants.errorColor),
            ),
          );
        }
      }
    } else {
      // Режим создания
      if (_selectedProduct == null) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Выберите продукт'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
        return;
      }

      final weight = int.tryParse(_weightController.text);
      if (weight == null || weight <= 0) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Введите корректный вес'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
        return;
      }

      setState(() {
        _isSaving = true;
      });

      try {
        // Backend ожидает Integer для всех полей
        final calculated = _selectedProduct!.calculateForWeight(weight);
        final today = DateTime.now().toIso8601String().split('T')[0];

        await _mealService.createWithDate(
          today,
          {
            'name': _selectedProduct!.name,
            'mealType': _selectedMealType,
            'weight': weight,
            'calories': calculated['calories'] as int,
            'proteins': calculated['proteins'] as int,
            'fats': calculated['fats'] as int,
            'carbohydrates': calculated['carbohydrates'] as int,
          },
        );

        if (mounted) {
          // Показываем сообщение об успехе
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Прием пищи добавлен'),
              backgroundColor: Color(AppConstants.primaryColor),
            ),
          );
          // Очищаем форму
          setState(() {
            _selectedProduct = null;
            _searchController.clear();
            _weightController.text = '100';
            _selectedMealType = AppConstants.mealTypes[3];
          });
        }
      } catch (e) {
        setState(() {
          _isSaving = false;
        });
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Ошибка: ${e.toString()}'),
              backgroundColor: Color(AppConstants.errorColor),
            ),
          );
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final calculated = _calculateNutrition();

    return Scaffold(
      appBar: AppBar(
        title: Text(_isEditMode ? 'Редактировать прием пищи' : 'Добавить прием пищи'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
              // В режиме редактирования показываем поля для ручного ввода
              if (_isEditMode) ...[
                TextField(
                  controller: _nameController,
                  decoration: const InputDecoration(
                    labelText: 'Название продукта',
                    prefixIcon: Icon(Icons.fastfood),
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: _weightController,
                  decoration: const InputDecoration(
                    labelText: 'Вес (граммы)',
                    prefixIcon: Icon(Icons.scale),
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                const Text(
                  'Тип приема пищи',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                SegmentedButton<String>(
                  segments: AppConstants.mealTypes.map((type) {
                    return ButtonSegment<String>(
                      value: type,
                      label: Text(type),
                    );
                  }).toList(),
                  selected: {_selectedMealType},
                  onSelectionChanged: (Set<String> newSelection) {
                    setState(() {
                      _selectedMealType = newSelection.first;
                    });
                  },
                ),
                const SizedBox(height: 16),
                const Text(
                  'Пищевая ценность',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _caloriesController,
                        decoration: const InputDecoration(
                          labelText: 'Калории',
                          border: OutlineInputBorder(),
                        ),
                        keyboardType: TextInputType.number,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        controller: _proteinsController,
                        decoration: const InputDecoration(
                          labelText: 'Белки (г)',
                          border: OutlineInputBorder(),
                        ),
                        keyboardType: TextInputType.number,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _fatsController,
                        decoration: const InputDecoration(
                          labelText: 'Жиры (г)',
                          border: OutlineInputBorder(),
                        ),
                        keyboardType: TextInputType.number,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        controller: _carbohydratesController,
                        decoration: const InputDecoration(
                          labelText: 'Углеводы (г)',
                          border: OutlineInputBorder(),
                        ),
                        keyboardType: TextInputType.number,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                ElevatedButton(
                  onPressed: _isSaving ? null : _saveMeal,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Color(AppConstants.primaryColor),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                  child: _isSaving
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                          ),
                        )
                      : const Text('Сохранить', style: TextStyle(fontSize: 16)),
                ),
              ] else ...[
                // Поиск продукта (только в режиме создания)
                TextField(
                  controller: _searchController,
                  decoration: InputDecoration(
                    labelText: 'Поиск продукта',
                    prefixIcon: const Icon(Icons.search),
                    suffixIcon: _searchController.text.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear),
                            onPressed: () {
                              _searchController.clear();
                              setState(() {
                                _searchResults = [];
                                _selectedProduct = null;
                              });
                            },
                          )
                        : null,
                    border: const OutlineInputBorder(),
                  ),
                  onChanged: (value) {
                    if (value.length >= 2) {
                      _searchProducts(value);
                    } else {
                      setState(() {
                        _searchResults = [];
                      });
                    }
                  },
                ),
                // Результаты поиска
                if (_isSearching)
                  const Padding(
                    padding: EdgeInsets.all(16.0),
                    child: Center(child: CircularProgressIndicator()),
                  )
                else if (_searchResults.isNotEmpty)
                  Container(
                    constraints: const BoxConstraints(maxHeight: 200),
                    decoration: BoxDecoration(
                      border: Border.all(color: Colors.grey),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: ListView.builder(
                      shrinkWrap: true,
                      itemCount: _searchResults.length,
                      itemBuilder: (context, index) {
                        final product = _searchResults[index];
                        return ListTile(
                          title: Text(product.name),
                          subtitle: Text('${product.calories.toStringAsFixed(0)} ккал / 100г'),
                          onTap: () => _selectProduct(product),
                        );
                      },
                    ),
                  ),
                const SizedBox(height: 24),
                // Выбранный продукт
                if (_selectedProduct != null) ...[
                  Card(
                    color: Color(AppConstants.primaryColor).withValues(alpha: 0.1),
                    child: Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _selectedProduct!.name,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '${_selectedProduct!.calories} ккал / 100г',
                            style: const TextStyle(fontSize: 14),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 24),
                  // Тип приема пищи
                  const Text(
                    'Тип приема пищи',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  SegmentedButton<String>(
                    segments: AppConstants.mealTypes.map((type) {
                      return ButtonSegment<String>(
                        value: type,
                        label: Text(type),
                      );
                    }).toList(),
                    selected: {_selectedMealType},
                    onSelectionChanged: (Set<String> newSelection) {
                      setState(() {
                        _selectedMealType = newSelection.first;
                      });
                    },
                  ),
                  const SizedBox(height: 24),
                  // Вес
                  TextField(
                    controller: _weightController,
                    decoration: const InputDecoration(
                      labelText: 'Вес (граммы)',
                      prefixIcon: Icon(Icons.scale),
                      border: OutlineInputBorder(),
                    ),
                    keyboardType: TextInputType.number,
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 24),
                  // Предпросмотр
                  if (calculated != null) ...[
                    const Text(
                      'Предпросмотр',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 8),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Column(
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceAround,
                              children: [
                                _buildPreviewItem('Калории', (calculated['calories'] as int).toString(), 'ккал'),
                                _buildPreviewItem('Белки', (calculated['proteins'] as int).toString(), 'г'),
                                _buildPreviewItem('Жиры', (calculated['fats'] as int).toString(), 'г'),
                                _buildPreviewItem('Углеводы', (calculated['carbohydrates'] as int).toString(), 'г'),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),
                  ],
                  // Кнопка сохранения
                  ElevatedButton(
                    onPressed: _isSaving ? null : _saveMeal,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Color(AppConstants.primaryColor),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                    ),
                    child: _isSaving
                        ? const SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          )
                        : const Text('Добавить', style: TextStyle(fontSize: 16)),
                  ),
                ],
              ],
          ],
        ),
      ),
    );
  }

  Widget _buildPreviewItem(String label, String value, String unit) {
    return Column(
      children: [
        Text(
          value,
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: Color(AppConstants.primaryColor),
          ),
        ),
        Text(
          unit,
          style: const TextStyle(fontSize: 12),
        ),
        Text(
          label,
          style: const TextStyle(fontSize: 12, color: Colors.grey),
        ),
      ],
    );
  }
}

