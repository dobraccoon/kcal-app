import 'package:flutter/material.dart';
import 'dashboard/dashboard_screen.dart';
import 'products/products_list_screen.dart';
import 'meals/add_meal_screen.dart';
import 'profile/profile_screen.dart';

class MainNavigator extends StatefulWidget {
  const MainNavigator({super.key});

  @override
  State<MainNavigator> createState() => _MainNavigatorState();
}

class _MainNavigatorState extends State<MainNavigator> {
  int _currentIndex = 0;

  void _onItemTapped(int index) {
    try {
      debugPrint('🔵 Navigation: tapped index $index (current: $_currentIndex)');
      
      // Если переходим на экран добавления приема пищи, обновляем Dashboard после возврата
      if (index == 2 && _currentIndex == 0) {
        debugPrint('🔵 Navigation: switching to AddMeal screen');
        // Сохраняем текущий индекс, чтобы вернуться на Dashboard
        Future.delayed(const Duration(milliseconds: 100), () {
          if (mounted) {
            setState(() {
              _currentIndex = 0; // Возвращаемся на Dashboard
            });
            debugPrint('✅ Navigation: returned to Dashboard');
          }
        });
      }
      
      setState(() {
        _currentIndex = index;
      });
      
      debugPrint('✅ Navigation: switched to index $index');
    } catch (e, stackTrace) {
      debugPrint('❌ Navigation error: $e');
      debugPrint('Stack trace: $stackTrace');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          DashboardScreen(),
          ProductsListScreen(),
          AddMealScreen(),
          ProfileScreen(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: _onItemTapped,
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home),
            label: 'Главная',
          ),
          NavigationDestination(
            icon: Icon(Icons.restaurant_menu_outlined),
            selectedIcon: Icon(Icons.restaurant_menu),
            label: 'Продукты',
          ),
          NavigationDestination(
            icon: Icon(Icons.add_circle_outline),
            selectedIcon: Icon(Icons.add_circle),
            label: 'Добавить',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person),
            label: 'Профиль',
          ),
        ],
      ),
    );
  }
}

