package com.kcal.ai;

import java.math.BigDecimal;
import java.util.List;

public interface LlmClient {

    /** requestType: "text", "image" or "image_text" (photo + user clarification). */
    record CallOptions(String module, String requestType) {}

    record ImageInput(String base64, String mediaType) {}

    record LlmUsage(int promptTokens, int completionTokens, int totalTokens, int reasoningTokens) {}

    record LlmMeta(String model, String requestType, long latencyMs, LlmUsage usage,
                   int retryCount, int responseStatus, BigDecimal estimatedCostRub) {}

    record LlmResult<T>(T value, String rawJson, LlmMeta meta) {}

    /**
     * Single stateless chat-completion call with a strict JSON schema response.
     * Covers all three scenarios: text only (images empty), image only (userText
     * is the base instruction), image + user clarification text.
     */
    <T> LlmResult<T> complete(String systemPrompt, String userText, List<ImageInput> images,
                              String schemaName, String schemaJson,
                              Class<T> responseType, CallOptions options);
}
