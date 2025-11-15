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
@Schema(description = "Ответ с суммарными калориями за дату")
public class CaloriesResponseDto {
    @Schema(description = "Суммарное количество калорий", example = "2500.0")
    private Double caloriesSum;

    @Schema(description = "Дата", example = "2024-01-15")
    private LocalDate date;
}

