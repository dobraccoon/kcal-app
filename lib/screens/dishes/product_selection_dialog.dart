import 'package:flutter/material.dart';
import '../../models/product.dart';
import '../../models/dish.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_dish_service.dart';
import '../products/add_product_screen.dart';
import '../dishes/add_dish_screen.dart';
import '../../utils/constants.dart';

class ProductSelectionDialog extends StatefulWidget {
  final bool allowDishes;

  const ProductSelectionDialog({
    super.key, 
    this.allowDishes = false,
  });

  @override
  State<ProductSelectionDialog> createState() => _ProductSelectionDialogState();
}

class _ProductSelectionDialogState extends State<ProductSelectionDialog> {
  final LocalProductService _productService = LocalProductService();
  final LocalDishService _dishService = LocalDishService();
  final TextEditingController _searchController = TextEditingController();
  
  List<dynamic> _allProducts = [];
  List<dynamic> _filteredProducts = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadAllProducts();
    _searchController.addListener(_filterProducts);
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadAllProducts() async {
    setState(() => _isLoading = true);
    try {
      final products = await _productService.getAll();
      final dishes = widget.allowDishes ? await _dishService.getAllDishes() : <Dish>[];
      
      if (mounted) {
        setState(() {
          _allProducts = [...products, ...dishes];
          _filteredProducts = _allProducts;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _filterProducts() {
    final query = _searchController.text.toLowerCase();
    setState(() {
      if (query.isEmpty) {
        _filteredProducts = _allProducts;
      } else {
        _filteredProducts = _allProducts.where((item) {
          final name = item is Product ? item.name : (item as Dish).name;
          return name.toLowerCase().contains(query);
        }).toList();
      }
    });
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

  Future<void> _navigateToCreateDish() async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const AddDishScreen()),
    );
    if (result == true) {
      await _loadAllProducts();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Container(
        padding: const EdgeInsets.all(16),
        constraints: const BoxConstraints(maxHeight: 600, maxWidth: 400),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Выберите продукт',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _searchController,
              decoration: const InputDecoration(
                hintText: 'Поиск продукта...',
                prefixIcon: Icon(Icons.search),
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              ),
              autofocus: true,
            ),
            const SizedBox(height: 16),
            Expanded(
              child: _isLoading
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
                              const SizedBox(height: 16),
                              ElevatedButton.icon(
                                onPressed: _navigateToAddProduct,
                                icon: const Icon(Icons.add),
                                label: const Text('Создать продукт'),
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: const Color(AppConstants.primaryColor),
                                  foregroundColor: Colors.white,
                                ),
                              ),
                              if (widget.allowDishes) ...[
                                const SizedBox(height: 8),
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
                            ],
                          ),
                        )
                      : ListView.builder(
                          itemCount: _filteredProducts.length,
                          itemBuilder: (context, index) {
                            final item = _filteredProducts[index];
                            final isProduct = item is Product;
                            final name = isProduct ? item.name : (item as Dish).name;
                            final calories = isProduct ? item.calories : (item as Dish).caloriesPer100g;
                            final typeIcon = isProduct ? Icons.restaurant : Icons.restaurant_menu;
                            final typeColor = isProduct ? Colors.blue : Colors.orange;
                            
                            return ListTile(
                              leading: Icon(typeIcon, color: typeColor),
                              title: Text(name),
                              subtitle: Text('$calories ккал / 100г'),
                              onTap: () => Navigator.pop(context, item),
                              trailing: const Icon(Icons.chevron_right),
                            );
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }
}
