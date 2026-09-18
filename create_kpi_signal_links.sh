#!/bin/bash
export DATABASE_URL="${DATABASE_URL_UNPOOLED:-${DATABASE_URL:?set DATABASE_URL_UNPOOLED or DATABASE_URL}}"

echo "=== Step 1: Creating table ==="
psql "$DATABASE_URL" -c "
CREATE TABLE IF NOT EXISTS spine.kpi_signal_links (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES platform.tenants(id) ON DELETE CASCADE,
  kpi_id TEXT NOT NULL,
  kpi_metric_key TEXT NOT NULL,
  signal_id TEXT NOT NULL,
  signal_type TEXT NOT NULL,
  work_id TEXT,
  work_type TEXT,
  chain_state TEXT DEFAULT 'signal_created',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
" 2>&1

echo "=== Step 2: Creating indexes ==="
psql "$DATABASE_URL" -c "
CREATE INDEX IF NOT EXISTS kpi_signal_links_tenant_idx ON spine.kpi_signal_links (tenant_id);
CREATE INDEX IF NOT EXISTS kpi_signal_links_kpi_idx ON spine.kpi_signal_links (kpi_id);
CREATE INDEX IF NOT EXISTS kpi_signal_links_signal_idx ON spine.kpi_signal_links (signal_id);
CREATE INDEX IF NOT EXISTS kpi_signal_links_work_idx ON spine.kpi_signal_links (work_id);
" 2>&1

echo "=== Step 3: Adding comment ==="
psql "$DATABASE_URL" -c "
COMMENT ON TABLE spine.kpi_signal_links IS 'Traceable KPI -> Signal -> Work chain.';
" 2>&1

echo "=== Step 4: Verifying table exists ==="
psql "$DATABASE_URL" -c "
SELECT table_name FROM information_schema.tables WHERE table_schema = 'spine' AND table_name = 'kpi_signal_links';
" 2>&1
