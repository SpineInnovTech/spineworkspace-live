-- ============================================================================
-- memory_kpi
-- ============================================================================
-- Table:         memory_kpi
-- Description:   Business KPI measurements with meaningful business state.
--                 Stores actual business performance data, not just metadata.
--                 KPIs are tied to business objectives and contain current state,
--                 targets, trends, forecasts, and causal evidence links.
--
-- Business Context Integration:
--   - KPIs represent measurable business objectives
--   - Answer: What are we measuring? Where are we now? Where should we be?
--   - Why are we here? Where are we going? What are we doing about it?
--
-- Causal Chain Position:
--   Business Context → KPI → Measurement → Evidence → Interpretation → 
--   Risk/Forecast → Work → Action → Outcome → KPI measurement
--
-- Architecture:   Dynamic Memory (measured business state, not SSOT)
-- Target:         Cloudflare D1 (SQLite-compatible)
-- ============================================================================

CREATE TABLE IF NOT EXISTS memory_kpi (
    -- Identity
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    
    -- Business Meaning
    name TEXT NOT NULL,                           -- Human-readable KPI name
    objective TEXT NOT NULL,                      -- Business objective this KPI measures
    definition TEXT NOT NULL,                      -- How the KPI is calculated/measured
    unit TEXT NOT NULL,                           -- Measurement unit: 'percent', 'dollars', 'count', 'days'
    direction TEXT NOT NULL,                       -- Performance direction: 'higher_is_better', 'lower_is_better'
    business_context TEXT,                         -- Business context description
    
    -- Current Measurement (measurable state)
    current_value REAL NOT NULL,                   -- Current measured value
    target_value REAL NOT NULL,                    -- Target value for current period
    baseline_value REAL,                          -- Historical baseline for comparison
    variance REAL,                                -- Difference from target (current - target)
    achievement_pct REAL,                         -- Percentage of target achieved
    
    -- Temporal Meaning
    period TEXT NOT NULL,                         -- Time period: '2026-Q3', '2026-09', '2026-W36'
    period_start INTEGER NOT NULL,                -- Period start (Unix timestamp)
    period_end INTEGER NOT NULL,                  -- Period end (Unix timestamp)
    measured_at INTEGER NOT NULL,                 -- When this measurement was taken
    
    -- Operational Meaning
    status TEXT NOT NULL,                         -- Performance status: 'on_track', 'at_risk', 'behind', 'ahead'
    trend TEXT,                                   -- Performance trend: 'improving', 'stable', 'declining'
    forecast_value REAL,                          -- Forecasted value for period end
    target_probability REAL,                      -- Probability of hitting target (0.0-1.0)
    impact TEXT,                                  -- Business impact level: 'critical', 'high', 'medium', 'low'
    
    -- Causal Evidence Links
    supporting_evidence_count INTEGER DEFAULT 0,  -- Number of evidence records
    contributing_risks_count INTEGER DEFAULT 0,   -- Number of contributing risks
    active_work_count INTEGER DEFAULT 0,          -- Number of active work items
    
    -- Spine Linkage
    canonical_id TEXT,                            -- Link to Spine entity this KPI measures
    entity_type TEXT,                             -- Spine entity type
    
    -- Memory Metadata
    confidence REAL NOT NULL CHECK (confidence >= 0.0 AND confidence <= 1.0),
    generated_by TEXT NOT NULL,
    episode_id TEXT NOT NULL,
    memory_type TEXT NOT NULL DEFAULT 'kpi',
    
    -- Ephemeral Lifecycle
    ttl_seconds INTEGER NOT NULL DEFAULT 2592000, -- 30 days default for KPI measurements
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
    
    -- Constraints
    CHECK(achievement_pct IS NULL OR (achievement_pct >= 0.0 AND achievement_pct <= 100.0)),
    CHECK(target_probability IS NULL OR (target_probability >= 0.0 AND target_probability <= 1.0)),
    CHECK(status IN ('on_track', 'at_risk', 'behind', 'ahead', 'unknown')),
    CHECK(trend IS NULL OR trend IN ('improving', 'stable', 'declining', 'volatile')),
    CHECK(impact IS NULL OR impact IN ('critical', 'high', 'medium', 'low')),
    CHECK(ttl_seconds > 0)
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Primary lookup: current KPIs by tenant and name
CREATE INDEX IF NOT EXISTS idx_memory_kpi_tenant_name
    ON memory_kpi(tenant_id, name)
    WHERE expires_at > strftime('%s', 'now');

-- Status-based filtering for KPI dashboards
CREATE INDEX IF NOT EXISTS idx_memory_kpi_tenant_status
    ON memory_kpi(tenant_id, status)
    WHERE expires_at > strftime('%s', 'now');

-- Trend analysis across all KPIs
CREATE INDEX IF NOT EXISTS idx_memory_kpi_tenant_trend
    ON memory_kpi(tenant_id, trend)
    WHERE expires_at > strftime('%s', 'now');

-- Period-based historical analysis
CREATE INDEX IF NOT EXISTS idx_memory_kpi_tenant_period
    ON memory_kpi(tenant_id, period)
    WHERE expires_at > strftime('%s', 'now');

-- Impact prioritization
CREATE INDEX IF NOT EXISTS idx_memory_kpi_tenant_impact
    ON memory_kpi(tenant_id, impact)
    WHERE expires_at > strftime('%s', 'now');

-- Spine entity linkage
CREATE INDEX IF NOT EXISTS idx_memory_kpi_tenant_canonical
    ON memory_kpi(tenant_id, canonical_id, entity_type)
    WHERE expires_at > strftime('%s', 'now');

-- Temporal queries for time-series analysis
CREATE INDEX IF NOT EXISTS idx_memory_kpi_measured_at
    ON memory_kpi(tenant_id, measured_at DESC)
    WHERE expires_at > strftime('%s', 'now');

-- ============================================================================
-- TRIGGER: Auto-update updated_at
-- ============================================================================
CREATE TRIGGER IF NOT EXISTS trg_memory_kpi_updated_at
AFTER UPDATE ON memory_kpi
FOR EACH ROW
WHEN OLD.updated_at = NEW.updated_at
BEGIN
    UPDATE memory_kpi
    SET updated_at = strftime('%s', 'now')
    WHERE id = NEW.id;
END;