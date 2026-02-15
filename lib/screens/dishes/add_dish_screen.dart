import 'package:flutter/material.dart';
import '../../models/dish.dart';
import '../../models/product.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_dish_service.dart';
import '../../utils/constants.dart';
import '../products/add_product_screen.dart';

class AddDishScreen extends StatefulWidget {
  final Dish? dish; // Optional for editing

  const AddDishScreen({super.key, this.dish});

  @override
  State<AddDishScreen> createState() => _AddDishScreenState();
}

class _AddDishScreenState extends State<AddDishScreen> {
  final LocalProductService _productService = LocalProductService();
  final LocalDishService _dishService = LocalDishService();
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _searchController = TextEditingController();

  List<Product> _allProducts = [];
  List<Product> _filteredProducts = [];
  final Map<int, int> _selectedIngredients = {}; // productId -> weight
  bool _isLoadingProducts = true;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _loadAllProducts();
    _loadDishData();
    _searchController.addListener(_filterProducts);
  }

  void _filterProducts() {
    final query = _searchController.text.toLowerCase();
    setState(() {
      if (query.isEmpty) {
        _filteredProducts = _allProducts;
      } else {
        _filteredProducts = _allProducts
            .where((p) => p.name.toLowerCase().contains(query))
            .toList();
      }
    });
  }

  void _loadDishData() {
    if (widget.dish != null) {
      _nameController.text = widget.dish!.name;
      
      if (widget.dish!.ingredients != null) {
        for (final ingredient in widget.dish!.ingredients!) {
          _selectedIngredients[ingredient.productId] = ingredient.weight;
        }
      }
    }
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
    }

  }

  Future<void> _navigateToAddProduct() async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const AddProductScreen()),
    );
    if (result == true) {
      await _loadAllProducts();
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _addIngredient(Product product) async {
    final weight = await showDialog<int>(
      context: context,
      builder: (context) => _WeightDialog(
        productName: product.name,
      ),
    );
    
    if (weight != null && weight > 0) {
      setState(() {
        _selectedIngredients[product.id!] = weight;
      });
    }
  }

  void _removeIngredient(int productId) {
    setState(() {
      _selectedIngredients.remove(productId);
    });
  }

  void _updateWeight(int productId, int weight) {
    setState(() {
      _selectedIngredients[productId] = weight;
    });
  }

  Map<String, int> _calculateNutrition() {
    if (_selectedIngredients.isEmpty) {
      return {
        'totalWeight': 0,
        'caloriesPer100g': 0,
        'proteinsPer100g': 0,
        'fatsPer100g': 0,
        'carbohydratesPer100g': 0,
      };
    }

    int totalWeight = 0;
    int totalCalories = 0;
    int totalProteins = 0;
    int totalFats = 0;
    int totalCarbohydrates = 0;

    for (var entry in _selectedIngredients.entries) {
      final product = _allProducts.firstWhere((p) => p.id == entry.key);
      final weight = entry.value;
      totalWeight += weight;

      final calculated = product.calculateForWeight(weight);
      totalCalories += calculated['calories'] as int;
      totalProteins += calculated['proteins'] as int;
      totalFats += calculated['fats'] as int;
      totalCarbohydrates += calculated['carbohydrates'] as int;
    }

    return {
      'totalWeight': totalWeight,
      'caloriesPer100g': totalWeight > 0 
          ? (totalCalories * 100 / totalWeight).round() 
          : 0,
      'proteinsPer100g': totalWeight > 0 
          ? (totalProteins * 100 / totalWeight).round() 
          : 0,
      'fatsPer100g': totalWeight > 0 
          ? (totalFats * 100 / totalWeight).round() 
          : 0,
      'carbohydratesPer100g': totalWeight > 0 
          ? (totalCarbohydrates * 100 / totalWeight).round() 
          : 0,
    };
  }

  Future<void> _saveDish() async {
    final name = _nameController.text.trim();
    
    if (name.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Введите название блюда'),
          backgroundColor: Color(AppConstants.errorColor),
        ),
      );
      return;
    }

    if (_selectedIngredients.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Добавьте хотя бы один ингредиент'),
          backgroundColor: Color(AppConstants.errorColor),
        ),
      );
      return;
    }

    setState(() {
      _isSaving = true;
    });

    try {
      final ingredients = _selectedIngredients.entries
          .map((entry) => {
                'productId': entry.key,
                'weight': entry.value,
              })
          .toList();

      if (widget.dish != null) {
        // Update existing dish
        await _dishService.updateDish(
          dishId: widget.dish!.id!,
          name: name,
          description: null,
          ingredients: ingredients,
        );
      } else {
        // Create new dish
        await _dishService.createDish(
          name: name,
          description: null,
          ingredients: ingredients,
        );
      }

      if (mounted) {
        setState(() {
          _isSaving = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(widget.dish != null ? 'Блюдо обновлено' : 'Блюдо создано'),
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
    final nutrition = _calculateNutrition();

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.dish != null ? 'Редактировать блюдо' : 'Создать блюдо'),
      ),
      body: Column(
        children: [
          // Form section
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Name field
                TextField(
                  controller: _nameController,
                  decoration: const InputDecoration(
                    labelText: 'Название блюда',
                    hintText: 'Например: Греческий салат',
                    border: OutlineInputBorder(),
                  ),
                ),
              ],
            ),
          ),

          // Nutrition summary
          if (_selectedIngredients.isNotEmpty)
            Container(
              padding: const EdgeInsets.all(16),
              margin: const EdgeInsets.symmetric(horizontal: 16),
              decoration: BoxDecoration(
                color: const Color(AppConstants.primaryColor).withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Пищевая ценность на 100г:',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _NutritionPill(
                        label: 'Ккал',
                        value: nutrition['caloriesPer100g']!,
                      ),
                      _NutritionPill(
                        label: 'Б',
                        value: nutrition['proteinsPer100g']!,
                      ),
                      _NutritionPill(
                        label: 'Ж',
                        value: nutrition['fatsPer100g']!,
                      ),
                      _NutritionPill(
                        label: 'У',
                        value: nutrition['carbohydratesPer100g']!,
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Общий вес: ${nutrition['totalWeight']}г',
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.grey[600],
                    ),
                  ),
                ],
              ),
            ),

          const SizedBox(height: 16),

          // Selected ingredients section
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Ингредиенты (${_selectedIngredients.length})',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),

          // Ingredients list
          if (_selectedIngredients.isNotEmpty)
            Expanded(
              flex: 1,
              child: ListView.builder(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                itemCount: _selectedIngredients.length,
                itemBuilder: (context, index) {
                  final productId = _selectedIngredients.keys.elementAt(index);
                  final weight = _selectedIngredients[productId]!;
                  final product = _allProducts.firstWhere((p) => p.id == productId);

                  return Card(
                    margin: const EdgeInsets.only(bottom: 8),
                    child: ListTile(
                      title: Text(product.name),
                      subtitle: Text('$weight г'),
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
                            onPressed: () => _removeIngredient(productId),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),

          // Available products section
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Доступные продукты:',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: _searchController,
                  decoration: const InputDecoration(
                    hintText: 'Поиск продуктов...',
                    prefixIcon: Icon(Icons.search),
                    border: OutlineInputBorder(),
                    contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  ),
                ),
              ],
            ),
          ),

          // Available products list
          Expanded(
            flex: 2,
            child: _isLoadingProducts
                ? const Center(child: CircularProgressIndicator())
                : _filteredProducts.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              _searchController.text.isEmpty
                                  ? 'Нет доступных продуктов'
                                  : 'Продукты не найдены',
                              style: TextStyle(color: Colors.grey[600]),
                            ),
                            if (_searchController.text.isNotEmpty) ...[
                              const SizedBox(height: 16),
                              ElevatedButton.icon(
                                onPressed: _navigateToAddProduct,
                                icon: const Icon(Icons.add),
                                label: const Text('Создать продукт'),
                              ),
                            ],
                          ],
                        ),
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        itemCount: _filteredProducts.length,
                        itemBuilder: (context, index) {
                          final product = _filteredProducts[index];
                      final isSelected = _selectedIngredients.containsKey(product.id);

                      return ListTile(
                        title: Text(product.name),
                        subtitle: Text('${product.calories} ккал / 100г'),
                        trailing: isSelected
                            ? const Icon(Icons.check_circle, 
                                color: Color(AppConstants.primaryColor))
                            : IconButton(
                                icon: const Icon(Icons.add_circle_outline),
                                onPressed: () => _addIngredient(product),
                              ),
                        onTap: isSelected ? null : () => _addIngredient(product),
                      );
                    },
                  ),
          ),
        ],
      ),
      floatingActionButton: _selectedIngredients.isNotEmpty
          ? FloatingActionButton.extended(
              onPressed: _isSaving ? null : _saveDish,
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
              label: Text(widget.dish != null ? 'Обновить' : 'Создать'),
            )
          : null,
    );
  }
}

// Nutrition pill widget
class _NutritionPill extends StatelessWidget {
  final String label;
  final int value;

  const _NutritionPill({
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: Colors.grey[600],
          ),
        ),
        Text(
          value.toString(),
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }
}

// Weight input dialog
class _WeightDialog extends StatefulWidget {
  final String productName;
  final int? initialWeight;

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
          hintText: 'Введите вес ингредиента',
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
            Navigator.pop(context, weight);
          },
          child: const Text('OK'),
        ),
      ],
    );
  }
}
