import 'package:flutter/material.dart';
import '../../services/storage/preferences_storage.dart';
import '../../utils/constants.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final TextEditingController _calorieLimitController = TextEditingController();
  final FocusNode _calorieLimitFocusNode = FocusNode();
  int? _calorieLimit;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _loadCalorieLimit();
  }

  @override
  void dispose() {
    _calorieLimitController.dispose();
    _calorieLimitFocusNode.dispose();
    super.dispose();
  }

  Future<void> _loadCalorieLimit() async {
    try {
      final limit = await PreferencesStorage.getCalorieLimit();
      debugPrint('✅ Profile: Loaded calorie limit from storage: $limit');
      setState(() {
        _calorieLimit = limit;
        _calorieLimitController.text = limit?.toString() ?? '';
      });
    } catch (e) {
      debugPrint('❌ Profile: Error loading limit: $e');
    }
  }

  Future<void> _saveCalorieLimit() async {
    final text = _calorieLimitController.text.trim();
    debugPrint('🔵 Profile: Saving calorie limit, input text: "$text"');
    
    if (text.isEmpty) {
      debugPrint('⚠️ Profile: Empty text, clearing limit');
      await _clearCalorieLimit();
      return;
    }
    
    final limit = int.tryParse(text);
    debugPrint('🔵 Profile: Parsed limit: $limit');
    
    if (limit == null || limit <= 0) {
      debugPrint('❌ Profile: Invalid limit value');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Введите корректное число больше 0'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
      }
      return;
    }
    
    setState(() {
      _isLoading = true;
    });

    try {
      debugPrint('🔵 Profile: Saving limit to storage: $limit');
      await PreferencesStorage.setCalorieLimit(limit);
      
      // Проверяем, что значение сохранилось
      final savedLimit = await PreferencesStorage.getCalorieLimit();
      debugPrint('✅ Profile: Limit saved, verification: $savedLimit');
      
      await _loadCalorieLimit();
      
      setState(() {
        _isLoading = false;
      });

      if (mounted) {
        // Закрываем клавиатуру
        _calorieLimitFocusNode.unfocus();
        FocusScope.of(context).unfocus();
        
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Лимит установлен: $limit ккал'),
            backgroundColor: Color(AppConstants.primaryColor),
          ),
        );
      }
    } catch (e) {
      debugPrint('❌ Profile: Error saving limit: $e');
      setState(() {
        _isLoading = false;
      });
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Ошибка при сохранении: ${e.toString()}'),
            backgroundColor: Color(AppConstants.errorColor),
          ),
        );
      }
    }
  }

  Future<void> _clearCalorieLimit() async {
    setState(() {
      _isLoading = true;
    });

    await PreferencesStorage.setCalorieLimit(null);
    _calorieLimitController.clear();
    await _loadCalorieLimit();

    setState(() {
      _isLoading = false;
    });

    if (mounted) {
      // Закрываем клавиатуру
      _calorieLimitFocusNode.unfocus();
      FocusScope.of(context).unfocus();
      
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Лимит удален')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Профиль'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Лимит калорий
            const Text(
              'Лимит калорий',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _calorieLimitController,
              focusNode: _calorieLimitFocusNode,
              decoration: InputDecoration(
                labelText: 'Калорий в день',
                prefixIcon: const Icon(Icons.local_fire_department),
                suffixIcon: _calorieLimit != null
                    ? IconButton(
                        icon: const Icon(Icons.clear),
                        onPressed: _clearCalorieLimit,
                      )
                    : null,
                border: const OutlineInputBorder(),
                hintText: 'Например: 2000',
              ),
              keyboardType: TextInputType.number,
              onSubmitted: (_) => _saveCalorieLimit(), // Сохранение по Enter
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _isLoading ? null : _saveCalorieLimit,
              style: ElevatedButton.styleFrom(
                backgroundColor: Color(AppConstants.primaryColor),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
              child: _isLoading
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    )
                  : const Text('Сохранить лимит'),
            ),
          ],
        ),
      ),
    );
  }
}

