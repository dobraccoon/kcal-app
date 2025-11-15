package com.dobraccoon.kcal_back.service;

import com.dobraccoon.kcal_back.dto.*;
import com.dobraccoon.kcal_back.entity.Meal;
import com.dobraccoon.kcal_back.entity.MealType;
import com.dobraccoon.kcal_back.entity.Product;
import com.dobraccoon.kcal_back.entity.User;
import com.dobraccoon.kcal_back.exception.ResourceNotFoundException;
import com.dobraccoon.kcal_back.mapper.MealMapper;
import com.dobraccoon.kcal_back.repository.MealRepository;
import com.dobraccoon.kcal_back.repository.UserRepository;
import com.dobraccoon.kcal_back.util.SecurityUtil;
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
    private final UserRepository userRepository;

    @Transactional
    public MealDto addMealFromProduct(UUID productId, Integer weight, LocalDate date, String mealTypeStr) {
        UUID userId = SecurityUtil.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Пользователь не найден"));
        
        Product product = productService.getProductEntityById(productId);
        
        // Рассчитываем калории и БЖУ на основе веса (округляем до целых)
        double ratio = weight / 100.0;
        Integer calories = (int) Math.round(product.getCalories() * ratio);
        Integer proteins = (int) Math.round(product.getProteins() * ratio);
        Integer carbohydrates = (int) Math.round(product.getCarbohydrates() * ratio);
        Integer fats = (int) Math.round(product.getFats() * ratio);

        // Парсим тип приема пищи
        MealType mealType = parseMealType(mealTypeStr != null ? mealTypeStr : "Перекус");

        Meal meal = Meal.builder()
                .name(product.getName())
                .weight(weight)
                .calories(calories)
                .proteins(proteins)
                .carbohydrates(carbohydrates)
                .fats(fats)
                .date(date != null ? date : LocalDate.now())
                .mealType(mealType)
                .user(user)
                .build();

        Meal savedMeal = mealRepository.save(meal);
        return mealMapper.toDto(savedMeal);
    }

    private MealType parseMealType(String mealTypeStr) {
        if (mealTypeStr == null) {
            return MealType.SNACK;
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
            return MealType.SNACK;
        }
    }

    @Transactional
    public MealDto createMeal(MealRequestDto requestDto, LocalDate date) {
        UUID userId = SecurityUtil.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Пользователь не найден"));
        
        Meal meal = mealMapper.toEntity(requestDto);
        meal.setDate(date != null ? date : (requestDto.getDate() != null ? requestDto.getDate() : LocalDate.now()));
        meal.setUser(user);
        Meal savedMeal = mealRepository.save(meal);
        return mealMapper.toDto(savedMeal);
    }

    public List<MealDto> getMealsByDate(LocalDate date) {
        UUID userId = SecurityUtil.getCurrentUserId();
        return mealRepository.findByUserIdAndDate(userId, date).stream()
                .map(mealMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public MealDto updateMeal(UUID id, MealRequestDto requestDto) {
        UUID userId = SecurityUtil.getCurrentUserId();
        Meal meal = mealRepository.findByUserIdAndId(userId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Прием пищи с id " + id + " не найден"));
        mealMapper.updateEntityFromDto(requestDto, meal);
        Meal updatedMeal = mealRepository.save(meal);
        return mealMapper.toDto(updatedMeal);
    }

    @Transactional
    public void deleteMeal(UUID id) {
        UUID userId = SecurityUtil.getCurrentUserId();
        Meal meal = mealRepository.findByUserIdAndId(userId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Прием пищи с id " + id + " не найден"));
        mealRepository.delete(meal);
    }

    public CaloriesResponseDto getCaloriesByDate(LocalDate date) {
        UUID userId = SecurityUtil.getCurrentUserId();
        List<Meal> meals = mealRepository.findByUserIdAndDate(userId, date);
        Integer caloriesSum = meals.stream()
                .mapToInt(Meal::getCalories)
                .sum();
        return CaloriesResponseDto.builder()
                .caloriesSum(caloriesSum)
                .date(date)
                .build();
    }

    public CaloriesPfcResponseDto getCaloriesAndPfcByDate(LocalDate date) {
        UUID userId = SecurityUtil.getCurrentUserId();
        List<Meal> meals = mealRepository.findByUserIdAndDate(userId, date);
        
        // Если нет записей, возвращаем нули
        if (meals.isEmpty()) {
            return CaloriesPfcResponseDto.builder()
                    .caloriesSum(0)
                    .proteinsSum(0)
                    .carbohydratesSum(0)
                    .fatsSum(0)
                    .date(date)
                    .build();
        }
        
        // Суммируем вручную для надежности
        Integer caloriesSum = meals.stream()
                .mapToInt(Meal::getCalories)
                .sum();
        Integer proteinsSum = meals.stream()
                .mapToInt(Meal::getProteins)
                .sum();
        Integer carbohydratesSum = meals.stream()
                .mapToInt(Meal::getCarbohydrates)
                .sum();
        Integer fatsSum = meals.stream()
                .mapToInt(Meal::getFats)
                .sum();
        
        return CaloriesPfcResponseDto.builder()
                .caloriesSum(caloriesSum)
                .proteinsSum(proteinsSum)
                .carbohydratesSum(carbohydratesSum)
                .fatsSum(fatsSum)
                .date(date)
                .build();
    }
}

