-- AI Features Migration
-- Add tables for AI logging and configuration

-- AI Logs table
CREATE TABLE IF NOT EXISTS ai_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  interaction_type VARCHAR(50) NOT NULL,
  input_text TEXT,
  output_text TEXT,
  provider VARCHAR(50),
  model VARCHAR(100),
  tokens_used INTEGER,
  response_time_ms INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ai_logs_user ON ai_logs(user_id);
CREATE INDEX idx_ai_logs_type ON ai_logs(interaction_type);
CREATE INDEX idx_ai_logs_created ON ai_logs(created_at);

-- AI Configuration table
CREATE TABLE IF NOT EXISTS ai_config (
  id SERIAL PRIMARY KEY,
  config_key VARCHAR(100) UNIQUE NOT NULL,
  config_value TEXT,
  description TEXT,
  updated_by INTEGER REFERENCES users(id),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default AI configuration
INSERT INTO ai_config (config_key, config_value, description) VALUES
  ('provider', 'ollama', 'AI provider (ollama, groq, huggingface, openrouter)'),
  ('model', 'llama3.2', 'AI model name'),
  ('enabled', 'true', 'Enable/disable AI features'),
  ('max_tokens', '1000', 'Maximum tokens per request'),
  ('temperature', '0.7', 'AI temperature setting')
ON CONFLICT (config_key) DO NOTHING;

-- OCR Logs table
CREATE TABLE IF NOT EXISTS ocr_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  file_path VARCHAR(500),
  extracted_text TEXT,
  parsed_data JSONB,
  confidence DECIMAL(5, 2),
  success BOOLEAN DEFAULT false,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ocr_logs_user ON ocr_logs(user_id);
CREATE INDEX idx_ocr_logs_created ON ocr_logs(created_at);

-- Add AI insights cache table (optional, for performance)
CREATE TABLE IF NOT EXISTS ai_insights_cache (
  id SERIAL PRIMARY KEY,
  cache_key VARCHAR(200) UNIQUE NOT NULL,
  insight_type VARCHAR(50) NOT NULL,
  insight_data JSONB NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ai_insights_key ON ai_insights_cache(cache_key);
CREATE INDEX idx_ai_insights_expires ON ai_insights_cache(expires_at);

COMMENT ON TABLE ai_logs IS 'Logs all AI interactions for monitoring and debugging';
COMMENT ON TABLE ai_config IS 'Stores AI configuration settings';
COMMENT ON TABLE ocr_logs IS 'Logs OCR processing attempts and results';
COMMENT ON TABLE ai_insights_cache IS 'Caches AI-generated insights to reduce API calls';
