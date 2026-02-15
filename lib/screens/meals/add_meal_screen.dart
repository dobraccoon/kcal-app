import 'package:flutter/material.dart';
import '../../models/meal.dart';
import '../../models/product.dart';
import '../../models/dish.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_dish_service.dart';
import '../../services/local/local_meal_service.dart';
import '../../utils/constants.dart';
import '../products/add_product_screen.dart';
import '../dishes/add_dish_screen.dart';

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
  final TextEditingController _searchController = TextEditingController();

  List<Product> _allProducts = [];
  List<Dish> _allDishes = [];
  List<dynamic> _filteredItems = []; // Mix of Product and Dish
  
  // List of selected items (both products and dishes)
  final List<_MealItem> _selectedItems = [];
  
  String _selectedMealType = AppConstants.mealTypes[0]; // Breakfast by default
  bool _isLoading = true;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
    });

    try {
      final products = await _productService.getAll();
      final dishes = await _dishService.getAllDishes();
      
      if (mounted) {
        setState(() {
          _allProducts = products;
          _allDishes = dishes;
          _filteredItems = [...products, ...dishes];
          _isLoading = false;
        });

        // Load existing meal data if editing
        if (widget.meal != null) {
          _loadExistingMeal();
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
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

  void _filterItems(String query) {
    setState(() {
      if (query.isEmpty) {
        _filteredItems = [..._allProducts, ..._allDishes];
      } else {
        final lowerQuery = query.toLowerCase();
        final filteredProducts = _allProducts
            .where((p) => p.name.toLowerCase().contains(lowerQuery));
        final filteredDishes = _allDishes
            .where((d) => d.name.toLowerCase().contains(lowerQuery));
        _filteredItems = [...filteredProducts, ...filteredDishes];
      }
    });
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
      _searchController.clear();
      _filterItems('');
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

  Future<void> _navigateToAddProduct() async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const AddProductScreen()),
    );
    if (result == true) {
      await _loadData();
    }
  }

  Future<void> _navigateToCreateDish() async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const AddDishScreen()),
    );
    if (result == true) {
      await _loadData();
    }
  }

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
          
          // Search bar
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: TextField(
              controller: _searchController,
              decoration: InputDecoration(
                labelText: 'Поиск продукта или блюда',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _searchController.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear),
                        onPressed: () {
                          _searchController.clear();
                          _filterItems('');
                        },
                      )
                    : null,
                border: const OutlineInputBorder(),
              ),
              onChanged: (value) {
                _filterItems(value);
              },
            ),
          ),
          const SizedBox(height: 16),
          
          // Items list (Products/Dishes)
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : _filteredItems.isEmpty
                    ? _searchController.text.isNotEmpty
                        ? Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                const Text('Ничего не найдено', style: TextStyle(color: Colors.grey)),
                                const SizedBox(height: 16.0),
                                ElevatedButton.icon(
                                  onPressed: _navigateToAddProduct,
                                  icon: const Icon(Icons.add),
                                  label: const Text('Создать продукт'),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: Colors.blue,
                                    foregroundColor: Colors.white,
                                  ),
                                ),
                                const SizedBox(height: 8.0),
                                ElevatedButton.icon(
                                  onPressed: _navigateToCreateDish,
                                  icon: const Icon(Icons.restaurant_menu),
                                  label: const Text('Создать блюдо'),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: Colors.orange,
                                    foregroundColor: Colors.white,
                                  ),
                                ),
                              ],
                            ),
                          )
                        : const Center(child: Text('Начните поиск', style: TextStyle(color: Colors.grey)))
                    : ListView.builder(
                        itemCount: _filteredItems.length,
                        itemBuilder: (context, index) {
                          final item = _filteredItems[index];
                          final isProduct = item is Product;
                          final name = isProduct ? item.name : (item as Dish).name;
                          final calories = isProduct ? item.calories : (item as Dish).caloriesPer100g;
                          final typeLabel = isProduct ? 'Продукт' : 'Блюдо';
                          final typeColor = isProduct ? Colors.blue : Colors.orange;
                          
                          return ListTile(
                            title: Row(
                              children: [
                                Expanded(child: Text(name)),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: typeColor.withValues(alpha: 0.1),
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: Text(
                                    typeLabel,
                                    style: TextStyle(fontSize: 10, color: typeColor),
                                  ),
                                ),
                              ],
                            ),
                            subtitle: Text('$calories ккал / 100г'),
                            trailing: IconButton(
                              icon: const Icon(Icons.add_circle_outline),
                              onPressed: () => _addItem(item),
                            ),
                            onTap: () => _addItem(item),
                          );
                        },
                      ),
          ),
          
          // Selected items section
          if (_selectedItems.isNotEmpty) ...[
            const Divider(),
            Container(
              constraints: const BoxConstraints(maxHeight: 200),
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
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Color(AppConstants.primaryColor).withValues(alpha: 0.1),
              ),
              child: Column(
                children: [
                  Text(
                    'Всего: ${_getTotalCalories()} ккал',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Б:${_getTotalProteins()}г  Ж:${_getTotalFats()}г  У:${_getTotalCarbs()}г',
                    style: const TextStyle(fontSize: 14),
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
