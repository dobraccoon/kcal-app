package com.dobraccoon.kcal_back.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "Продукт")
public class ProductDto {
    @Schema(description = "ID продукта", example = "123e4567-e89b-12d3-a456-426614174000")
    private UUID id;

    @Schema(description = "Название продукта", example = "Яблоко")
    private String name;

    @Schema(description = "Вес в граммах (на 100г)", example = "100")
    private Integer weight;

    @Schema(description = "Калории на 100г", example = "52.0")
    private Double calories;

    @Schema(description = "Белки на 100г", example = "0.3")
    private Double proteins;

    @Schema(description = "Углеводы на 100г", example = "13.8")
    private Double carbohydrates;

    @Schema(description = "Жиры на 100г", example = "0.2")
    private Double fats;
}

