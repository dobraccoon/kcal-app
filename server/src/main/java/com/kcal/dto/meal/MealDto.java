package com.kcal.dto.meal;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record MealDto(
        Long id,
        LocalDate date,
        String type,
        List<MealItemDto> items,
        BigDecimal totalKcal,
        BigDecimal totalProtein,
        BigDecimal totalFat,
        BigDecimal totalCarbs
) {}
