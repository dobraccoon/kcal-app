package com.kcal.ai;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/**
 * Shared prompt and response schema for all food recognition scenarios,
 * stored as classpath resources (see src/main/resources/ai/).
 */
public final class NutritionPrompts {

    public static final String SCHEMA_NAME = "nutrition";
    public static final String SYSTEM_PROMPT = load("/ai/nutrition-system-prompt.txt");
    public static final String SCHEMA_JSON = load("/ai/nutrition-response-schema.json");

    /** Base user instruction; user-provided text is appended by the modules. */
    public static final String BASE_INSTRUCTION = "Распознай продукт и определи КБЖУ.";

    private NutritionPrompts() {}

    private static String load(String path) {
        try (InputStream in = NutritionPrompts.class.getResourceAsStream(path)) {
            if (in == null) {
                throw new IllegalStateException("Missing classpath resource: " + path);
            }
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read classpath resource: " + path, e);
        }
    }
}
