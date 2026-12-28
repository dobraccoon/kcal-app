package com.kcal.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.math.BigDecimal;

/**
 * Settings for the OpenAI-compatible LLM provider (CloudCompute by default).
 * Provider and model are swappable via environment variables — see README.
 */
@Getter
@Setter
@ConfigurationProperties(prefix = "app.ai.llm")
public class LlmProperties {

    private String apiKey = "";
    private String baseUrl = "https://app.cloudcompute.ru/api/v1";
    private String model = "google/gemma-4-26b-a4b-it";
    private double temperature = 0;
    private int maxTokens = 300;
    private int connectTimeoutSeconds = 5;
    private int readTimeoutSeconds = 30;
    private int maxRetries = 2;
    private int imageMaxDimension = 1024;
    /** Higher resolution for nutrition labels with fine print. */
    private int imageLabelMaxDimension = 1536;
    private int imageJpegQuality = 85;
    private BigDecimal inputPricePerMillionRub = new BigDecimal("7.68");
    private BigDecimal outputPricePerMillionRub = new BigDecimal("23.04");
}
