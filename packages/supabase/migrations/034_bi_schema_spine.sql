-- BI Schema - Spine & Operational Tracking
-- Replaces existing public.entities with the new canonical structure

-- 1. Entities
DROP TABLE IF EXISTS public.entities CASCADE;
CREATE TABLE public.entities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  type VARCHAR NOT NULL, -- 'contact', 'company', 'deal', 'ticket', 'task'
  source_tool VARCHAR NOT NULL, -- 'hubspot', 'jira', 'salesforce'
  source_id VARCHAR NOT NULL, -- ID in source system
  classification VARCHAR, -- 'customer', 'prospect', 'internal'
  data JSONB NOT NULL DEFAULT '{}', -- Normalized canonical data
  raw_data JSONB NOT NULL DEFAULT '{}', -- Unaltered source data
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  version INT DEFAULT 1,
  UNIQUE(tenant_id, source_tool, source_id)
);

CREATE INDEX idx_entities_tenant_type ON public.entities(tenant_id, type);

-- 2. Relationships
DROP TABLE IF EXISTS public.relationships CASCADE;
CREATE TABLE public.relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  source_entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  target_entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  relationship_type VARCHAR NOT NULL, -- 'belongs_to', 'associated_with', 'blocks'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, source_entity_id, target_entity_id, relationship_type)
);

-- 3. Lineage (Immutable Audit)
DROP TABLE IF EXISTS public.lineage CASCADE;
CREATE TABLE public.lineage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  action VARCHAR NOT NULL, -- 'created', 'updated', 'merged'
  changes JSONB NOT NULL, -- Diff of changes
  actor_id UUID, -- System or human
  actor_type VARCHAR, -- 'human', 'normalizer', 'triage_bot'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Approvals
DROP TABLE IF EXISTS public.approvals CASCADE;
CREATE TABLE public.approvals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  entity_id UUID NOT NULL REFERENCES public.entities(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL,
  approved_by UUID,
  status VARCHAR NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- 5. Data Resolution Queue
DROP TABLE IF EXISTS public.data_resolution_queue CASCADE;
CREATE TABLE public.data_resolution_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  query_context JSONB NOT NULL, -- The query that triggered the miss
  missing_data_type VARCHAR NOT NULL,
  status VARCHAR NOT NULL DEFAULT 'queued', -- 'queued', 'fetching', 'resolved', 'failed'
  priority INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- SYNC SCHEMA
CREATE SCHEMA IF NOT EXISTS sync;

-- 1. Tool Connections
DROP TABLE IF EXISTS sync.tool_connections CASCADE;
CREATE TABLE sync.tool_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  tool_name VARCHAR NOT NULL, -- 'hubspot', 'jira'
  auth_type VARCHAR NOT NULL, -- 'oauth2', 'api_key'
  status VARCHAR DEFAULT 'active',
  config JSONB DEFAULT '{}',
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Sync Runs
DROP TABLE IF EXISTS sync.sync_runs CASCADE;
CREATE TABLE sync.sync_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  tool_id UUID NOT NULL REFERENCES sync.tool_connections(id) ON DELETE CASCADE,
  status VARCHAR NOT NULL, -- 'running', 'success', 'failed'
  entities_processed INT DEFAULT 0,
  error_log TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- 3. Field Mappings
DROP TABLE IF EXISTS sync.field_mappings CASCADE;
CREATE TABLE sync.field_mappings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  tool_id UUID NOT NULL REFERENCES sync.tool_connections(id) ON DELETE CASCADE,
  entity_type VARCHAR NOT NULL,
  source_field VARCHAR NOT NULL,
  canonical_field VARCHAR NOT NULL,
  transformation_rule VARCHAR,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE public.entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lineage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_resolution_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync.tool_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync.sync_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync.field_mappings ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON public.entities FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON public.relationships FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON public.lineage FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON public.approvals FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON public.data_resolution_queue FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON sync.tool_connections FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON sync.sync_runs FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
CREATE POLICY tenant_isolation ON sync.field_mappings FOR ALL USING (tenant_id = current_setting('app.tenant_id')::UUID);
