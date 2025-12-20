-- ============================================
-- KMCU AI Agent Database Schema
-- Database: PostgreSQL 14+
-- Created: 2025-12-18
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Authentication
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'premium')),
    
    -- Usage Limits
    monthly_message_limit INTEGER DEFAULT 1000,
    monthly_messages_used INTEGER DEFAULT 0,
    last_reset_date DATE DEFAULT CURRENT_DATE,
    
    -- Profile
    profile_image_url TEXT,
    bio TEXT,
    preferences JSONB DEFAULT '{
        "defaultModel": "Gemini 3 Pro",
        "theme": "light",
        "language": "ko",
        "notifications": true
    }'::jsonb,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    
    -- Indexes
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active, created_at DESC);
CREATE INDEX idx_users_role ON users(role);

-- ============================================
-- 2. REFRESH TOKENS TABLE
-- ============================================
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP,
    user_agent TEXT,
    ip_address VARCHAR(45)
);

-- Indexes for refresh_tokens
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_hash ON refresh_tokens(token_hash);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at);

-- ============================================
-- 3. CHAT SESSIONS TABLE
-- ============================================
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Session Info
    title VARCHAR(500) NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    is_pinned BOOLEAN DEFAULT FALSE,
    
    -- Statistics
    message_count INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_message_at TIMESTAMP,
    
    -- Metadata
    tags TEXT[],
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Indexes for chat_sessions
CREATE INDEX idx_sessions_user ON chat_sessions(user_id, created_at DESC);
CREATE INDEX idx_sessions_user_active ON chat_sessions(user_id, is_deleted, updated_at DESC);
CREATE INDEX idx_sessions_pinned ON chat_sessions(user_id, is_pinned, updated_at DESC);
CREATE INDEX idx_sessions_last_message ON chat_sessions(last_message_at DESC);

-- ============================================
-- 4. MESSAGES TABLE
-- ============================================
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    
    -- Message Content
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    
    -- AI Model Info (for assistant messages)
    model_name VARCHAR(100),
    model_provider VARCHAR(50) CHECK (model_provider IN ('openai', 'anthropic', 'google', 'perplexity', 'meta')),
    
    -- Attachments
    attachments JSONB DEFAULT '[]'::jsonb,
    -- Example: [{"id": "uuid", "type": "image", "name": "photo.jpg", "url": "https://..."}]
    
    -- Performance Metrics
    token_count INTEGER,
    response_time_ms INTEGER,
    cost DECIMAL(10, 6),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Indexes for messages
CREATE INDEX idx_messages_session ON messages(session_id, created_at);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
CREATE INDEX idx_messages_role ON messages(session_id, role);

-- ============================================
-- 5. USAGE STATS TABLE
-- ============================================
CREATE TABLE usage_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Time Period
    date DATE NOT NULL,
    hour INTEGER CHECK (hour >= 0 AND hour < 24),
    
    -- Model Info
    model_provider VARCHAR(50) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    
    -- Statistics
    message_count INTEGER DEFAULT 0,
    token_count INTEGER DEFAULT 0,
    estimated_cost DECIMAL(10, 4) DEFAULT 0,
    
    -- Response Times
    avg_response_time_ms INTEGER,
    min_response_time_ms INTEGER,
    max_response_time_ms INTEGER,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Unique constraint for aggregation
    UNIQUE (user_id, date, model_provider, model_name)
);

-- Indexes for usage_stats
CREATE INDEX idx_usage_user_date ON usage_stats(user_id, date DESC);
CREATE INDEX idx_usage_date ON usage_stats(date DESC);
CREATE INDEX idx_usage_provider ON usage_stats(model_provider, date DESC);

-- ============================================
-- 6. API KEYS TABLE (Admin Only)
-- ============================================
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Provider Info
    provider VARCHAR(50) NOT NULL UNIQUE,
    api_key_encrypted TEXT NOT NULL,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Limits
    daily_limit INTEGER,
    monthly_limit INTEGER,
    daily_used INTEGER DEFAULT 0,
    monthly_used INTEGER DEFAULT 0,
    
    -- Costs
    cost_per_1k_tokens DECIMAL(10, 6),
    total_cost DECIMAL(10, 2) DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP
);

-- Indexes for api_keys
CREATE INDEX idx_api_keys_provider ON api_keys(provider);
CREATE INDEX idx_api_keys_active ON api_keys(is_active);

