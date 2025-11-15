package com.dobraccoon.kcal_back.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Запрос на создание/обновление приема пищи")
public class MealRequestDto {
    @NotBlank(message = "Название не может быть пустым")
    @Schema(description = "Название", example = "Яблоко", required = true)
    private String name;

    @NotNull(message = "Вес не может быть null")
    @Positive(message = "Вес должен быть положительным")
    @Schema(description = "Вес в граммах", example = "150", required = true)
    private Integer weight;

    @NotNull(message = "Калории не могут быть null")
    @Positive(message = "Калории должны быть положительными")
    @Schema(description = "Калории", example = "78.0", required = true)
    private Double calories;

    @NotNull(message = "Белки не могут быть null")
    @Schema(description = "Белки", example = "0.45", required = true)
    private Double proteins;

    @NotNull(message = "Углеводы не могут быть null")
    @Schema(description = "Углеводы", example = "20.7", required = true)
    private Double carbohydrates;

    @NotNull(message = "Жиры не могут быть null")
    @Schema(description = "Жиры", example = "0.3", required = true)
    private Double fats;

    @Schema(description = "Дата", example = "2024-01-15")
    private LocalDate date;

    @NotBlank(message = "Тип приема пищи не может быть пустым")
    @Schema(description = "Тип приема пищи", example = "Завтрак", required = true, allowableValues = {"Завтрак", "Обед", "Ужин", "Перекус"})
    private String mealType;
}

