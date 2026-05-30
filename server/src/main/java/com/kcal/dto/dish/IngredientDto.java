package com.kcal.dto.dish;

import java.math.BigDecimal;

public record IngredientDto(
        Long productId,
        String productName,
        BigDecimal grams,
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs
) {}
