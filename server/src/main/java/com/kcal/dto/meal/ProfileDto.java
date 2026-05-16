package com.kcal.dto.meal;

import java.math.BigDecimal;

public record ProfileDto(
        Long id,
        String email,
        Integer calorieLimit,
        BigDecimal leanBodyMass,
        BigDecimal proteinPerKg,
        BigDecimal fatPerKg,
        BigDecimal carbsPerKg,
        BigDecimal proteinGoal,
        BigDecimal fatGoal,
        BigDecimal carbsGoal,
        String language
) {}
