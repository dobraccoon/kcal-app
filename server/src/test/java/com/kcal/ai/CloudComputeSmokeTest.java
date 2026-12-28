package com.kcal.ai;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kcal.config.LlmProperties;
import com.kcal.repository.AiLogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

/**
 * Optional smoke test against the real paid CloudCompute API.
 * Disabled by default; run explicitly with:
 *
 *   LLM_SMOKE_TEST=true LLM_API_KEY=cc-... mvn test -Dtest=CloudComputeSmokeTest
 */
@EnabledIfEnvironmentVariable(named = "LLM_SMOKE_TEST", matches = "true")
class CloudComputeSmokeTest {

    @Test
    void realTextRecognition() {
        var props = new LlmProperties();
        props.setApiKey(requireEnv("LLM_API_KEY"));
        if (System.getenv("LLM_BASE_URL") != null) props.setBaseUrl(System.getenv("LLM_BASE_URL"));
        if (System.getenv("LLM_MODEL") != null) props.setModel(System.getenv("LLM_MODEL"));

        var mapper = new ObjectMapper().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);
        var client = new OpenAiLlmClient(props, mapper, new AiCallLogger(mock(AiLogRepository.class)));

        var result = client.complete(NutritionPrompts.SYSTEM_PROMPT,
                NutritionPrompts.BASE_INSTRUCTION + "\nНазвание продукта: банан",
                List.of(), NutritionPrompts.SCHEMA_NAME, NutritionPrompts.SCHEMA_JSON,
                NutritionRecognition.class, new LlmClient.CallOptions("smoke", "text"));

        assertThat(result.value().name).isNotBlank();
        assertThat(result.value().source).isIn("LABEL", "ESTIMATED", "UNKNOWN");
        assertThat(result.value().calories).isNotNull();
        assertThat(result.value().calories).isBetween(60.0, 130.0); // банан ~89 ккал
        assertThat(result.meta().usage().promptTokens()).isPositive();
        assertThat(result.meta().estimatedCostRub()).isPositive();
    }

    private static String requireEnv(String name) {
        String value = System.getenv(name);
        assertThat(value).withFailMessage("Environment variable %s is required", name).isNotBlank();
        return value;
    }
}
