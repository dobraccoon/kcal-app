package com.kcal.dto.meal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;
import java.util.List;

public record MealRequest(
        @NotNull LocalDate date,
        @NotNull @Pattern(regexp = "breakfast|lunch|dinner|snack") String type,
        @NotEmpty @Valid List<MealItemRequest> items
) {}
