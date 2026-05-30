package com.kcal.dto.meal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;

import java.math.BigDecimal;

public record ProfileRequest(
        @Min(0) Integer calorieLimit,
        @DecimalMin("0") BigDecimal leanBodyMass,
        @DecimalMin("0") BigDecimal proteinPerKg,
        @DecimalMin("0") BigDecimal fatPerKg,
        @DecimalMin("0") BigDecimal carbsPerKg,
        String language
) {}
