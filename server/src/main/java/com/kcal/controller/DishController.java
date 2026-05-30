package com.kcal.controller;

import com.kcal.dto.dish.DishDto;
import com.kcal.dto.dish.DishRequest;
import com.kcal.entity.User;
import com.kcal.service.DishService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dishes")
@RequiredArgsConstructor
@Tag(name = "Dishes")
public class DishController {

    private final DishService dishService;

    @GetMapping
    @Operation(summary = "List user's dishes. ?search=")
    public List<DishDto> list(@AuthenticationPrincipal User user,
                               @RequestParam(required = false) String search) {
        return dishService.getAll(user, search);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get dish by id")
    public DishDto get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return dishService.getOne(user, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a dish")
    public DishDto create(@AuthenticationPrincipal User user,
                           @Valid @RequestBody DishRequest req) {
        return dishService.create(user, req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a dish")
    public DishDto update(@AuthenticationPrincipal User user,
                           @PathVariable Long id,
                           @Valid @RequestBody DishRequest req) {
        return dishService.update(user, id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a dish")
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        dishService.delete(user, id);
    }
}
