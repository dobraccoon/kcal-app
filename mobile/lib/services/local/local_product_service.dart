import '../database/database_helper.dart';
import '../../models/product.dart';

class LocalProductService {
  final DatabaseHelper _dbHelper = DatabaseHelper.instance;

  // Получить все продукты
  Future<List<Product>> getAll() async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'products',
      orderBy: 'name ASC',
    );
    return List.generate(maps.length, (i) => Product.fromMap(maps[i]));
  }

  // Получить продукт по ID
  Future<Product> getById(int id) async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'products',
      where: 'id = ?',
      whereArgs: [id],
    );

    if (maps.isEmpty) {
      throw Exception('Product with id $id not found');
    }

    return Product.fromMap(maps.first);
  }

  // Поиск продуктов по имени
  Future<List<Product>> search(String name) async {
    final db = await _dbHelper.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'products',
      where: 'name LIKE ?',
      whereArgs: ['%$name%'],
      orderBy: 'name ASC',
    );
    return List.generate(maps.length, (i) => Product.fromMap(maps[i]));
  }

  // Создать продукт
  Future<Product> create(Product product) async {
    final db = await _dbHelper.database;
    final productMap = product.toMap();
    productMap.remove('id'); // Убираем id для автоинкремента
    
    try {
      final id = await db.insert('products', productMap);
      return product.copyWith(id: id);
    } catch (e) {
      // Если продукт с таким именем уже существует
      if (e.toString().contains('UNIQUE constraint failed')) {
        throw Exception('Продукт с таким названием уже существует');
      }
      rethrow;
    }
  }

  // Обновить продукт
  Future<Product> update(int id, Product product) async {
    final db = await _dbHelper.database;
    final productMap = product.toMap();
    productMap.remove('id'); // Убираем id из данных для обновления
    productMap.remove('created_at'); // Не обновляем created_at
    
    try {
      final rowsAffected = await db.update(
        'products',
        productMap,
        where: 'id = ?',
        whereArgs: [id],
      );
      
      if (rowsAffected == 0) {
        throw Exception('Product with id $id not found');
      }
      
      return product.copyWith(id: id);
    } catch (e) {
      // Если продукт с таким именем уже существует
      if (e.toString().contains('UNIQUE constraint failed')) {
        throw Exception('Продукт с таким названием уже существует');
      }
      rethrow;
    }
  }

  // Удалить продукт
  Future<void> delete(int id) async {
    final db = await _dbHelper.database;
    final rowsAffected = await db.delete(
      'products',
      where: 'id = ?',
      whereArgs: [id],
    );
    
    if (rowsAffected == 0) {
      throw Exception('Product with id $id not found');
    }
  }
}

