package com.kcal.ai;

public interface LlmClient {

    record CallOptions(String module, Double temperature, Integer maxTokens) {
        public CallOptions(String module) {
            this(module, null, null);
        }
    }

    <T> T complete(String systemPrompt, String userPrompt, String model,
                   Class<T> responseType, CallOptions options);
}
