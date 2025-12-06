import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._init();
  static Database? _database;

  DatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('kcal_app.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
    );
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

  Future<void> close() async {
    final db = await database;
    await db.close();
  }
}

