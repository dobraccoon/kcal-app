package com.dobraccoon.kcal_back.mapper;

import com.dobraccoon.kcal_back.dto.ProductDto;
import com.dobraccoon.kcal_back.dto.ProductRequestDto;
import com.dobraccoon.kcal_back.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {
    public ProductDto toDto(Product product) {
        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .weight(product.getWeight())
                .calories(product.getCalories())
                .proteins(product.getProteins())
                .carbohydrates(product.getCarbohydrates())
                .fats(product.getFats())
                .build();
    }

    public Product toEntity(ProductRequestDto dto) {
        return Product.builder()
                .name(dto.getName())
                .weight(dto.getWeight())
                .calories(dto.getCalories())
                .proteins(dto.getProteins())
                .carbohydrates(dto.getCarbohydrates())
                .fats(dto.getFats())
                .build();
    }

    public void updateEntityFromDto(ProductRequestDto dto, Product product) {
        product.setName(dto.getName());
        product.setWeight(dto.getWeight());
        product.setCalories(dto.getCalories());
        product.setProteins(dto.getProteins());
        product.setCarbohydrates(dto.getCarbohydrates());
        product.setFats(dto.getFats());
    }
}

