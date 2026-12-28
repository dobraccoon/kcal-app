package com.kcal.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "ai_logs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AiLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(nullable = false, length = 50)
    private String module;

    @Column(name = "model_used", nullable = false, length = 100)
    private String modelUsed;

    @Column(name = "prompt_tokens")
    private Integer promptTokens;

    @Column(name = "completion_tokens")
    private Integer completionTokens;

    @Column(name = "latency_ms")
    private Integer latencyMs;

    @Column(name = "request_type", length = 20)
    private String requestType;

    @Column(name = "retry_count")
    private Integer retryCount;

    @Column(name = "estimated_cost_rub", precision = 14, scale = 8)
    private java.math.BigDecimal estimatedCostRub;

    @Column(name = "validation_result", columnDefinition = "text")
    private String validationResult;

    @Column(name = "input_text", columnDefinition = "text")
    private String inputText;

    @Column(name = "output_text", columnDefinition = "text")
    private String outputText;

    @Column(nullable = false)
    @Builder.Default
    private Boolean success = true;

    @Column(name = "error_message", columnDefinition = "text")
    private String errorMessage;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        createdAt = Instant.now();
    }
}
