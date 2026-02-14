import 'dart:io';
import 'package:csv/csv.dart';
import 'package:file_picker/file_picker.dart';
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
      
      // Create filename with timestamp
      final timestamp = DateTime.now().toIso8601String().replaceAll(':', '-').split('.')[0];
      final filename = 'kcal_meals_export_${filenameSuffix}_$timestamp.csv';
      final filePath = '${directory.path}/$filename';
      
      // Write to file
      final file = File(filePath);
      await file.writeAsString(csvString);
      
      debugPrint('✅ CSV Export: Successfully exported to $filePath');
      return filePath;
    } catch (e) {
      debugPrint('❌ CSV Export: Error exporting meals: $e');
      rethrow;
    }
  }

  /// Save the exported CSV file using a save dialog (better for desktop platforms like macOS)
  /// Returns the path where the file was saved, or null if user cancelled
  Future<String?> saveExportedFileWithDialog(String sourcePath) async {
    try {
      final sourceFile = File(sourcePath);
      if (!await sourceFile.exists()) {
        throw Exception('Export file not found: $sourcePath');
      }

      // Read the CSV content
      final csvContent = await sourceFile.readAsString();

      // Extract filename from source path for suggested name
      final sourceFilename = sourcePath.split('/').last;
      
      // Show save dialog
      debugPrint('📁 CSV Export: Opening save dialog with filename: $sourceFilename');
      final outputPath = await FilePicker.platform.saveFile(
        dialogTitle: 'Save Meal Export',
        fileName: sourceFilename,
      );

      if (outputPath == null) {
        debugPrint('📥 CSV Export: User cancelled save dialog');
        return null;
      }

      debugPrint('📁 CSV Export: User selected path: $outputPath');

      // Write file to the selected location
      final outputFile = File(outputPath);
      await outputFile.writeAsString(csvContent);
      
      debugPrint('✅ CSV Export: File saved to $outputPath');
      return outputPath;
    } catch (e) {
      debugPrint('❌ CSV Export: Error saving file: $e');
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

  /// Import meals from a CSV file selected by the user
  /// Returns an ImportResult with statistics about the import
  Future<ImportResult> importMealsFromCsv() async {
    debugPrint('📥 CSV Import: Starting import process');
    
    try {
      // Pick a CSV file
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['csv'],
        allowMultiple: false,
      );

      if (result == null || result.files.isEmpty) {
        debugPrint('📥 CSV Import: User cancelled file picker');
        throw Exception('No file selected');
      }

      final filePath = result.files.single.path;
      if (filePath == null) {
        throw Exception('Invalid file path');
      }

      debugPrint('📥 CSV Import: Selected file: $filePath');
      
      return await _importMealsFromFile(filePath);
    } catch (e) {
      debugPrint('❌ CSV Import: Error during import: $e');
      rethrow;
    }
  }

  /// Import meals from a specific file path (for testing or programmatic import)
  Future<ImportResult> importMealsFromFile(String filePath) async {
    throw UnimplementedError('CSV import temporarily disabled');
  }
}
    final importResult = ImportResult();
    
    try {
      // Read the CSV file
      final file = File(filePath);
      final csvString = await file.readAsString();
      
      // Parse CSV
      final csvData = const CsvToListConverter().convert(csvString);
      
      if (csvData.isEmpty) {
        throw Exception('CSV file is empty');
      }

      // Skip header row
      final dataRows = csvData.skip(1).toList();
      debugPrint('📊 CSV Import: Found ${dataRows.length} data rows');
      
      final mealsToImport = <Meal>[];
      
      // Process each row
      for (var i = 0; i < dataRows.length; i++) {
        try {
          final row = dataRows[i];
          final meal = Meal.fromCsvRow(row);
          
          // Check for duplicates
          final isDuplicate = await _mealService.checkDuplicateMeal(meal);
          if (isDuplicate) {
            importResult.duplicates.add(meal);
            debugPrint('⚠️ CSV Import: Row ${i + 2} is a duplicate: ${meal.name}');
          } else {
            mealsToImport.add(meal);
            importResult.validMeals.add(meal);
          }
        } catch (e) {
          importResult.errors.add('Row ${i + 2}: ${e.toString()}');
          debugPrint('❌ CSV Import: Invalid row ${i + 2}: $e');
        }
      }
      
      importResult.totalRows = dataRows.length;
      
      debugPrint('📊 CSV Import: Valid meals: ${mealsToImport.length}, Duplicates: ${importResult.duplicates.length}, Errors: ${importResult.errors.length}');
      
      // Bulk insert valid meals (excluding duplicates)
      if (mealsToImport.isNotEmpty) {
        final insertedCount = await _mealService.bulkInsert(mealsToImport);
        importResult.importedCount = insertedCount;
        debugPrint('✅ CSV Import: Successfully imported $insertedCount meals');
      }
      
      return importResult;
    } catch (e) {
      debugPrint('❌ CSV Import: Fatal error: $e');
      rethrow;
    }
  }
}

/// Result of a CSV import operation
class ImportResult {
  int totalRows = 0;
  int importedCount = 0;
  List<Meal> validMeals = [];
  List<Meal> duplicates = [];
  List<String> errors = [];

  bool get hasErrors => errors.isNotEmpty;
  bool get hasDuplicates => duplicates.isNotEmpty;
  int get skippedCount => duplicates.length + errors.length;
  
  String get summary {
    return 'Total: $totalRows, Imported: $importedCount, Duplicates: ${duplicates.length}, Errors: ${errors.length}';
  }
}
