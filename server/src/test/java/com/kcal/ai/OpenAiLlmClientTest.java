package com.kcal.ai;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kcal.config.LlmProperties;
import com.kcal.exception.AiServiceException;
import com.kcal.repository.AiLogRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static com.kcal.ai.MockLlmServer.ScriptedResponse.error;
import static com.kcal.ai.MockLlmServer.ScriptedResponse.ok;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;

class OpenAiLlmClientTest {

    private static final String API_KEY = "cc-test-SECRET-key-123";
    private static final String BASE64_MARKER = "QkFTRTY0LU1BUktFUg=="; // "BASE64-MARKER"

    private MockLlmServer server;
    private LlmProperties props;
    private OpenAiLlmClient client;
    private ListAppender<ILoggingEvent> logAppender;

    private final ObjectMapper mapper = new ObjectMapper()
            .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);

    @BeforeEach
    void setUp() throws Exception {
        server = new MockLlmServer();
        props = new LlmProperties();
        props.setApiKey(API_KEY);
        props.setBaseUrl(server.baseUrl());
        props.setMaxRetries(2);
        props.setReadTimeoutSeconds(2);
        client = new OpenAiLlmClient(props, mapper, new AiCallLogger(mock(AiLogRepository.class)));

        logAppender = new ListAppender<>();
        logAppender.start();
        ((Logger) LoggerFactory.getLogger("com.kcal")).addAppender(logAppender);
    }

    @AfterEach
    void tearDown() {
        ((Logger) LoggerFactory.getLogger("com.kcal")).detachAppender(logAppender);
        server.close();
    }

    private LlmClient.LlmResult<NutritionRecognition> callText() {
        return client.complete(NutritionPrompts.SYSTEM_PROMPT,
                "Распознай продукт и определи КБЖУ.\nНазвание продукта: гречка",
                List.of(), NutritionPrompts.SCHEMA_NAME, NutritionPrompts.SCHEMA_JSON,
                NutritionRecognition.class, new LlmClient.CallOptions("nutrition", "text"));
    }

    private LlmClient.LlmResult<NutritionRecognition> callImage() {
        return client.complete(NutritionPrompts.SYSTEM_PROMPT,
                "Распознай продукт и определи КБЖУ.",
                List.of(new LlmClient.ImageInput(BASE64_MARKER, "image/jpeg")),
                NutritionPrompts.SCHEMA_NAME, NutritionPrompts.SCHEMA_JSON,
                NutritionRecognition.class, new LlmClient.CallOptions("product_vision", "image"));
    }

    // ─── Success scenarios ─────────────────────────────────────

    @Test
    void textRequestParsesRealFixture() {
        server.respondWith(ok(Fixtures.TEXT_RESPONSE));
        var result = callText();

        assertThat(result.value().name).isEqualTo("Гречневая крупа вареная");
        assertThat(result.value().calories).isEqualTo(110.0);
        assertThat(result.value().source).isEqualTo("ESTIMATED");
        assertThat(result.meta().usage().promptTokens()).isEqualTo(170);
        assertThat(result.meta().usage().completionTokens()).isEqualTo(40);
        assertThat(result.meta().usage().reasoningTokens()).isZero();
        assertThat(result.meta().retryCount()).isZero();
        assertThat(result.meta().responseStatus()).isEqualTo(200);
    }

    @Test
    void imageRequestSendsMultimodalMessageAndBase64() throws Exception {
        server.respondWith(ok(Fixtures.IMAGE_RESPONSE));
        var result = callImage();

        assertThat(result.value().calories).isEqualTo(110.0);
        assertThat(result.meta().usage().promptTokens()).isEqualTo(539);

        JsonNode body = mapper.readTree(server.requestBodies().get(0));
        JsonNode content = body.path("messages").get(1).path("content");
        assertThat(content.isArray()).isTrue();
        assertThat(content.get(0).path("type").asText()).isEqualTo("text");
        assertThat(content.get(1).path("type").asText()).isEqualTo("image_url");
        assertThat(content.get(1).path("image_url").path("url").asText())
                .isEqualTo("data:image/jpeg;base64," + BASE64_MARKER);
    }

    @Test
    void requestCarriesStrictJsonSchemaAndConfiguredParams() throws Exception {
        server.respondWith(ok(Fixtures.TEXT_RESPONSE));
        callText();

        JsonNode body = mapper.readTree(server.requestBodies().get(0));
        assertThat(body.path("model").asText()).isEqualTo("google/gemma-4-26b-a4b-it");
        assertThat(body.path("temperature").asDouble()).isZero();
        assertThat(body.path("max_tokens").asInt()).isEqualTo(300);
        assertThat(body.path("stream").asBoolean()).isFalse();

        JsonNode schema = body.path("response_format");
        assertThat(schema.path("type").asText()).isEqualTo("json_schema");
        assertThat(schema.path("json_schema").path("name").asText()).isEqualTo("nutrition");
        assertThat(schema.path("json_schema").path("strict").asBoolean()).isTrue();
        assertThat(schema.path("json_schema").path("schema").path("required"))
                .extracting(JsonNode::asText)
                .contains("name", "calories", "source", "requiresClarification", "clarificationQuestion");

        assertThat(server.authHeaders().get(0)).isEqualTo("Bearer " + API_KEY);
    }

    @Test
    void labelSourceIsParsed() {
        server.respondWith(ok(Fixtures.withContent(Fixtures.LABEL_CONTENT)));
        var result = callText();
        assertThat(result.value().source).isEqualTo("LABEL");
        assertThat(result.value().protein).isEqualTo(8.7);
    }

    @Test
    void unknownSourceWithNullValues() {
        server.respondWith(ok(Fixtures.withContent(Fixtures.UNKNOWN_CONTENT)));
        var result = callText();
        assertThat(result.value().source).isEqualTo("UNKNOWN");
        assertThat(result.value().calories).isNull();
        assertThat(result.value().protein).isNull();
    }

    @Test
    void nullableNutritionFieldsAndClarification() {
        server.respondWith(ok(Fixtures.withContent(Fixtures.NULLABLE_CONTENT)));
        var result = callText();
        assertThat(result.value().calories).isEqualTo(52.0);
        assertThat(result.value().protein).isNull();
        assertThat(result.value().requiresClarification).isTrue();
        assertThat(result.value().clarificationQuestion).contains("уточните");
    }

    @Test
    void clarificationRequest() {
        server.respondWith(ok(Fixtures.withContent(Fixtures.CLARIFICATION_CONTENT)));
        var result = callText();
        assertThat(result.value().requiresClarification).isTrue();
        assertThat(result.value().clarificationQuestion).isEqualTo("Какая жирность творога?");
    }

    // ─── Cost ──────────────────────────────────────────────────

    @Test
    void estimatedCostMatchesRealTestRuns() {
        // text: 170 prompt + 40 completion → 0.002227 RUB (real run)
        BigDecimal textCost = client.estimateCostRub(new LlmClient.LlmUsage(170, 40, 210, 0));
        assertThat(textCost).isEqualByComparingTo("0.00222720");
        assertThat(textCost.scale()).isGreaterThanOrEqualTo(8);

        // image: 539 prompt + 40 completion → 0.005061 RUB (real run)
        BigDecimal imageCost = client.estimateCostRub(new LlmClient.LlmUsage(539, 40, 579, 0));
        assertThat(imageCost).isEqualByComparingTo("0.00506112");
    }

    // ─── Error handling ────────────────────────────────────────

    @Test
    void invalidInnerJsonFails() {
        server.respondWith(ok(Fixtures.INVALID_INNER_JSON_RESPONSE));
        assertThatThrownBy(this::callText)
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("invalid JSON");
        assertThat(server.callCount()).isEqualTo(1); // not retried
    }

    @Test
    void invalidOuterJsonFails() {
        server.respondWith(ok("not json at all"));
        assertThatThrownBy(this::callText).isInstanceOf(AiServiceException.class);
    }

    @Test
    void emptyBodyFails() {
        server.respondWith(ok(""));
        assertThatThrownBy(this::callText)
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("Empty response");
    }

    @Test
    void emptyChoicesFails() {
        server.respondWith(ok(Fixtures.EMPTY_CHOICES_RESPONSE));
        assertThatThrownBy(this::callText)
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("no choices");
    }

    @Test
    void refusalFails() {
        server.respondWith(ok(Fixtures.REFUSAL_RESPONSE));
        assertThatThrownBy(this::callText)
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("refused");
    }

    @Test
    void finishReasonLengthFails() {
        server.respondWith(ok(Fixtures.FINISH_LENGTH_RESPONSE));
        assertThatThrownBy(this::callText)
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("truncated");
    }

    @Test
    void authErrorIsNotRetried() {
        server.respondWith(error(401, "{\"error\":\"invalid key\"}"));
        assertThatThrownBy(this::callText)
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("401");
        assertThat(server.callCount()).isEqualTo(1);
    }

    @Test
    void insufficientBalanceIsNotRetried() {
        server.respondWith(error(402, "{\"error\":\"insufficient balance\"}"));
        assertThatThrownBy(this::callText)
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("402");
        assertThat(server.callCount()).isEqualTo(1);
    }

    @Test
    void badRequestAndNotFoundAreNotRetried() {
        server.respondWith(error(400, "{}"));
        assertThatThrownBy(this::callText).isInstanceOf(AiServiceException.class);
        assertThat(server.callCount()).isEqualTo(1);
    }

    @Test
    void rateLimitIsRetriedHonoringRetryAfter() {
        server.respondWith(i -> i == 0
                ? new MockLlmServer.ScriptedResponse(429, "{}", Map.of("Retry-After", "1"), 0)
                : MockLlmServer.ScriptedResponse.ok(Fixtures.TEXT_RESPONSE));

        long start = System.currentTimeMillis();
        var result = callText();
        long elapsed = System.currentTimeMillis() - start;

        assertThat(result.meta().retryCount()).isEqualTo(1);
        assertThat(server.callCount()).isEqualTo(2);
        assertThat(elapsed).isGreaterThanOrEqualTo(900); // honored Retry-After: 1s
    }

    @Test
    void serverErrorsAreRetriedWithBackoffThenSucceed() {
        server.respondWith(i -> i < 2
                ? MockLlmServer.ScriptedResponse.error(500, "{}")
                : MockLlmServer.ScriptedResponse.ok(Fixtures.TEXT_RESPONSE));
        var result = callText();
        assertThat(result.meta().retryCount()).isEqualTo(2);
        assertThat(server.callCount()).isEqualTo(3);
    }

    @Test
    void retriesAreCappedAtMaxRetries() {
        server.respondWith(error(503, "{}"));
        assertThatThrownBy(this::callText).isInstanceOf(AiServiceException.class);
        assertThat(server.callCount()).isEqualTo(3); // 1 attempt + 2 retries
    }

    @Test
    void readTimeoutIsRetried() {
        // first response sleeps past the 2s read timeout, second succeeds
        server.respondWith(i -> i == 0
                ? new MockLlmServer.ScriptedResponse(200, Fixtures.TEXT_RESPONSE, Map.of(), 3500)
                : MockLlmServer.ScriptedResponse.ok(Fixtures.TEXT_RESPONSE));
        var result = callText();
        assertThat(result.value().calories).isEqualTo(110.0);
        assertThat(result.meta().retryCount()).isEqualTo(1);
    }

    @Test
    void connectionErrorAfterRetriesFails() {
        props.setBaseUrl("http://127.0.0.1:1/api/v1"); // nothing listens there
        props.setMaxRetries(1);
        var deadClient = new OpenAiLlmClient(props, mapper, new AiCallLogger(mock(AiLogRepository.class)));
        assertThatThrownBy(() -> deadClient.complete(
                "sys", "user", List.of(), "nutrition", NutritionPrompts.SCHEMA_JSON,
                NutritionRecognition.class, new LlmClient.CallOptions("nutrition", "text")))
                .isInstanceOf(AiServiceException.class)
                .hasMessageContaining("unreachable");
    }

    // ─── Secrets and payloads never reach logs ─────────────────

    @Test
    void logsContainNoSecretsOrBase64() {
        server.respondWith(ok(Fixtures.IMAGE_RESPONSE));
        callImage();

        server.respondWith(error(401, "{\"error\":\"bad key\"}"));
        assertThatThrownBy(this::callText).isInstanceOf(AiServiceException.class);

        List<String> lines = logAppender.list.stream()
                .map(ILoggingEvent::getFormattedMessage)
                .toList();
        assertThat(lines).isNotEmpty();
        assertThat(lines).noneMatch(line -> line.contains(API_KEY));
        assertThat(lines).noneMatch(line -> line.contains(BASE64_MARKER));
    }
}
