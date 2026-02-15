import 'package:flutter/material.dart';
import '../../models/meal.dart';
import '../../models/product.dart';
import '../../models/dish.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_dish_service.dart';
import '../../services/local/local_meal_service.dart';
import '../../utils/constants.dart';
import '../dishes/product_selection_dialog.dart';

class AddMealScreen extends StatefulWidget {
  final String? date; // Date for creating the meal (format: yyyy-MM-dd)
  final Meal? meal; // Optional meal for editing

  const AddMealScreen({super.key, this.date, this.meal});

  @override
  State<AddMealScreen> createState() => _AddMealScreenState();
}

class _MealItem {
  final Product? product;
  final Dish? dish;
  int weight;

  _MealItem({this.product, this.dish, required this.weight}) 
      : assert(product != null || dish != null);

  String get name => product?.name ?? dish?.name ?? '';
  int get id => product?.id ?? dish?.id ?? 0;
  bool get isProduct => product != null;

  Map<String, int> get nutrition {
    if (product != null) {
      final map = product!.calculateForWeight(weight);
      return {
        'calories': map['calories'] as int,
        'proteins': map['proteins'] as int,
        'fats': map['fats'] as int,
        'carbohydrates': map['carbohydrates'] as int,
      };
    } else {
      return dish!.calculateForWeight(weight);
    }
  }

  int get calories => nutrition['calories']!;
  int get proteins => nutrition['proteins']!;
  int get fats => nutrition['fats']!;
  int get carbohydrates => nutrition['carbohydrates']!;
}

class _AddMealScreenState extends State<AddMealScreen> {
  final LocalProductService _productService = LocalProductService();
  final LocalDishService _dishService = LocalDishService();
  final LocalMealService _mealService = LocalMealService();

  // _searchController removed

  List<Product> _allProducts = [];
  List<Dish> _allDishes = [];

  // _filteredItems removed as search is moved to dialog
  
  // List of selected items (both products and dishes)
  final List<_MealItem> _selectedItems = [];
  
  String _selectedMealType = AppConstants.mealTypes[0]; // Breakfast by default
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  @override
  void dispose() {
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() {
      // Data loading started
    });

