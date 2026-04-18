package com.kcal.dto.meal;

import java.math.BigDecimal;

public record MealItemDto(
        Long id,
        String kind,
        Long referenceId,
        String name,
        BigDecimal grams,
        BigDecimal kcalPer100,
        BigDecimal proteinPer100,
        BigDecimal fatPer100,
        BigDecimal carbsPer100,
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs
) {}
