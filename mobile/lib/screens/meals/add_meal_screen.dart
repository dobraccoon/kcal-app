import 'package:flutter/material.dart';
import '../../models/product.dart';
import '../../services/api/product_service.dart';
import '../../services/api/meal_service.dart';
import '../../utils/constants.dart';

class AddMealScreen extends StatefulWidget {
  const AddMealScreen({super.key});

  @override
  State<AddMealScreen> createState() => _AddMealScreenState();
}

class _AddMealScreenState extends State<AddMealScreen> {
  final ProductService _productService = ProductService();
  final MealService _mealService = MealService();
  final TextEditingController _searchController = TextEditingController();
  final TextEditingController _weightController = TextEditingController(text: '100');

  List<Product> _searchResults = [];
  Product? _selectedProduct;
  String _selectedMealType = AppConstants.mealTypes[3]; // Перекус по умолчанию
  bool _isSearching = false;
  bool _isSaving = false;

  @override
  void dispose() {
    _searchController.dispose();
    _weightController.dispose();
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

  @override
  Widget build(BuildContext context) {
    final calculated = _calculateNutrition();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Добавить прием пищи'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Поиск продукта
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

