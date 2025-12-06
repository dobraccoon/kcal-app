import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'services/database/database_helper.dart';
import 'app.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Инициализируем локализацию для русского языка
  await initializeDateFormatting('ru_RU', null);
  
  // Инициализируем базу данных
  try {
    await DatabaseHelper.instance.database;
    debugPrint('✅ Database initialized successfully');
  } catch (e) {
    debugPrint('❌ Error initializing database: $e');
  }
  
  // Включаем подробные логи для отладки
  FlutterError.onError = (FlutterErrorDetails details) {
    FlutterError.presentError(details);
    if (kDebugMode) {
      debugPrint('💥 Flutter Error: ${details.exception}');
      if (details.stack != null) {
        debugPrint('Stack: ${details.stack}');
      }
    }
  };

  runApp(const KCalApp());
}
