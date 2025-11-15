package com.dobraccoon.kcal_back.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Прием пищи")
public class MealDto {
    @Schema(description = "ID приема пищи", example = "123e4567-e89b-12d3-a456-426614174000")
    private UUID id;

    @Schema(description = "Название", example = "Яблоко")
    private String name;

    @Schema(description = "Вес в граммах", example = "150")
    private Integer weight;

    @Schema(description = "Калории", example = "78.0")
    private Double calories;

    @Schema(description = "Белки", example = "0.45")
    private Double proteins;

    @Schema(description = "Углеводы", example = "20.7")
    private Double carbohydrates;

    @Schema(description = "Жиры", example = "0.3")
    private Double fats;

    @Schema(description = "Дата", example = "2024-01-15")
    private LocalDate date;

    @Schema(description = "Тип приема пищи", example = "Завтрак")
    private String mealType;
}

