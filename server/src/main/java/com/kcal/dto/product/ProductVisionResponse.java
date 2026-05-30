package com.kcal.dto.product;

import java.math.BigDecimal;

public record ProductVisionResponse(
        String name,
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs,
        boolean nutritionFound
) {}
