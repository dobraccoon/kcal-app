package com.kcal.dto.product;

import jakarta.validation.constraints.NotBlank;

public record NutritionAiRequest(@NotBlank String name) {}
