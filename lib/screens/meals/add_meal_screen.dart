import 'package:flutter/material.dart';
import '../../models/product.dart';
import '../../models/meal.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_meal_service.dart';
import '../../utils/constants.dart';

class AddMealScreen extends StatefulWidget {
  final Meal? meal; // Если передан, то режим редактирования
  final String? date; // Дата для создания приема пищи (формат: yyyy-MM-dd)

  const AddMealScreen({super.key, this.meal, this.date});

  @override
  State<AddMealScreen> createState() => _AddMealScreenState();
}

class _AddMealScreenState extends State<AddMealScreen> {
  final LocalProductService _productService = LocalProductService();
  final LocalMealService _mealService = LocalMealService();
  final TextEditingController _searchController = TextEditingController();
  final TextEditingController _weightController = TextEditingController(text: '100');
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _caloriesController = TextEditingController();
  final TextEditingController _proteinsController = TextEditingController();
  final TextEditingController _fatsController = TextEditingController();
  final TextEditingController _carbohydratesController = TextEditingController();

  List<Product> _searchResults = [];
  List<Product> _allProducts = [];
  List<Product> _filteredProducts = [];
  Product? _selectedProduct;
  String _selectedMealType = AppConstants.mealTypes[3]; // Перекус по умолчанию
  bool _isSearching = false;
  bool _isSaving = false;
  bool _isEditMode = false;
  bool _isLoadingProducts = true;
  
  // Для автоматического пересчета в режиме редактирования
  int? _originalWeight;
  int? _originalCalories;
  int? _originalProteins;
  int? _originalFats;
  int? _originalCarbohydrates;

