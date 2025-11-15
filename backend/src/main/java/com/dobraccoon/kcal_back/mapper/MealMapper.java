package com.dobraccoon.kcal_back.mapper;

import com.dobraccoon.kcal_back.dto.MealDto;
import com.dobraccoon.kcal_back.dto.MealRequestDto;
import com.dobraccoon.kcal_back.entity.Meal;
import com.dobraccoon.kcal_back.entity.MealType;
import org.springframework.stereotype.Component;

@Component
public class MealMapper {
    public MealDto toDto(Meal meal) {
        return MealDto.builder()
                .id(meal.getId())
                .name(meal.getName())
                .weight(meal.getWeight())
                .calories(meal.getCalories())
                .proteins(meal.getProteins())
                .carbohydrates(meal.getCarbohydrates())
                .fats(meal.getFats())
                .date(meal.getDate())
                .mealType(meal.getMealType() != null ? meal.getMealType().getDisplayName() : null)
                .build();
    }

    public Meal toEntity(MealRequestDto dto) {
        return Meal.builder()
                .name(dto.getName())
                .weight(dto.getWeight())
                .calories(dto.getCalories())
                .proteins(dto.getProteins())
                .carbohydrates(dto.getCarbohydrates())
                .fats(dto.getFats())
                .date(dto.getDate())
                .mealType(parseMealType(dto.getMealType()))
                .build();
    }

    public void updateEntityFromDto(MealRequestDto dto, Meal meal) {
        meal.setName(dto.getName());
        meal.setWeight(dto.getWeight());
        meal.setCalories(dto.getCalories());
        meal.setProteins(dto.getProteins());
        meal.setCarbohydrates(dto.getCarbohydrates());
        meal.setFats(dto.getFats());
        if (dto.getDate() != null) {
            meal.setDate(dto.getDate());
        }
        if (dto.getMealType() != null) {
            meal.setMealType(parseMealType(dto.getMealType()));
        }
    }

    private MealType parseMealType(String mealTypeStr) {
        if (mealTypeStr == null) {
            return null;
        }
        for (MealType type : MealType.values()) {
            if (type.getDisplayName().equals(mealTypeStr)) {
                return type;
            }
        }
        // Fallback: попытка парсинга по имени enum
        try {
            return MealType.valueOf(mealTypeStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}

