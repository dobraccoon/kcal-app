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

  // Получить список продуктов по ID
  Future<List<Product>> getByIds(List<int> ids) async {
    if (ids.isEmpty) return [];
    
    final db = await _dbHelper.database;
    final placeholders = List.filled(ids.length, '?').join(',');
    final List<Map<String, dynamic>> maps = await db.query(
      'products',
      where: 'id IN ($placeholders)',
      whereArgs: ids,
    );

    return List.generate(maps.length, (i) => Product.fromMap(maps[i]));
  }

  // Поиск продуктов по имени (регистронезависимый и с поддержкой fuzzy search)
  Future<List<Product>> search(String query) async {
    if (query.isEmpty) {
      return [];
    }

    final db = await _dbHelper.database;
    
    // Получаем все продукты для fuzzy search
    final List<Map<String, dynamic>> allMaps = await db.query(
      'products',
      orderBy: 'name ASC',
    );
    
    final allProducts = List.generate(allMaps.length, (i) => Product.fromMap(allMaps[i]));
    
    // Нормализуем запрос (приводим к нижнему регистру и убираем лишние пробелы)
    final normalizedQuery = query.toLowerCase().trim();
    
    // Фильтруем и сортируем продукты по релевантности
    final results = allProducts.where((product) {
      final productName = product.name.toLowerCase();
      return _calculateRelevanceScore(normalizedQuery, productName) > 0;
    }).toList();
    
    // Сортируем по релевантности (больше score = выше релевантность)
    results.sort((a, b) {
      final scoreA = _calculateRelevanceScore(normalizedQuery, a.name.toLowerCase());
      final scoreB = _calculateRelevanceScore(normalizedQuery, b.name.toLowerCase());
      return scoreB.compareTo(scoreA);
    });
    
    // Ограничиваем до 20 результатов
    return results.take(20).toList();
  }
  
  // Вычисляет релевантность запроса к названию продукта
  // Возвращает score: 0 = не подходит, чем больше - тем релевантнее
  int _calculateRelevanceScore(String query, String productName) {
    // 1. Точное совпадение (регистронезависимо) - максимальный score
    if (productName == query) {
      return 1000;
    }
    
    // 2. Начинается с запроса - очень высокий score
    if (productName.startsWith(query)) {
      return 500;
    }
    
    // 3. Содержит запрос как подстроку - высокий score
    if (productName.contains(query)) {
      return 300;
    }
    
    // 4. Fuzzy match - содержит все символы запроса в правильном порядке
    // Например: "хлб" найдет "Хлеб", "еченнье" найдет "Печенье"
    if (_fuzzyMatch(query, productName)) {
      // Чем меньше пропущенных символов, тем выше score
      final matchQuality = _calculateFuzzyMatchQuality(query, productName);
      return 100 + matchQuality;
    }
    
    // Не подходит
    return 0;
  }
  
  // Проверяет, содержит ли productName все символы query в правильном порядке
  // (с возможными пропусками символов между ними)
  bool _fuzzyMatch(String query, String productName) {
    if (query.isEmpty) return true;
    if (productName.isEmpty) return false;
    
    int queryIndex = 0;
    int productIndex = 0;
    
    while (queryIndex < query.length && productIndex < productName.length) {
      if (query[queryIndex] == productName[productIndex]) {
        queryIndex++;
      }
      productIndex++;
    }
    
    // Если все символы query найдены в правильном порядке
    return queryIndex == query.length;
  }
  
  // Вычисляет качество fuzzy match (чем больше - тем лучше)
  // Учитывает количество пропущенных символов и длину совпадения
  int _calculateFuzzyMatchQuality(String query, String productName) {
    if (query.isEmpty || productName.isEmpty) return 0;
    
    // Находим позиции совпадений
    int queryIndex = 0;
    int firstMatch = -1;
    int lastMatch = -1;
    
    for (int i = 0; i < productName.length && queryIndex < query.length; i++) {
      if (productName[i] == query[queryIndex]) {
        if (firstMatch == -1) firstMatch = i;
        lastMatch = i;
        queryIndex++;
      }
    }
    
    if (firstMatch == -1) return 0;
    
    // Вычисляем качество: чем меньше расстояние между первым и последним совпадением,
    // и чем больше процент совпавших символов, тем выше качество
    final matchSpan = lastMatch - firstMatch + 1;
    final matchRatio = query.length / matchSpan;
    
    // Бонус за то, что совпадение начинается близко к началу
    final startBonus = (productName.length - firstMatch) * 2;
    
    return (matchRatio * 50).round() + startBonus;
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

