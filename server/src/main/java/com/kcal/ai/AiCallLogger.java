package com.kcal.ai;

import com.kcal.entity.AiLog;
import com.kcal.entity.User;
import com.kcal.repository.AiLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Structured observability for LLM calls: one slf4j line per call plus a row
 * in ai_logs. Never logs secrets, photos, Base64 payloads or full user input —
 * input summaries are truncated by the callers.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AiCallLogger {

    private final AiLogRepository aiLogRepository;

    public void logSuccess(String module, LlmClient.LlmMeta meta,
                           String inputSummary, String outputJson, String validationResult) {
        log.info("llm_call module={} model={} requestType={} latencyMs={} promptTokens={} "
                        + "completionTokens={} totalTokens={} reasoningTokens={} retryCount={} "
                        + "responseStatus={} validationResult={} estimatedCostRub={}",
                module, meta.model(), meta.requestType(), meta.latencyMs(),
                meta.usage().promptTokens(), meta.usage().completionTokens(),
                meta.usage().totalTokens(), meta.usage().reasoningTokens(),
                meta.retryCount(), meta.responseStatus(), validationResult,
                meta.estimatedCostRub().toPlainString());
        save(AiLog.builder()
                .userId(currentUserId())
                .module(module)
                .modelUsed(meta.model())
                .requestType(meta.requestType())
                .promptTokens(meta.usage().promptTokens())
                .completionTokens(meta.usage().completionTokens())
                .latencyMs((int) meta.latencyMs())
                .retryCount(meta.retryCount())
                .estimatedCostRub(meta.estimatedCostRub())
                .validationResult(validationResult)
                .inputText(inputSummary)
                .outputText(outputJson)
                .success(true)
                .build());
    }

    public void logFailure(String module, String model, String requestType, long latencyMs,
                           int retryCount, Integer responseStatus, String inputSummary, String error) {
        log.warn("llm_call module={} model={} requestType={} latencyMs={} retryCount={} "
                        + "responseStatus={} validationResult=FAILED error=\"{}\"",
                module, model, requestType, latencyMs, retryCount, responseStatus, error);
        save(AiLog.builder()
                .userId(currentUserId())
                .module(module)
                .modelUsed(model)
                .requestType(requestType)
                .latencyMs((int) latencyMs)
                .retryCount(retryCount)
                .inputText(inputSummary)
                .success(false)
                .errorMessage(error)
                .build());
    }

    private void save(AiLog entry) {
        try {
            aiLogRepository.save(entry);
        } catch (Exception e) {
            log.warn("Failed to save AI log: {}", e.getMessage());
        }
    }

    private Long currentUserId() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof User user) {
                return user.getId();
            }
        } catch (Exception ignored) {}
        return null;
    }
}
