package com.kcal.ai;

import com.kcal.exception.AiServiceException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Slf4j
@Component
@RequiredArgsConstructor
public class NutritionModule {

    private final LlmClient llmClient;

    @Value("${app.ai.anthropic.model}")
    private String model;

    private static final String SYSTEM_PROMPT = """
            You are a nutrition database assistant. Given a food product name, \
            return its approximate nutritional values per 100 grams.

            Rules:
            - Return kcal, protein, fat, and carbs per 100g
            - Use commonly accepted nutritional values from standard food databases
            - Values should be realistic and accurate
            - If the product name is ambiguous, use the most common interpretation
            - If the product is completely unknown or not a food item, return all zeros
            - Always return numeric values, never null
            - Round to 1 decimal place
            """;

    public NutritionResult lookup(String productName) {
        String userPrompt = "Product name: " + productName;

        try {
            NutritionSchema schema = llmClient.complete(
                    SYSTEM_PROMPT, userPrompt, model,
                    NutritionSchema.class,
                    new LlmClient.CallOptions("nutrition"));

            return new NutritionResult(
                    toBigDecimal(schema.kcal),
                    toBigDecimal(schema.protein),
                    toBigDecimal(schema.fat),
                    toBigDecimal(schema.carbs)
            );
        } catch (AiServiceException e) {
            throw e;
        } catch (Exception e) {
            log.error("Nutrition lookup error: {}", e.getMessage(), e);
            throw new AiServiceException("Failed to lookup nutrition data", e);
        }
    }

    private BigDecimal toBigDecimal(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP);
    }

    public record NutritionResult(
            BigDecimal kcal,
            BigDecimal protein,
            BigDecimal fat,
            BigDecimal carbs
    ) {}
}
