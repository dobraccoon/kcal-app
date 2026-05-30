package com.kcal.controller;

import com.kcal.ai.NutritionModule;
import com.kcal.dto.product.NutritionAiRequest;
import com.kcal.dto.product.NutritionAiResponse;
import com.kcal.dto.product.ProductDto;
import com.kcal.dto.product.ProductRequest;
import com.kcal.entity.User;
import com.kcal.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Products")
public class ProductController {

    private final ProductService productService;
    private final NutritionModule nutritionModule;

    @GetMapping
    @Operation(summary = "List products (catalog + own). ?search=&source=all|catalog|mine")
    public List<ProductDto> list(@AuthenticationPrincipal User user,
                                  @RequestParam(required = false) String search,
                                  @RequestParam(required = false) String source) {
        return productService.getAll(user, search, source);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a personal product")
    public ProductDto create(@AuthenticationPrincipal User user,
                              @Valid @RequestBody ProductRequest req) {
        return productService.create(user, req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a personal product")
    public ProductDto update(@AuthenticationPrincipal User user,
                              @PathVariable Long id,
                              @Valid @RequestBody ProductRequest req) {
        return productService.update(user, id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a personal product")
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        productService.delete(user, id);
    }

    @PostMapping("/ai-nutrition")
    @Operation(summary = "AI-powered nutrition lookup by product name")
    public NutritionAiResponse aiNutrition(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody NutritionAiRequest req) {
        var result = nutritionModule.lookup(req.name());
        return new NutritionAiResponse(
                result.kcal(), result.protein(),
                result.fat(), result.carbs());
    }
}
