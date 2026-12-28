package com.kcal.dto.product;

import java.math.BigDecimal;

/**
 * Nutrition values are per 100 g and may be null (unreadable label, unknown
 * product). source: LABEL | ESTIMATED | UNKNOWN | CATALOG.
 */
public record NutritionAiResponse(
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs,
        String name,
        String source,
        boolean requiresClarification,
        String clarificationQuestion
) {}
