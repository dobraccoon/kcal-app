package com.kcal.ai;

import com.kcal.exception.AiServiceException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ProductVisionModule {

    private final LlmClient llmClient;

    @Value("${app.ai.anthropic.model}")
    private String model;

    private static final String SYSTEM_PROMPT = """
            You are a food product analyzer. You receive one or more photos of a food product \
            (front label, nutrition facts label, ingredients list, etc.).

            Your task:
            1. Identify the product name from the packaging/label
            2. Extract nutritional values PER 100 GRAMS from the nutrition facts label if visible

            Rules:
            - "name": the product name as written on the package (keep original language)
            - If a nutrition facts table is visible and readable, extract kcal, protein, fat, carbs \
              per 100g and set "nutrition_found" to true
            - If nutrition values are given per serving, recalculate to per 100g
            - If no nutrition label is visible or values are unreadable, set "nutrition_found" to false \
              and set kcal/protein/fat/carbs to 0
            - Round values to 1 decimal place
            - If the image is blurry or not a food product, still try your best to identify the name
            - Never make up nutrition values — only extract what you can actually read
            """;

    public VisionResult identify(List<LlmClient.ImageInput> images) {
        String userPrompt = images.size() == 1
                ? "Analyze this food product photo."
                : "Analyze these " + images.size() + " photos of a food product. "
                  + "They may show different sides (front label, nutrition facts, etc.).";

        try {
            ProductVisionSchema schema = llmClient.completeWithImages(
                    SYSTEM_PROMPT, userPrompt, images, model,
                    ProductVisionSchema.class,
                    new LlmClient.CallOptions("product_vision"));

            return new VisionResult(
                    schema.name != null ? schema.name : "",
                    toBigDecimal(schema.kcal),
                    toBigDecimal(schema.protein),
                    toBigDecimal(schema.fat),
                    toBigDecimal(schema.carbs),
                    schema.nutritionFound
            );
        } catch (AiServiceException e) {
            throw e;
        } catch (Exception e) {
            log.error("Product vision error: {}", e.getMessage(), e);
            throw new AiServiceException("Failed to analyze product photo", e);
        }
    }

    private BigDecimal toBigDecimal(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP);
    }

    public record VisionResult(
            String name,
            BigDecimal kcal,
            BigDecimal protein,
            BigDecimal fat,
            BigDecimal carbs,
            boolean nutritionFound
    ) {}
}
