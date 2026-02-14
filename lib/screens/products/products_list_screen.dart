import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_slidable/flutter_slidable.dart';
import 'package:intl/intl.dart';
import '../../models/product.dart';
import '../../services/local/local_product_service.dart';
import '../../services/local/local_meal_service.dart';
import '../../services/local/csv_service.dart';
import '../../utils/constants.dart';
import '../profile/profile_screen.dart';
import 'add_product_screen.dart';
import 'edit_product_screen.dart';

class ProductsListScreen extends StatefulWidget {
  const ProductsListScreen({super.key});

  @override
  State<ProductsListScreen> createState() => _ProductsListScreenState();
}

class _ProductsListScreenState extends State<ProductsListScreen> {
  final LocalProductService _productService = LocalProductService();
  final LocalMealService _mealService = LocalMealService();
  final CsvService _csvService = CsvService();
  final TextEditingController _searchController = TextEditingController();

  List<Product> _products = [];
  List<Product> _filteredProducts = [];
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadProducts();
    _searchController.addListener(_filterProducts);
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadProducts() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final products = await _productService.getAll();
      setState(() {
        _products = products;
        _filteredProducts = products;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  void _filterProducts() {
    final query = _searchController.text.toLowerCase();
    setState(() {
      if (query.isEmpty) {
        _filteredProducts = _products;
      } else {
        _filteredProducts = _products
            .where((product) => product.name.toLowerCase().contains(query))
            .toList();
      }
    });
  }

  Future<void> _deleteProduct(int id) async {
    try {
      await _productService.delete(id);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Продукт удален')),
        );
        await _loadProducts();
      }
    } catch (e) {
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

  Future<void> _navigateToAdd() async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const AddProductScreen()),
    );
    if (result == true) {
      await _loadProducts();
    }
  }

  Future<void> _navigateToEdit(Product product) async {
    final result = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => EditProductScreen(product: product),
      ),
    );
    if (result == true) {
      await _loadProducts();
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
        title: const Text('Продукты'),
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
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.error_outline, size: 64, color: Color(AppConstants.errorColor)),
                      const SizedBox(height: 16),
                      Text('Ошибка: $_error'),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: _loadProducts,
                        child: const Text('Повторить'),
                      ),
                    ],
                  ),
                )
              : Column(
                  children: [
                    // Поиск
                    Padding(
                      padding: const EdgeInsets.all(16.0),
                      child: TextField(
                        controller: _searchController,
                        decoration: InputDecoration(
                          labelText: 'Поиск продуктов',
                          prefixIcon: const Icon(Icons.search),
                          suffixIcon: _searchController.text.isNotEmpty
                              ? IconButton(
                                  icon: const Icon(Icons.clear),
                                  onPressed: () {
                                    _searchController.clear();
                                  },
                                )
                              : null,
                          border: const OutlineInputBorder(),
                        ),
                      ),
                    ),
                    // Список продуктов
                    Expanded(
                      child: _filteredProducts.isEmpty
                          ? const Center(
                              child: Column(
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Icon(Icons.restaurant_menu, size: 64, color: Colors.grey),
                                  SizedBox(height: 16),
                                  Text(
                                    'Продукты не найдены',
                                    style: TextStyle(color: Colors.grey),
                                  ),
                                ],
                              ),
                            )
                          : RefreshIndicator(
                              onRefresh: _loadProducts,
                              child: ListView.builder(
                                itemCount: _filteredProducts.length,
                                itemBuilder: (context, index) {
                                  final product = _filteredProducts[index];
                                  return Slidable(
                                    endActionPane: ActionPane(
                                      motion: const DrawerMotion(),
                                      children: [
                                        SlidableAction(
                                          onPressed: (_) => _navigateToEdit(product),
                                          backgroundColor: Color(AppConstants.primaryColor),
                                          foregroundColor: Colors.white,
                                          icon: Icons.edit,
                                          label: 'Изменить',
                                        ),
                                        SlidableAction(
                                          onPressed: (_) => _deleteProduct(product.id!),
                                          backgroundColor: Color(AppConstants.errorColor),
                                          foregroundColor: Colors.white,
                                          icon: Icons.delete,
                                          label: 'Удалить',
                                        ),
                                      ],
                                    ),
                                    child: Card(
                                      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                                      child: ListTile(
                                        title: Text(
                                          product.name,
                                          style: const TextStyle(fontWeight: FontWeight.bold),
                                        ),
                                        subtitle: Text('${product.weight}г'),
                                        trailing: Column(
                                          mainAxisAlignment: MainAxisAlignment.center,
                                          crossAxisAlignment: CrossAxisAlignment.end,
                                          children: [
                                            Text(
                                              '${product.calories} ккал',
                                              style: const TextStyle(
                                                fontWeight: FontWeight.bold,
                                                color: Color(AppConstants.primaryColor),
                                              ),
                                            ),
                                            Text(
                                              'Б:${product.proteins} Ж:${product.fats} У:${product.carbohydrates}',
                                              style: const TextStyle(fontSize: 12),
                                            ),
                                          ],
                                        ),
                                        onTap: () => _navigateToEdit(product),
                                      ),
                                    ),
                                  );
                                },
                              ),
                            ),
                    ),
                  ],
                ),
      floatingActionButton: FloatingActionButton(
        onPressed: _navigateToAdd,
        backgroundColor: Color(AppConstants.primaryColor),
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}

