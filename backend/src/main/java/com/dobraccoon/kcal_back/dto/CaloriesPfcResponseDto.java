package com.dobraccoon.kcal_back.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Ответ с суммарными калориями и БЖУ за дату")
public class CaloriesPfcResponseDto {
    @Schema(description = "Суммарное количество калорий", example = "2500.0")
    private Double caloriesSum;

    @Schema(description = "Суммарное количество белков", example = "150.0")
    private Double proteinsSum;

    @Schema(description = "Суммарное количество углеводов", example = "300.0")
    private Double carbohydratesSum;

    @Schema(description = "Суммарное количество жиров", example = "80.0")
    private Double fatsSum;

    @Schema(description = "Дата", example = "2024-01-15")
    private LocalDate date;
}

