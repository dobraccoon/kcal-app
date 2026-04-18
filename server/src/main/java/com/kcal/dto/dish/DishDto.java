package com.kcal.dto.dish;

import java.math.BigDecimal;
import java.util.List;

public record DishDto(
        Long id,
        String name,
        List<IngredientDto> ingredients,
        BigDecimal kcalPer100,
        BigDecimal proteinPer100,
        BigDecimal fatPer100,
        BigDecimal carbsPer100,
        BigDecimal totalGrams
) {}