  @override
  void initState() {
    super.initState();
    _isEditMode = widget.meal != null;
    _loadAllProducts();
    if (_isEditMode && widget.meal != null) {
      final meal = widget.meal!;
      _nameController.text = meal.name;
      _weightController.text = meal.weight.toString();
      _caloriesController.text = meal.calories.toString();
      _proteinsController.text = meal.proteins.toString();
      _fatsController.text = meal.fats.toString();
      _carbohydratesController.text = meal.carbohydrates.toString();
      _selectedMealType = meal.mealType;
      
      // Сохраняем исходные данные для пересчета
      _originalWeight = meal.weight;
      _originalCalories = meal.calories;
      _originalProteins = meal.proteins;
      _originalFats = meal.fats;
      _originalCarbohydrates = meal.carbohydrates;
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

  Future<void> _loadAllProducts() async {
    setState(() {
      _isLoadingProducts = true;
    });

    try {
      final products = await _productService.getAll();
      setState(() {
        _allProducts = products;
        _filteredProducts = products;
        _isLoadingProducts = false;
      });
    } catch (e) {
      setState(() {
        _isLoadingProducts = false;
      });
      debugPrint('❌ Error loading products: $e');
    }
  }

  void _filterProducts(String query) {
    if (query.isEmpty) {
      setState(() {
        _filteredProducts = _allProducts;
      });
    } else {
      setState(() {
        _filteredProducts = _allProducts
            .where((product) => product.name.toLowerCase().contains(query.toLowerCase()))
            .toList();
      });
    }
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

  // Пересчет калорий и БЖУ при изменении веса в режиме редактирования
  void _recalculateNutritionForEdit() {
    if (!_isEditMode || _originalWeight == null || _originalWeight == 0) return;
    
    final newWeight = int.tryParse(_weightController.text);
    if (newWeight == null || newWeight <= 0) {
      // Если вес некорректный, очищаем поля
      _caloriesController.clear();
      _proteinsController.clear();
      _fatsController.clear();
      _carbohydratesController.clear();
      return;
    }
    
    // Вычисляем коэффициент пропорциональности
    final ratio = newWeight / _originalWeight!;
    
    // Пересчитываем все значения пропорционально новому весу
    final newCalories = (_originalCalories! * ratio).round();
    final newProteins = (_originalProteins! * ratio).round();
    final newFats = (_originalFats! * ratio).round();
    final newCarbohydrates = (_originalCarbohydrates! * ratio).round();
    
    // Обновляем поля
    setState(() {
      _caloriesController.text = newCalories.toString();
      _proteinsController.text = newProteins.toString();
      _fatsController.text = newFats.toString();
      _carbohydratesController.text = newCarbohydrates.toString();
    });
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

        debugPrint('🔄 Updating meal: id=${widget.meal!.id}, name=${updatedMeal.name}, weight=$weight, calories=$calories');
        final result = await _mealService.update(widget.meal!.id!, updatedMeal);
        debugPrint('✅ Meal updated successfully: ${result.id}');

        if (mounted) {
          setState(() {
            _isSaving = false;
          });
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Прием пищи обновлен'),
              backgroundColor: Color(AppConstants.primaryColor),
            ),
          );
          // Возвращаем true, чтобы дашборд обновил данные
          Navigator.pop(context, true);
        }
      } catch (e) {
        debugPrint('❌ Error updating meal: $e');
        setState(() {
          _isSaving = false;
        });
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Ошибка обновления: ${e.toString()}'),
              backgroundColor: Color(AppConstants.errorColor),
              duration: const Duration(seconds: 4),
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
        // Используем переданную дату или текущую дату
        final dateToUse = widget.date ?? DateTime.now().toIso8601String().split('T')[0];

        await _mealService.createWithDate(
          dateToUse,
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
          setState(() {
            _isSaving = false;
          });
          // Показываем сообщение об успехе
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Прием пищи добавлен'),
              backgroundColor: Color(AppConstants.primaryColor),
            ),
          );
          // Возвращаем true, чтобы вызывающий экран обновил данные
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
                    helperText: 'При изменении веса калории и БЖУ пересчитаются автоматически',
                  ),
                  keyboardType: TextInputType.number,
                  onChanged: (_) => _recalculateNutritionForEdit(),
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
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: _buildEditableNutritionCard(
                        label: 'Калории',
                        controller: _caloriesController,
                        unit: 'ккал',
                        color: const Color(0xFFFF6B6B), // Красный для калорий
                        icon: Icons.local_fire_department,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _buildEditableNutritionCard(
                        label: 'Белки',
                        controller: _proteinsController,
                        unit: 'г',
                        color: const Color(0xFF4ECDC4), // Голубой для белков
                        icon: Icons.fitness_center,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: _buildEditableNutritionCard(
                        label: 'Жиры',
                        controller: _fatsController,
                        unit: 'г',
                        color: const Color(0xFFFFD93D), // Желтый для жиров
                        icon: Icons.water_drop,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _buildEditableNutritionCard(
                        label: 'Углеводы',
                        controller: _carbohydratesController,
                        unit: 'г',
                        color: const Color(0xFF95E1D3), // Зеленый для углеводов
                        icon: Icons.eco,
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
                // Search field (only in creation mode)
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
                              _filterProducts('');
                            },
                          )
                        : null,
                    border: const OutlineInputBorder(),
                  ),
                  onChanged: (value) {
                    _filterProducts(value);
                  },
                ),
                const SizedBox(height: 16),
                // Product list
                if (_isLoadingProducts)
                  const Padding(
                    padding: EdgeInsets.all(32.0),
                    child: Center(child: CircularProgressIndicator()),
                  )
                else if (_filteredProducts.isEmpty)
                  const Padding(
                    padding: EdgeInsets.all(32.0),
                    child: Center(
                      child: Column(
                        children: [
                          Icon(Icons.search_off, size: 48, color: Colors.grey),
                          SizedBox(height: 16),
                          Text(
                            'Продукты не найдены',
                            style: TextStyle(color: Colors.grey),
                          ),
                        ],
                      ),
                    ),
                  )
                else
                  Container(
                    constraints: const BoxConstraints(maxHeight: 300),
                    decoration: BoxDecoration(
                      border: Border.all(color: Colors.grey.shade300),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: ListView.builder(
                      shrinkWrap: true,
                      itemCount: _filteredProducts.length,
                      itemBuilder: (context, index) {
                        final product = _filteredProducts[index];
                        final isSelected = _selectedProduct?.id == product.id;
                        return ListTile(
                          selected: isSelected,
                          selectedTileColor: Color(AppConstants.primaryColor).withValues(alpha: 0.1),
                          title: Text(
                            product.name,
                            style: TextStyle(
                              fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                            ),
                          ),
                          subtitle: Text(
                            '${product.calories.toStringAsFixed(0)} ккал / 100г · Б:${product.proteins.toStringAsFixed(0)}г Ж:${product.fats.toStringAsFixed(0)}г У:${product.carbohydrates.toStringAsFixed(0)}г',
                          ),
                          trailing: isSelected
                              ? Icon(Icons.check_circle, color: Color(AppConstants.primaryColor))
                              : null,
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

  Widget _buildNutritionCard({
    required String label,
    required String value,
    required String unit,
    required Color color,
    required IconData icon,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: color.withValues(alpha: 0.3),
          width: 1.5,
        ),
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            color: color,
            size: 28,
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            unit,
            style: TextStyle(
              fontSize: 12,
              color: color.withValues(alpha: 0.7),
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: color.withValues(alpha: 0.8),
              fontWeight: FontWeight.w500,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Widget _buildEditableNutritionCard({
    required String label,
    required TextEditingController controller,
    required String unit,
    required Color color,
    required IconData icon,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: color.withValues(alpha: 0.3),
          width: 1.5,
        ),
      ),
      padding: const EdgeInsets.all(12),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            color: color,
            size: 24,
          ),
          const SizedBox(height: 8),
          TextField(
            controller: controller,
            keyboardType: TextInputType.number,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: color,
            ),
            decoration: InputDecoration(
              isDense: true,
              contentPadding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
              border: InputBorder.none,
              hintText: '0',
              hintStyle: TextStyle(
                color: color.withValues(alpha: 0.5),
                fontSize: 20,
              ),
            ),
          ),
          const SizedBox(height: 4),
          Text(
            unit,
            style: TextStyle(
              fontSize: 11,
              color: color.withValues(alpha: 0.7),
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: TextStyle(
              fontSize: 11,
              color: color.withValues(alpha: 0.8),
              fontWeight: FontWeight.w500,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}

