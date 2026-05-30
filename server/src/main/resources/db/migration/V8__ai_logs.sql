CREATE TABLE ai_logs (
    id                BIGSERIAL PRIMARY KEY,
    user_id           BIGINT        REFERENCES users(id) ON DELETE SET NULL,
    module            VARCHAR(50)   NOT NULL,
    model_used        VARCHAR(100)  NOT NULL,
    prompt_tokens     INTEGER,
    completion_tokens INTEGER,
    latency_ms        INTEGER,
    input_text        TEXT,
    output_text       TEXT,
    success           BOOLEAN       NOT NULL DEFAULT TRUE,
    error_message     TEXT,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_logs_user ON ai_logs(user_id);
CREATE INDEX idx_ai_logs_created ON ai_logs(created_at);
