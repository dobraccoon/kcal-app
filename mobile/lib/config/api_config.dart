import 'dart:io';

class ApiConfig {
  // Для Android эмулятора используем 10.0.2.2 для доступа к localhost хоста
  // Для iOS симулятора: http://localhost:8080/api
  // Для физического устройства: http://YOUR_COMPUTER_IP:8080/api
  // IP адрес вашего Mac: 192.168.31.45
  static String get baseUrl {
    // Для Android эмулятора
    if (Platform.isAndroid) {
      return 'http://10.0.2.2:8080/api';
    }
    // Для iOS симулятора
    if (Platform.isIOS) {
      // Если запущено на симуляторе, используем localhost
      // Если на физическом устройстве, используем IP Mac
      // Для физического устройства замените на ваш IP: http://192.168.31.45:8080/api
      // return 'http://176.123.168.157:8080/api';
      return 'http://localhost:8080/api';
    }
    // Для других платформ (web, desktop)
    return 'http://localhost:8080/api';
  }
  
  // Таймаут для запросов (в секундах)
  static const int timeout = 30;
  
  // Endpoints
  static const String authRegister = '/auth/register';
  static const String authLogin = '/auth/login';
  static const String products = '/products';
  static const String productsSearch = '/products/search';
  static const String meals = '/meals';
  static const String mealsStats = '/meals/calories';
  static const String mealsStatsPfc = '/meals/calories/pfc';
}

