import 'dart:io';
import 'package:csv/csv.dart';
import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import '../../models/meal.dart';
import 'local_meal_service.dart';

/// Service for exporting and importing meal data to/from CSV files
class CsvService {
  final LocalMealService _mealService = LocalMealService();

  /// Exports all meals to a CSV file
  /// Returns the file path of the exported CSV file
  Future<String> exportAllMeals() async {
    debugPrint('📤 CSV Export: Starting export of all meals');
    
    final meals = await _mealService.getAll();
    debugPrint('📊 CSV Export: Found ${meals.length} meals to export');
    
    return _exportMealsToFile(meals, 'all');
  }

  /// Exports meals within a date range to a CSV file
  /// Returns the file path of the exported CSV file
  Future<String> exportMealsByDateRange(String startDate, String endDate) async {
    debugPrint('📤 CSV Export: Starting export for date range $startDate to $endDate');
    
    final meals = await _mealService.getByDateRange(startDate, endDate);
    debugPrint('📊 CSV Export: Found ${meals.length} meals in date range');
    
    return _exportMealsToFile(meals, '${startDate}_to_$endDate');
  }

  /// Internal method to export meals to a CSV file
  Future<String> _exportMealsToFile(List<Meal> meals, String filenameSuffix) async {
    try {
      // Prepare CSV data - one row per product in each meal
      final List<List<String>> csvData = [
        // CSV headers
        ['meal_id', 'meal_type', 'date', 'product_id', 'product_name', 'weight', 'calories', 'proteins', 'fats', 'carbohydrates'],
      ];
      
      // Add rows for each meal's products
      for (final meal in meals) {
        if (meal.products != null) {
          csvData.addAll(meal.toCsvRows());
        }
      }

      // Convert to CSV string
      final csvString = const ListToCsvConverter().convert(csvData);
      
      // Get the app's documents directory
      final directory = await getApplicationDocumentsDirectory();
      final timestamp = DateTime.now().millisecondsSinceEpoch;
      final fileName = 'kcal_meals_export_${filenameSuffix}_$timestamp.csv';
      final filePath = '${directory.path}/$fileName';
      
      // Write to file
      final file = File(filePath);
      await file.writeAsString(csvString);
      
      debugPrint('✅ CSV Export: Successfully exported to $filePath');
      return filePath;
    } catch (e) {
      debugPrint('❌ CSV Export: Error during export: $e');
      rethrow;
    }
  }

  /// Share the exported CSV file using the system share dialog
  Future<void> shareExportedFile(String filePath) async {
    try {
      final file = File(filePath);
      if (!await file.exists()) {
        throw Exception('Export file not found: $filePath');
      }
      
      final xFile = XFile(filePath);
      await Share.shareXFiles([xFile], text: 'KCal App Meal Export');
      
      debugPrint('✅ CSV Export: Shared file successfully');
    } catch (e) {
      debugPrint('❌ CSV Export: Error sharing file: $e');
      rethrow;
    }
  }

  /// Save exported file with system dialog (for desktop platforms)
  /// Returns the path where the file was saved
  Future<String> saveExportedFileWithDialog(String filePath) async {
    try {
      // On mobile, just share the file
      await shareExportedFile(filePath);
      return filePath;
    } catch (e) {
      debugPrint('❌ CSV Export: Error in saveExportedFileWithDialog: $e');
      rethrow;
    }
  }

  /// Import meals from a CSV file selected by the user
  /// TODO: Reimplement for multi-product meals structure
  /// Returns an ImportResult with statistics about the import
  Future<ImportResult> importMealsFromCsv() async {
    debugPrint('📥 CSV Import: Import temporarily disabled during schema migration');
    throw UnimplementedError('CSV import is temporarily disabled. Will be reimplemented for multi-product meals.');
  }

  /// Import meals from a specific file path (for testing or programmatic import)
  /// TODO: Reimplement for multi-product meals structure
  Future<ImportResult> importMealsFromFile(String filePath) async {
    throw UnimplementedError('CSV import is temporarily disabled. Will be reimplemented for multi-product meals.');
  }
}

/// Result of a CSV import operation
class ImportResult {
  int totalRows = 0;
  int importedCount = 0;
  List<String> errors = [];
  List<dynamic> duplicates = []; // Placeholder for duplicates

  bool get hasErrors => errors.isNotEmpty;
  bool get hasDuplicates => duplicates.isNotEmpty;
  
  String get summary {
    return 'Total: $totalRows, Imported: $importedCount, Duplicates: ${duplicates.length}, Errors: ${errors.length}';
  }
}
