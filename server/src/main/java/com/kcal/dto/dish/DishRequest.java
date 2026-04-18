package com.kcal.dto.dish;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record DishRequest(
        @NotBlank String name,
        @NotEmpty @Valid List<IngredientRequest> ingredients
) {}
