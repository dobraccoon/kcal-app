package com.kcal.ai;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ProductVisionSchema {

    @JsonProperty("name")
    public String name;

    @JsonProperty("kcal")
    public double kcal;

    @JsonProperty("protein")
    public double protein;

    @JsonProperty("fat")
    public double fat;

    @JsonProperty("carbs")
    public double carbs;

    @JsonProperty("nutrition_found")
    public boolean nutritionFound;
}
