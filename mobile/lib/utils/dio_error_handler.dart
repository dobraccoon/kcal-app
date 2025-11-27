import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

/// Утилита для обработки ошибок Dio
class DioErrorHandler {
  /// Преобразует DioException в понятное сообщение для пользователя
  static String getErrorMessage(DioException error) {
    if (kDebugMode) {
      debugPrint('🔍 DioErrorHandler: Processing error');
      debugPrint('   Type: ${error.type}');
      debugPrint('   Status: ${error.response?.statusCode}');
      debugPrint('   Message: ${error.message}');
    }

    // Ошибка ответа от сервера
    if (error.response != null) {
      final statusCode = error.response!.statusCode;
      final responseData = error.response!.data;

      // Пытаемся извлечь сообщение из ответа сервера
      String? serverMessage;
      if (responseData is Map<String, dynamic>) {
        // Backend может возвращать сообщение в разных полях
        serverMessage = responseData['message'] as String? ?? 
                       responseData['error'] as String? ??
                       responseData['detail'] as String?;
      } else if (responseData is String) {
        serverMessage = responseData;
      }
      
      if (kDebugMode && serverMessage != null) {
        debugPrint('   Server message: $serverMessage');
      }

      switch (statusCode) {
        case 400:
          return serverMessage ?? 'Неверный запрос. Проверьте введенные данные.';
        case 401:
          return serverMessage ?? 'Необходима авторизация. Войдите в систему.';
        case 403:
          return serverMessage ?? 'Доступ запрещен.';
        case 404:
          // Backend может возвращать 404 с сообщением об ошибке (например, при неверных учетных данных)
          return serverMessage ?? 'Ресурс не найден.';
        case 500:
          return serverMessage ?? 'Ошибка сервера. Попробуйте позже.';
        case 502:
          return 'Сервер временно недоступен. Попробуйте позже.';
        case 503:
          return 'Сервис временно недоступен. Попробуйте позже.';
        default:
          return serverMessage ?? 'Ошибка сервера (код $statusCode). Попробуйте позже.';
      }
    }

    // Ошибка подключения
    switch (error.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return 'Превышено время ожидания. Проверьте подключение к интернету.';
      
      case DioExceptionType.badResponse:
        return 'Сервер вернул ошибку. Попробуйте позже.';
      
      case DioExceptionType.cancel:
        return 'Запрос был отменен.';
      
      case DioExceptionType.connectionError:
        return 'Ошибка подключения. Проверьте интернет-соединение.';
      
      case DioExceptionType.badCertificate:
        return 'Ошибка сертификата.';
      
      case DioExceptionType.unknown:
        return 'Неизвестная ошибка. Проверьте подключение к интернету.';
    }
  }

  /// Получает детальную информацию об ошибке для логирования
  static String getDetailedError(DioException error) {
    final buffer = StringBuffer();
    buffer.writeln('DioException Details:');
    buffer.writeln('  Type: ${error.type}');
    buffer.writeln('  Message: ${error.message}');
    
    buffer.writeln('  Request: ${error.requestOptions.method} ${error.requestOptions.path}');
    if (error.requestOptions.data != null) {
      buffer.writeln('  Request Data: ${error.requestOptions.data}');
    }
    
    if (error.response != null) {
      buffer.writeln('  Status Code: ${error.response!.statusCode}');
      buffer.writeln('  Response Data: ${error.response!.data}');
    }
    
    buffer.writeln('  Stack Trace: ${error.stackTrace}');
    
    return buffer.toString();
  }
}

