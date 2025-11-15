package com.dobraccoon.kcal_back.mapper;

import com.dobraccoon.kcal_back.dto.MealDto;
import com.dobraccoon.kcal_back.dto.MealRequestDto;
import com.dobraccoon.kcal_back.entity.Meal;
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
    }
}

