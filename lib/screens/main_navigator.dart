import 'package:flutter/material.dart';
import 'dashboard/dashboard_screen.dart';
import 'products/products_list_screen.dart';
import 'statistics/statistics_screen.dart';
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

// Обертка для Statistics, которая обновляет данные при показе
class _StatisticsWrapper extends StatefulWidget {
  final bool isVisible;
  final bool wasVisible;

  const _StatisticsWrapper({
    super.key,
    required this.isVisible,
    required this.wasVisible,
  });

  @override
  State<_StatisticsWrapper> createState() => _StatisticsWrapperState();
}

class _StatisticsWrapperState extends State<_StatisticsWrapper> {
  final GlobalKey<StatisticsScreenState> _statisticsKey = GlobalKey<StatisticsScreenState>();

  @override
  void didUpdateWidget(_StatisticsWrapper oldWidget) {
    super.didUpdateWidget(oldWidget);
    // Если Statistics стал видимым после того, как был невидим, обновляем данные
    if (widget.isVisible && !oldWidget.isVisible) {
      debugPrint('🔄 StatisticsWrapper: Statistics became visible, refreshing data');
      Future.delayed(const Duration(milliseconds: 100), () {
        _statisticsKey.currentState?.refreshData();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return StatisticsScreen(key: _statisticsKey);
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
      
      // Логика навигации обновлена - больше нет специальной обработки для AddMeal
      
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
          _StatisticsWrapper(
            key: ValueKey('statistics_$_currentIndex'),
            isVisible: _currentIndex == 2,
            wasVisible: _previousIndex == 2,
          ),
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
            icon: Icon(Icons.bar_chart_outlined),
            selectedIcon: Icon(Icons.bar_chart),
            label: 'Статистика',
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

