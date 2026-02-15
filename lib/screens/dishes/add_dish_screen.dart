import 'package:flutter/material.dart';
import '../../models/dish.dart';
import '../../models/product.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_dish_service.dart';
import '../../utils/constants.dart';
import 'product_selection_dialog.dart';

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

  final Map<int, int> _selectedIngredients = {}; // productId -> weight
  final Map<int, Product> _referencedProducts = {}; // productId -> Product cache
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _loadDishData();
  }



  Future<void> _loadDishData() async {
    if (widget.dish != null) {
      _nameController.text = widget.dish!.name;
      
      if (widget.dish!.ingredients != null) {
        final ingredientIds = widget.dish!.ingredients!.map((i) => i.productId).toList();
        final products = await _productService.getByIds(ingredientIds);
        
        setState(() {
          for (final product in products) {
            _referencedProducts[product.id!] = product;
          }
          
          for (final ingredient in widget.dish!.ingredients!) {
            _selectedIngredients[ingredient.productId] = ingredient.weight;
          }
        });
      }
    }
  }



  @override
  void dispose() {
    _nameController.dispose();
    super.dispose();
  }

  Future<void> _showProductSelection() async {
    final Product? product = await showDialog<Product>(
      context: context,
      builder: (context) => const ProductSelectionDialog(),
    );

    if (product != null) {
      _addIngredient(product);
    }
  }

  Future<void> _addIngredient(Product product) async {
    // Add to reference map
    _referencedProducts[product.id!] = product;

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
      final product = _referencedProducts[entry.key];
      if (product == null) continue;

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
            content: Text('Ошибка: ${e.toString().replaceAll('Exception: ', '')}'),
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
                  final product = _referencedProducts[productId]!;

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


        ],
      ),
      floatingActionButton: Column(
        mainAxisAlignment: MainAxisAlignment.end,
        children: [
          FloatingActionButton.extended(
            onPressed: _showProductSelection,
            icon: const Icon(Icons.add),
            label: const Text('Добавить ингредиент'),
            heroTag: 'add_ingredient_fab', // Unique tag for multiple FABs
          ),
          if (_selectedIngredients.isNotEmpty) ...[
            const SizedBox(height: 16),
            FloatingActionButton.extended(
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
              heroTag: 'save_dish_fab', // Unique tag for multiple FABs
            ),
          ],
        ],
      ),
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
