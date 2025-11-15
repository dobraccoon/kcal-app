package com.dobraccoon.kcal_back.controller;

import com.dobraccoon.kcal_back.dto.*;
import com.dobraccoon.kcal_back.service.MealService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/meals")
@RequiredArgsConstructor
@Tag(name = "Приемы пищи", description = "API для управления приемами пищи")
public class MealController {
    private final MealService mealService;

    @PostMapping("/{productId}/{weight}")
    @Operation(summary = "Добавить продукт в прием пищи (текущая дата)", 
            description = "Добавляет продукт в прием пищи с расчетом калорий и БЖУ на основе веса. Используется текущая дата")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Прием пищи успешно создан",
                    content = @Content(schema = @Schema(implementation = MealDto.class))),
            @ApiResponse(responseCode = "404", description = "Продукт не найден")
    })
    public ResponseEntity<MealDto> addMealFromProductWithoutDate(
            @Parameter(description = "ID продукта", example = "123e4567-e89b-12d3-a456-426614174000")
            @PathVariable UUID productId,
            @Parameter(description = "Вес продукта в граммах", example = "150")
            @PathVariable Integer weight,
            @Parameter(description = "Тип приема пищи", example = "Завтрак")
            @RequestParam(required = false, defaultValue = "Перекус") String mealType) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mealService.addMealFromProduct(productId, weight, null, mealType));
    }

    @PostMapping("/{productId}/{weight}/{date}")
    @Operation(summary = "Добавить продукт в прием пищи с датой", 
            description = "Добавляет продукт в прием пищи с расчетом калорий и БЖУ на основе веса и указанной даты")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Прием пищи успешно создан",
                    content = @Content(schema = @Schema(implementation = MealDto.class))),
            @ApiResponse(responseCode = "404", description = "Продукт не найден")
    })
    public ResponseEntity<MealDto> addMealFromProductWithDate(
            @Parameter(description = "ID продукта", example = "123e4567-e89b-12d3-a456-426614174000")
            @PathVariable UUID productId,
            @Parameter(description = "Вес продукта в граммах", example = "150")
            @PathVariable Integer weight,
            @Parameter(description = "Дата в формате YYYY-MM-DD", example = "2024-01-15")
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @Parameter(description = "Тип приема пищи", example = "Завтрак")
            @RequestParam(required = false, defaultValue = "Перекус") String mealType) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mealService.addMealFromProduct(productId, weight, date, mealType));
    }

    @PostMapping(consumes = "application/json")
    @Operation(summary = "Добавить прием пищи с данными (текущая дата)", 
            description = "Создает прием пищи с переданными данными. Используется дата из тела запроса или текущая дата")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Прием пищи успешно создан",
                    content = @Content(schema = @Schema(implementation = MealDto.class))),
            @ApiResponse(responseCode = "400", description = "Некорректные данные")
    })
    public ResponseEntity<MealDto> createMealWithoutDate(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Данные приема пищи", required = true,
                    content = @Content(schema = @Schema(implementation = MealRequestDto.class)))
            @Valid @RequestBody MealRequestDto requestDto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mealService.createMeal(requestDto, null));
    }

    @PostMapping(value = "/{date}", consumes = "application/json")
    @Operation(summary = "Добавить прием пищи с данными и датой", 
            description = "Создает прием пищи с переданными данными и указанной датой в пути")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Прием пищи успешно создан",
                    content = @Content(schema = @Schema(implementation = MealDto.class))),
            @ApiResponse(responseCode = "400", description = "Некорректные данные")
    })
    public ResponseEntity<MealDto> createMealWithDate(
            @Parameter(description = "Дата в формате YYYY-MM-DD", example = "2024-01-15")
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Данные приема пищи", required = true,
                    content = @Content(schema = @Schema(implementation = MealRequestDto.class)))
            @Valid @RequestBody MealRequestDto requestDto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mealService.createMeal(requestDto, date));
    }

    @GetMapping("/{date}")
    @Operation(summary = "Получить список приемов пищи за дату", 
            description = "Возвращает список всех приемов пищи за указанную дату")
    @ApiResponse(responseCode = "200", description = "Список приемов пищи успешно получен",
            content = @Content(schema = @Schema(implementation = MealDto.class)))
    public ResponseEntity<List<MealDto>> getMealsByDate(
            @Parameter(description = "Дата в формате YYYY-MM-DD", example = "2024-01-15")
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(mealService.getMealsByDate(date));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Обновить прием пищи", description = "Обновляет существующий прием пищи по ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Прием пищи успешно обновлен",
                    content = @Content(schema = @Schema(implementation = MealDto.class))),
            @ApiResponse(responseCode = "404", description = "Прием пищи не найден"),
            @ApiResponse(responseCode = "400", description = "Некорректные данные")
    })
    public ResponseEntity<MealDto> updateMeal(
            @Parameter(description = "ID приема пищи", example = "123e4567-e89b-12d3-a456-426614174000")
            @PathVariable UUID id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Обновленные данные приема пищи", required = true,
                    content = @Content(schema = @Schema(implementation = MealRequestDto.class)))
            @Valid @RequestBody MealRequestDto requestDto) {
        return ResponseEntity.ok(mealService.updateMeal(id, requestDto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Удалить прием пищи", description = "Удаляет прием пищи по ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Прием пищи успешно удален"),
            @ApiResponse(responseCode = "404", description = "Прием пищи не найден")
    })
    public ResponseEntity<Void> deleteMeal(
            @Parameter(description = "ID приема пищи", example = "123e4567-e89b-12d3-a456-426614174000")
            @PathVariable UUID id) {
        mealService.deleteMeal(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/calories/{date}")
    @Operation(summary = "Получить суммарные калории за дату", 
            description = "Возвращает суммарное количество калорий за указанную дату")
    @ApiResponse(responseCode = "200", description = "Суммарные калории успешно получены",
            content = @Content(schema = @Schema(implementation = CaloriesResponseDto.class)))
    public ResponseEntity<CaloriesResponseDto> getCaloriesByDate(
            @Parameter(description = "Дата в формате YYYY-MM-DD", example = "2024-01-15")
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(mealService.getCaloriesByDate(date));
    }

    @GetMapping("/calories/{date}/pfc")
    @Operation(summary = "Получить суммарные калории и БЖУ за дату", 
            description = "Возвращает суммарное количество калорий и БЖУ за указанную дату")
    @ApiResponse(responseCode = "200", description = "Суммарные калории и БЖУ успешно получены",
            content = @Content(schema = @Schema(implementation = CaloriesPfcResponseDto.class)))
    public ResponseEntity<CaloriesPfcResponseDto> getCaloriesAndPfcByDate(
            @Parameter(description = "Дата в формате YYYY-MM-DD", example = "2024-01-15")
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(mealService.getCaloriesAndPfcByDate(date));
    }
}

