import 'package:flutter/material.dart';
import 'dashboard/dashboard_screen.dart';
import 'products/products_list_screen.dart';
import 'meals/add_meal_screen.dart';
import 'profile/profile_screen.dart';

// Обертка для Dashboard, которая обновляет лимит при показе
class _DashboardWrapper extends StatefulWidget {
  final bool isVisible;
  final bool wasVisible;

  const _DashboardWrapper({
    super.key,
    required this.isVisible,
    required this.wasVisible,
  });

  @override
  State<_DashboardWrapper> createState() => _DashboardWrapperState();
}

class _DashboardWrapperState extends State<_DashboardWrapper> {
  final GlobalKey<DashboardScreenState> _dashboardKey = GlobalKey<DashboardScreenState>();

  @override
  void didUpdateWidget(_DashboardWrapper oldWidget) {
    super.didUpdateWidget(oldWidget);
    // Если Dashboard стал видимым после того, как был невидим, обновляем лимит
    if (widget.isVisible && !oldWidget.isVisible) {
      debugPrint('🔄 DashboardWrapper: Dashboard became visible, refreshing calorie limit');
      Future.delayed(const Duration(milliseconds: 100), () {
        _dashboardKey.currentState?.refreshCalorieLimit();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return DashboardScreen(key: _dashboardKey);
  }
}

class MainNavigator extends StatefulWidget {
  const MainNavigator({super.key});

  @override
  State<MainNavigator> createState() => _MainNavigatorState();
}

class _MainNavigatorState extends State<MainNavigator> {
  int _currentIndex = 0;
  int _previousIndex = 0;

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
      
      _previousIndex = _currentIndex;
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
        children: [
          _DashboardWrapper(
            key: ValueKey('dashboard_$_currentIndex'),
            isVisible: _currentIndex == 0,
            wasVisible: _previousIndex == 0,
          ),
          const ProductsListScreen(),
          const AddMealScreen(),
          const ProfileScreen(),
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

