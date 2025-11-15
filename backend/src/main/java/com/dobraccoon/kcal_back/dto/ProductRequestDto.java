package com.dobraccoon.kcal_back.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Запрос на создание/обновление продукта")
public class ProductRequestDto {
    @NotBlank(message = "Название продукта не может быть пустым")
    @Schema(description = "Название продукта", example = "Яблоко", required = true)
    private String name;

    @NotNull(message = "Вес не может быть null")
    @Positive(message = "Вес должен быть положительным")
    @Schema(description = "Вес в граммах (на 100г)", example = "100", required = true)
    private Integer weight;

    @NotNull(message = "Калории не могут быть null")
    @Positive(message = "Калории должны быть положительными")
    @Schema(description = "Калории на 100г", example = "52.0", required = true)
    private Double calories;

    @NotNull(message = "Белки не могут быть null")
    @Schema(description = "Белки на 100г", example = "0.3", required = true)
    private Double proteins;

    @NotNull(message = "Углеводы не могут быть null")
    @Schema(description = "Углеводы на 100г", example = "13.8", required = true)
    private Double carbohydrates;

    @NotNull(message = "Жиры не могут быть null")
    @Schema(description = "Жиры на 100г", example = "0.2", required = true)
    private Double fats;
}

