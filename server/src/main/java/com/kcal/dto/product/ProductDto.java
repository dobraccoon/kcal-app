package com.kcal.dto.product;

import java.math.BigDecimal;

public record ProductDto(
        Long id,
        String name,
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs,
        boolean catalog,
        boolean mine
) {}
