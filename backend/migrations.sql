-- PostgreSQL Production Schema for Smart Query Optimizer
-- Compatible with Neon PostgreSQL, AWS RDS, Supabase, and local Postgres 14+

-- 1. Enable Trigram Extension for fuzzy and wildcard search acceleration
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 3. Query History Table
CREATE TABLE IF NOT EXISTS query_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    query_text TEXT NOT NULL,
    query_type VARCHAR(50) DEFAULT 'SELECT' NOT NULL,
    performance_score INTEGER DEFAULT 50 NOT NULL,
    performance_category VARCHAR(50) DEFAULT 'Moderate' NOT NULL,
    execution_cost DOUBLE PRECISION DEFAULT 0.0 NOT NULL,
    complexity VARCHAR(50) DEFAULT 'Medium' NOT NULL,
    optimized_query TEXT,
    improvement_pct DOUBLE PRECISION DEFAULT 0.0 NOT NULL,
    analysis_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_query_history_user_id ON query_history(user_id);
CREATE INDEX IF NOT EXISTS idx_query_history_score ON query_history(performance_score);
CREATE INDEX IF NOT EXISTS idx_query_history_created_at ON query_history(created_at DESC);

-- 4. Recommendations Table
CREATE TABLE IF NOT EXISTS recommendations (
    id SERIAL PRIMARY KEY,
    query_history_id INTEGER NOT NULL REFERENCES query_history(id) ON DELETE CASCADE,
    recommendation_type VARCHAR(50) DEFAULT 'INDEX' NOT NULL,
    target_table VARCHAR(100),
    target_columns VARCHAR(255),
    sql_statement TEXT NOT NULL,
    reason TEXT NOT NULL,
    expected_improvement VARCHAR(100) NOT NULL,
    impact_score DOUBLE PRECISION DEFAULT 8.0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_recommendations_history_id ON recommendations(query_history_id);

-- 5. Reports Table
CREATE TABLE IF NOT EXISTS reports (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    query_history_id INTEGER REFERENCES query_history(id) ON DELETE SET NULL,
    report_title VARCHAR(255) NOT NULL,
    summary TEXT,
    report_data TEXT NOT NULL,
    pdf_path VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);
