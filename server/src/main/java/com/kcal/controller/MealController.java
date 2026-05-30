package com.kcal.controller;

import com.kcal.dto.meal.MealDto;
import com.kcal.dto.meal.MealRequest;
import com.kcal.entity.User;
import com.kcal.service.MealService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/meals")
@RequiredArgsConstructor
@Tag(name = "Meals")
public class MealController {

    private final MealService mealService;

    @GetMapping
    @Operation(summary = "Get meals for a date. ?date=YYYY-MM-DD (defaults to today)")
    public List<MealDto> list(@AuthenticationPrincipal User user,
                               @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return mealService.getByDate(user, date != null ? date : LocalDate.now());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Log a meal")
    public MealDto create(@AuthenticationPrincipal User user, @Valid @RequestBody MealRequest req) {
        return mealService.create(user, req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a meal")
    public MealDto update(@AuthenticationPrincipal User user,
                           @PathVariable Long id,
                           @Valid @RequestBody MealRequest req) {
        return mealService.update(user, id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a meal")
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        mealService.delete(user, id);
    }
}
