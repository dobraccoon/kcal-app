package com.kcal.ai;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Deterministic server-side validation of LLM nutrition output.
 * Invalid individual values are nulled (never silently replaced with 0);
 * cross-checks (macro sum, Atwater energy estimate) are diagnostic signals
 * recorded in the validation summary, not destructive corrections — label
 * values from a manufacturer are never overwritten.
 */
@Component
public class NutritionValidator {

    public static final double MAX_CALORIES = 950;
    public static final double MAX_MACRO = 100;
    /** protein+fat+carbs may slightly exceed 100 g due to label rounding. */
    private static final double MACRO_SUM_TOLERANCE = 103;
    /** Atwater mismatch threshold; generous because of fiber, alcohol, polyols, rounding. */
    private static final double ATWATER_RELATIVE_TOLERANCE = 0.30;

    public record Result(NutritionRecognition value, String summary) {}

    public Result validate(NutritionRecognition r) {
        List<String> flags = new ArrayList<>();

        if (r.requiresClarification == null) {
            r.requiresClarification = false;
        }
        if (r.source == null || !List.of(NutritionRecognition.SOURCE_LABEL,
                NutritionRecognition.SOURCE_ESTIMATED,
                NutritionRecognition.SOURCE_UNKNOWN).contains(r.source)) {
            flags.add("INVALID_SOURCE(" + r.source + ")");
            r.source = NutritionRecognition.SOURCE_UNKNOWN;
        }

        r.calories = checkRange(r.calories, 0, MAX_CALORIES, "calories", flags);
        r.protein = checkRange(r.protein, 0, MAX_MACRO, "protein", flags);
        r.fat = checkRange(r.fat, 0, MAX_MACRO, "fat", flags);
        r.carbs = checkRange(r.carbs, 0, MAX_MACRO, "carbs", flags);

        // UNKNOWN must not pre-fill the form with invented numbers
        if (NutritionRecognition.SOURCE_UNKNOWN.equals(r.source)) {
            if (r.calories != null || r.protein != null || r.fat != null || r.carbs != null) {
                flags.add("UNKNOWN_WITH_VALUES");
                r.calories = null;
                r.protein = null;
                r.fat = null;
                r.carbs = null;
            }
        }

        if (r.protein != null && r.fat != null && r.carbs != null) {
            double sum = r.protein + r.fat + r.carbs;
            if (sum > MACRO_SUM_TOLERANCE) {
                flags.add(String.format("MACRO_SUM_EXCEEDED(%.1f)", sum));
            }
            if (r.calories != null && r.calories > 0) {
                double calculated = r.protein * 4 + r.fat * 9 + r.carbs * 4;
                double deviation = Math.abs(calculated - r.calories)
                        / Math.max(calculated, r.calories);
                if (deviation > ATWATER_RELATIVE_TOLERANCE) {
                    flags.add(String.format("ATWATER_MISMATCH(calc=%.0f,declared=%.0f)",
                            calculated, r.calories));
                }
            }
        }

        return new Result(r, flags.isEmpty() ? "OK" : String.join(";", flags));
    }

    private static Double checkRange(Double value, double min, double max,
                                     String field, List<String> flags) {
        if (value == null) return null;
        if (value.isNaN() || value.isInfinite()) {
            flags.add("NOT_FINITE(" + field + ")");
            return null;
        }
        if (value < min || value > max) {
            flags.add(String.format("OUT_OF_RANGE(%s=%.1f)", field, value));
            return null;
        }
        return value;
    }
}
