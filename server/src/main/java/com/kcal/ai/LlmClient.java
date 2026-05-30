package com.kcal.ai;

import java.util.List;

public interface LlmClient {

    record CallOptions(String module, Double temperature, Integer maxTokens) {
        public CallOptions(String module) {
            this(module, null, null);
        }
    }

    record ImageInput(String base64, String mediaType) {}

    <T> T complete(String systemPrompt, String userPrompt, String model,
                   Class<T> responseType, CallOptions options);

    <T> T completeWithImages(String systemPrompt, String userPrompt,
                             List<ImageInput> images, String model,
                             Class<T> responseType, CallOptions options);
}
