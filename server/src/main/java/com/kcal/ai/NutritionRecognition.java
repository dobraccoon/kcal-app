package com.kcal.ai;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Typed LLM response for food recognition. Matches ai/nutrition-response-schema.json.
 * Numeric fields are nullable by contract (unreadable label, unknown product).
 */
public class NutritionRecognition {

    public static final String SOURCE_LABEL = "LABEL";
    public static final String SOURCE_ESTIMATED = "ESTIMATED";
    public static final String SOURCE_UNKNOWN = "UNKNOWN";

    @JsonProperty("name")
    public String name;

    @JsonProperty("calories")
    public Double calories;

    @JsonProperty("protein")
    public Double protein;

    @JsonProperty("fat")
    public Double fat;

    @JsonProperty("carbs")
    public Double carbs;

    @JsonProperty("source")
    public String source;

    @JsonProperty("requiresClarification")
    public Boolean requiresClarification;

    @JsonProperty("clarificationQuestion")
    public String clarificationQuestion;
}
