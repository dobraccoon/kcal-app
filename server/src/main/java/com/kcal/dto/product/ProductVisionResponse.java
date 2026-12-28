package com.kcal.dto.product;

import java.math.BigDecimal;

/**
 * Nutrition values are per 100 g and may be null. nutritionFound is kept for
 * backward compatibility; source: LABEL | ESTIMATED | UNKNOWN.
 */
public record ProductVisionResponse(
        String name,
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs,
        boolean nutritionFound,
        String source,
        boolean requiresClarification,
        String clarificationQuestion
) {}
