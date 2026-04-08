-- ============================================
-- CSM Account Management System - PostgreSQL Schema (REFERENCE)
-- Database: csm_app_db (standalone / n8n-driven)
-- Version: 1.0.0
-- ============================================
-- This file is a REFERENCE schema for a n8n-driven CSM app. It is not run as a
-- migration in integratewise-live. For mapping to IntegrateWise Spine/Accounts
-- Intelligence, see docs/reference/CSM_ACCOUNT_MANAGEMENT_SCHEMA_MAPPING.md
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CORE TABLES
-- ============================================

-- Accounts Master Table
CREATE TABLE accounts (
    account_id SERIAL PRIMARY KEY,
    sf_account_id VARCHAR(18) UNIQUE,
    asana_project_gid VARCHAR(50) UNIQUE,
    account_name VARCHAR(255) NOT NULL,

    -- Classification
    account_tier VARCHAR(20) DEFAULT 'Standard' CHECK (account_tier IN ('Enterprise', 'Premium', 'Standard', 'SMB')),
    industry VARCHAR(100),
    region VARCHAR(50),

    -- Ownership
    csm_name VARCHAR(100),
    csm_email VARCHAR(255),
    sales_owner VARCHAR(100),

    -- Contract Details
    contract_start_date DATE,
    contract_end_date DATE,
    renewal_date DATE,
    arr_value DECIMAL(15,2) DEFAULT 0,
    mrr_value DECIMAL(15,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',

    -- Health Metrics (Calculated)
    health_score INTEGER DEFAULT 50 CHECK (health_score >= 0 AND health_score <= 100),
    rag_status VARCHAR(10) DEFAULT 'Amber' CHECK (rag_status IN ('Green', 'Amber', 'Red')),
    risk_level VARCHAR(20) DEFAULT 'Medium' CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')),

    -- Component Scores
    platform_health_score INTEGER DEFAULT 50,
    growth_score INTEGER DEFAULT 50,
    adoption_score INTEGER DEFAULT 50,
    consumption_score INTEGER DEFAULT 50,

    -- Engagement Metrics
    last_login_date TIMESTAMP,
    days_since_login INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    total_licenses INTEGER DEFAULT 0,
    license_utilization DECIMAL(5,2) DEFAULT 0,

    -- Usage Metrics
    api_calls_monthly BIGINT DEFAULT 0,
    storage_used_gb DECIMAL(10,2) DEFAULT 0,
    feature_adoption_rate DECIMAL(5,2) DEFAULT 0,

    -- Relationship Health
    nps_score INTEGER,
    csat_score DECIMAL(3,2),
    last_qbr_date DATE,
    next_qbr_date DATE,
    executive_sponsor VARCHAR(100),
    champion_name VARCHAR(100),
    champion_email VARCHAR(255),

    -- Status Flags
    is_active BOOLEAN DEFAULT true,
    is_at_risk BOOLEAN DEFAULT false,
    has_open_escalation BOOLEAN DEFAULT false,
    renewal_risk VARCHAR(20) DEFAULT 'Low',

    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_sync_at TIMESTAMP,

    -- Notes
    internal_notes TEXT,
    risk_notes TEXT
);

-- Metrics History (Time Series)
CREATE TABLE metrics_history (
    metric_id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(account_id) ON DELETE CASCADE,
    metric_date DATE NOT NULL,
    metric_type VARCHAR(50) NOT NULL,
    metric_value DECIMAL(15,4),
    metric_unit VARCHAR(20),
    health_score_snapshot INTEGER,
    rag_status_snapshot VARCHAR(10),
    source_system VARCHAR(50) DEFAULT 'n8n',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(account_id, metric_date, metric_type)
);

-- Initiatives/Projects
CREATE TABLE initiatives (
    initiative_id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(account_id) ON DELETE CASCADE,
    asana_task_gid VARCHAR(50) UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    initiative_type VARCHAR(50) CHECK (initiative_type IN ('Onboarding', 'Expansion', 'Adoption', 'Retention', 'Support', 'QBR', 'Training', 'Integration', 'Other')),
    status VARCHAR(30) DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'In Progress', 'On Hold', 'Completed', 'Cancelled')),
    priority VARCHAR(20) DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
    start_date DATE,
    due_date DATE,
    completed_date DATE,
    owner_name VARCHAR(100),
    owner_email VARCHAR(255),
    progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
    blockers TEXT,
    next_steps TEXT,
    expected_impact VARCHAR(100),
    actual_impact VARCHAR(100),
    revenue_impact DECIMAL(15,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Risks
CREATE TABLE risks (
    risk_id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(account_id) ON DELETE CASCADE,
    asana_task_gid VARCHAR(50) UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    risk_category VARCHAR(50) CHECK (risk_category IN ('Churn', 'Downgrade', 'Adoption', 'Technical', 'Relationship', 'Competition', 'Budget', 'Champion Loss', 'Other')),
    severity VARCHAR(20) DEFAULT 'Medium' CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    probability VARCHAR(20) DEFAULT 'Medium' CHECK (probability IN ('Low', 'Medium', 'High')),
    impact_score INTEGER DEFAULT 5 CHECK (impact_score >= 1 AND impact_score <= 10),
    status VARCHAR(30) DEFAULT 'Open' CHECK (status IN ('Open', 'Mitigating', 'Resolved', 'Accepted', 'Escalated')),
    mitigation_plan TEXT,
    mitigation_owner VARCHAR(100),
    mitigation_due_date DATE,
    resolution_notes TEXT,
    resolved_date DATE,
    arr_at_risk DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Automation Rules (n8n / threshold / schedule / event / webhook)
CREATE TABLE automation_rules (
    rule_id SERIAL PRIMARY KEY,
    rule_name VARCHAR(100) NOT NULL UNIQUE,
    rule_description TEXT,
    trigger_type VARCHAR(50) NOT NULL CHECK (trigger_type IN ('threshold', 'schedule', 'event', 'webhook')),
    trigger_conditions JSONB NOT NULL,
    actions JSONB NOT NULL,
    account_tiers TEXT[] DEFAULT ARRAY['Enterprise', 'Premium', 'Standard', 'SMB'],
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 100,
    last_executed_at TIMESTAMP,
    execution_count INTEGER DEFAULT 0,
    last_error TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sync Log (workflow_id, execution_id for n8n)
CREATE TABLE sync_log (
    log_id SERIAL PRIMARY KEY,
    sync_type VARCHAR(50) NOT NULL,
    sync_direction VARCHAR(20) CHECK (sync_direction IN ('inbound', 'outbound', 'bidirectional')),
    source_system VARCHAR(50),
    target_system VARCHAR(50),
    status VARCHAR(20) NOT NULL CHECK (status IN ('started', 'success', 'partial', 'failed')),
    records_processed INTEGER DEFAULT 0,
    records_created INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    records_failed INTEGER DEFAULT 0,
    error_message TEXT,
    error_details JSONB,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    duration_ms INTEGER,
    workflow_id VARCHAR(100),
    execution_id VARCHAR(100),
    triggered_by VARCHAR(100) DEFAULT 'scheduler'
);

-- Workflow Variables (Configuration)
CREATE TABLE workflow_variables (
    variable_id SERIAL PRIMARY KEY,
    variable_key VARCHAR(100) NOT NULL UNIQUE,
    variable_value TEXT NOT NULL,
    variable_type VARCHAR(20) DEFAULT 'string' CHECK (variable_type IN ('string', 'number', 'boolean', 'json', 'config', 'threshold', 'secret')),
    description TEXT,
    is_encrypted BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Queue
CREATE TABLE notifications_queue (
    notification_id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(account_id) ON DELETE CASCADE,
    recipient_type VARCHAR(20) CHECK (recipient_type IN ('csm', 'manager', 'team', 'slack_channel')),
    recipient_identifier VARCHAR(255) NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    channel VARCHAR(20) DEFAULT 'slack' CHECK (channel IN ('slack', 'email', 'asana', 'teams')),
    subject VARCHAR(255),
    message TEXT NOT NULL,
    message_data JSONB,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),
    scheduled_for TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP,
    retry_count INTEGER DEFAULT 0,
    last_error TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Asana Webhooks Tracking
CREATE TABLE asana_webhooks (
    webhook_id SERIAL PRIMARY KEY,
    asana_webhook_gid VARCHAR(50) UNIQUE NOT NULL,
    resource_gid VARCHAR(50) NOT NULL,
    resource_type VARCHAR(30) NOT NULL,
    target_url TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_event_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Renewal Pipeline
CREATE TABLE renewal_pipeline (
    renewal_id SERIAL PRIMARY KEY,
    account_id INTEGER REFERENCES accounts(account_id) ON DELETE CASCADE,
    renewal_date DATE NOT NULL,
    current_arr DECIMAL(15,2),
    proposed_arr DECIMAL(15,2),
    stage VARCHAR(30) DEFAULT 'Upcoming' CHECK (stage IN ('Upcoming', 'In Discussion', 'Proposal Sent', 'Negotiation', 'Verbal Commit', 'Closed Won', 'Closed Lost', 'Churned')),
    close_probability INTEGER DEFAULT 50 CHECK (close_probability >= 0 AND close_probability <= 100),
    outcome VARCHAR(20) CHECK (outcome IN ('Renewed', 'Expanded', 'Flat', 'Downgraded', 'Churned')),
    outcome_arr DECIMAL(15,2),
    notes TEXT,
    risk_factors TEXT[],
    owner_csm VARCHAR(100),
    last_activity_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_accounts_sf_id ON accounts(sf_account_id);
CREATE INDEX idx_accounts_asana_gid ON accounts(asana_project_gid);
CREATE INDEX idx_accounts_rag_status ON accounts(rag_status);
CREATE INDEX idx_accounts_csm_email ON accounts(csm_email);
CREATE INDEX idx_accounts_tier ON accounts(account_tier);
CREATE INDEX idx_accounts_renewal_date ON accounts(renewal_date);
CREATE INDEX idx_accounts_health_score ON accounts(health_score);
CREATE INDEX idx_accounts_is_at_risk ON accounts(is_at_risk) WHERE is_at_risk = true;
CREATE INDEX idx_metrics_account_date ON metrics_history(account_id, metric_date DESC);
CREATE INDEX idx_metrics_type_date ON metrics_history(metric_type, metric_date DESC);
CREATE INDEX idx_initiatives_account ON initiatives(account_id);
CREATE INDEX idx_initiatives_status ON initiatives(status);
CREATE INDEX idx_initiatives_due_date ON initiatives(due_date);
CREATE INDEX idx_initiatives_asana_gid ON initiatives(asana_task_gid);
CREATE INDEX idx_risks_account ON risks(account_id);
CREATE INDEX idx_risks_status ON risks(status);
CREATE INDEX idx_risks_severity ON risks(severity);
CREATE INDEX idx_risks_asana_gid ON risks(asana_task_gid);
CREATE INDEX idx_sync_log_type_date ON sync_log(sync_type, started_at DESC);
CREATE INDEX idx_sync_log_status ON sync_log(status);
CREATE INDEX idx_notifications_status ON notifications_queue(status) WHERE status = 'pending';
CREATE INDEX idx_notifications_scheduled ON notifications_queue(scheduled_for) WHERE status = 'pending';
CREATE INDEX idx_renewal_account ON renewal_pipeline(account_id);
CREATE INDEX idx_renewal_date ON renewal_pipeline(renewal_date);
CREATE INDEX idx_renewal_stage ON renewal_pipeline(stage);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_initiatives_updated_at BEFORE UPDATE ON initiatives
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_risks_updated_at BEFORE UPDATE ON risks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_automation_rules_updated_at BEFORE UPDATE ON automation_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_variables_updated_at BEFORE UPDATE ON workflow_variables
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_renewal_pipeline_updated_at BEFORE UPDATE ON renewal_pipeline
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION calculate_days_to_renewal(renewal DATE)
RETURNS INTEGER AS $$
BEGIN
    RETURN EXTRACT(DAY FROM (renewal - CURRENT_DATE));
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION determine_rag_status(score INTEGER)
RETURNS VARCHAR(10) AS $$
BEGIN
    IF score >= 75 THEN RETURN 'Green';
    ELSIF score >= 50 THEN RETURN 'Amber';
    ELSE RETURN 'Red';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VIEWS
-- ============================================
CREATE OR REPLACE VIEW v_account_dashboard AS
SELECT a.account_id, a.account_name, a.account_tier, a.csm_name, a.health_score, a.rag_status, a.arr_value, a.renewal_date,
       calculate_days_to_renewal(a.renewal_date) as days_to_renewal, a.days_since_login, a.license_utilization, a.is_at_risk,
       (SELECT COUNT(*) FROM risks r WHERE r.account_id = a.account_id AND r.status IN ('Open', 'Mitigating')) as open_risks,
       (SELECT COUNT(*) FROM initiatives i WHERE i.account_id = a.account_id AND i.status = 'In Progress') as active_initiatives
FROM accounts a WHERE a.is_active = true;

CREATE OR REPLACE VIEW v_at_risk_accounts AS
SELECT a.*, calculate_days_to_renewal(a.renewal_date) as days_to_renewal,
       COALESCE((SELECT SUM(r.arr_at_risk) FROM risks r WHERE r.account_id = a.account_id AND r.status IN ('Open', 'Mitigating')), 0) as total_arr_at_risk
FROM accounts a WHERE a.is_active = true
AND (a.rag_status = 'Red' OR a.is_at_risk = true OR a.days_since_login > 21 OR (a.renewal_date IS NOT NULL AND a.renewal_date <= CURRENT_DATE + INTERVAL '90 days'));

CREATE OR REPLACE VIEW v_renewal_pipeline AS
SELECT rp.*, a.account_name, a.account_tier, a.csm_name, a.health_score, a.rag_status, calculate_days_to_renewal(rp.renewal_date) as days_to_renewal
FROM renewal_pipeline rp JOIN accounts a ON rp.account_id = a.account_id
WHERE rp.stage NOT IN ('Closed Won', 'Closed Lost', 'Churned') ORDER BY rp.renewal_date ASC;

CREATE OR REPLACE VIEW v_csm_workload AS
SELECT csm_name, csm_email, COUNT(*) as total_accounts,
       COUNT(*) FILTER (WHERE rag_status = 'Red') as red_accounts,
       COUNT(*) FILTER (WHERE rag_status = 'Amber') as amber_accounts,
       COUNT(*) FILTER (WHERE rag_status = 'Green') as green_accounts,
       SUM(arr_value) as total_arr, AVG(health_score) as avg_health_score,
       COUNT(*) FILTER (WHERE renewal_date <= CURRENT_DATE + INTERVAL '90 days') as renewals_90d
FROM accounts WHERE is_active = true AND csm_name IS NOT NULL GROUP BY csm_name, csm_email;

-- ============================================
-- INITIAL DATA (workflow_variables, automation_rules)
-- ============================================
INSERT INTO workflow_variables (variable_key, variable_value, variable_type, description) VALUES
('health_score_weights', '{"platform_health": 0.30, "growth": 0.25, "adoption": 0.25, "consumption": 0.20}', 'config', 'Weights for health score calculation'),
('rag_thresholds', '{"green_min": 75, "amber_min": 50}', 'threshold', 'RAG thresholds'),
('login_alert_days', '14', 'number', 'Days without login to trigger alert'),
('renewal_alert_days', '90', 'number', 'Days before renewal to start tracking'),
('sync_interval_minutes', '60', 'number', 'Default sync interval'),
('slack_webhook_alerts', '', 'secret', 'Slack webhook URL for alerts'),
('slack_webhook_notifications', '', 'secret', 'Slack webhook URL for notifications'),
('asana_workspace_gid', '', 'config', 'Asana workspace GID'),
('asana_csm_team_gid', '', 'config', 'Asana team GID for CSM'),
('external-crm_instance_url', '', 'config', 'External CRM instance URL');

INSERT INTO automation_rules (rule_name, rule_description, trigger_type, trigger_conditions, actions, is_active, priority) VALUES
('Red RAG Alert', 'Alert when account turns Red', 'threshold', '{"field": "rag_status", "operator": "equals", "value": "Red", "previous_value": "!Red"}', '[{"type": "slack_notification", "channel": "csm-alerts", "template": "rag_red_alert"}, {"type": "create_risk", "severity": "High"}]', true, 10),
('No Login 14 Days', 'Alert when no login for 14+ days', 'threshold', '{"field": "days_since_login", "operator": ">=", "value": 14}', '[{"type": "slack_notification", "channel": "csm-alerts", "template": "no_login_alert"}, {"type": "asana_task", "template": "engagement_followup"}]', true, 20),
('Renewal 90 Days', 'Start renewal tracking at 90 days', 'threshold', '{"field": "days_to_renewal", "operator": "<=", "value": 90}', '[{"type": "create_renewal_pipeline"}, {"type": "asana_task", "template": "renewal_prep"}]', true, 30),
('Health Score Drop', 'Alert on significant health score drop', 'threshold', '{"field": "health_score_change", "operator": "<=", "value": -15, "period": "7d"}', '[{"type": "slack_notification", "channel": "csm-alerts", "template": "health_drop_alert"}]', true, 15),
('Low License Utilization', 'Alert when license utilization below 50%', 'threshold', '{"field": "license_utilization", "operator": "<", "value": 50, "account_tier": ["Enterprise", "Premium"]}', '[{"type": "slack_notification", "template": "low_utilization_alert"}, {"type": "asana_task", "template": "adoption_review"}]', true, 25);

-- GRANTS (create n8n_user if needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO n8n_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO n8n_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO n8n_user;

-- ============================================
-- END OF SCHEMA. See CSM_ACCOUNT_MANAGEMENT_SCHEMA_MAPPING.md for IntegrateWise Spine mapping.
-- ============================================
