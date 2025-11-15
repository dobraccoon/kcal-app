package com.dobraccoon.kcal_back.service;

import com.dobraccoon.kcal_back.dto.*;
import com.dobraccoon.kcal_back.entity.Meal;
import com.dobraccoon.kcal_back.entity.Product;
import com.dobraccoon.kcal_back.exception.ResourceNotFoundException;
import com.dobraccoon.kcal_back.mapper.MealMapper;
import com.dobraccoon.kcal_back.repository.MealRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MealService {
    private final MealRepository mealRepository;
    private final ProductService productService;
    private final MealMapper mealMapper;

    @Transactional
    public MealDto addMealFromProduct(UUID productId, Integer weight, LocalDate date) {
        Product product = productService.getProductEntityById(productId);
        
        // Рассчитываем калории и БЖУ на основе веса
        double ratio = weight / 100.0;
        double calories = product.getCalories() * ratio;
        double proteins = product.getProteins() * ratio;
        double carbohydrates = product.getCarbohydrates() * ratio;
        double fats = product.getFats() * ratio;

        Meal meal = Meal.builder()
                .name(product.getName())
                .weight(weight)
                .calories(calories)
                .proteins(proteins)
                .carbohydrates(carbohydrates)
                .fats(fats)
                .date(date != null ? date : LocalDate.now())
                .build();

        Meal savedMeal = mealRepository.save(meal);
        return mealMapper.toDto(savedMeal);
    }

    @Transactional
    public MealDto createMeal(MealRequestDto requestDto, LocalDate date) {
        Meal meal = mealMapper.toEntity(requestDto);
        meal.setDate(date != null ? date : (requestDto.getDate() != null ? requestDto.getDate() : LocalDate.now()));
        Meal savedMeal = mealRepository.save(meal);
        return mealMapper.toDto(savedMeal);
    }

    public List<MealDto> getMealsByDate(LocalDate date) {
        return mealRepository.findByDate(date).stream()
                .map(mealMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public MealDto updateMeal(UUID id, MealRequestDto requestDto) {
        Meal meal = mealRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Прием пищи с id " + id + " не найден"));
        mealMapper.updateEntityFromDto(requestDto, meal);
        Meal updatedMeal = mealRepository.save(meal);
        return mealMapper.toDto(updatedMeal);
    }

    @Transactional
    public void deleteMeal(UUID id) {
        if (!mealRepository.existsById(id)) {
            throw new ResourceNotFoundException("Прием пищи с id " + id + " не найден");
        }
        mealRepository.deleteById(id);
    }

    public CaloriesResponseDto getCaloriesByDate(LocalDate date) {
        Double caloriesSum = mealRepository.sumCaloriesByDate(date);
        return CaloriesResponseDto.builder()
                .caloriesSum(caloriesSum != null ? caloriesSum : 0.0)
                .date(date)
                .build();
    }

    public CaloriesPfcResponseDto getCaloriesAndPfcByDate(LocalDate date) {
        Object[] result = mealRepository.sumCaloriesAndPFCByDate(date);
        if (result == null || result.length < 4) {
            return CaloriesPfcResponseDto.builder()
                    .caloriesSum(0.0)
                    .proteinsSum(0.0)
                    .carbohydratesSum(0.0)
                    .fatsSum(0.0)
                    .date(date)
                    .build();
        }
        return CaloriesPfcResponseDto.builder()
                .caloriesSum(result[0] != null ? ((Number) result[0]).doubleValue() : 0.0)
                .proteinsSum(result[1] != null ? ((Number) result[1]).doubleValue() : 0.0)
                .carbohydratesSum(result[2] != null ? ((Number) result[2]).doubleValue() : 0.0)
                .fatsSum(result[3] != null ? ((Number) result[3]).doubleValue() : 0.0)
                .date(date)
                .build();
    }
}

