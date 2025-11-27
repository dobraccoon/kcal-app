import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import '../../config/api_config.dart';
import '../storage/secure_storage.dart';

class ApiClient {
  late final Dio _dio;

  ApiClient() {
    _dio = Dio(
      BaseOptions(
        baseUrl: ApiConfig.baseUrl,
        connectTimeout: Duration(seconds: ApiConfig.timeout),
        receiveTimeout: Duration(seconds: ApiConfig.timeout),
        headers: {
          'Content-Type': 'application/json',
        },
      ),
    );

    // Добавляем токен в заголовки
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await SecureStorage.getToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          
          // Логируем запрос
          if (kDebugMode) {
            final fullUrl = '${options.baseUrl}${options.path}';
            debugPrint('🌐 API Request: ${options.method} $fullUrl');
            debugPrint('   Path: ${options.path}');
            if (options.data != null) {
              debugPrint('📤 Request data: ${options.data}');
            }
            if (options.headers.containsKey('Authorization')) {
              debugPrint('   Auth: Bearer token present');
            }
          }
          
          return handler.next(options);
        },
        onResponse: (response, handler) {
          // Логируем успешный ответ
          if (kDebugMode) {
            debugPrint('✅ API Response: ${response.statusCode} ${response.requestOptions.path}');
          }
          return handler.next(response);
        },
        onError: (error, handler) async {
          // Логируем ошибку
          if (kDebugMode) {
            final fullUrl = '${error.requestOptions.baseUrl}${error.requestOptions.path}';
            debugPrint('❌ API Error: ${error.requestOptions.method} $fullUrl');
            debugPrint('   Base URL: ${error.requestOptions.baseUrl}');
            debugPrint('   Path: ${error.requestOptions.path}');
            debugPrint('   Status: ${error.response?.statusCode}');
            debugPrint('   Message: ${error.message}');
            if (error.response?.data != null) {
              debugPrint('   Response data: ${error.response?.data}');
            }
            debugPrint('   Full error: $error');
          }
          
          // Обрабатываем 401 ошибки (неавторизован)
          if (error.response?.statusCode == 401) {
            await SecureStorage.clearAll();
            // Можно добавить навигацию на экран логина
          }
          return handler.next(error);
        },
      ),
    );
  }

  // GET запрос
  Future<Response> get(String path, {Map<String, dynamic>? queryParameters}) async {
    try {
      return await _dio.get(path, queryParameters: queryParameters);
    } catch (e) {
      rethrow;
    }
  }

  // POST запрос
  Future<Response> post(String path, {dynamic data, Map<String, dynamic>? queryParameters}) async {
    try {
      return await _dio.post(path, data: data, queryParameters: queryParameters);
    } catch (e) {
      rethrow;
    }
  }

  // PUT запрос
  Future<Response> put(String path, {dynamic data}) async {
    try {
      return await _dio.put(path, data: data);
    } catch (e) {
      rethrow;
    }
  }

  // DELETE запрос
  Future<Response> delete(String path) async {
    try {
      return await _dio.delete(path);
    } catch (e) {
      rethrow;
    }
  }
}

