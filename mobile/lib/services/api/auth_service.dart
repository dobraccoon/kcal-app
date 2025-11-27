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
      final user = User.fromJson(userData);

      // Сохраняем токен и данные пользователя
      if (user.token != null) {
        await SecureStorage.saveToken(user.token!);
        await SecureStorage.saveUserId(user.id);
        await SecureStorage.saveUsername(user.username);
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
      final user = User.fromJson(userData);

      // Сохраняем токен и данные пользователя
      if (user.token != null) {
        await SecureStorage.saveToken(user.token!);
        await SecureStorage.saveUserId(user.id);
        await SecureStorage.saveUsername(user.username);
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

