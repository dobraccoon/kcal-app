import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

/// Утилита для обработки и логирования ошибок
class ErrorHandler {
  /// Логирует ошибку с контекстом
  static void logError(String context, dynamic error, [StackTrace? stackTrace]) {
    if (kDebugMode) {
      debugPrint('❌ ERROR in $context:');
      debugPrint('Error: $error');
      if (stackTrace != null) {
        debugPrint('Stack trace: $stackTrace');
      }
    }
  }

  /// Показывает ошибку пользователю через SnackBar
  static void showError(BuildContext context, String message) {
    if (!context.mounted) return;
    
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
        duration: const Duration(seconds: 5),
        action: SnackBarAction(
          label: 'OK',
          textColor: Colors.white,
          onPressed: () {},
        ),
      ),
    );
  }

  /// Логирует информационное сообщение
  static void logInfo(String message) {
    if (kDebugMode) {
      debugPrint('ℹ️ INFO: $message');
    }
  }

  /// Логирует предупреждение
  static void logWarning(String message) {
    if (kDebugMode) {
      debugPrint('⚠️ WARN: $message');
    }
  }

  /// Логирует успешное выполнение
  static void logSuccess(String message) {
    if (kDebugMode) {
      debugPrint('✅ SUCCESS: $message');
    }
  }
}

