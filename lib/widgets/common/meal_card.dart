import 'package:flutter/material.dart';
import 'package:flutter_slidable/flutter_slidable.dart';
import '../../models/meal.dart';
import '../../utils/constants.dart';

class MealCard extends StatelessWidget {
  final Meal meal;
  final VoidCallback onDelete;
  final VoidCallback onEdit;

  const MealCard({
    super.key,
    required this.meal,
    required this.onDelete,
    required this.onEdit,
  });

  String _getMealTypeIcon(String mealType) {
    switch (mealType) {
      case 'Завтрак':
        return '🌅';
      case 'Обед':
        return '🍽️';
      case 'Ужин':
        return '🌙';
      case 'Перекус':
        return '🍎';
      default:
        return '🍴';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Slidable(
      endActionPane: ActionPane(
        motion: const DrawerMotion(),
        children: [
          SlidableAction(
            onPressed: (_) => onEdit(),
            backgroundColor: Color(AppConstants.primaryColor),
            foregroundColor: Colors.white,
            icon: Icons.edit,
            label: 'Редактировать',
          ),
          SlidableAction(
            onPressed: (_) => onDelete(),
            backgroundColor: Color(AppConstants.errorColor),
            foregroundColor: Colors.white,
            icon: Icons.delete,
            label: 'Удалить',
          ),
        ],
      ),
      child: Card(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        child: ListTile(
          leading: CircleAvatar(
            backgroundColor: Color(AppConstants.primaryColor).withValues(alpha: 0.1),
            child: Text(
              _getMealTypeIcon(meal.mealType),
              style: const TextStyle(fontSize: 20),
            ),
          ),
          title: Text(
            meal.mealType,
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
          subtitle: Text(
            meal.products != null && meal.products!.isNotEmpty
                ? meal.products!.map((p) => p.productName ?? 'Unknown').join(', ')
                : 'No products',
          ),
          trailing: SizedBox(
            width: 90,
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.end,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  '${meal.totalCalories} ккал',
                  style: const TextStyle(
                    fontWeight: FontWeight.bold,
                    color: Color(AppConstants.primaryColor),
                  ),
                  overflow: TextOverflow.ellipsis,
                  maxLines: 1,
                ),
                Text(
                  'Б:${meal.totalProteins} Ж:${meal.totalFats} У:${meal.totalCarbohydrates}',
                  style: const TextStyle(fontSize: 11),
                  overflow: TextOverflow.ellipsis,
                  maxLines: 1,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

