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
      version: 4,
      onCreate: _createDB,
      onUpgrade: _upgradeDB,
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
    debugPrint('🔨 [DB] Creating database schema version $version');
    
    // Simplified meals table (no nutrition data, just metadata)
    await db.execute('''
      CREATE TABLE meals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        meal_type TEXT NOT NULL,
        date TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    ''');

    // Products table (unchanged)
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

    // Dishes table (recipes created from products)
    await db.execute('''
      CREATE TABLE dishes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        total_weight INTEGER NOT NULL,
        calories_per_100g INTEGER NOT NULL,
        proteins_per_100g INTEGER NOT NULL,
        fats_per_100g INTEGER NOT NULL,
        carbohydrates_per_100g INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )
    ''');

    // Junction table: meal_products (supports both products and dishes)
    await db.execute('''
      CREATE TABLE meal_products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        meal_id INTEGER NOT NULL,
        product_id INTEGER,
        dish_id INTEGER,
        weight INTEGER NOT NULL,
        FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
        FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE RESTRICT,
        CHECK (product_id IS NOT NULL OR dish_id IS NOT NULL)
      )
    ''');

    // Junction table: dish_ingredients
    await db.execute('''
      CREATE TABLE dish_ingredients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dish_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        weight INTEGER NOT NULL,
        FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
      )
    ''');

    // Indexes for performance
    await db.execute('CREATE INDEX idx_meals_date ON meals(date)');
    await db.execute('CREATE INDEX idx_meals_type_date ON meals(meal_type, date)');
    await db.execute('CREATE INDEX idx_products_name ON products(name)');
    await db.execute('CREATE INDEX idx_dishes_name ON dishes(name)');
    await db.execute('CREATE INDEX idx_meal_products_meal ON meal_products(meal_id)');
    await db.execute('CREATE INDEX idx_meal_products_product ON meal_products(product_id)');
    await db.execute('CREATE INDEX idx_meal_products_dish ON meal_products(dish_id)');
    await db.execute('CREATE INDEX idx_dish_ingredients_dish ON dish_ingredients(dish_id)');
    await db.execute('CREATE INDEX idx_dish_ingredients_product ON dish_ingredients(product_id)');
    
    debugPrint('✅ [DB] Database schema created successfully');
  }

  Future<void> _upgradeDB(Database db, int oldVersion, int newVersion) async {
    debugPrint('🔄 [DB] Upgrading database from version $oldVersion to $newVersion');
    
    if (oldVersion < 2) {
      await _migrateToV2(db);
    }
    
    if (oldVersion < 3) {
      await _migrateToV3(db);
    }

    if (oldVersion < 4) {
      await _migrateToV4(db);
    }
    
    debugPrint('✅ [DB] Database upgrade completed');
  }


  Future<void> _migrateToV2(Database db) async {
    debugPrint('🔄 [DB] Starting migration to v2: Multi-product meals');
    
    try {
      // Step 1: Create new tables
      debugPrint('📦 [DB] Creating meal_products table');
      await db.execute('''
        CREATE TABLE meal_products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          meal_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          weight INTEGER NOT NULL,
          FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
        )
      ''');

      await db.execute('CREATE INDEX idx_meal_products_meal ON meal_products(meal_id)');
      await db.execute('CREATE INDEX idx_meal_products_product ON meal_products(product_id)');

      // Step 2: Create new simplified meals table
      debugPrint('📦 [DB] Creating new meals table structure');
      await db.execute('''
        CREATE TABLE meals_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          meal_type TEXT NOT NULL,
          date TEXT NOT NULL,
          created_at INTEGER NOT NULL
        )
      ''');

      // Step 3: Migrate existing data
      debugPrint('🔄 [DB] Migrating existing meals data');
      
      // Get all existing meals
      final existingMeals = await db.query('meals');
      debugPrint('📊 [DB] Found ${existingMeals.length} existing meals to migrate');

      for (final meal in existingMeals) {
        final oldId = meal['id'] as int;
        final mealType = meal['meal_type'] as String;
        final date = meal['date'] as String;
        final createdAt = meal['created_at'] as int;
        final productName = meal['name'] as String;
        final weight = meal['weight'] as int;

        // Insert meal into new table
        final newMealId = await db.insert('meals_new', {
          'meal_type': mealType,
          'date': date,
          'created_at': createdAt,
        });

        // Try to find matching product by name
        final products = await db.query(
          'products',
          where: 'name = ?',
          whereArgs: [productName],
          limit: 1,
        );

        if (products.isNotEmpty) {
          final productId = products.first['id'] as int;
          
          // Create meal_product link
          await db.insert('meal_products', {
            'meal_id': newMealId,
            'product_id': productId,
            'weight': weight,
          });
          
          debugPrint('✅ [DB] Migrated meal $oldId -> $newMealId with product $productName');
        } else {
          debugPrint('⚠️ [DB] Warning: Could not find product "$productName" for meal $oldId');
        }
      }

      // Step 4: Drop old meals table and rename new one
      debugPrint('🔄 [DB] Replacing old meals table');
      await db.execute('DROP TABLE meals');
      await db.execute('ALTER TABLE meals_new RENAME TO meals');
      
      // Recreate indexes
      await db.execute('CREATE INDEX idx_meals_date ON meals(date)');
      await db.execute('CREATE INDEX idx_meals_type_date ON meals(meal_type, date)');

      debugPrint('✅ [DB] Migration to v2 completed successfully');
    } catch (e) {
      debugPrint('❌ [DB] Migration failed: $e');
      rethrow;
    }
  }

  Future<void> _migrateToV3(Database db) async {
    debugPrint('🔄 [DB] Starting migration to v3: Dishes feature');
    
    try {
      // Create dishes table
      debugPrint('📦 [DB] Creating dishes table');
      await db.execute('''
        CREATE TABLE dishes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL UNIQUE,
          description TEXT,
          total_weight INTEGER NOT NULL,
          calories_per_100g INTEGER NOT NULL,
          proteins_per_100g INTEGER NOT NULL,
          fats_per_100g INTEGER NOT NULL,
          carbohydrates_per_100g INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        )
      ''');

      // Create dish_ingredients table
      debugPrint('📦 [DB] Creating dish_ingredients table');
      await db.execute('''
        CREATE TABLE dish_ingredients (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          dish_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          weight INTEGER NOT NULL,
          FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
        )
      ''');

      // Create indexes for dishes
      debugPrint('📦 [DB] Creating indexes for dishes');
      await db.execute('CREATE INDEX idx_dishes_name ON dishes(name)');
      await db.execute('CREATE INDEX idx_dish_ingredients_dish ON dish_ingredients(dish_id)');
      await db.execute('CREATE INDEX idx_dish_ingredients_product ON dish_ingredients(product_id)');

      debugPrint('✅ [DB] Migration to v3 completed successfully');
    } catch (e) {
      debugPrint('❌ [DB] Migration to v3 failed: $e');
      rethrow;
    }
  }

  Future<void> _migrateToV4(Database db) async {
    debugPrint('🔄 [DB] Starting migration to v4: Dishes in meals support');
    
    try {
      // Step 1: Create new meal_products table with support for dishes
      debugPrint('📦 [DB] Creating new meal_products table structure');
      await db.execute('''
        CREATE TABLE meal_products_v4 (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          meal_id INTEGER NOT NULL,
          product_id INTEGER,
          dish_id INTEGER,
          weight INTEGER NOT NULL,
          FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
          FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE RESTRICT,
          CHECK (product_id IS NOT NULL OR dish_id IS NOT NULL)
        )
      ''');

      // Step 2: Copy data from old table
      debugPrint('🔄 [DB] Migrating existing meal_products data');
      final existingProducts = await db.query('meal_products');
      debugPrint('📊 [DB] Found ${existingProducts.length} entries to migrate');

      for (final entry in existingProducts) {
        await db.insert('meal_products_v4', {
          'id': entry['id'],
          'meal_id': entry['meal_id'],
          'product_id': entry['product_id'],
          'dish_id': null, // All existing entries are products
          'weight': entry['weight'],
        });
      }

      // Step 3: Replace old table with new one
      debugPrint('🔄 [DB] Replacing old meal_products table');
      await db.execute('DROP TABLE meal_products');
      await db.execute('ALTER TABLE meal_products_v4 RENAME TO meal_products');

      // Step 4: Recreate indexes
      await db.execute('CREATE INDEX idx_meal_products_meal ON meal_products(meal_id)');
      await db.execute('CREATE INDEX idx_meal_products_product ON meal_products(product_id)');
      await db.execute('CREATE INDEX idx_meal_products_dish ON meal_products(dish_id)');

      debugPrint('✅ [DB] Migration to v4 completed successfully');
    } catch (e) {
      debugPrint('❌ [DB] Migration to v4 failed: $e');
      rethrow;
    }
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

