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
    @Schema(description = "Суммарное количество калорий", example = "2500")
    private Integer caloriesSum;

    @Schema(description = "Суммарное количество белков", example = "150")
    private Integer proteinsSum;

    @Schema(description = "Суммарное количество углеводов", example = "300")
    private Integer carbohydratesSum;

    @Schema(description = "Суммарное количество жиров", example = "80")
    private Integer fatsSum;

    @Schema(description = "Дата", example = "2024-01-15")
    private LocalDate date;
}

