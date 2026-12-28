package com.kcal.controller;

import com.kcal.ai.ImagePreprocessor;
import com.kcal.ai.LlmClient;
import com.kcal.ai.NutritionModule;
import com.kcal.ai.NutritionRecognition;
import com.kcal.ai.ProductVisionModule;
import com.kcal.dto.product.NutritionAiRequest;
import com.kcal.dto.product.NutritionAiResponse;
import com.kcal.dto.product.ProductDto;
import com.kcal.dto.product.ProductRequest;
import com.kcal.dto.product.ProductVisionResponse;
import com.kcal.entity.User;
import com.kcal.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Products")
public class ProductController {

    private final ProductService productService;
    private final NutritionModule nutritionModule;
    private final ProductVisionModule productVisionModule;
    private final ImagePreprocessor imagePreprocessor;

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
        var result = nutritionModule.lookup(user.getId(), req.name());
        return new NutritionAiResponse(
                result.kcal(), result.protein(), result.fat(), result.carbs(),
                result.name(), result.source(),
                result.requiresClarification(), result.clarificationQuestion());
    }

    @PostMapping(value = "/identify", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Identify product and extract nutrition from photo(s), "
            + "optionally refined by a user note")
    public ProductVisionResponse identify(
            @AuthenticationPrincipal User user,
            @RequestParam("images") List<MultipartFile> photos,
            @RequestParam(value = "note", required = false) String note,
            @RequestParam(value = "highDetail", required = false, defaultValue = "false") boolean highDetail)
            throws IOException {
        if (photos == null || photos.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one image is required");
        }

        List<LlmClient.ImageInput> images = new ArrayList<>();
        try {
            for (MultipartFile photo : photos) {
                if (photo.isEmpty()) continue;
                images.add(imagePreprocessor.prepare(photo.getBytes(), photo.getContentType(), highDetail));
            }
        } catch (ImagePreprocessor.InvalidImageException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }

        if (images.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No valid images provided");
        }

        var result = productVisionModule.identify(images, note);
        boolean nutritionFound = result.kcal() != null
                && !NutritionRecognition.SOURCE_UNKNOWN.equals(result.source());
        return new ProductVisionResponse(
                result.name(), result.kcal(), result.protein(),
                result.fat(), result.carbs(), nutritionFound,
                result.source(), result.requiresClarification(), result.clarificationQuestion());
    }
}
