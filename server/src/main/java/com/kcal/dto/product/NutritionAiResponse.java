package com.kcal.dto.product;

import java.math.BigDecimal;

public record NutritionAiResponse(
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs
) {}
