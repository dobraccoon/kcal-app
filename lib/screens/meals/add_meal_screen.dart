import 'package:flutter/material.dart';
import '../../models/meal.dart';
import '../../models/product.dart';
import '../../models/dish.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_dish_service.dart';
import '../../services/local/local_meal_service.dart';
import '../../utils/constants.dart';

class AddMealScreen extends StatefulWidget {
  final String? date; // Date for creating the meal (format: yyyy-MM-dd)
  final Meal? meal; // Optional meal for editing

  const AddMealScreen({super.key, this.date, this.meal});

  @override
  State<AddMealScreen> createState() => _AddMealScreenState();
}

class _AddMealScreenState extends State<AddMealScreen> {
  final LocalProductService _productService = LocalProductService();
  final LocalDishService _dishService = LocalDishService();
  final LocalMealService _mealService = LocalMealService();
  final TextEditingController _searchController = TextEditingController();

  List<Product> _allProducts = [];
  List<Dish> _allDishes = [];
  List<dynamic> _filteredItems = []; // Mix of Product and Dish
  Map<int, int> _selectedProducts = {}; // productId -> weight
  String _selectedMealType = AppConstants.mealTypes[0]; // Breakfast by default
  bool _isLoadingProducts = true;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _loadAllProducts();
    _loadMealData();
  }

  void _loadMealData() {
    if (widget.meal != null) {
      // Load existing meal data for editing
      setState(() {
        _selectedMealType = widget.meal!.mealType;
        // Load products from meal
        if (widget.meal!.products != null) {
          for (final mealProduct in widget.meal!.products!) {
            _selectedProducts[mealProduct.productId] = mealProduct.weight;
          }
        }
      });
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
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
    setState(() {
      if (query.isEmpty) {
        _filteredProducts = _allProducts;
      } else {
        _filteredProducts = _allProducts
            .where((product) => product.name.toLowerCase().contains(query.toLowerCase()))
            .toList();
      }
    });
  }

  Future<void> _addProduct(Product product) async {
    // Show weight dialog immediately
    final weight = await showDialog<int>(
      context: context,
      builder: (context) => _WeightDialog(
        productName: product.name,
      ),
    );
    
    if (weight != null && weight > 0) {
      setState(() {
        _selectedProducts[product.id!] = weight;
      });
    }
  }

  void _removeProduct(int productId) {
    setState(() {
      _selectedProducts.remove(productId);
    });
  }

  void _updateWeight(int productId, int weight) {
    setState(() {
      _selectedProducts[productId] = weight;
    });
  }

  int _getTotalCalories() {
    int total = 0;
    for (var entry in _selectedProducts.entries) {
      final product = _allProducts.firstWhere((p) => p.id == entry.key);
      final calculated = product.calculateForWeight(entry.value);
      total += calculated['calories'] as int;
    }
    return total;
  }

  int _getTotalProteins() {
    int total = 0;
    for (var entry in _selectedProducts.entries) {
      final product = _allProducts.firstWhere((p) => p.id == entry.key);
      final calculated = product.calculateForWeight(entry.value);
      total += calculated['proteins'] as int;
    }
    return total;
  }

  int _getTotalFats() {
    int total = 0;
    for (var entry in _selectedProducts.entries) {
      final product = _allProducts.firstWhere((p) => p.id == entry.key);
      final calculated = product.calculateForWeight(entry.value);
      total += calculated['fats'] as int;
    }
    return total;
  }

  int _getTotalCarbs() {
    int total = 0;
    for (var entry in _selectedProducts.entries) {
      final product = _allProducts.firstWhere((p) => p.id == entry.key);
      final calculated = product.calculateForWeight(entry.value);
      total += calculated['carbohydrates'] as int;
    }
    return total;
  }

  Future<void> _saveMeal() async {
    if (_selectedProducts.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Выберите хотя бы один продукт'),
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
        // Update existing meal - delete old and create new with same date
        await _mealService.delete(widget.meal!.id!);
      }
      
      final dateToUse = widget.meal?.date ?? widget.date ?? DateTime.now().toIso8601String().split('T')[0];
      
      // Convert selected products to the format expected by service
      final productsForMeal = _selectedProducts.entries
          .map((entry) => {
                'productId': entry.key,
                'weight': entry.value,
              })
          .toList();

      await _mealService.createMealWithProducts(
        dateToUse,
        _selectedMealType,
        productsForMeal,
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
          ),
          const SizedBox(height: 16),
          
          // Product list
          Expanded(
            child: _isLoadingProducts
                ? const Center(child: CircularProgressIndicator())
                : _filteredProducts.isEmpty
                    ? const Center(child: Text('Продукты не найдены'))
                    : ListView.builder(
                        itemCount: _filteredProducts.length,
                        itemBuilder: (context, index) {
                          final product = _filteredProducts[index];
                          final isSelected = _selectedProducts.containsKey(product.id);
                          
                          return ListTile(
                            title: Text(product.name),
                            subtitle: Text(
                              '${product.calories.toStringAsFixed(0)} ккал / 100г',
                            ),
                            trailing: isSelected
                                ? const Icon(Icons.check_circle,
                                    color: Color(AppConstants.primaryColor))
                                : IconButton(
                                    icon: const Icon(Icons.add_circle_outline),
                                    onPressed: () => _addProduct(product),
                                  ),
                            onTap: isSelected ? null : () => _addProduct(product),
                          );
                        },
                      ),
          ),
          
          // Selected products section
          if (_selectedProducts.isNotEmpty) ...[
            const Divider(),
            Container(
              constraints: const BoxConstraints(maxHeight: 200),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Text(
                      'Выбрано продуктов: ${_selectedProducts.length}',
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  Expanded(
                    child: ListView.builder(
                      itemCount: _selectedProducts.length,
                      itemBuilder: (context, index) {
                        final productId = _selectedProducts.keys.elementAt(index);
                        final weight = _selectedProducts[productId]!;
                        final product = _allProducts.firstWhere((p) => p.id == productId);
                        
                        return ListTile(
                          dense: true,
                          title: Text(product.name),
                          subtitle: Text('$weightг'),
                          trailing: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              IconButton(
                                icon: const Icon(Icons.edit, size: 20),
                                onPressed: () async {
                                  final newWeight = await showDialog<int>(
                                    context: context,
                                    builder: (context) => _WeightDialog(
                                      initialWeight: weight,
                                      productName: product.name,
                                    ),
                                  );
                                  if (newWeight != null) {
                                    _updateWeight(productId, newWeight);
                                  }
                                },
                              ),
                              IconButton(
                                icon: const Icon(Icons.delete, size: 20),
                                onPressed: () => _removeProduct(productId),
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
      floatingActionButton: _selectedProducts.isNotEmpty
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
