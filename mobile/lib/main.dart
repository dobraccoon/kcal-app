import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'app.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Инициализируем локализацию для русского языка
  await initializeDateFormatting('ru_RU', null);
  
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
