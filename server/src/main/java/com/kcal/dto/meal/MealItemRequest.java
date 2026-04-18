package com.kcal.dto.meal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public record MealItemRequest(
        @NotNull @Pattern(regexp = "product|dish") String kind,
        @NotNull Long referenceId,
        @NotNull @DecimalMin("0.1") BigDecimal grams
) {}
