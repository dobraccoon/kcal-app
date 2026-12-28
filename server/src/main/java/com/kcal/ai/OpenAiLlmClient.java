package com.kcal.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.kcal.config.LlmProperties;
import com.kcal.exception.AiServiceException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

/**
 * OpenAI-compatible Chat Completions client (CloudCompute by default).
 * Stateless: one user request = one LLM call; transient failures are retried
 * with exponential backoff + jitter, honoring Retry-After. Auth errors and
 * insufficient balance are never retried. No fallback to another model.
 */
@Slf4j
@Component
public class OpenAiLlmClient implements LlmClient {

    private static final BigDecimal MILLION = BigDecimal.valueOf(1_000_000);
    private static final long BASE_BACKOFF_MS = 500;
    private static final long MAX_BACKOFF_MS = 8_000;
    private static final long MAX_RETRY_AFTER_MS = 15_000;

    private final LlmProperties props;
    private final ObjectMapper objectMapper;
    private final AiCallLogger aiCallLogger;
    private final RestClient restClient;

    public OpenAiLlmClient(LlmProperties props, ObjectMapper objectMapper, AiCallLogger aiCallLogger) {
        this.props = props;
        this.objectMapper = objectMapper;
        this.aiCallLogger = aiCallLogger;
        var httpClient = java.net.http.HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(props.getConnectTimeoutSeconds()))
                .build();
        var factory = new JdkClientHttpRequestFactory(httpClient);
        factory.setReadTimeout(Duration.ofSeconds(props.getReadTimeoutSeconds()));
        this.restClient = RestClient.builder()
                .baseUrl(props.getBaseUrl())
                .requestFactory(factory)
                .build();
    }

    @Override
    public <T> LlmResult<T> complete(String systemPrompt, String userText, List<ImageInput> images,
                                     String schemaName, String schemaJson,
                                     Class<T> responseType, CallOptions options) {
        String requestType = options != null && options.requestType() != null
                ? options.requestType()
                : (images == null || images.isEmpty() ? "text" : "image");
        String body = buildRequestBody(systemPrompt, userText, images, schemaName, schemaJson);
        String module = options != null ? options.module() : "llm";
        long start = System.currentTimeMillis();

        int attempt = 0;
        Integer lastStatus = null;
        while (true) {
            try {
                ResponseEntity<byte[]> response = restClient.post()
                        .uri("/chat/completions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + props.getApiKey())
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .onStatus(status -> true, (req, res) -> { })
                        .toEntity(byte[].class);

                int status = response.getStatusCode().value();
                lastStatus = status;

                if (status >= 200 && status < 300) {
                    String rawBody = response.getBody() == null
                            ? null : new String(response.getBody(), StandardCharsets.UTF_8);
                    return parseResponse(rawBody, responseType, requestType,
                            start, attempt, status, module);
                }

                if (isRetryableStatus(status) && attempt < props.getMaxRetries()) {
                    sleep(backoffMs(attempt, retryAfterMs(response.getHeaders())));
                    attempt++;
                    continue;
                }
                throw fail(module, requestType, start, attempt, status,
                        "LLM provider returned HTTP " + status + describeStatus(status));
            } catch (RestClientException e) {
                // connect timeout, read timeout, connection refused — transient
                if (!isTransient(e)) {
                    throw fail(module, requestType, start, attempt, lastStatus,
                            "LLM HTTP client error: " + e.getMessage());
                }
                if (attempt < props.getMaxRetries()) {
                    sleep(backoffMs(attempt, null));
                    attempt++;
                    continue;
                }
                throw fail(module, requestType, start, attempt, lastStatus,
                        "LLM provider unreachable: " + e.getMessage());
            }
        }
    }

    private static boolean isTransient(RestClientException e) {
        if (e instanceof ResourceAccessException) return true;
        for (Throwable cause = e.getCause(); cause != null; cause = cause.getCause()) {
            if (cause instanceof java.io.IOException) return true;
        }
        return false;
    }

    // ─── Request ───────────────────────────────────────────────

    private String buildRequestBody(String systemPrompt, String userText, List<ImageInput> images,
                                    String schemaName, String schemaJson) {
        try {
            ObjectNode root = objectMapper.createObjectNode();
            root.put("model", props.getModel());
            root.put("temperature", props.getTemperature());
            root.put("max_tokens", props.getMaxTokens());
            root.put("stream", false);

            ObjectNode jsonSchema = objectMapper.createObjectNode();
            jsonSchema.put("name", schemaName);
            jsonSchema.put("strict", true);
            jsonSchema.set("schema", objectMapper.readTree(schemaJson));
            ObjectNode responseFormat = objectMapper.createObjectNode();
            responseFormat.put("type", "json_schema");
            responseFormat.set("json_schema", jsonSchema);
            root.set("response_format", responseFormat);

            ArrayNode messages = root.putArray("messages");
            ObjectNode system = messages.addObject();
            system.put("role", "system");
            system.put("content", systemPrompt);

            ObjectNode user = messages.addObject();
            user.put("role", "user");
            if (images == null || images.isEmpty()) {
                user.put("content", userText);
            } else {
                ArrayNode content = user.putArray("content");
                ObjectNode text = content.addObject();
                text.put("type", "text");
                text.put("text", userText);
                for (ImageInput image : images) {
                    ObjectNode imagePart = content.addObject();
                    imagePart.put("type", "image_url");
                    imagePart.putObject("image_url")
                            .put("url", "data:" + image.mediaType() + ";base64," + image.base64());
                }
            }
            return objectMapper.writeValueAsString(root);
        } catch (Exception e) {
            throw new AiServiceException("Failed to build LLM request", e);
        }
    }

    // ─── Response ──────────────────────────────────────────────

    private <T> LlmResult<T> parseResponse(String rawBody, Class<T> responseType, String requestType,
                                           long start, int retryCount, int status, String module) {
        long latency = System.currentTimeMillis() - start;
        try {
            if (rawBody == null || rawBody.isBlank()) {
                throw new AiServiceException("Empty response body from LLM provider");
            }
            JsonNode root = objectMapper.readTree(rawBody);
            JsonNode choices = root.path("choices");
            if (!choices.isArray() || choices.isEmpty()) {
                throw new AiServiceException("LLM response contains no choices");
            }
            JsonNode message = choices.get(0).path("message");
            if (message.isMissingNode()) {
                throw new AiServiceException("LLM response contains no message");
            }
            JsonNode refusal = message.path("refusal");
            if (!refusal.isMissingNode() && !refusal.isNull()) {
                throw new AiServiceException("LLM refused the request");
            }
            String finishReason = choices.get(0).path("finish_reason").asText("");
            if ("length".equals(finishReason)) {
                throw new AiServiceException("LLM response truncated (finish_reason=length), "
                        + "consider increasing LLM_MAX_TOKENS");
            }
            String content = message.path("content").isNull()
                    ? null : message.path("content").asText(null);
            if (content == null || content.isBlank()) {
                throw new AiServiceException("LLM response contains no content");
            }

            T value;
            try {
                value = objectMapper.readValue(content, responseType);
            } catch (Exception e) {
                throw new AiServiceException("LLM returned invalid JSON content", e);
            }

            JsonNode usageNode = root.path("usage");
            int promptTokens = usageNode.path("prompt_tokens").asInt(0);
            int completionTokens = usageNode.path("completion_tokens").asInt(0);
            int totalTokens = usageNode.path("total_tokens").asInt(promptTokens + completionTokens);
            int reasoningTokens = usageNode.path("completion_tokens_details")
                    .path("reasoning_tokens").asInt(0);

            LlmUsage usage = new LlmUsage(promptTokens, completionTokens, totalTokens, reasoningTokens);
            LlmMeta meta = new LlmMeta(props.getModel(), requestType, latency, usage,
                    retryCount, status, estimateCostRub(usage));
            return new LlmResult<>(value, content, meta);
        } catch (AiServiceException e) {
            aiCallLogger.logFailure(module, props.getModel(), requestType,
                    System.currentTimeMillis() - start, retryCount, status, null, e.getMessage());
            throw e;
        } catch (Exception e) {
            aiCallLogger.logFailure(module, props.getModel(), requestType,
                    System.currentTimeMillis() - start, retryCount, status, null,
                    "Invalid JSON from LLM provider: " + e.getMessage());
            throw new AiServiceException("Invalid JSON from LLM provider", e);
        }
    }

    /**
     * estimatedCostRub = (promptTokens * inputPrice + completionTokens * outputPrice) / 1_000_000.
     * No intermediate rounding; result keeps at least 8 decimal places.
     */
    BigDecimal estimateCostRub(LlmUsage usage) {
        BigDecimal cost = BigDecimal.valueOf(usage.promptTokens())
                .multiply(props.getInputPricePerMillionRub())
                .add(BigDecimal.valueOf(usage.completionTokens())
                        .multiply(props.getOutputPricePerMillionRub()))
                .divide(MILLION, MathContext.DECIMAL64);
        return cost.setScale(Math.max(8, cost.scale()), RoundingMode.HALF_UP);
    }

    // ─── Retry policy ──────────────────────────────────────────

    private static boolean isRetryableStatus(int status) {
        return status == 429 || status >= 500;
    }

    private static String describeStatus(int status) {
        return switch (status) {
            case 400 -> " (bad request)";
            case 401 -> " (invalid API key)";
            case 402 -> " (insufficient balance)";
            case 403 -> " (forbidden)";
            case 404 -> " (unknown endpoint or model)";
            case 429 -> " (rate limited)";
            default -> status >= 500 ? " (provider error)" : "";
        };
    }

    private static Long retryAfterMs(HttpHeaders headers) {
        String retryAfter = headers.getFirst(HttpHeaders.RETRY_AFTER);
        if (retryAfter == null) return null;
        try {
            return Math.min(Long.parseLong(retryAfter.trim()) * 1000, MAX_RETRY_AFTER_MS);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static long backoffMs(int attempt, Long retryAfterMs) {
        if (retryAfterMs != null) return retryAfterMs;
        long base = Math.min(BASE_BACKOFF_MS * (1L << attempt), MAX_BACKOFF_MS);
        return base + ThreadLocalRandom.current().nextLong(250);
    }

    private static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiServiceException("LLM call interrupted");
        }
    }

    private AiServiceException fail(String module, String requestType, long start,
                                    int retryCount, Integer status, String message) {
        aiCallLogger.logFailure(module, props.getModel(), requestType,
                System.currentTimeMillis() - start, retryCount, status, null, message);
        return new AiServiceException(message);
    }

}
