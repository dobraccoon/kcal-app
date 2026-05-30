package com.kcal.ai;

import com.anthropic.client.AnthropicClient;
import com.anthropic.models.messages.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kcal.entity.AiLog;
import com.kcal.entity.User;
import com.kcal.exception.AiServiceException;
import com.kcal.repository.AiLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ClaudeLlmClient implements LlmClient {

    private final AnthropicClient anthropicClient;
    private final AiLogRepository aiLogRepository;
    private final ObjectMapper objectMapper;

    @Value("${app.ai.anthropic.max-tokens}")
    private int defaultMaxTokens;

    private static final CacheControlEphemeral CACHE_CONTROL =
            CacheControlEphemeral.builder().build();

    private List<TextBlockParam> cachedSystem(String systemPrompt) {
        return List.of(TextBlockParam.builder()
                .text(systemPrompt)
                .cacheControl(CACHE_CONTROL)
                .build());
    }

    private long resolveMaxTokens(CallOptions options) {
        return options != null && options.maxTokens() != null
                ? options.maxTokens() : defaultMaxTokens;
    }

    private String resolveModule(CallOptions options, String fallback) {
        return options != null && options.module() != null ? options.module() : fallback;
    }

    @Override
    public <T> T complete(String systemPrompt, String userPrompt, String model,
                          Class<T> responseType, CallOptions options) {
        var builder = MessageCreateParams.builder()
                .model(model)
                .maxTokens(resolveMaxTokens(options))
                .systemOfTextBlockParams(cachedSystem(systemPrompt))
                .addUserMessage(userPrompt)
                .outputConfig(responseType);

        if (options != null && options.temperature() != null) {
            builder.temperature(options.temperature());
        }

        StructuredMessageCreateParams<T> params = builder.build();
        String module = resolveModule(options, "structured");
        long start = System.currentTimeMillis();

        try {
            StructuredMessage<T> response = anthropicClient.messages().create(params);

            T result = response.content().stream()
                    .flatMap(block -> block.text().stream())
                    .findFirst()
                    .orElseThrow(() -> new AiServiceException(
                            "Empty structured response from AI service"))
                    .text();

            String outputJson = serializeOutput(result);
            logAiCall(module, model, userPrompt, outputJson,
                    response.usage(), start, true, null);
            return result;
        } catch (AiServiceException e) {
            logAiCall(module, model, userPrompt, null, null,
                    start, false, e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("AI API call failed: {}", e.getMessage(), e);
            logAiCall(module, model, userPrompt, null, null,
                    start, false, e.getMessage());
            throw new AiServiceException("AI service call failed", e);
        }
    }

    @Override
    public <T> T completeWithImages(String systemPrompt, String userPrompt,
                                     List<ImageInput> images, String model,
                                     Class<T> responseType, CallOptions options) {
        List<ContentBlockParam> contentBlocks = new ArrayList<>();

        for (ImageInput image : images) {
            ImageBlockParam imageBlock = ImageBlockParam.builder()
                    .source(Base64ImageSource.builder()
                            .mediaType(Base64ImageSource.MediaType.of(image.mediaType()))
                            .data(image.base64())
                            .build())
                    .build();
            contentBlocks.add(ContentBlockParam.ofImage(imageBlock));
        }

        contentBlocks.add(ContentBlockParam.ofText(TextBlockParam.builder()
                .text(userPrompt)
                .build()));

        var builder = MessageCreateParams.builder()
                .model(model)
                .maxTokens(resolveMaxTokens(options))
                .systemOfTextBlockParams(cachedSystem(systemPrompt))
                .addUserMessageOfBlockParams(contentBlocks)
                .outputConfig(responseType);

        if (options != null && options.temperature() != null) {
            builder.temperature(options.temperature());
        }

        StructuredMessageCreateParams<T> params = builder.build();
        String module = resolveModule(options, "vision");
        long start = System.currentTimeMillis();

        try {
            StructuredMessage<T> response = anthropicClient.messages().create(params);

            T result = response.content().stream()
                    .flatMap(block -> block.text().stream())
                    .findFirst()
                    .orElseThrow(() -> new AiServiceException(
                            "Empty vision response from AI service"))
                    .text();

            String outputJson = serializeOutput(result);
            logAiCall(module, model, userPrompt, outputJson,
                    response.usage(), start, true, null);
            return result;
        } catch (AiServiceException e) {
            logAiCall(module, model, userPrompt, null, null,
                    start, false, e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("AI vision call failed: {}", e.getMessage(), e);
            logAiCall(module, model, userPrompt, null, null,
                    start, false, e.getMessage());
            throw new AiServiceException("AI vision call failed", e);
        }
    }

    private void logAiCall(String module, String model, String input,
                           String output, Usage usage, long startMs,
                           boolean success, String errorMessage) {
        try {
            AiLog.AiLogBuilder builder = AiLog.builder()
                    .userId(getCurrentUserId())
                    .module(module)
                    .modelUsed(model)
                    .inputText(input)
                    .outputText(output)
                    .latencyMs((int) (System.currentTimeMillis() - startMs))
                    .success(success)
                    .errorMessage(errorMessage);

            if (usage != null) {
                builder.promptTokens((int) usage.inputTokens())
                       .completionTokens((int) usage.outputTokens());
            }

            aiLogRepository.save(builder.build());
        } catch (Exception e) {
            log.warn("Failed to save AI log: {}", e.getMessage());
        }
    }

    private Long getCurrentUserId() {
        try {
            Authentication auth = SecurityContextHolder.getContext()
                    .getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof User user) {
                return user.getId();
            }
        } catch (Exception ignored) {}
        return null;
    }

    private String serializeOutput(Object result) {
        try {
            return objectMapper.writeValueAsString(result);
        } catch (Exception e) {
            return result != null ? result.toString() : null;
        }
    }
}