-- ============================================
-- 7. SYSTEM LOGS TABLE (Optional)
-- ============================================
CREATE TABLE system_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Log Info
    level VARCHAR(20) CHECK (level IN ('info', 'warn', 'error', 'critical')),
    message TEXT NOT NULL,
    
    -- Context
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id UUID REFERENCES chat_sessions(id) ON DELETE SET NULL,
    
    -- Error Details
    error_code VARCHAR(100),
    error_stack TEXT,
    
    -- Request Info
    endpoint VARCHAR(255),
    method VARCHAR(10),
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamp
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for system_logs
CREATE INDEX idx_logs_level ON system_logs(level, created_at DESC);
CREATE INDEX idx_logs_user ON system_logs(user_id, created_at DESC);
CREATE INDEX idx_logs_created ON system_logs(created_at DESC);

-- ============================================
-- 8. FUNCTIONS & TRIGGERS
-- ============================================

-- Function: Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Auto-update updated_at for users
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger: Auto-update updated_at for chat_sessions
CREATE TRIGGER update_sessions_updated_at
    BEFORE UPDATE ON chat_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger: Auto-update updated_at for usage_stats
CREATE TRIGGER update_usage_stats_updated_at
    BEFORE UPDATE ON usage_stats
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function: Increment message count when new message is added
CREATE OR REPLACE FUNCTION increment_message_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE chat_sessions
    SET message_count = message_count + 1,
        last_message_at = NEW.created_at,
        total_tokens = total_tokens + COALESCE(NEW.token_count, 0)
    WHERE id = NEW.session_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Auto-increment message count
CREATE TRIGGER increment_session_message_count
    AFTER INSERT ON messages
    FOR EACH ROW
    EXECUTE FUNCTION increment_message_count();

-- Function: Reset monthly usage on first day of month
CREATE OR REPLACE FUNCTION reset_monthly_usage()
RETURNS void AS $$
BEGIN
    UPDATE users
    SET monthly_messages_used = 0,
        last_reset_date = CURRENT_DATE
    WHERE last_reset_date < CURRENT_DATE
    AND EXTRACT(DAY FROM CURRENT_DATE) = 1;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 9. VIEWS
-- ============================================

-- View: User statistics
CREATE OR REPLACE VIEW user_statistics AS
SELECT 
    u.id,
    u.email,
    u.username,
    u.role,
    u.created_at,
    u.last_login_at,
    COUNT(DISTINCT cs.id) as total_sessions,
    COUNT(m.id) as total_messages,
    SUM(m.token_count) as total_tokens,
    SUM(m.cost) as total_cost,
    u.monthly_messages_used,
    u.monthly_message_limit
FROM users u
LEFT JOIN chat_sessions cs ON u.id = cs.user_id AND cs.is_deleted = FALSE
LEFT JOIN messages m ON cs.id = m.session_id
GROUP BY u.id;

-- View: Daily usage summary
CREATE OR REPLACE VIEW daily_usage_summary AS
SELECT 
    date,
    COUNT(DISTINCT user_id) as active_users,
    SUM(message_count) as total_messages,
    SUM(token_count) as total_tokens,
    SUM(estimated_cost) as total_cost,
    AVG(avg_response_time_ms) as avg_response_time
FROM usage_stats
GROUP BY date
ORDER BY date DESC;

-- ============================================
-- 10. SAMPLE DATA (Development Only)
-- ============================================

-- Insert admin user (password: Admin123!)
INSERT INTO users (email, username, password_hash, role, is_active, is_verified)
VALUES (
    'admin@kmcu-ai.com',
    'admin',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5lzE5qTQn9.2i', -- bcrypt hash
    'admin',
    TRUE,
    TRUE
);

-- Insert test user (password: Test123!)
INSERT INTO users (email, username, password_hash, role, is_active, is_verified)
VALUES (
    'test@example.com',
    'testuser',
    '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', -- bcrypt hash
    'user',
    TRUE,
    TRUE
);

-- ============================================
-- 11. CLEANUP JOBS (Run periodically)
-- ============================================

-- Delete expired refresh tokens (run daily)
DELETE FROM refresh_tokens
WHERE expires_at < CURRENT_TIMESTAMP - INTERVAL '7 days';

-- Delete old logs (run weekly)
DELETE FROM system_logs
WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '30 days'
AND level NOT IN ('error', 'critical');

-- Archive old deleted sessions (run monthly)
-- Implement based on your archival strategy

-- ============================================
-- END OF SCHEMA
-- ============================================

-- Grant permissions (adjust as needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO kmcu_app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO kmcu_app_user;
