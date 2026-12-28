package com.kcal.ai;

import java.math.BigDecimal;

/**
 * Validated recognition result returned by the AI modules to the controllers.
 * Nutrition values are per 100 g and nullable (unreadable label / unknown food).
 * source: LABEL | ESTIMATED | UNKNOWN | CATALOG (reused confirmed catalog entry,
 * no LLM call).
 */
public record RecognitionOutcome(
        String name,
        BigDecimal kcal,
        BigDecimal protein,
        BigDecimal fat,
        BigDecimal carbs,
        String source,
        boolean requiresClarification,
        String clarificationQuestion
) {
    public static final String SOURCE_CATALOG = "CATALOG";
}
