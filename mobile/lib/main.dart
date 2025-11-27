import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'app.dart';

void main() {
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
