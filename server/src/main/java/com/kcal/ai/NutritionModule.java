package com.kcal.ai;

import com.kcal.entity.Product;
import com.kcal.exception.AiServiceException;
import com.kcal.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;

/**
 * Nutrition lookup by product name. Confirmed catalog/user entries with an
 * exact name match are reused without an LLM call; otherwise a single
 * stateless LLM call recognizes the product.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class NutritionModule {

    private static final int MAX_NAME_LENGTH = 200;

    private final LlmClient llmClient;
    private final NutritionValidator validator;
    private final AiCallLogger aiCallLogger;
    private final ProductRepository productRepository;

    public RecognitionOutcome lookup(Long userId, String productName) {
        String query = productName == null ? "" : productName.trim();
        if (query.isEmpty()) {
            throw new AiServiceException("Product name is empty");
        }
        if (query.length() > MAX_NAME_LENGTH) {
            query = query.substring(0, MAX_NAME_LENGTH);
        }

        // Reuse confirmed data on exact name match (brand / fat % / preparation
        // are part of the stored name, so exact match keeps variants apart —
        // dry vs cooked, 5% vs 9% are never mixed by a fuzzy match).
        Optional<Product> existing = findExactMatch(userId, query);
        if (existing.isPresent()) {
            Product p = existing.get();
            return new RecognitionOutcome(
                    p.getLocalizedName("ru"), p.getKcal(), p.getProtein(), p.getFat(), p.getCarbs(),
                    RecognitionOutcome.SOURCE_CATALOG, false, null);
        }

        String userText = NutritionPrompts.BASE_INSTRUCTION + "\nНазвание продукта: " + query;

        try {
            LlmClient.LlmResult<NutritionRecognition> result = llmClient.complete(
                    NutritionPrompts.SYSTEM_PROMPT, userText, List.of(),
                    NutritionPrompts.SCHEMA_NAME, NutritionPrompts.SCHEMA_JSON,
                    NutritionRecognition.class,
                    new LlmClient.CallOptions("nutrition", "text"));

            NutritionValidator.Result validated = validator.validate(result.value());
            aiCallLogger.logSuccess("nutrition", result.meta(),
                    truncate(query, 120), result.rawJson(), validated.summary());
            return toOutcome(validated.value());
        } catch (AiServiceException e) {
            throw e;
        } catch (Exception e) {
            log.error("Nutrition lookup error: {}", e.getMessage(), e);
            throw new AiServiceException("Failed to lookup nutrition data", e);
        }
    }

    private Optional<Product> findExactMatch(Long userId, String query) {
        try {
            String normalized = query.toLowerCase();
            return productRepository.findAllAccessible(userId, query).stream()
                    .filter(p -> normalized.equals(lower(p.getName()))
                            || normalized.equals(lower(p.getNameRu())))
                    // own confirmed products take priority over catalog
                    .sorted((a, b) -> Boolean.compare(a.isCatalog(), b.isCatalog()))
                    .findFirst();
        } catch (Exception e) {
            log.warn("Catalog reuse lookup failed, falling back to LLM: {}", e.getMessage());
            return Optional.empty();
        }
    }

    private static String lower(String s) {
        return s == null ? null : s.trim().toLowerCase();
    }

    static RecognitionOutcome toOutcome(NutritionRecognition r) {
        return new RecognitionOutcome(
                r.name != null ? r.name : "",
                toBigDecimal(r.calories),
                toBigDecimal(r.protein),
                toBigDecimal(r.fat),
                toBigDecimal(r.carbs),
                r.source,
                Boolean.TRUE.equals(r.requiresClarification),
                r.clarificationQuestion);
    }

    static BigDecimal toBigDecimal(Double value) {
        return value == null ? null
                : BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP);
    }

    static String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max);
    }
}
