import 'dart:convert';
import 'dart:io' show Platform;
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:sqflite/sqflite.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:path/path.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  // Check if running on desktop platform
  bool get _isDesktop {
    if (kIsWeb) return false;
    return Platform.isMacOS || Platform.isWindows || Platform.isLinux;
  }

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('kcal_app.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    debugPrint('🔄 [DB] _initDB вызван');
    
    // Initialize sqflite FFI for desktop platforms
    if (_isDesktop) {
      debugPrint('🖥️ [DB] Desktop platform detected, initializing sqflite FFI');
      sqfliteFfiInit();
      databaseFactory = databaseFactoryFfi;
    }
    
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    debugPrint('📁 [DB] Путь к БД: $path');

    final db = await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
      onOpen: (db) {
        debugPrint('✅ [DB] База данных открыта');
      },
    );
    
    
    debugPrint('🔄 [DB] Вызываем _loadDefaultProductsIfNeeded...');
    // Проверяем, нужно ли загрузить предустановленные продукты
    await _loadDefaultProductsIfNeeded(db);
    debugPrint('✅ [DB] _loadDefaultProductsIfNeeded завершена');
    
    return db;
  }

  Future<void> _createDB(Database db, int version) async {
    // Таблица meals (приемы пищи)
    await db.execute('''
      CREATE TABLE meals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        meal_type TEXT NOT NULL,
        weight INTEGER NOT NULL,
        calories INTEGER NOT NULL,
        proteins INTEGER NOT NULL,
        fats INTEGER NOT NULL,
        carbohydrates INTEGER NOT NULL,
        date TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    ''');

    // Таблица products (продукты)
    await db.execute('''
      CREATE TABLE products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        weight INTEGER NOT NULL,
        calories INTEGER NOT NULL,
        proteins INTEGER NOT NULL,
        fats INTEGER NOT NULL,
        carbohydrates INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )
    ''');

    // Индексы для быстрого поиска
    await db.execute('CREATE INDEX idx_meals_date ON meals(date)');
    await db.execute('CREATE INDEX idx_products_name ON products(name)');
  }

  // Загружает предустановленные продукты из JSON, если база пустая
  Future<void> _loadDefaultProductsIfNeeded(Database db) async {
    debugPrint('🔄 [DB] Начало проверки загрузки продуктов');
    try {
      debugPrint('🔄 [DB] Проверка необходимости загрузки продуктов...');
      
      // Проверяем, есть ли уже продукты в базе
      debugPrint('🔄 [DB] Выполняем запрос COUNT...');
      final countResult = await db.rawQuery('SELECT COUNT(*) as count FROM products');
      final count = Sqflite.firstIntValue(countResult) ?? 0;
      
      debugPrint('📊 [DB] Текущее количество продуктов в БД: $count');
      
      if (count > 0) {
        debugPrint('✅ [DB] Продукты уже есть в БД ($count шт.), пропускаем загрузку');
        return;
      }
      
      debugPrint('📦 [DB] Начинаем загрузку продуктов из products.json...');
      
      // Загружаем JSON файл
      debugPrint('📦 [DB] Загружаем файл products.json...');
      final String jsonString = await rootBundle.loadString('products.json');
      debugPrint('✅ [DB] JSON файл загружен, размер: ${jsonString.length} символов');
      
      debugPrint('📦 [DB] Парсим JSON...');
      final List<dynamic> jsonList = json.decode(jsonString);
      debugPrint('✅ [DB] JSON распарсен, найдено ${jsonList.length} продуктов');
      
      // Подготавливаем данные для вставки
      debugPrint('📦 [DB] Подготавливаем данные для вставки...');
      final batch = db.batch();
      final now = DateTime.now().millisecondsSinceEpoch;
      int successCount = 0;
      int errorCount = 0;
      
      // Используем Set для отслеживания уже добавленных продуктов (чтобы избежать дубликатов)
      final Set<String> addedProducts = {};
      
      for (final item in jsonList) {
        try {
          final productName = item['name'] as String;
          
          // Пропускаем дубликаты
          if (addedProducts.contains(productName)) {
            debugPrint('⚠️ [DB] Пропущен дубликат: "$productName"');
            errorCount++;
            continue;
          }
          
          // Преобразуем формат: protein -> proteins, fat -> fats, carbs -> carbohydrates
          // Все значения округляем до целых (в JSON могут быть дробные)
          final productMap = {
            'name': productName,
            'weight': 100, // Все продукты в JSON на 100г
            'calories': ((item['calories'] ?? 0) as num).round(),
            'proteins': ((item['protein'] ?? 0) as num).round(),
            'fats': ((item['fat'] ?? 0) as num).round(),
            'carbohydrates': ((item['carbs'] ?? 0) as num).round(),
            'created_at': now,
          };
          
          batch.insert('products', productMap, conflictAlgorithm: ConflictAlgorithm.ignore);
          addedProducts.add(productName);
          successCount++;
        } catch (e) {
          errorCount++;
          debugPrint('⚠️ [DB] Ошибка при подготовке продукта "${item['name']}": $e');
        }
      }
      
      debugPrint('💾 [DB] Вставляем $successCount продуктов в БД...');
      await batch.commit(noResult: true);
      debugPrint('✅ [DB] Batch commit выполнен');
      
      // Проверяем результат
      debugPrint('📊 [DB] Проверяем результат...');
      final finalCountResult = await db.rawQuery('SELECT COUNT(*) as count FROM products');
      final finalCount = Sqflite.firstIntValue(finalCountResult) ?? 0;
      
      debugPrint('✅ [DB] Загрузка завершена! Загружено продуктов: $successCount, ошибок: $errorCount');
      debugPrint('📊 [DB] Итого продуктов в БД: $finalCount');
    } catch (e, stackTrace) {
      debugPrint('❌ [DB] Ошибка при загрузке предустановленных продуктов: $e');
      debugPrint('❌ [DB] Тип ошибки: ${e.runtimeType}');
      debugPrint('❌ [DB] Stack trace: $stackTrace');
      // Не прерываем работу приложения, если не удалось загрузить продукты
    }
    debugPrint('🔄 [DB] Конец проверки загрузки продуктов');
  }

  // Публичный метод для принудительной загрузки продуктов (для отладки)
  Future<void> loadDefaultProducts() async {
    final db = await database;
    await _loadDefaultProductsIfNeeded(db);
  }

  Future<void> close() async {
    final db = await database;
    await db.close();
  }
}

