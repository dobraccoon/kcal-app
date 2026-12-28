package com.kcal.ai;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class NutritionValidatorTest {

    private final NutritionValidator validator = new NutritionValidator();

    private static NutritionRecognition recognition(Double cal, Double p, Double f, Double c, String source) {
        var r = new NutritionRecognition();
        r.name = "Тест";
        r.calories = cal;
        r.protein = p;
        r.fat = f;
        r.carbs = c;
        r.source = source;
        r.requiresClarification = false;
        return r;
    }

    @Test
    void validValuesPass() {
        var result = validator.validate(recognition(110.0, 3.0, 1.0, 21.0, "ESTIMATED"));
        assertThat(result.summary()).isEqualTo("OK");
        assertThat(result.value().calories).isEqualTo(110.0);
    }

    @Test
    void negativeValueIsNulledNotZeroed() {
        var result = validator.validate(recognition(-5.0, 3.0, 1.0, 21.0, "ESTIMATED"));
        assertThat(result.value().calories).isNull();
        assertThat(result.summary()).contains("OUT_OF_RANGE(calories");
    }

    @Test
    void caloriesAboveMaxIsNulled() {
        var result = validator.validate(recognition(1200.0, 3.0, 1.0, 21.0, "ESTIMATED"));
        assertThat(result.value().calories).isNull();
    }

    @Test
    void macroAbove100IsNulled() {
        var result = validator.validate(recognition(500.0, 120.0, 1.0, 21.0, "ESTIMATED"));
        assertThat(result.value().protein).isNull();
        assertThat(result.summary()).contains("OUT_OF_RANGE(protein");
    }

    @Test
    void nanAndInfinityAreNulled() {
        var result = validator.validate(recognition(Double.NaN, Double.POSITIVE_INFINITY, 1.0, 2.0, "ESTIMATED"));
        assertThat(result.value().calories).isNull();
        assertThat(result.value().protein).isNull();
        assertThat(result.summary()).contains("NOT_FINITE(calories)").contains("NOT_FINITE(protein)");
    }

    @Test
    void nullsStayNull() {
        var result = validator.validate(recognition(null, null, null, null, "ESTIMATED"));
        assertThat(result.value().calories).isNull();
        assertThat(result.value().protein).isNull();
        assertThat(result.summary()).isEqualTo("OK");
    }

    @Test
    void unknownSourceClearsInventedValues() {
        var result = validator.validate(recognition(100.0, 1.0, 2.0, 3.0, "UNKNOWN"));
        assertThat(result.value().calories).isNull();
        assertThat(result.value().protein).isNull();
        assertThat(result.value().fat).isNull();
        assertThat(result.value().carbs).isNull();
        assertThat(result.summary()).contains("UNKNOWN_WITH_VALUES");
    }

    @Test
    void macroSumAboveToleranceIsFlaggedButNotRewritten() {
        var result = validator.validate(recognition(900.0, 50.0, 40.0, 40.0, "LABEL"));
        assertThat(result.summary()).contains("MACRO_SUM_EXCEEDED");
        // label values are never overwritten
        assertThat(result.value().protein).isEqualTo(50.0);
    }

    @Test
    void atwaterMismatchIsDiagnosticOnly() {
        // declared 100 kcal, calculated 4*10+9*10+4*10 = 170 → >30% deviation
        var result = validator.validate(recognition(100.0, 10.0, 10.0, 10.0, "LABEL"));
        assertThat(result.summary()).contains("ATWATER_MISMATCH");
        assertThat(result.value().calories).isEqualTo(100.0);
    }

    @Test
    void atwaterWithinToleranceIsOk() {
        // гречка варёная: 110 kcal, 4*3+9*1+4*21 = 105 → ~4.5%
        var result = validator.validate(recognition(110.0, 3.0, 1.0, 21.0, "LABEL"));
        assertThat(result.summary()).isEqualTo("OK");
    }

    @Test
    void invalidSourceBecomesUnknown() {
        var result = validator.validate(recognition(null, null, null, null, "GUESS"));
        assertThat(result.value().source).isEqualTo("UNKNOWN");
        assertThat(result.summary()).contains("INVALID_SOURCE");
    }
}
