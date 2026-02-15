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
  
  // Macro targets controllers
  final TextEditingController _weightController = TextEditingController();
  final TextEditingController _proteinPerKgController = TextEditingController();
  final TextEditingController _fatPerKgController = TextEditingController();
  final TextEditingController _carbsPerKgController = TextEditingController();
  
  int? _calorieLimit;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _loadCalorieLimit();
    _loadMacroTargets();
  }

  @override
  void dispose() {
    _calorieLimitController.dispose();
    _calorieLimitFocusNode.dispose();
    _weightController.dispose();
    _proteinPerKgController.dispose();
    _fatPerKgController.dispose();
    _carbsPerKgController.dispose();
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

  Future<void> _loadMacroTargets() async {
    try {
      final weight = await PreferencesStorage.getWeightKg();
      final protein = await PreferencesStorage.getProteinPerKg();
      final fat = await PreferencesStorage.getFatPerKg();
      final carbs = await PreferencesStorage.getCarbsPerKg();
      
      debugPrint('✅ Profile: Loaded macro targets - weight: $weight, protein: $protein, fat: $fat, carbs: $carbs');
      
      setState(() {
        _weightController.text = weight?.toString() ?? '';
        _proteinPerKgController.text = protein?.toString() ?? '';
        _fatPerKgController.text = fat?.toString() ?? '';
        _carbsPerKgController.text = carbs?.toString() ?? '';
      });
    } catch (e) {
      debugPrint('❌ Profile: Error loading macro targets: $e');
    }
  }

  Future<void> _saveAll() async {
    // Validate and save calorie limit
    final calorieLimitText = _calorieLimitController.text.trim();
    int? calorieLimit;
    
    if (calorieLimitText.isNotEmpty) {
      calorieLimit = int.tryParse(calorieLimitText);
      if (calorieLimit == null || calorieLimit <= 0) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Лимит калорий должен быть больше 0'),
              backgroundColor: Color(AppConstants.errorColor),
            ),
          );
        }
        return;
      }
    }

    // Validate and parse macro targets
    // Replace commas with dots for decimal parsing
    final weightText = _weightController.text.trim().replaceAll(',', '.');
    final proteinText = _proteinPerKgController.text.trim().replaceAll(',', '.');
    final fatText = _fatPerKgController.text.trim().replaceAll(',', '.');
    final carbsText = _carbsPerKgController.text.trim().replaceAll(',', '.');

    double? weight;
    double? protein;
    double? fat;
    double? carbs;

    // Parse weight
    if (weightText.isNotEmpty) {
      weight = double.tryParse(weightText);
      if (weight == null || weight < AppConstants.minWeightKg || weight > AppConstants.maxWeightKg) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Вес должен быть от ${AppConstants.minWeightKg} до ${AppConstants.maxWeightKg} кг'),
              backgroundColor: Color(AppConstants.errorColor),
            ),
          );
        }
        return;
      }
    }

    // Parse protein
    if (proteinText.isNotEmpty) {
      protein = double.tryParse(proteinText);
      if (protein == null || protein < AppConstants.minPerKg || protein > AppConstants.maxPerKg) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Белки должны быть от ${AppConstants.minPerKg} до ${AppConstants.maxPerKg} г/кг'),
              backgroundColor: Color(AppConstants.errorColor),
            ),
          );
        }
        return;
      }
    }

    // Parse fat
    if (fatText.isNotEmpty) {
      fat = double.tryParse(fatText);
      if (fat == null || fat < AppConstants.minPerKg || fat > AppConstants.maxPerKg) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Жиры должны быть от ${AppConstants.minPerKg} до ${AppConstants.maxPerKg} г/кг'),
              backgroundColor: Color(AppConstants.errorColor),
            ),
          );
        }
        return;
      }
    }

    // Parse carbs
    if (carbsText.isNotEmpty) {
      carbs = double.tryParse(carbsText);
      if (carbs == null || carbs < AppConstants.minPerKg || carbs > AppConstants.maxPerKg) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Углеводы должны быть от ${AppConstants.minPerKg} до ${AppConstants.maxPerKg} г/кг'),
              backgroundColor: Color(AppConstants.errorColor),
            ),
          );
        }
        return;
      }
    }

    setState(() {
      _isLoading = true;
    });

    try {
      // Save all values
      await PreferencesStorage.setCalorieLimit(calorieLimit);
      await PreferencesStorage.setWeightKg(weight);
      await PreferencesStorage.setProteinPerKg(protein);
      await PreferencesStorage.setFatPerKg(fat);
      await PreferencesStorage.setCarbsPerKg(carbs);

      await _loadCalorieLimit();
      await _loadMacroTargets();

      setState(() {
        _isLoading = false;
      });

      if (mounted) {
        FocusScope.of(context).unfocus();
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Настройки сохранены'),
            backgroundColor: Color(AppConstants.primaryColor),
          ),
        );
      }
    } catch (e) {
      debugPrint('❌ Profile: Error saving settings: $e');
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
            ),
            
            // Divider
            const SizedBox(height: 32),
            const Divider(),
            const SizedBox(height: 16),
            
            // Macro Targets Section
            const Text(
              'Цели по макронутриентам',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Установите свой вес и цели по БЖУ (г/кг)',
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey,
              ),
            ),
            const SizedBox(height: 16),
            
            // Weight field
            TextField(
              controller: _weightController,
              decoration: const InputDecoration(
                labelText: 'Вес (кг)',
                prefixIcon: Icon(Icons.monitor_weight),
                border: OutlineInputBorder(),
                hintText: 'Например: 75',
                helperText: '30-250 кг',
              ),
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
            ),
            const SizedBox(height: 16),
            
            // Protein field
            TextField(
              controller: _proteinPerKgController,
              decoration: const InputDecoration(
                labelText: 'Белки (г/кг)',
                prefixIcon: Icon(Icons.fitness_center),
                border: OutlineInputBorder(),
                hintText: 'Например: 2.0',
                helperText: '0-10 г/кг',
              ),
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
            ),
            const SizedBox(height: 16),
            
            // Fat field
            TextField(
              controller: _fatPerKgController,
              decoration: const InputDecoration(
                labelText: 'Жиры (г/кг)',
                prefixIcon: Icon(Icons.water_drop),
                border: OutlineInputBorder(),
                hintText: 'Например: 1.0',
                helperText: '0-10 г/кг',
              ),
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
            ),
            const SizedBox(height: 16),
            
            // Carbs field
            TextField(
              controller: _carbsPerKgController,
              decoration: const InputDecoration(
                labelText: 'Углеводы (г/кг)',
                prefixIcon: Icon(Icons.grain),
                border: OutlineInputBorder(),
                hintText: 'Например: 3.0',
                helperText: '0-10 г/кг',
              ),
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
            ),
            const SizedBox(height: 24),
            
            // Single unified save button
            ElevatedButton(
              onPressed: _isLoading ? null : _saveAll,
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
                  : const Text('Сохранить все настройки'),
            ),
          ],
        ),
      ),
    );
  }
}

