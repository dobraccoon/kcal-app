package com.kcal.ai;

import com.fasterxml.jackson.annotation.JsonProperty;

public class NutritionSchema {

    @JsonProperty("kcal")
    public double kcal;

    @JsonProperty("protein")
    public double protein;

    @JsonProperty("fat")
    public double fat;

    @JsonProperty("carbs")
    public double carbs;
}
