package com.dobraccoon.kcal_back.controller;

import com.dobraccoon.kcal_back.dto.ProductDto;
import com.dobraccoon.kcal_back.dto.ProductRequestDto;
import com.dobraccoon.kcal_back.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Продукты", description = "API для управления продуктами")
public class ProductController {
    private final ProductService productService;

    @GetMapping
    @Operation(summary = "Получить список всех продуктов", description = "Возвращает список всех продуктов в базе данных")
    @ApiResponse(responseCode = "200", description = "Список продуктов успешно получен",
            content = @Content(schema = @Schema(implementation = ProductDto.class)))
    public ResponseEntity<List<ProductDto>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Получить продукт по ID", description = "Возвращает продукт по указанному ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Продукт найден",
                    content = @Content(schema = @Schema(implementation = ProductDto.class))),
            @ApiResponse(responseCode = "404", description = "Продукт не найден")
    })
    public ResponseEntity<ProductDto> getProductById(
            @Parameter(description = "ID продукта", example = "123e4567-e89b-12d3-a456-426614174000")
            @PathVariable UUID id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @GetMapping("/search/{name}")
    @Operation(summary = "Поиск продукта по названию", description = "Ищет продукты по похожести названия (регистронезависимый поиск)")
    @ApiResponse(responseCode = "200", description = "Результаты поиска",
            content = @Content(schema = @Schema(implementation = ProductDto.class)))
    public ResponseEntity<List<ProductDto>> searchProducts(
            @Parameter(description = "Название продукта для поиска", example = "яблок")
            @PathVariable String name) {
        return ResponseEntity.ok(productService.searchProductsByName(name));
    }

    @PostMapping
    @Operation(summary = "Добавить новый продукт", description = "Создает новый продукт в базе данных")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Продукт успешно создан",
                    content = @Content(schema = @Schema(implementation = ProductDto.class))),
            @ApiResponse(responseCode = "400", description = "Некорректные данные")
    })
    public ResponseEntity<ProductDto> createProduct(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Данные продукта", required = true,
                    content = @Content(schema = @Schema(implementation = ProductRequestDto.class)))
            @Valid @RequestBody ProductRequestDto requestDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(requestDto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Обновить продукт", description = "Обновляет существующий продукт по ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Продукт успешно обновлен",
                    content = @Content(schema = @Schema(implementation = ProductDto.class))),
            @ApiResponse(responseCode = "404", description = "Продукт не найден"),
            @ApiResponse(responseCode = "400", description = "Некорректные данные")
    })
    public ResponseEntity<ProductDto> updateProduct(
            @Parameter(description = "ID продукта", example = "123e4567-e89b-12d3-a456-426614174000")
            @PathVariable UUID id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Обновленные данные продукта", required = true,
                    content = @Content(schema = @Schema(implementation = ProductRequestDto.class)))
            @Valid @RequestBody ProductRequestDto requestDto) {
        return ResponseEntity.ok(productService.updateProduct(id, requestDto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Удалить продукт", description = "Удаляет продукт по ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Продукт успешно удален"),
            @ApiResponse(responseCode = "404", description = "Продукт не найден")
    })
    public ResponseEntity<Void> deleteProduct(
            @Parameter(description = "ID продукта", example = "123e4567-e89b-12d3-a456-426614174000")
            @PathVariable UUID id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}

