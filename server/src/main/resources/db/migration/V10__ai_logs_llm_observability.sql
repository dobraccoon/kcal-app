-- Observability fields for the OpenAI-compatible LLM integration:
-- request type (text / image / image_text), retry count, estimated cost
-- in RUB (configurable per-million-token prices) and validation summary.
ALTER TABLE ai_logs ADD COLUMN request_type      VARCHAR(20);
ALTER TABLE ai_logs ADD COLUMN retry_count       INTEGER;
ALTER TABLE ai_logs ADD COLUMN estimated_cost_rub NUMERIC(14,8);
ALTER TABLE ai_logs ADD COLUMN validation_result TEXT;