    try {
      final products = await _productService.getAll();
      final dishes = await _dishService.getAllDishes();
      
      if (mounted) {
        setState(() {
          _allProducts = products;
          _allDishes = dishes;


        });

        // Load existing meal data if editing
        if (widget.meal != null) {
          _loadExistingMeal();
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          // Error loading
        });
        debugPrint('❌ Error loading data: $e');
      }
    }
  }

  void _loadExistingMeal() {
    setState(() {
      _selectedMealType = widget.meal!.mealType;
      
      if (widget.meal!.products != null) {
        for (final mealProduct in widget.meal!.products!) {
          if (mealProduct.productId != null) {
            final product = _allProducts.firstWhere(
              (p) => p.id == mealProduct.productId,
              orElse: () => Product(
                id: mealProduct.productId,
                name: mealProduct.name ?? 'Unknown Product',
                weight: 100,
                calories: 0,
                proteins: 0,
                fats: 0,
                carbohydrates: 0,
              ),
            );
            _selectedItems.add(_MealItem(product: product, weight: mealProduct.weight));
          } else if (mealProduct.dishId != null) {
            final dish = _allDishes.firstWhere(
              (d) => d.id == mealProduct.dishId,
              orElse: () => Dish(
                id: mealProduct.dishId,
                name: mealProduct.name ?? 'Unknown Dish',
                totalWeight: 0,
                caloriesPer100g: 0,
                proteinsPer100g: 0,
                fatsPer100g: 0,
                carbohydratesPer100g: 0,
                createdAt: 0,
              ),
            );
            _selectedItems.add(_MealItem(dish: dish, weight: mealProduct.weight));
          }
        }
      }
    });
  }

  Future<void> _showItemSelection() async {
    final result = await showDialog(
      context: context,
      builder: (context) => const ProductSelectionDialog(allowDishes: true),
    );

    if (result != null) {
      _addItem(result);
    }
  }

  Future<void> _addItem(dynamic item) async {
    final isProduct = item is Product;
    final name = isProduct ? item.name : (item as Dish).name;
    
    // Show weight dialog
    final weight = await showDialog<int>(
      context: context,
      builder: (context) => _WeightDialog(
        productName: name,
      ),
    );
    
    if (weight != null && weight > 0) {
      setState(() {
        if (isProduct) {
          _selectedItems.add(_MealItem(product: item, weight: weight));
        } else {
          _selectedItems.add(_MealItem(dish: item as Dish, weight: weight));
        }
      });

  }
  }

  void _removeItem(int index) {
    setState(() {
      _selectedItems.removeAt(index);
    });
  }

  void _updateItemWeight(int index, int weight) {
    setState(() {
      _selectedItems[index].weight = weight;
    });
  }

  int _getTotalCalories() => _selectedItems.fold(0, (sum, item) => sum + item.calories);
  int _getTotalProteins() => _selectedItems.fold(0, (sum, item) => sum + item.proteins);
  int _getTotalFats() => _selectedItems.fold(0, (sum, item) => sum + item.fats);
  int _getTotalCarbs() => _selectedItems.fold(0, (sum, item) => sum + item.carbohydrates);

  Widget _buildNutritionSummary() {
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 16, 16, 0),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(AppConstants.primaryColor).withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        children: [
          const Text(
            'Энергетическая ценность',
            style: TextStyle(
              fontSize: 14,
              color: Colors.black54,
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            '${_getTotalCalories()} ккал',
            style: const TextStyle(
              fontSize: 32,
              fontWeight: FontWeight.bold,
              color: Color(AppConstants.primaryColor),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: [
              _buildMacroItem('Белки', '${_getTotalProteins()}г'),
              _buildMacroItem('Жиры', '${_getTotalFats()}г'),
              _buildMacroItem('Углев.', '${_getTotalCarbs()}г'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMacroItem(String label, String value) {
    return Column(
      children: [
        Text(
          value,
          style: const TextStyle(
            fontWeight: FontWeight.bold,
            fontSize: 16,
          ),
        ),
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  // Navigation methods removed as they are now handled in the dialog


  Future<void> _saveMeal() async {
    if (_selectedItems.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Выберите хотя бы один продукт или блюдо'),
          backgroundColor: Color(AppConstants.errorColor),
        ),
      );
      return;
    }

    setState(() {
      _isSaving = true;
    });

    try {
      if (widget.meal != null) {
        await _mealService.delete(widget.meal!.id!);
      }
      
      final dateToUse = widget.meal?.date ?? widget.date ?? DateTime.now().toIso8601String().split('T')[0];
      
      final itemsForMeal = _selectedItems.map((item) {
        return {
          'productId': item.product?.id,
          'dishId': item.dish?.id,
          'weight': item.weight,
        };
      }).toList();

      await _mealService.createMealWithProducts(
        dateToUse,
        _selectedMealType,
        itemsForMeal,
      );

      if (mounted) {
        setState(() {
          _isSaving = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(widget.meal != null ? 'Прием пищи обновлен' : 'Прием пищи добавлен'),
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
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.meal != null ? 'Редактировать прием пищи' : 'Добавить прием пищи'),
      ),
      body: Column(
        children: [
          // Nutrition Summary
          _buildNutritionSummary(),

          // Meal type selector
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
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
              ],
            ),
          ),
          const Divider(),
          
          const SizedBox(height: 16),
          
          // Add Ingredient Button
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: _showItemSelection,
                icon: const Icon(Icons.add),
                label: const Text('Добавить продукт или блюдо'),
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Colors.white,
                  textStyle: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
              ),
            ),
          ),
          const SizedBox(height: 16),
          
          // Selected items section
          if (_selectedItems.isNotEmpty) ...[
            const Divider(),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Text(
                      'Выбрано: ${_selectedItems.length}',
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  Expanded(
                    child: ListView.builder(
                      itemCount: _selectedItems.length,
                      itemBuilder: (context, index) {
                        final item = _selectedItems[index];
                        
                        return ListTile(
                          dense: true,
                          title: Text(item.name),
                          subtitle: Text('${item.weight}г'),
                          trailing: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              IconButton(
                                icon: const Icon(Icons.edit, size: 20),
                                onPressed: () async {
                                  final newWeight = await showDialog<int>(
                                    context: context,
                                    builder: (context) => _WeightDialog(
                                      initialWeight: item.weight,
                                      productName: item.name,
                                    ),
                                  );
                                  if (newWeight != null) {
                                    _updateItemWeight(index, newWeight);
                                  }
                                },
                              ),
                              IconButton(
                                icon: const Icon(Icons.delete, size: 20),
                                onPressed: () => _removeItem(index),
                              ),
                            ],
                          ),
                        );
                      },
                    ),
                  ),
                ],
              ),
            ),

          ],
        ],
      ),
      floatingActionButton: _selectedItems.isNotEmpty
          ? FloatingActionButton.extended(
              onPressed: _isSaving ? null : _saveMeal,
              backgroundColor: Color(AppConstants.primaryColor),
              icon: _isSaving
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    )
                  : const Icon(Icons.save),
              label: Text(widget.meal != null ? 'Обновить' : 'Сохранить'),
              heroTag: 'save_meal_fab',
            )
          : null,
    );
  }
}

// Weight input dialog
class _WeightDialog extends StatefulWidget {
  final String productName;
  final int? initialWeight; // Optional - null for new products

  const _WeightDialog({
    required this.productName,
    this.initialWeight,
  });

  @override
  State<_WeightDialog> createState() => _WeightDialogState();
}

class _WeightDialogState extends State<_WeightDialog> {
  late TextEditingController _controller;

  @override
  void initState() {
    super.initState();
    // Use current weight when editing, empty when adding new
    _controller = TextEditingController(
      text: widget.initialWeight?.toString(),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text('Вес: ${widget.productName}'),
      content: TextField(
        controller: _controller,
        decoration: const InputDecoration(
          labelText: 'Вес (г)',
          hintText: 'Введите вес продукта',
          helperText: 'Например: 100, 250, 500',
          suffixText: 'г',
        ),
        keyboardType: TextInputType.number,
        autofocus: true,
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Отмена'),
        ),
        TextButton(
          onPressed: () {
            final weight = int.tryParse(_controller.text);
            if (weight != null && weight > 0) {
              Navigator.pop(context, weight);
            }
          },
          child: const Text('OK'),
        ),
      ],
    );
  }
}
