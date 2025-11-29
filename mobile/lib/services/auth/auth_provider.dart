import 'package:flutter/foundation.dart';
import '../api/auth_service.dart';
import '../storage/secure_storage.dart';
import '../../models/user.dart';

class AuthProvider with ChangeNotifier {
  final AuthService _authService = AuthService();
  User? _user;
  bool _isLoading = false;
  String? _error;

  User? get user => _user;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAuthenticated => _user != null;

  AuthProvider() {
    _loadUserFromStorage();
  }

  Future<void> _loadUserFromStorage() async {
    try {
      final userId = await SecureStorage.getUserId();
      final username = await SecureStorage.getUsername();
      
      if (userId != null && username != null) {
        _user = User(
          id: userId,
          username: username,
          email: null, // Email не хранится в secure storage
        );
        notifyListeners();
      }
    } catch (e) {
      debugPrint('Error loading user from storage: $e');
    }
  }

  Future<bool> login(String username, String password) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      _user = await _authService.login(username, password);
      _isLoading = false;
      debugPrint('✅ AuthProvider: User logged in, userId: ${_user?.id}, username: ${_user?.username}');
      debugPrint('✅ AuthProvider: isAuthenticated = $isAuthenticated');
      notifyListeners();
      debugPrint('✅ AuthProvider: notifyListeners() called after login');
      return true;
    } catch (e) {
      _isLoading = false;
      _error = e.toString();
      debugPrint('❌ AuthProvider: Login failed - $e');
      notifyListeners();
      return false;
    }
  }

  Future<bool> register(String username, String email, String password) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      _user = await _authService.register(username, email, password);
      _isLoading = false;
      debugPrint('✅ AuthProvider: User registered, userId: ${_user?.id}, username: ${_user?.username}');
      debugPrint('✅ AuthProvider: isAuthenticated = $isAuthenticated');
      notifyListeners();
      debugPrint('✅ AuthProvider: notifyListeners() called after register');
      return true;
    } catch (e) {
      _isLoading = false;
      _error = e.toString();
      debugPrint('❌ AuthProvider: Registration failed - $e');
      notifyListeners();
      return false;
    }
  }

  Future<void> logout() async {
    await _authService.logout();
    _user = null;
    _error = null;
    notifyListeners();
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }
}

