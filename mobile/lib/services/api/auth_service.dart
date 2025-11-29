import 'package:flutter/foundation.dart';
import '../api/api_client.dart';
import '../../config/api_config.dart';
import '../../models/user.dart';
import '../storage/secure_storage.dart';

class AuthService {
  final ApiClient _apiClient = ApiClient();

  Future<User> register(String username, String email, String password) async {
    try {
      final response = await _apiClient.post(
        ApiConfig.authRegister,
        data: {
          'username': username,
          'email': email,
          'password': password,
        },
      );

      final userData = response.data as Map<String, dynamic>;
      debugPrint('✅ AuthService.register: Response data: $userData');
      final user = User.fromJson(userData);
      debugPrint('✅ AuthService.register: Parsed user - id: ${user.id}, username: ${user.username}, token: ${user.token != null ? "present" : "null"}');

      // Сохраняем токен и данные пользователя
      if (user.token != null) {
        await SecureStorage.saveToken(user.token!);
        await SecureStorage.saveUserId(user.id);
        await SecureStorage.saveUsername(user.username);
        debugPrint('✅ AuthService.register: User data saved to storage');
      } else {
        debugPrint('⚠️ AuthService.register: Token is null!');
      }

      return user;
    } catch (e) {
      rethrow;
    }
  }

  Future<User> login(String username, String password) async {
    try {
      final response = await _apiClient.post(
        ApiConfig.authLogin,
        data: {
          'username': username,
          'password': password,
        },
      );

      final userData = response.data as Map<String, dynamic>;
      debugPrint('✅ AuthService.login: Response data: $userData');
      final user = User.fromJson(userData);
      debugPrint('✅ AuthService.login: Parsed user - id: ${user.id}, username: ${user.username}, token: ${user.token != null ? "present" : "null"}');

      // Сохраняем токен и данные пользователя
      if (user.token != null) {
        await SecureStorage.saveToken(user.token!);
        await SecureStorage.saveUserId(user.id);
        await SecureStorage.saveUsername(user.username);
        debugPrint('✅ AuthService.login: User data saved to storage');
      } else {
        debugPrint('⚠️ AuthService.login: Token is null!');
      }

      return user;
    } catch (e) {
      rethrow;
    }
  }

  Future<void> logout() async {
    await SecureStorage.clearAll();
  }

  Future<bool> isAuthenticated() async {
    final token = await SecureStorage.getToken();
    return token != null;
  }
}

