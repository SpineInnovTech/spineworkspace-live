-- =====================================================
-- INTEGRATEWISE CANONICAL BUSINESS ENTITY SCHEMA
-- =====================================================
--
-- SCOPE: This schema defines the canonical business entity storage layer in Neon Postgres.
-- This is separate from the Adaptive Spine platform entities (Connection, Connector, SyncJob,
-- Webhook, Schema, Capability, TimelineEvent) which live in packages/spine-entities/.
--
-- ARCHITECTURE ALIGNMENT:
-- - Neon Postgres (this schema): Canonical operational truth, relationships, lineage,
--   governance artifacts, and promoted outcomes
-- - D1: Active context, idempotency, projection snapshots, runtime state
-- - KV: Short-lived hot projections, sessions, connector status, invalidation state
-- - R2: Files, documents, attachments, raw payloads, immutable evidence
-- - Vectorize: Embeddings and retrieval indexes (not canonical truth)
--
-- GOVERNANCE: All writes to these tables require:
-- - tenant_id for multi-tenant isolation
-- - confidence, origin, approved_by, approval_id for AI-originated writes
-- - Immutable audit trail in audit_log table
--
-- Source: IntegrateWise_Entity_Domain_Model.txt
-- Organized by Organizational Lifecycle Stages
-- =====================================================

-- Universal Spine Entity Fields (Every table has these)
-- spine_network_id TEXT PRIMARY KEY
-- tenant_id TEXT NOT NULL REFERENCES tenants(account_id) -- Multi-tenant isolation
-- account_id TEXT NOT NULL REFERENCES tenants(account_id)
-- lifecycle_stage TEXT NOT NULL
-- created_at TIMESTAMPTZ NOT NULL DEFAULT now()
-- updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
-- spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now() -- Spine provenance
-- spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now() -- Spine provenance
-- version INTEGER NOT NULL DEFAULT 1
-- origin TEXT NOT NULL -- human | twin | pipeline | system
-- confidence NUMERIC(4,3) DEFAULT 1.0 -- Required for AI-originated writes
-- approved_by TEXT REFERENCES users(spine_network_id) -- Required for AI-originated writes
-- approval_id TEXT -- Required for AI-originated writes
-- promotion_id TEXT
-- app_category TEXT NOT NULL
-- business_domain TEXT NOT NULL

-- =====================================================
-- FORMATION STAGE TABLES
-- =====================================================

-- tenants
-- The root entity. One row per tenant. Created at signup.
CREATE TABLE tenants (
  spine_network_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL UNIQUE DEFAULT account_id, -- Self-reference for tenant isolation
  account_id TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  lifecycle_stage TEXT NOT NULL DEFAULT 'formation',
  onboarding_status TEXT NOT NULL DEFAULT 'pending',
  primary_domain TEXT,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  locale TEXT NOT NULL DEFAULT 'en',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  confidence NUMERIC(4,3) DEFAULT 1.0,
  approved_by TEXT,
  approval_id TEXT,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'identity'
);

-- users
-- Every person with access to the tenant workspace. Created at invite or SSO.
CREATE TABLE users (
  spine_network_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(account_id),
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_id TEXT NOT NULL,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  role_id TEXT NOT NULL REFERENCES roles(spine_network_id),
  employment_type TEXT NOT NULL DEFAULT 'full_time',
  work_lifecycle_stage TEXT NOT NULL DEFAULT 'onboarding',
  last_active_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'formation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  confidence NUMERIC(4,3) DEFAULT 1.0,
  approved_by TEXT REFERENCES users(spine_network_id),
  approval_id TEXT,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'identity',
  UNIQUE(account_id, email)
);

-- roles
-- RBAC role definitions per tenant. System roles seeded; tenant can add custom roles.
CREATE TABLE roles (
  spine_network_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(account_id),
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  slug TEXT NOT NULL,
  display_name TEXT NOT NULL,
  is_system_role BOOLEAN NOT NULL DEFAULT false,
  parent_role_id TEXT REFERENCES roles(spine_network_id),
  permissions JSONB NOT NULL DEFAULT '[]',
  domain_access JSONB NOT NULL DEFAULT '{}',
  lifecycle_stage TEXT NOT NULL DEFAULT 'formation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  confidence NUMERIC(4,3) DEFAULT 1.0,
  approved_by TEXT REFERENCES users(spine_network_id),
  approval_id TEXT,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'identity',
  UNIQUE(account_id, slug)
);

-- connector_catalog
-- Platform-wide catalog of available connectors. Seeded by the platform, not per-tenant.
CREATE TABLE connector_catalog (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL DEFAULT 'platform',
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  app_category TEXT NOT NULL,
  business_domain TEXT NOT NULL,
  logo_url TEXT,
  auth_type TEXT NOT NULL,
  mcp_endpoint TEXT,
  manifest_version TEXT NOT NULL DEFAULT '1.0',
  is_active BOOLEAN NOT NULL DEFAULT true,
  lifecycle_stage TEXT NOT NULL DEFAULT 'formation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  promotion_id TEXT
);

-- connector_installations
-- One row per connector installed by a tenant. This is the live binding.
CREATE TABLE connector_installations (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  connector_id TEXT NOT NULL REFERENCES connector_catalog(spine_network_id),
  installed_by TEXT NOT NULL REFERENCES users(spine_network_id),
  status TEXT NOT NULL DEFAULT 'pending',
  auth_credential_ref TEXT,
  config JSONB NOT NULL DEFAULT '{}',
  last_sync_at TIMESTAMPTZ,
  last_error TEXT,
  sync_frequency TEXT NOT NULL DEFAULT '15m',
  lifecycle_stage TEXT NOT NULL DEFAULT 'formation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  promotion_id TEXT,
  app_category TEXT NOT NULL,
  business_domain TEXT NOT NULL,
  UNIQUE(account_id, connector_id)
);

-- =====================================================
-- ACTIVATION STAGE TABLES
-- =====================================================

-- accounts
-- Organisations the tenant does business with. Written by CRM, ERP, and billing connectors.
CREATE TABLE accounts (
  spine_network_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(account_id),
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  name TEXT NOT NULL,
  domain TEXT,
  website TEXT,
  industry TEXT,
  employee_count INTEGER,
  annual_revenue NUMERIC(18,2),
  health_score NUMERIC(4,3),
  tier TEXT,
  account_type TEXT,
  account_number TEXT,
  ownership TEXT,
  description TEXT,
  parent_account_id TEXT REFERENCES accounts(spine_network_id),
  tax_id TEXT,
  sic_code TEXT,
  account_status TEXT,
  segment TEXT,
  country TEXT,
  external_identity_keys JSONB,
  first_seen_at TIMESTAMPTZ,
  customer_since TIMESTAMPTZ,
  last_activity_at TIMESTAMPTZ,
  health_model_version TEXT,
  owner_id TEXT REFERENCES users(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'activation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  confidence NUMERIC(4,3) DEFAULT 1.0,
  approved_by TEXT REFERENCES users(spine_network_id),
  approval_id TEXT,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'crm',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- contacts
-- Individual people associated with accounts. Written by CRM, communication, and HR connectors.
CREATE TABLE contacts (
  spine_network_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(account_id),
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  account_ref TEXT REFERENCES accounts(spine_network_id),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  mobile_phone TEXT,
  title TEXT,
  department TEXT,
  linkedin_url TEXT,
  contact_type TEXT NOT NULL DEFAULT 'external',
  source_identity TEXT,
  lifecycle_status TEXT,
  consent_preferences JSONB,
  last_activity_at TIMESTAMPTZ,
  persona TEXT,
  employment_start_date DATE,
  employment_end_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'activation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  confidence NUMERIC(4,3) DEFAULT 1.0,
  approved_by TEXT REFERENCES users(spine_network_id),
  approval_id TEXT,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'crm',
  business_domain TEXT NOT NULL DEFAULT 'people',
  UNIQUE(account_id, email)
);

-- leads
-- Prospective customers. Written by CRM and marketing connectors.
CREATE TABLE leads (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  contact_id TEXT REFERENCES contacts(spine_network_id),
  lead_source TEXT,
  lead_status TEXT NOT NULL DEFAULT 'new',
  lead_score NUMERIC(4,3),
  qualification_date DATE,
  converted_to_deal_id TEXT REFERENCES deals(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'activation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'crm',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- opportunities
-- Opportunity tracking (alternative to deals). Written by CRM connectors.
CREATE TABLE opportunities (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  contact_id TEXT REFERENCES contacts(spine_network_id),
  owner_id TEXT REFERENCES users(spine_network_id),
  opportunity_name TEXT NOT NULL,
  opportunity_stage TEXT NOT NULL DEFAULT 'prospecting',
  amount NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  close_date DATE,
  probability NUMERIC(4,3),
  opportunity_type TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'activation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'crm',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- deals
-- Revenue opportunities. Written by CRM connectors.
CREATE TABLE deals (
  spine_network_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(account_id),
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  name TEXT NOT NULL,
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  primary_contact_id TEXT REFERENCES contacts(spine_network_id),
  owner_id TEXT REFERENCES users(spine_network_id),
  stage TEXT NOT NULL DEFAULT 'prospecting',
  status TEXT,
  value NUMERIC(18,2),
  recurring_value NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  close_date DATE,
  probability NUMERIC(4,3),
  deal_type TEXT,
  lost_reason TEXT,
  opened_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  won_at TIMESTAMPTZ,
  lost_at TIMESTAMPTZ,
  forecast_category TEXT,
  pipeline_entered_at TIMESTAMPTZ,
  source TEXT,
  stage_changed_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'activation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  confidence NUMERIC(4,3) DEFAULT 1.0,
  approved_by TEXT REFERENCES users(spine_network_id),
  approval_id TEXT,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'crm',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- quotes
-- Sales quotes/proposals. Written by CRM connectors.
CREATE TABLE quotes (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  deal_id TEXT REFERENCES deals(spine_network_id),
  opportunity_id TEXT REFERENCES opportunities(spine_network_id),
  quote_number TEXT NOT NULL,
  quote_name TEXT NOT NULL,
  quote_status TEXT NOT NULL DEFAULT 'draft',
  total_amount NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  valid_until DATE,
  discount_percentage NUMERIC(4,3),
  sent_date DATE,
  accepted_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'activation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'crm',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- sales_activities
-- Sales-specific activities (calls, emails, meetings). Written by CRM connectors.
CREATE TABLE sales_activities (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  activity_type TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  performed_by TEXT REFERENCES users(spine_network_id),
  related_account_id TEXT REFERENCES accounts(spine_network_id),
  related_contact_id TEXT REFERENCES contacts(spine_network_id),
  related_deal_id TEXT REFERENCES deals(spine_network_id),
  related_opportunity_id TEXT REFERENCES opportunities(spine_network_id),
  activity_date TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER,
  outcome TEXT,
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'activation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'crm',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- =====================================================
-- OPERATION STAGE TABLES
-- =====================================================

-- campaigns
-- Marketing campaigns. Written by marketing automation connectors.
CREATE TABLE campaigns (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  campaign_name TEXT NOT NULL,
  campaign_type TEXT NOT NULL,
  campaign_status TEXT NOT NULL DEFAULT 'draft',
  start_date DATE,
  end_date DATE,
  budget NUMERIC(18,2),
  actual_spend NUMERIC(18,2),
  owner_id TEXT REFERENCES users(spine_network_id),
  channel TEXT,
  objective TEXT,
  target_audience TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'marketing_automation',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- campaign_members
-- People associated with campaigns. Written by marketing automation connectors.
CREATE TABLE campaign_members (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  campaign_id TEXT NOT NULL REFERENCES campaigns(spine_network_id),
  contact_id TEXT REFERENCES contacts(spine_network_id),
  lead_id TEXT REFERENCES leads(spine_network_id),
  member_status TEXT NOT NULL DEFAULT 'added',
  engagement_score NUMERIC(4,3),
  first_engaged_at TIMESTAMPTZ,
  last_engaged_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'marketing_automation',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- content_assets
-- Marketing content assets. Written by marketing automation connectors.
CREATE TABLE content_assets (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  asset_name TEXT NOT NULL,
  asset_type TEXT NOT NULL,
  asset_url TEXT,
  asset_format TEXT,
  file_size_bytes INTEGER,
  campaign_id TEXT REFERENCES campaigns(spine_network_id),
  content_status TEXT NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'marketing_automation',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- attribution_events
-- Marketing attribution events. Written by marketing automation connectors.
CREATE TABLE attribution_events (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  event_type TEXT NOT NULL,
  event_timestamp TIMESTAMPTZ NOT NULL,
  contact_id TEXT REFERENCES contacts(spine_network_id),
  lead_id TEXT REFERENCES leads(spine_network_id),
  campaign_id TEXT REFERENCES campaigns(spine_network_id),
  channel TEXT,
  source TEXT,
  medium TEXT,
  campaign_term TEXT,
  content TEXT,
  attribution_model TEXT,
  attribution_value NUMERIC(4,3),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'marketing_automation',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- audience_segments
-- Marketing audience segments. Written by marketing automation connectors.
CREATE TABLE audience_segments (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  segment_name TEXT NOT NULL,
  segment_description TEXT,
  segment_criteria JSONB NOT NULL DEFAULT '{}',
  segment_size INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_calculated_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'marketing_automation',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- forecast_snapshots
-- Revenue forecast snapshots. Written by revenue operations connectors.
CREATE TABLE forecast_snapshots (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  forecast_period TEXT NOT NULL,
  forecast_date DATE NOT NULL,
  forecast_type TEXT NOT NULL,
  forecast_amount NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  confidence_level TEXT,
  scenario TEXT,
  created_by TEXT REFERENCES users(spine_network_id),
  actual_amount NUMERIC(18,2),
  variance_amount NUMERIC(18,2),
  variance_percentage NUMERIC(4,3),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'revenue_operations',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- routing_rules
-- Territory/routing rules. Written by revenue operations connectors.
CREATE TABLE routing_rules (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  rule_criteria JSONB NOT NULL DEFAULT '{}',
  target_type TEXT NOT NULL,
  target_id TEXT,
  priority INTEGER DEFAULT 5,
  is_active BOOLEAN NOT NULL DEFAULT true,
  effective_date DATE,
  expiry_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'revenue_operations',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- territories
-- Sales territories. Written by revenue operations connectors.
CREATE TABLE territories (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  territory_name TEXT NOT NULL,
  territory_type TEXT NOT NULL,
  territory_criteria JSONB NOT NULL DEFAULT '{}',
  assigned_to TEXT REFERENCES users(spine_network_id),
  region TEXT,
  quota_amount NUMERIC(18,2),
  quota_currency TEXT NOT NULL DEFAULT 'USD',
  period_start DATE,
  period_end DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'revenue_operations',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- quota_plans
-- Sales quota plans. Written by revenue operations connectors.
CREATE TABLE quota_plans (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  quota_name TEXT NOT NULL,
  assigned_to TEXT REFERENCES users(spine_network_id),
  quota_amount NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  period_type TEXT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  achievement_amount NUMERIC(18,2),
  achievement_percentage NUMERIC(4,3),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'revenue_operations',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- pipeline_stages
-- Pipeline stage definitions. Written by revenue operations connectors.
CREATE TABLE pipeline_stages (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  stage_name TEXT NOT NULL,
  stage_order INTEGER NOT NULL,
  stage_probability NUMERIC(4,3),
  stage_duration_days INTEGER,
  is_closed_won BOOLEAN DEFAULT false,
  is_closed_lost BOOLEAN DEFAULT false,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'revenue_operations',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- tickets
-- Support tickets. Written by support/helpdesk connectors.
CREATE TABLE tickets (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  ticket_number TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  ticket_status TEXT NOT NULL DEFAULT 'open',
  priority TEXT NOT NULL DEFAULT 'normal',
  ticket_type TEXT,
  assigned_to TEXT REFERENCES users(spine_network_id),
  requested_by TEXT REFERENCES contacts(spine_network_id),
  sla_policy_id TEXT,
  sla_due_date TIMESTAMPTZ,
  resolution_date TIMESTAMPTZ,
  satisfaction_score INTEGER,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'support',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- cases
-- Support cases. Written by support/helpdesk connectors.
CREATE TABLE cases (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  case_number TEXT NOT NULL,
  case_name TEXT NOT NULL,
  case_type TEXT NOT NULL,
  case_status TEXT NOT NULL DEFAULT 'open',
  priority TEXT NOT NULL DEFAULT 'normal',
  assigned_to TEXT REFERENCES users(spine_network_id),
  related_ticket_id TEXT REFERENCES tickets(spine_network_id),
  case_origin TEXT,
  case_resolution TEXT,
  resolved_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'support',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- sla_policies
-- SLA policies. Written by support/helpdesk connectors.
CREATE TABLE sla_policies (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  policy_name TEXT NOT NULL,
  policy_type TEXT NOT NULL,
  response_time_hours INTEGER,
  resolution_time_hours INTEGER,
  business_hours_only BOOLEAN DEFAULT true,
  applies_to_ticket_types TEXT[],
  is_active BOOLEAN NOT NULL DEFAULT true,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'support',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- escalations
-- Support escalations. Written by support/helpdesk connectors.
CREATE TABLE escalations (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  ticket_id TEXT NOT NULL REFERENCES tickets(spine_network_id),
  escalation_level INTEGER NOT NULL,
  escalated_to TEXT REFERENCES users(spine_network_id),
  escalation_reason TEXT,
  escalated_at TIMESTAMPTZ,
  acknowledged_at TIMESTAMPTZ,
  resolution_target TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'support',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- csat_responses
-- Customer satisfaction responses. Written by support/helpdesk connectors.
CREATE TABLE csat_responses (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  ticket_id TEXT REFERENCES tickets(spine_network_id),
  contact_id TEXT REFERENCES contacts(spine_network_id),
  rating INTEGER NOT NULL,
  feedback TEXT,
  survey_type TEXT,
  sent_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'support',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- knowledge_articles
-- Knowledge base articles. Written by support/helpdesk connectors.
CREATE TABLE knowledge_articles (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  article_title TEXT NOT NULL,
  article_content TEXT,
  article_category TEXT,
  article_status TEXT NOT NULL DEFAULT 'draft',
  author_id TEXT REFERENCES users(spine_network_id),
  published_at TIMESTAMPTZ,
  last_reviewed_at TIMESTAMPTZ,
  view_count INTEGER DEFAULT 0,
  helpful_count INTEGER DEFAULT 0,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'support',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- payments
-- Financial payments. Written by finance/billing connectors.
CREATE TABLE payments (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  invoice_id TEXT REFERENCES invoices(spine_network_id),
  payment_number TEXT NOT NULL,
  payment_amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_date DATE,
  payment_method TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_reference TEXT,
  transaction_id TEXT,
  settlement_date DATE,
  fee_amount NUMERIC(18,2),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'billing',
  business_domain TEXT NOT NULL DEFAULT 'finance'
);

-- subscriptions
-- Product subscriptions. Written by finance/billing connectors.
CREATE TABLE subscriptions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  subscription_name TEXT NOT NULL,
  subscription_type TEXT NOT NULL,
  billing_cycle TEXT NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  start_date DATE NOT NULL,
  end_date DATE,
  renewal_date DATE,
  subscription_status TEXT NOT NULL DEFAULT 'active',
  cancellation_date DATE,
  plan_tier TEXT,
  quantity INTEGER DEFAULT 1,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'billing',
  business_domain TEXT NOT NULL DEFAULT 'finance'
);

-- expenses
-- Business expenses. Written by finance/billing connectors.
CREATE TABLE expenses (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  expense_name TEXT NOT NULL,
  expense_category TEXT NOT NULL,
  expense_amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  expense_date DATE,
  submitted_by TEXT REFERENCES users(spine_network_id),
  approved_by TEXT REFERENCES users(spine_network_id),
  approval_status TEXT NOT NULL DEFAULT 'pending',
  reimbursement_status TEXT,
  receipt_url TEXT,
  description TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'billing',
  business_domain TEXT NOT NULL DEFAULT 'finance'
);

-- budgets
-- Budget allocations. Written by finance/billing connectors.
CREATE TABLE budgets (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  budget_name TEXT NOT NULL,
  budget_type TEXT NOT NULL,
  budget_category TEXT,
  budget_amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  allocated_to TEXT REFERENCES users(spine_network_id),
  spent_amount NUMERIC(18,2),
  remaining_amount NUMERIC(18,2),
  budget_status TEXT NOT NULL DEFAULT 'active',
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'billing',
  business_domain TEXT NOT NULL DEFAULT 'finance'
);

-- vendors
-- Vendor/supplier records. Written by finance/billing connectors.
CREATE TABLE vendors (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  vendor_name TEXT NOT NULL,
  vendor_type TEXT NOT NULL,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  address TEXT,
  vendor_status TEXT NOT NULL DEFAULT 'active',
  payment_terms TEXT,
  tax_id TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'billing',
  business_domain TEXT NOT NULL DEFAULT 'finance'
);

-- cashflow_snapshots
-- Cashflow snapshots. Written by finance/billing connectors.
CREATE TABLE cashflow_snapshots (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  snapshot_date DATE NOT NULL,
  opening_balance NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  cash_inflows NUMERIC(18,2),
  cash_outflows NUMERIC(18,2),
  closing_balance NUMERIC(18,2),
  period_type TEXT NOT NULL,
  snapshot_type TEXT NOT NULL,
  created_by TEXT REFERENCES users(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'billing',
  business_domain TEXT NOT NULL DEFAULT 'finance'
);

-- employees
-- Employee records. Written by HRIS connectors.
CREATE TABLE employees (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  employee_number TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  title TEXT,
  department TEXT,
  employment_type TEXT NOT NULL,
  employment_status TEXT NOT NULL DEFAULT 'active',
  hire_date DATE NOT NULL,
  termination_date DATE,
  manager_id TEXT REFERENCES employees(spine_network_id),
  location TEXT,
  cost_center TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'hris',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- positions
-- Job positions. Written by HRIS connectors.
CREATE TABLE positions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  position_title TEXT NOT NULL,
  position_level TEXT,
  position_department TEXT,
  reporting_manager_id TEXT REFERENCES employees(spine_network_id),
  min_salary NUMERIC(18,2),
  max_salary NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  is_active BOOLEAN NOT NULL DEFAULT true,
  effective_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'hris',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- onboarding_plans
-- Employee onboarding plans. Written by HRIS connectors.
CREATE TABLE onboarding_plans (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  plan_name TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(spine_network_id),
  plan_start_date DATE NOT NULL,
  plan_end_date DATE,
  plan_status TEXT NOT NULL DEFAULT 'pending',
  completion_percentage INTEGER DEFAULT 0,
  assigned_buddy_id TEXT REFERENCES employees(spine_network_id),
  assigned_manager_id TEXT REFERENCES employees(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'hris',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- performance_cycles
-- Performance review cycles. Written by HRIS connectors.
CREATE TABLE performance_cycles (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  cycle_name TEXT NOT NULL,
  cycle_type TEXT NOT NULL,
  cycle_start_date DATE NOT NULL,
  cycle_end_date DATE NOT NULL,
  cycle_status TEXT NOT NULL DEFAULT 'planning',
  participants JSONB NOT NULL DEFAULT '[]',
  created_by TEXT REFERENCES users(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'hris',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- leave_records
-- Employee leave records. Written by HRIS connectors.
CREATE TABLE leave_records (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  employee_id TEXT NOT NULL REFERENCES employees(spine_network_id),
  leave_type TEXT NOT NULL,
  leave_status TEXT NOT NULL DEFAULT 'pending',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days NUMERIC(4,1),
  requested_date DATE,
  approved_by TEXT REFERENCES users(spine_network_id),
  approved_date DATE,
  rejection_reason TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'hris',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- compensation_records
-- Employee compensation records. Written by HRIS connectors.
CREATE TABLE compensation_records (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  employee_id TEXT NOT NULL REFERENCES employees(spine_network_id),
  compensation_type TEXT NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  effective_date DATE NOT NULL,
  end_date DATE,
  frequency TEXT,
  performance_bonus NUMERIC(18,2),
  equity_grant TEXT,
  equity_vest_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'hris',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- job_requisitions
-- Job requisitions. Written by recruiting/ATS connectors.
CREATE TABLE job_requisitions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  requisition_number TEXT NOT NULL,
  position_title TEXT NOT NULL,
  department TEXT,
  requisition_status TEXT NOT NULL DEFAULT 'open',
  hiring_manager_id TEXT REFERENCES employees(spine_network_id),
  positions_to_fill INTEGER DEFAULT 1,
  salary_range_min NUMERIC(18,2),
  salary_range_max NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  posted_date DATE,
  target_start_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'recruiting',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- candidates
-- Job candidates. Written by recruiting/ATS connectors.
CREATE TABLE candidates (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  candidate_name TEXT NOT NULL,
  candidate_email TEXT,
  candidate_phone TEXT,
  candidate_source TEXT,
  requisition_id TEXT REFERENCES job_requisitions(spine_network_id),
  candidate_status TEXT NOT NULL DEFAULT 'applied',
  applied_date DATE,
  resume_url TEXT,
  linkedin_url TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'recruiting',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- interviews
-- Candidate interviews. Written by recruiting/ATS connectors.
CREATE TABLE interviews (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  candidate_id TEXT NOT NULL REFERENCES candidates(spine_network_id),
  requisition_id TEXT REFERENCES job_requisitions(spine_network_id),
  interview_type TEXT NOT NULL,
  interview_date TIMESTAMPTZ NOT NULL,
  interviewer_id TEXT REFERENCES users(spine_network_id),
  interview_status TEXT NOT NULL DEFAULT 'scheduled',
  interview_notes TEXT,
  rating NUMERIC(4,3),
  feedback TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'recruiting',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- offers
-- Job offers. Written by recruiting/ATS connectors.
CREATE TABLE offers (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  candidate_id TEXT NOT NULL REFERENCES candidates(spine_network_id),
  requisition_id TEXT REFERENCES job_requisitions(spine_network_id),
  offer_amount NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  offer_status TEXT NOT NULL DEFAULT 'pending',
  offer_date DATE,
  acceptance_date DATE,
  declined_date DATE,
  start_date DATE,
  offer_details JSONB DEFAULT '{}',
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'recruiting',
  business_domain TEXT NOT NULL DEFAULT 'people'
);

-- product_events
-- Product analytics events. Written by product analytics connectors.
CREATE TABLE product_events (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  event_name TEXT NOT NULL,
  event_timestamp TIMESTAMPTZ NOT NULL,
  user_id TEXT,
  session_id TEXT,
  event_properties JSONB NOT NULL DEFAULT '{}',
  platform TEXT,
  device_type TEXT,
  browser TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'product_analytics',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- feature_adoptions
-- Feature adoption tracking. Written by product analytics connectors.
CREATE TABLE feature_adoptions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  feature_name TEXT NOT NULL,
  feature_category TEXT,
  adoption_tier TEXT,
  user_count INTEGER DEFAULT 0,
  first_used_at TIMESTAMPTZ,
  last_used_at TIMESTAMPTZ,
  adoption_rate NUMERIC(4,3),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'product_analytics',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- user_sessions
-- User session tracking. Written by product analytics connectors.
CREATE TABLE user_sessions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  user_id TEXT,
  session_id TEXT NOT NULL,
  session_start TIMESTAMPTZ NOT NULL,
  session_end TIMESTAMPTZ,
  session_duration_seconds INTEGER,
  page_views INTEGER DEFAULT 0,
  events_triggered INTEGER DEFAULT 0,
  platform TEXT,
  device_type TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'product_analytics',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- cohorts
-- User cohorts. Written by product analytics connectors.
CREATE TABLE cohorts (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  cohort_name TEXT NOT NULL,
  cohort_type TEXT NOT NULL,
  cohort_criteria JSONB NOT NULL DEFAULT '{}',
  cohort_size INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  effective_date DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'product_analytics',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- initiatives
-- Product initiatives. Written by project/issue tracking connectors.
CREATE TABLE initiatives (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  initiative_name TEXT NOT NULL,
  initiative_description TEXT,
  initiative_status TEXT NOT NULL DEFAULT 'planning',
  priority TEXT NOT NULL DEFAULT 'medium',
  owner_id TEXT REFERENCES users(spine_network_id),
  target_date DATE,
  strategic_goal TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'project_tracking',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- features
-- Product features. Written by project/issue tracking connectors.
CREATE TABLE features (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  feature_name TEXT NOT NULL,
  feature_description TEXT,
  initiative_id TEXT REFERENCES initiatives(spine_network_id),
  feature_status TEXT NOT NULL DEFAULT 'backlog',
  priority TEXT NOT NULL DEFAULT 'medium',
  assigned_to TEXT REFERENCES users(spine_network_id),
  estimated_effort TEXT,
  release_version TEXT,
  release_date DATE,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'project_tracking',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- bugs
-- Bug reports. Written by project/issue tracking connectors.
CREATE TABLE bugs (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  bug_title TEXT NOT NULL,
  bug_description TEXT,
  severity TEXT NOT NULL DEFAULT 'normal',
  bug_status TEXT NOT NULL DEFAULT 'open',
  priority TEXT NOT NULL DEFAULT 'medium',
  assigned_to TEXT REFERENCES users(spine_network_id),
  feature_id TEXT REFERENCES features(spine_network_id),
  reported_by TEXT REFERENCES users(spine_network_id),
  environment TEXT,
  steps_to_reproduce TEXT,
  expected_behavior TEXT,
  actual_behavior TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'project_tracking',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- sprints
-- Development sprints. Written by project/issue tracking connectors.
CREATE TABLE sprints (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  sprint_name TEXT NOT NULL,
  sprint_goal TEXT,
  sprint_status TEXT NOT NULL DEFAULT 'planning',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  velocity INTEGER,
  assigned_to TEXT REFERENCES users(spine_network_id),
  initiative_id TEXT REFERENCES initiatives(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'project_tracking',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- milestones
-- Project milestones. Written by project/issue tracking connectors.
CREATE TABLE milestones (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  milestone_name TEXT NOT NULL,
  milestone_description TEXT,
  initiative_id TEXT REFERENCES initiatives(spine_network_id),
  target_date DATE NOT NULL,
  actual_date DATE,
  milestone_status TEXT NOT NULL DEFAULT 'pending',
  completed BOOLEAN DEFAULT false,
  assigned_to TEXT REFERENCES users(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'project_tracking',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- roadmap_items
-- Roadmap items. Written by project/issue tracking connectors.
CREATE TABLE roadmap_items (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  item_name TEXT NOT NULL,
  item_description TEXT,
  item_type TEXT NOT NULL,
  quarter TEXT NOT NULL,
  planned_date DATE,
  status TEXT NOT NULL DEFAULT 'planned',
  priority TEXT NOT NULL DEFAULT 'medium',
  assigned_to TEXT REFERENCES users(spine_network_id),
  initiative_id TEXT REFERENCES initiatives(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'project_tracking',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- repositories
-- Code repositories. Written by DevOps/CI-CD connectors.
CREATE TABLE repositories (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  repository_name TEXT NOT NULL,
  repository_url TEXT NOT NULL,
  repository_type TEXT NOT NULL,
  default_branch TEXT,
  visibility TEXT NOT NULL,
  language TEXT,
  description TEXT,
  stars_count INTEGER DEFAULT 0,
  forks_count INTEGER DEFAULT 0,
  last_commit_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'devops',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- commits
-- Code commits. Written by DevOps/CI-CD connectors.
CREATE TABLE commits (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  repository_id TEXT NOT NULL REFERENCES repositories(spine_network_id),
  commit_hash TEXT NOT NULL,
  commit_message TEXT NOT NULL,
  author_id TEXT REFERENCES users(spine_network_id),
  author_name TEXT,
  committed_at TIMESTAMPTZ NOT NULL,
  branch TEXT,
  files_changed INTEGER,
  additions INTEGER,
  deletions INTEGER,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'devops',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- pull_requests
-- Pull requests. Written by DevOps/CI-CD connectors.
CREATE TABLE pull_requests (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  repository_id TEXT NOT NULL REFERENCES repositories(spine_network_id),
  pr_number INTEGER NOT NULL,
  pr_title TEXT NOT NULL,
  pr_description TEXT,
  author_id TEXT REFERENCES users(spine_network_id),
  source_branch TEXT NOT NULL,
  target_branch TEXT NOT NULL,
  pr_status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  merged_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  reviewers JSONB DEFAULT '[]',
  additions INTEGER,
  deletions INTEGER,
  changed_files INTEGER,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'devops',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- builds
-- CI/CD builds. Written by DevOps/CI-CD connectors.
CREATE TABLE builds (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  repository_id TEXT REFERENCES repositories(spine_network_id),
  pull_request_id TEXT REFERENCES pull_requests(spine_network_id),
  commit_hash TEXT,
  build_number TEXT NOT NULL,
  build_status TEXT NOT NULL DEFAULT 'pending',
  build_type TEXT NOT NULL,
  branch TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  build_url TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'devops',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- deployments
-- Deployments. Written by DevOps/CI-CD connectors.
CREATE TABLE deployments (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  deployment_name TEXT NOT NULL,
  environment TEXT NOT NULL,
  deployment_status TEXT NOT NULL DEFAULT 'pending',
  deployed_by TEXT REFERENCES users(spine_network_id),
  repository_id TEXT REFERENCES repositories(spine_network_id),
  commit_hash TEXT,
  build_id TEXT,
  deployed_at TIMESTAMPTZ,
  rollback_of_id TEXT REFERENCES deployments(spine_network_id),
  deployment_url TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'devops',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- releases
-- Software releases. Written by DevOps/CI-CD connectors.
CREATE TABLE releases (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  release_version TEXT NOT NULL,
  release_name TEXT,
  release_description TEXT,
  repository_id TEXT REFERENCES repositories(spine_network_id),
  release_date DATE NOT NULL,
  release_status TEXT NOT NULL DEFAULT 'draft',
  release_type TEXT NOT NULL,
  git_tag TEXT,
  changelog TEXT,
  created_by TEXT REFERENCES users(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'devops',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- incidents
-- Operational incidents. Written by observability/monitoring connectors.
CREATE TABLE incidents (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  incident_title TEXT NOT NULL,
  incident_description TEXT,
  incident_severity TEXT NOT NULL,
  incident_status TEXT NOT NULL DEFAULT 'open',
  incident_type TEXT NOT NULL,
  affected_service TEXT,
  detected_at TIMESTAMPTZ NOT NULL,
  acknowledged_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  duration_minutes INTEGER,
  assigned_to TEXT REFERENCES users(spine_network_id),
  postmortem_required BOOLEAN DEFAULT false,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'observability',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- alerts
-- Monitoring alerts. Written by observability/monitoring connectors.
CREATE TABLE alerts (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  alert_name TEXT NOT NULL,
  alert_type TEXT NOT NULL,
  alert_severity TEXT NOT NULL,
  alert_status TEXT NOT NULL DEFAULT 'firing',
  triggered_at TIMESTAMPTZ NOT NULL,
  resolved_at TIMESTAMPTZ,
  source TEXT,
  metric_name TEXT,
  threshold_value NUMERIC(18,2),
  actual_value NUMERIC(18,2),
  incident_id TEXT REFERENCES incidents(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'observability',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- slo_records
-- SLO records. Written by observability/monitoring connectors.
CREATE TABLE slo_records (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  slo_name TEXT NOT NULL,
  slo_type TEXT NOT NULL,
  slo_target NUMERIC(4,3) NOT NULL,
  slo_actual NUMERIC(4,3),
  measurement_period TEXT NOT NULL,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  error_budget_remaining NUMERIC(4,3),
  slo_status TEXT NOT NULL,
  service_name TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'observability',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- post_mortems
-- Post-mortem documents. Written by observability/monitoring connectors.
CREATE TABLE post_mortems (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  incident_id TEXT REFERENCES incidents(spine_network_id),
  post_mortem_title TEXT NOT NULL,
  post_mortem_summary TEXT,
  timeline JSONB DEFAULT '{}',
  root_cause TEXT,
  contributing_factors JSONB DEFAULT '[]',
  resolution TEXT,
  action_items JSONB DEFAULT '[]',
  completed_at TIMESTAMPTZ,
  created_by TEXT REFERENCES users(spine_network_id),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'observability',
  business_domain TEXT NOT NULL DEFAULT 'product'
);

-- tasks
-- Actionable work items. Written by project management, CRM, and task connectors.
CREATE TABLE tasks (
  spine_network_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(account_id),
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  title TEXT NOT NULL,
  description TEXT,
  assignee_id TEXT REFERENCES users(spine_network_id),
  created_by TEXT REFERENCES users(spine_network_id),
  related_entity_id TEXT,
  related_entity_type TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  priority TEXT NOT NULL DEFAULT 'normal',
  due_date DATE,
  started_at TIMESTAMPTZ,
  due_at TIMESTAMPTZ,
  blocked_at TIMESTAMPTZ,
  blocker_reason TEXT,
  completed_at TIMESTAMPTZ,
  completed_reason TEXT,
  source_task_id TEXT,
  project_ref TEXT,
  sla_policy_ref TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  confidence NUMERIC(4,3) DEFAULT 1.0,
  approved_by TEXT REFERENCES users(spine_network_id),
  approval_id TEXT,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'project_management',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- activities
-- Log of every interaction — calls, emails, meetings, notes. Written by communication and CRM connectors.
CREATE TABLE activities (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  activity_type TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT,
  performed_by TEXT REFERENCES users(spine_network_id),
  related_entity_id TEXT,
  related_entity_type TEXT,
  participants TEXT[],
  duration_seconds INTEGER,
  occurred_at TIMESTAMPTZ NOT NULL,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'communication',
  business_domain TEXT NOT NULL DEFAULT 'revenue'
);

-- signals
-- Pipeline-generated events about entity state changes. Written by the pipeline worker.
CREATE TABLE signals (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  signal_type TEXT NOT NULL,
  subject_entity_id TEXT NOT NULL,
  subject_entity_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  confidence NUMERIC(4,3) NOT NULL DEFAULT 1.0,
  source TEXT NOT NULL,
  fired_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  consumed_by TEXT[],
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'pipeline',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'pipeline',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- invoices
-- Financial documents. Written by billing and ERP connectors.
CREATE TABLE invoices (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  external_account_id TEXT REFERENCES accounts(spine_network_id),
  invoice_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  amount NUMERIC(18,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  due_date DATE,
  paid_at TIMESTAMPTZ,
  line_items JSONB NOT NULL DEFAULT '[]',
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'billing',
  business_domain TEXT NOT NULL DEFAULT 'finance'
);

-- playbooks
-- Automation rules that fire on signals. Defined by tenant admins.
CREATE TABLE playbooks (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  name TEXT NOT NULL,
  trigger_signal TEXT NOT NULL,
  conditions JSONB NOT NULL DEFAULT '[]',
  actions JSONB NOT NULL DEFAULT '[]',
  is_active BOOLEAN NOT NULL DEFAULT true,
  run_count INTEGER NOT NULL DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'human',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- memory_items
-- The unified memory store — all four scopes in one table, partitioned by scope.
CREATE TABLE memory_items (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  scope TEXT NOT NULL,
  memory_type TEXT NOT NULL,
  subject_refs TEXT[] NOT NULL,
  content TEXT,
  content_jsonb JSONB,
  user_id TEXT REFERENCES users(spine_network_id),
  session_id TEXT,
  origin TEXT NOT NULL,
  confidence NUMERIC(4,3),
  retention_policy TEXT NOT NULL DEFAULT '30d',
  expires_at TIMESTAMPTZ,
  promotion_eligible BOOLEAN NOT NULL DEFAULT false,
  promotion_status TEXT NOT NULL DEFAULT 'none',
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- =====================================================
-- SCALE STAGE TABLES
-- =====================================================

-- teams
-- Sub-groups within a tenant. Enables team-scoped row filters and RBAC inheritance.
CREATE TABLE teams (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  name TEXT NOT NULL,
  team_type TEXT NOT NULL DEFAULT 'functional',
  lead_user_id TEXT REFERENCES users(spine_network_id),
  parent_team_id TEXT REFERENCES teams(spine_network_id),
  domain_focus TEXT[],
  lifecycle_stage TEXT NOT NULL DEFAULT 'scale',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'human',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'identity'
);

-- team_members
-- Junction — users to teams. A user can be on multiple teams.
CREATE TABLE team_members (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  team_id TEXT NOT NULL REFERENCES teams(spine_network_id),
  user_id TEXT NOT NULL REFERENCES users(spine_network_id),
  team_role TEXT NOT NULL DEFAULT 'member',
  lifecycle_stage TEXT NOT NULL DEFAULT 'scale',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'human',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'identity',
  UNIQUE(team_id, user_id)
);

-- approval_chains
-- Defines who must approve specific capability actions. Enforced by the Projection Engine.
CREATE TABLE approval_chains (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  capability TEXT NOT NULL,
  approver_role_id TEXT NOT NULL REFERENCES roles(spine_network_id),
  escalation_role_id TEXT REFERENCES roles(spine_network_id),
  escalation_after_hours INTEGER NOT NULL DEFAULT 24,
  is_active BOOLEAN NOT NULL DEFAULT true,
  lifecycle_stage TEXT NOT NULL DEFAULT 'scale',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'human',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'identity',
  UNIQUE(account_id, capability)
);

-- canvas_overrides
-- Tenant and user-level overrides of system canvas templates.
CREATE TABLE canvas_overrides (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  projection_key TEXT NOT NULL,
  template_level TEXT NOT NULL,
  user_id TEXT REFERENCES users(spine_network_id),
  overrides JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  lifecycle_stage TEXT NOT NULL DEFAULT 'scale',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'human',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- =====================================================
-- GOVERNANCE STAGE TABLES
-- =====================================================

-- audit_log
-- Immutable append-only log of every write to the Canonical DB.
CREATE TABLE audit_log (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  actor_id TEXT,
  action TEXT NOT NULL,
  target_entity_id TEXT NOT NULL,
  target_entity_type TEXT NOT NULL,
  before_version INTEGER,
  after_version INTEGER,
  diff JSONB,
  promotion_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  lifecycle_stage TEXT NOT NULL DEFAULT 'governance',
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'governance'
);

-- retention_policies
-- Data retention rules per entity type per tenant.
CREATE TABLE retention_policies (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  entity_type TEXT NOT NULL,
  business_domain TEXT NOT NULL,
  retention_days INTEGER NOT NULL,
  archive_after_days INTEGER,
  delete_after_days INTEGER,
  applies_to_scopes TEXT[] NOT NULL DEFAULT ARRAY['personal','organizational','agent'],
  lifecycle_stage TEXT NOT NULL DEFAULT 'governance',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'governance',
  UNIQUE(account_id, entity_type)
);

-- promotion_queue
-- The governed pathway from memory to canonical truth.
CREATE TABLE promotion_queue (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  memory_item_id TEXT NOT NULL REFERENCES memory_items(spine_network_id),
  memory_scope TEXT NOT NULL,
  memory_type TEXT NOT NULL,
  subject_refs TEXT[] NOT NULL,
  canonical_domain TEXT NOT NULL,
  canonical_entity_type TEXT NOT NULL,
  proposed_by TEXT NOT NULL,
  proposed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  confidence NUMERIC(4,3),
  origin TEXT NOT NULL,
  promotion_status TEXT NOT NULL DEFAULT 'proposed',
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  committed_at TIMESTAMPTZ,
  canonical_record_id TEXT,
  canonical_version INTEGER,
  lifecycle_stage TEXT NOT NULL DEFAULT 'governance',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'governance'
);

-- =====================================================
-- CONNECTOR EXTENSION SCHEMAS
-- =====================================================

-- connector_extensions
-- Sidecar for connector-specific fields without polluting canonical entities.
CREATE TABLE connector_extensions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  canonical_entity_id TEXT NOT NULL,
  canonical_entity_type TEXT NOT NULL,
  connector_installation_id TEXT NOT NULL REFERENCES connector_installations(spine_network_id),
  extension_data JSONB NOT NULL DEFAULT '{}',
  field_lineage JSONB NOT NULL DEFAULT '{}',
  source_path TEXT,
  canonical_semantic TEXT,
  observed_at TIMESTAMPTZ,
  confidence NUMERIC(4,3),
  sensitivity TEXT DEFAULT 'standard',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(connector_installation_id, canonical_entity_id)
);

-- connector_extension_schemas
-- Parsed manifest schemas per connector version for fast lookup at projection time.
CREATE TABLE connector_extension_schemas (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL DEFAULT 'platform',
  connector_id TEXT NOT NULL REFERENCES connector_catalog(spine_network_id),
  manifest_version TEXT NOT NULL,
  schema JSONB NOT NULL,
  field_mappings JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- connector_extension_registry
-- Tracks which connectors have active extensions for which canonical entity types.
CREATE TABLE connector_extension_registry (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  connector_installation_id TEXT NOT NULL REFERENCES connector_installations(spine_network_id),
  canonical_entity_type TEXT NOT NULL,
  has_extension BOOLEAN NOT NULL DEFAULT true,
  last_extended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(connector_installation_id, canonical_entity_type)
);

-- =====================================================
-- TRIAGE AGENT SCHEMA
-- =====================================================

-- triage_items
-- Every item the Triage Agent processes gets a row here.
CREATE TABLE triage_items (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  inbound_envelope_id TEXT NOT NULL,
  classification TEXT NOT NULL,
  confidence NUMERIC(4,3),
  routed_to TEXT,
  entity_resolution_candidates JSONB DEFAULT '[]',
  selected_relationship_edges JSONB DEFAULT '[]',
  classifier_version TEXT,
  rule_version TEXT,
  correlation_id TEXT,
  retry_disposition TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

-- triage_rules
-- Tenant-configurable classification rules. Overrides platform defaults per domain or source.
CREATE TABLE triage_rules (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  domain TEXT,
  source TEXT,
  conditions JSONB NOT NULL DEFAULT '{}',
  actions JSONB NOT NULL DEFAULT '{}',
  priority INTEGER DEFAULT 5,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by TEXT REFERENCES users(spine_network_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- TWIN & CO-WORKER SCHEMA
-- =====================================================

-- twin_sessions
-- One row per active or completed Twin session.
CREATE TABLE twin_sessions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  user_id TEXT NOT NULL REFERENCES users(spine_network_id),
  session_id TEXT NOT NULL,
  context_snapshot_version TEXT,
  retrieval_trace JSONB,
  graph_depth INTEGER,
  query_intent TEXT,
  context_budget INTEGER,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  interaction_count INTEGER DEFAULT 0
);

-- twin_proposals
-- Every action the Twin proposes. Proposals are immutable once created.
CREATE TABLE twin_proposals (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  twin_session_id TEXT NOT NULL REFERENCES twin_sessions(spine_network_id),
  proposal_type TEXT NOT NULL,
  target_entity_id TEXT,
  target_entity_type TEXT,
  field_target TEXT,
  action_target TEXT,
  evidence_citations JSONB DEFAULT '[]',
  freshness JSONB,
  conflict_flags JSONB DEFAULT '[]',
  proposal_content JSONB NOT NULL,
  approval_required BOOLEAN NOT NULL DEFAULT true,
  user_response TEXT,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- coworker_jobs
-- One row per approved proposal that enters execution.
CREATE TABLE coworker_jobs (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  twin_proposal_id TEXT NOT NULL REFERENCES twin_proposals(spine_network_id),
  execution_status TEXT NOT NULL DEFAULT 'pending',
  execution_steps JSONB NOT NULL DEFAULT '[]',
  current_step INTEGER DEFAULT 0,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  execution_trace JSONB DEFAULT '{}',
  error_details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- ADAPTIVE WORKBENCH TUNER SCHEMA
-- =====================================================

-- workbench_signals
-- Raw behaviour events from the frontend. Append-only.
CREATE TABLE workbench_signals (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  user_id TEXT NOT NULL REFERENCES users(spine_network_id),
  session_id TEXT NOT NULL,
  signal_type TEXT NOT NULL,
  projection_key TEXT NOT NULL,
  block_id TEXT,
  column_id TEXT,
  entity_type TEXT,
  payload JSONB NOT NULL DEFAULT '{}',
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  lifecycle_stage TEXT NOT NULL DEFAULT 'operation',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- tuner_proposals
-- Aggregated tuning proposals generated by the Tuner from workbench_signals.
CREATE TABLE tuner_proposals (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  user_id TEXT REFERENCES users(spine_network_id),
  projection_key TEXT NOT NULL,
  template_level TEXT NOT NULL,
  proposal_type TEXT NOT NULL,
  target_block_id TEXT,
  target_column_id TEXT,
  proposed_change JSONB NOT NULL,
  signal_count INTEGER NOT NULL DEFAULT 1,
  confidence NUMERIC(4,3) NOT NULL,
  auto_approve BOOLEAN NOT NULL DEFAULT false,
  promotion_status TEXT NOT NULL DEFAULT 'none',
  promotion_queue_id TEXT,
  lifecycle_stage TEXT NOT NULL DEFAULT 'scale',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  version INTEGER NOT NULL DEFAULT 1,
  origin TEXT NOT NULL DEFAULT 'system',
  promotion_id TEXT,
  app_category TEXT NOT NULL DEFAULT 'platform',
  business_domain TEXT NOT NULL DEFAULT 'operations'
);

-- =====================================================
-- RUNTIME SCHEMAS
-- =====================================================

-- entity_relationships
-- Typed edges between spine_ids for graph navigation.
CREATE TABLE entity_relationships (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  from_entity_id TEXT NOT NULL,
  from_entity_type TEXT NOT NULL,
  to_entity_id TEXT NOT NULL,
  to_entity_type TEXT NOT NULL,
  relationship_type TEXT NOT NULL,
  relationship_strength NUMERIC(4,3),
  relationship_metadata JSONB DEFAULT '{}',
  valid_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(from_entity_id, to_entity_id, relationship_type)
);

-- kpi_definitions
-- KPI metric definitions per tenant.
CREATE TABLE kpi_definitions (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  kpi_slug TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  grain_entity_type TEXT NOT NULL,
  numerator_spec JSONB NOT NULL,
  denominator_spec JSONB,
  default_window JSONB DEFAULT '{}',
  currency_policy_ref TEXT,
  calculation_logic TEXT,
  created_by TEXT REFERENCES users(spine_network_id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(account_id, kpi_slug)
);

-- kpi_observations
-- Observed KPI values over time.
CREATE TABLE kpi_observations (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  kpi_definition_id TEXT NOT NULL REFERENCES kpi_definitions(spine_network_id),
  grain_entity_id TEXT NOT NULL,
  grain_entity_type TEXT NOT NULL,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  observed_value NUMERIC(18,4) NOT NULL,
  currency_code TEXT,
  freshness_floor_exceeded BOOLEAN DEFAULT false,
  field_status TEXT DEFAULT 'sufficient',
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(kpi_definition_id, grain_entity_id, period_start, period_end)
);

-- kpi_bindings
-- KPI to role/domain bindings.
CREATE TABLE kpi_bindings (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  kpi_definition_id TEXT NOT NULL REFERENCES kpi_definitions(spine_network_id),
  role_id TEXT REFERENCES roles(spine_network_id),
  business_domain TEXT NOT NULL,
  filters JSONB DEFAULT '{}',
  display_order INTEGER DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- evidence_objects
-- Evidence supporting KPI calculations and Twin decisions.
CREATE TABLE evidence_objects (
  spine_network_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES tenants(account_id),
  evidence_type TEXT NOT NULL,
  subject_entity_id TEXT,
  subject_entity_type TEXT,
  evidence_content JSONB NOT NULL,
  source_system TEXT,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  confidence NUMERIC(4,3),
  model_version TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Formation Stage Indexes
CREATE INDEX idx_tenants_account_id ON tenants(account_id);
CREATE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_users_account_id ON users(account_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_roles_account_id ON roles(account_id);
CREATE INDEX idx_roles_slug ON roles(slug);
CREATE INDEX idx_connector_catalog_slug ON connector_catalog(slug);
CREATE INDEX idx_connector_catalog_app_category ON connector_catalog(app_category);
CREATE INDEX idx_connector_installations_account_id ON connector_installations(account_id);
CREATE INDEX idx_connector_installations_connector_id ON connector_installations(connector_id);

-- Activation Stage Indexes
CREATE INDEX idx_accounts_account_id ON accounts(account_id);
CREATE INDEX idx_accounts_owner_id ON accounts(owner_id);
CREATE INDEX idx_accounts_name ON accounts(name);
CREATE INDEX idx_contacts_account_id ON contacts(account_id);
CREATE INDEX idx_contacts_external_account_id ON contacts(external_account_id);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_leads_account_id ON leads(account_id);
CREATE INDEX idx_leads_external_account_id ON leads(external_account_id);
CREATE INDEX idx_leads_contact_id ON leads(contact_id);
CREATE INDEX idx_leads_status ON leads(lead_status);
CREATE INDEX idx_opportunities_account_id ON opportunities(account_id);
CREATE INDEX idx_opportunities_external_account_id ON opportunities(external_account_id);
CREATE INDEX idx_opportunities_contact_id ON opportunities(contact_id);
CREATE INDEX idx_opportunities_owner_id ON opportunities(owner_id);
CREATE INDEX idx_opportunities_stage ON opportunities(opportunity_stage);
CREATE INDEX idx_deals_account_id ON deals(account_id);
CREATE INDEX idx_deals_external_account_id ON deals(external_account_id);
CREATE INDEX idx_deals_primary_contact_id ON deals(primary_contact_id);
CREATE INDEX idx_deals_owner_id ON deals(owner_id);
CREATE INDEX idx_deals_stage ON deals(stage);
CREATE INDEX idx_deals_close_date ON deals(close_date);
CREATE INDEX idx_quotes_account_id ON quotes(account_id);
CREATE INDEX idx_quotes_deal_id ON quotes(deal_id);
CREATE INDEX idx_quotes_opportunity_id ON quotes(opportunity_id);
CREATE INDEX idx_quotes_status ON quotes(quote_status);
CREATE INDEX idx_sales_activities_account_id ON sales_activities(account_id);
CREATE INDEX idx_sales_activities_performed_by ON sales_activities(performed_by);
CREATE INDEX idx_sales_activities_related_account ON sales_activities(related_account_id);
CREATE INDEX idx_sales_activities_related_deal ON sales_activities(related_deal_id);
CREATE INDEX idx_sales_activities_activity_date ON sales_activities(activity_date);

-- Operation Stage Indexes
CREATE INDEX idx_campaigns_account_id ON campaigns(account_id);
CREATE INDEX idx_campaigns_owner_id ON campaigns(owner_id);
CREATE INDEX idx_campaigns_status ON campaigns(campaign_status);
CREATE INDEX idx_campaigns_type ON campaigns(campaign_type);
CREATE INDEX idx_campaign_members_account_id ON campaign_members(account_id);
CREATE INDEX idx_campaign_members_campaign_id ON campaign_members(campaign_id);
CREATE INDEX idx_campaign_members_contact_id ON campaign_members(contact_id);
CREATE INDEX idx_campaign_members_lead_id ON campaign_members(lead_id);
CREATE INDEX idx_content_assets_account_id ON content_assets(account_id);
CREATE INDEX idx_content_assets_campaign_id ON content_assets(campaign_id);
CREATE INDEX idx_content_assets_type ON content_assets(asset_type);
CREATE INDEX idx_attribution_events_account_id ON attribution_events(account_id);
CREATE INDEX idx_attribution_events_contact_id ON attribution_events(contact_id);
CREATE INDEX idx_attribution_events_lead_id ON attribution_events(lead_id);
CREATE INDEX idx_attribution_events_campaign_id ON attribution_events(campaign_id);
CREATE INDEX idx_attribution_events_timestamp ON attribution_events(event_timestamp);
CREATE INDEX idx_audience_segments_account_id ON audience_segments(account_id);
CREATE INDEX idx_audience_segments_is_active ON audience_segments(is_active) WHERE is_active = true;
CREATE INDEX idx_forecast_snapshots_account_id ON forecast_snapshots(account_id);
CREATE INDEX idx_forecast_snapshots_date ON forecast_snapshots(forecast_date);
CREATE INDEX idx_forecast_snapshots_type ON forecast_snapshots(forecast_type);
CREATE INDEX idx_routing_rules_account_id ON routing_rules(account_id);
CREATE INDEX idx_routing_rules_type ON routing_rules(rule_type);
CREATE INDEX idx_routing_rules_is_active ON routing_rules(is_active) WHERE is_active = true;
CREATE INDEX idx_territories_account_id ON territories(account_id);
CREATE INDEX idx_territories_assigned_to ON territories(assigned_to);
CREATE INDEX idx_territories_region ON territories(region);
CREATE INDEX idx_quota_plans_account_id ON quota_plans(account_id);
CREATE INDEX idx_quota_plans_assigned_to ON quota_plans(assigned_to);
CREATE INDEX idx_quota_plans_period ON quota_plans(period_start, period_end);
CREATE INDEX idx_pipeline_stages_account_id ON pipeline_stages(account_id);
CREATE INDEX idx_pipeline_stages_order ON pipeline_stages(stage_order);
CREATE INDEX idx_tickets_account_id ON tickets(account_id);
CREATE INDEX idx_tickets_external_account_id ON tickets(external_account_id);
CREATE INDEX idx_tickets_assigned_to ON tickets(assigned_to);
CREATE INDEX idx_tickets_requested_by ON tickets(requested_by);
CREATE INDEX idx_tickets_status ON tickets(ticket_status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_cases_account_id ON cases(account_id);
CREATE INDEX idx_cases_assigned_to ON cases(assigned_to);
CREATE INDEX idx_cases_related_ticket ON cases(related_ticket_id);
CREATE INDEX idx_cases_status ON cases(case_status);
CREATE INDEX idx_sla_policies_account_id ON sla_policies(account_id);
CREATE INDEX idx_sla_policies_is_active ON sla_policies(is_active) WHERE is_active = true;
CREATE INDEX idx_escalations_account_id ON escalations(account_id);
CREATE INDEX idx_escalations_ticket_id ON escalations(ticket_id);
CREATE INDEX idx_escalations_escalated_to ON escalations(escalated_to);
CREATE INDEX idx_escalations_level ON escalations(escalation_level);
CREATE INDEX idx_csat_responses_account_id ON csat_responses(account_id);
CREATE INDEX idx_csat_responses_ticket_id ON csat_responses(ticket_id);
CREATE INDEX idx_csat_responses_contact_id ON csat_responses(contact_id);
CREATE INDEX idx_knowledge_articles_account_id ON knowledge_articles(account_id);
CREATE INDEX idx_knowledge_articles_author_id ON knowledge_articles(author_id);
CREATE INDEX idx_knowledge_articles_category ON knowledge_articles(article_category);
CREATE INDEX idx_knowledge_articles_status ON knowledge_articles(article_status);
CREATE INDEX idx_payments_account_id ON payments(account_id);
CREATE INDEX idx_payments_external_account_id ON payments(external_account_id);
CREATE INDEX idx_payments_invoice_id ON payments(invoice_id);
CREATE INDEX idx_payments_status ON payments(payment_status);
CREATE INDEX idx_payments_date ON payments(payment_date);
CREATE INDEX idx_subscriptions_account_id ON subscriptions(account_id);
CREATE INDEX idx_subscriptions_external_account_id ON subscriptions(external_account_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(subscription_status);
CREATE INDEX idx_subscriptions_type ON subscriptions(subscription_type);
CREATE INDEX idx_subscriptions_renewal ON subscriptions(renewal_date);
CREATE INDEX idx_expenses_account_id ON expenses(account_id);
CREATE INDEX idx_expenses_submitted_by ON expenses(submitted_by);
CREATE INDEX idx_expenses_approved_by ON expenses(approved_by);
CREATE INDEX idx_expenses_status ON expenses(approval_status);
CREATE INDEX idx_expenses_category ON expenses(expense_category);
CREATE INDEX idx_expenses_date ON expenses(expense_date);
CREATE INDEX idx_budgets_account_id ON budgets(account_id);
CREATE INDEX idx_budgets_allocated_to ON budgets(allocated_to);
CREATE INDEX idx_budgets_period ON budgets(period_start, period_end);
CREATE INDEX idx_budgets_status ON budgets(budget_status);
CREATE INDEX idx_budgets_category ON budgets(budget_category);
CREATE INDEX idx_vendors_account_id ON vendors(account_id);
CREATE INDEX idx_vendors_type ON vendors(vendor_type);
CREATE INDEX idx_vendors_status ON vendors(vendor_status);
CREATE INDEX idx_cashflow_snapshots_account_id ON cashflow_snapshots(account_id);
CREATE INDEX idx_cashflow_snapshots_date ON cashflow_snapshots(snapshot_date);
CREATE INDEX idx_cashflow_snapshots_type ON cashflow_snapshots(snapshot_type);
CREATE INDEX idx_employees_account_id ON employees(account_id);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_department ON employees(department);
CREATE INDEX idx_employees_manager_id ON employees(manager_id);
CREATE INDEX idx_employees_status ON employees(employment_status);
CREATE INDEX idx_employees_hire_date ON employees(hire_date);
CREATE INDEX idx_positions_account_id ON positions(account_id);
CREATE INDEX idx_positions_department ON positions(position_department);
CREATE INDEX idx_positions_manager_id ON positions(reporting_manager_id);
CREATE INDEX idx_positions_is_active ON positions(is_active) WHERE is_active = true;
CREATE INDEX idx_onboarding_plans_account_id ON onboarding_plans(account_id);
CREATE INDEX idx_onboarding_plans_employee_id ON onboarding_plans(employee_id);
CREATE INDEX idx_onboarding_plans_status ON onboarding_plans(plan_status);
CREATE INDEX idx_performance_cycles_account_id ON performance_cycles(account_id);
CREATE INDEX idx_performance_cycles_status ON performance_cycles(cycle_status);
CREATE INDEX idx_performance_cycles_period ON performance_cycles(cycle_start, cycle_end);
CREATE INDEX idx_leave_records_account_id ON leave_records(account_id);
CREATE INDEX idx_leave_records_employee_id ON leave_records(employee_id);
CREATE INDEX idx_leave_records_status ON leave_records(leave_status);
CREATE INDEX idx_leave_records_type ON leave_records(leave_type);
CREATE INDEX idx_leave_records_dates ON leave_records(start_date, end_date);
CREATE INDEX idx_compensation_records_account_id ON compensation_records(account_id);
CREATE INDEX idx_compensation_records_employee_id ON compensation_records(employee_id);
CREATE INDEX idx_compensation_records_type ON compensation_records(compensation_type);
CREATE INDEX idx_compensation_records_effective_date ON compensation_records(effective_date);
CREATE INDEX idx_job_requisitions_account_id ON job_requisitions(account_id);
CREATE INDEX idx_job_requisitions_manager_id ON job_requisitions(hiring_manager_id);
CREATE INDEX idx_job_requisitions_status ON job_requisitions(requisition_status);
CREATE INDEX idx_job_requisitions_department ON job_requisitions(department);
CREATE INDEX idx_candidates_account_id ON candidates(account_id);
CREATE INDEX idx_candidates_requisition_id ON candidates(requisition_id);
CREATE INDEX idx_candidates_status ON candidates(candidate_status);
CREATE INDEX idx_candidates_email ON candidates(candidate_email);
CREATE INDEX idx_interviews_account_id ON interviews(account_id);
CREATE INDEX idx_interviews_candidate_id ON interviews(candidate_id);
CREATE INDEX idx_interviews_requisition_id ON interviews(requisition_id);
CREATE INDEX idx_interviews_interviewer_id ON interviews(interviewer_id);
CREATE INDEX idx_interviews_date ON interviews(interview_date);
CREATE INDEX idx_interviews_status ON interviews(interview_status);
CREATE INDEX idx_offers_account_id ON offers(account_id);
CREATE INDEX idx_offers_candidate_id ON offers(candidate_id);
CREATE INDEX idx_offers_requisition_id ON offers(requisition_id);
CREATE INDEX idx_offers_status ON offers(offer_status);
CREATE INDEX idx_offers_date ON offers(offer_date);
CREATE INDEX idx_product_events_account_id ON product_events(account_id);
CREATE INDEX idx_product_events_timestamp ON product_events(event_timestamp);
CREATE INDEX idx_product_events_user_id ON product_events(user_id);
CREATE INDEX idx_product_events_session_id ON product_events(session_id);
CREATE INDEX idx_product_events_name ON product_events(event_name);
CREATE INDEX idx_feature_adoptions_account_id ON feature_adoptions(account_id);
CREATE INDEX idx_feature_adoptions_category ON feature_adoptions(feature_category);
CREATE INDEX idx_feature_adoptions_tier ON feature_adoptions(adoption_tier);
CREATE INDEX idx_user_sessions_account_id ON user_sessions(account_id);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_session_id ON user_sessions(session_id);
CREATE INDEX idx_user_sessions_start ON user_sessions(session_start);
CREATE INDEX idx_cohorts_account_id ON cohorts(account_id);
CREATE INDEX idx_cohorts_type ON cohorts(cohort_type);
CREATE INDEX idx_cohorts_is_active ON cohorts(is_active) WHERE is_active = true;
CREATE INDEX idx_initiatives_account_id ON initiatives(account_id);
CREATE INDEX idx_initiatives_owner_id ON initiatives(owner_id);
CREATE INDEX idx_initiatives_status ON initiatives(initiative_status);
CREATE INDEX idx_initiatives_priority ON initiatives(priority);
CREATE INDEX idx_features_account_id ON features(account_id);
CREATE INDEX idx_features_initiative_id ON features(initiative_id);
CREATE INDEX idx_features_assigned_to ON features(assigned_to);
CREATE INDEX idx_features_status ON features(feature_status);
CREATE INDEX idx_features_priority ON features(priority);
CREATE INDEX idx_bugs_account_id ON bugs(account_id);
CREATE INDEX idxbugs_feature_id ON bugs(feature_id);
CREATE INDEX idx_bugs_assigned_to ON bugs(assigned_to);
CREATE INDEX idx_bugs_reported_by ON bugs(reported_by);
CREATE INDEX idx_bugs_status ON bugs(bug_status);
CREATE INDEX idx_bugs_severity ON bugs(severity);
CREATE INDEX idx_bugs_priority ON bugs(priority);
CREATE INDEX idx_sprints_account_id ON sprints(account_id);
CREATE INDEX idx_sprints_assigned_to ON sprints(assigned_to);
CREATE INDEX idx_sprints_initiative_id ON sprints(initiative_id);
CREATE INDEX idx_sprints_status ON sprints(sprint_status);
CREATE INDEX idx_sprints_dates ON sprints(start_date, end_date);
CREATE INDEX idx_milestones_account_id ON milestones(account_id);
CREATE INDEX idx_milestones_initiative_id ON milestones(initiative_id);
CREATE INDEX idx_milestones_assigned_to ON milestones(assigned_to);
CREATE INDEX idx_milestones_target_date ON milestones(target_date);
CREATE INDEX idx_milestones_status ON milestones(milestone_status);
CREATE INDEX idx_milestones_completed ON milestones(completed);
CREATE INDEX idx_roadmap_items_account_id ON roadmap_items(account_id);
CREATE INDEX idx_roadmap_items_initiative_id ON roadmap_items(initiative_id);
CREATE INDEX idx_roadmap_items_assigned_to ON roadmap_items(assigned_to);
CREATE INDEX idx_roadmap_items_quarter ON roadmap_items(quarter);
CREATE INDEX idx_roadmap_items_status ON roadmap_items(status);
CREATE INDEX idx_roadmap_items_priority ON roadmap_items(priority);
CREATE INDEX idx_repositories_account_id ON repositories(account_id);
CREATE INDEX idx_repositories_type ON repositories(repository_type);
CREATE INDEX idx_repositories_language ON repositories(language);
CREATE INDEX idx_commits_account_id ON commits(account_id);
CREATE INDEX idx_commits_repository_id ON commits(repository_id);
CREATE INDEX idx_commits_author_id ON commits(author_id);
CREATE INDEX idx_commits_committed_at ON commits(committed_at);
CREATE INDEX idx_commits_branch ON commits(branch);
CREATE INDEX idx_pull_requests_account_id ON pull_requests(account_id);
CREATE INDEX idx_pull_requests_repository_id ON pull_requests(repository_id);
CREATE INDEX idx_pull_requests_author_id ON pull_requests(author_id);
CREATE INDEX idx_pull_requests_status ON pull_requests(pr_status);
CREATE INDEX idx_pull_requests_created_at ON pull_requests(created_at);
CREATE INDEX idx_builds_account_id ON builds(account_id);
CREATE INDEX idx_builds_repository_id ON builds(repository_id);
CREATE INDEX idx_builds_pull_request_id ON builds(pull_request_id);
CREATE INDEX idx_builds_status ON builds(build_status);
CREATE INDEX idx_builds_started_at ON builds(started_at);
CREATE INDEX idx_deployments_account_id ON deployments(account_id);
CREATE INDEX idx_deployments_repository_id ON deployments(repository_id);
CREATE INDEX idx_deployments_environment ON deployments(environment);
CREATE INDEX idx_deployments_status ON deployments(deployment_status);
CREATE INDEX idx_deployments_deployed_at ON deployments(deployed_at);
CREATE INDEX idx_releases_account_id ON releases(account_id);
CREATE INDEX idx_releases_repository_id ON releases(repository_id);
CREATE INDEX idx_releases_version ON releases(release_version);
CREATE INDEX idx_releases_type ON releases(release_type);
CREATE INDEX idx_releases_date ON releases(release_date);
CREATE INDEX idx_incidents_account_id ON incidents(account_id);
CREATE INDEX idx_incidents_assigned_to ON incidents(assigned_to);
CREATE INDEX idx_incidents_status ON incidents(incident_status);
CREATE INDEX idx_incidents_severity ON incidents(incident_severity);
CREATE INDEX idx_incidents_type ON incidents(incident_type);
CREATE INDEX idx_incidents_detected_at ON incidents(detected_at);
CREATE INDEX idx_alerts_account_id ON alerts(account_id);
CREATE INDEX idx_alerts_incident_id ON alerts(incident_id);
CREATE INDEX idx_alerts_status ON alerts(alert_status);
CREATE INDEX idx_alerts_severity ON alerts(alert_severity);
CREATE INDEX idx_alerts_triggered_at ON alerts(triggered_at);
CREATE INDEX idx_slo_records_account_id ON slo_records(account_id);
CREATE INDEX idx_slo_records_service ON slo_records(service_name);
CREATE INDEX idx_slo_records_period ON slo_records(period_start, period_end);
CREATE INDEX idx_slo_records_status ON slo_records(slo_status);
CREATE INDEX idx_post_mortems_account_id ON post_mortems(account_id);
CREATE INDEX idx_post_mortems_incident_id ON post_mortems(incident_id);
CREATE INDEX idx_post_mortems_completed_at ON post_mortems(completed_at);
CREATE INDEX idx_tasks_account_id ON tasks(account_id);
CREATE INDEX idx_tasks_assignee_id ON tasks(assignee_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_activities_account_id ON activities(account_id);
CREATE INDEX idx_activities_performed_by ON activities(performed_by);
CREATE INDEX idx_activities_occurred_at ON activities(occurred_at);
CREATE INDEX idx_activities_type ON activities(activity_type);
CREATE INDEX idx_signals_account_id ON signals(account_id);
CREATE INDEX idx_signals_subject_entity ON signals(subject_entity_id, subject_entity_type);
CREATE INDEX idx_signals_fired_at ON signals(fired_at);
CREATE INDEX idx_invoices_account_id ON invoices(account_id);
CREATE INDEX idx_invoices_external_account_id ON invoices(external_account_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);
CREATE INDEX idx_playbooks_account_id ON playbooks(account_id);
CREATE INDEX idx_playbooks_trigger_signal ON playbooks(trigger_signal);
CREATE INDEX idx_playbooks_is_active ON playbooks(is_active) WHERE is_active = true;
CREATE INDEX idx_memory_items_account_id ON memory_items(account_id);
CREATE INDEX idx_memory_items_user_id ON memory_items(user_id);
CREATE INDEX idx_memory_items_scope ON memory_items(scope);
CREATE INDEX idx_memory_items_subject_refs ON memory_items USING GIN(subject_refs);
CREATE INDEX idx_memory_items_expires_at ON memory_items(expires_at) WHERE expires_at IS NOT NULL;

-- Scale Stage Indexes
CREATE INDEX idx_teams_account_id ON teams(account_id);
CREATE INDEX idx_teams_lead_user_id ON teams(lead_user_id);
CREATE INDEX idx_teams_parent_team_id ON teams(parent_team_id);
CREATE INDEX idx_team_members_account_id ON team_members(account_id);
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);
CREATE INDEX idx_approval_chains_account_id ON approval_chains(account_id);
CREATE INDEX idx_approval_chains_capability ON approval_chains(capability);
CREATE INDEX idx_approval_chains_approver_role_id ON approval_chains(approver_role_id);
CREATE INDEX idx_canvas_overrides_account_id ON canvas_overrides(account_id);
CREATE INDEX idx_canvas_overrides_projection_key ON canvas_overrides(projection_key);
CREATE INDEX idx_canvas_overrides_user_id ON canvas_overrides(user_id);

-- Governance Stage Indexes
CREATE INDEX idx_audit_log_account_id ON audit_log(account_id);
CREATE INDEX idx_audit_log_actor_id ON audit_log(actor_id);
CREATE INDEX idx_audit_log_target_entity ON audit_log(target_entity_id, target_entity_type);
CREATE INDEX idx_audit_log_occurred_at ON audit_log(occurred_at);
CREATE INDEX idx_retention_policies_account_id ON retention_policies(account_id);
CREATE INDEX idx_retention_policies_entity_type ON retention_policies(entity_type);
CREATE INDEX idx_promotion_queue_account_id ON promotion_queue(account_id);
CREATE INDEX idx_promotion_queue_memory_item_id ON promotion_queue(memory_item_id);
CREATE INDEX idx_promotion_queue_status ON promotion_queue(promotion_status);
CREATE INDEX idx_promotion_queue_canonical_entity ON promotion_queue(canonical_entity_type, canonical_record_id);

-- Connector Extension Indexes
CREATE INDEX idx_connector_extensions_account_id ON connector_extensions(account_id);
CREATE INDEX idx_connector_extensions_canonical_entity ON connector_extensions(canonical_entity_id, canonical_entity_type);
CREATE INDEX idx_connector_extensions_installation ON connector_extensions(connector_installation_id);
CREATE INDEX idx_connector_extension_schemas_connector_id ON connector_extension_schemas(connector_id);
CREATE INDEX idx_connector_extension_schemas_version ON connector_extension_schemas(manifest_version);
CREATE INDEX idx_connector_extension_registry_account_id ON connector_extension_registry(account_id);
CREATE INDEX idx_connector_extension_registry_installation ON connector_extension_registry(connector_installation_id);
CREATE INDEX idx_connector_extension_registry_entity_type ON connector_extension_registry(canonical_entity_type);

-- Triage Agent Indexes
CREATE INDEX idx_triage_items_account_id ON triage_items(account_id);
CREATE INDEX idx_triage_items_inbound_envelope ON triage_items(inbound_envelope_id);
CREATE INDEX idx_triage_items_classification ON triage_items(classification);
CREATE INDEX idx_triage_items_processed_at ON triage_items(processed_at);
CREATE INDEX idx_triage_rules_account_id ON triage_rules(account_id);
CREATE INDEX idx_triage_rules_domain ON triage_rules(domain);
CREATE INDEX idx_triage_rules_source ON triage_rules(source);
CREATE INDEX idx_triage_rules_is_active ON triage_rules(is_active) WHERE is_active = true;

-- Twin & Co-worker Indexes
CREATE INDEX idx_twin_sessions_account_id ON twin_sessions(account_id);
CREATE INDEX idx_twin_sessions_user_id ON twin_sessions(user_id);
CREATE INDEX idx_twin_sessions_session_id ON twin_sessions(session_id);
CREATE INDEX idx_twin_proposals_account_id ON twin_proposals(account_id);
CREATE INDEX idx_twin_proposals_session_id ON twin_proposals(twin_session_id);
CREATE INDEX idx_twin_proposals_target_entity ON twin_proposals(target_entity_id, target_entity_type);
CREATE INDEX idx_twin_proposals_approval_required ON twin_proposals(approval_required) WHERE approval_required = true;
CREATE INDEX idx_coworker_jobs_account_id ON coworker_jobs(account_id);
CREATE INDEX idx_coworker_jobs_proposal_id ON coworker_jobs(twin_proposal_id);
CREATE INDEX idx_coworker_jobs_status ON coworker_jobs(execution_status);

-- Tuner Indexes
CREATE INDEX idx_workbench_signals_account_id ON workbench_signals(account_id);
CREATE INDEX idx_workbench_signals_user_id ON workbench_signals(user_id);
CREATE INDEX idx_workbench_signals_session_id ON workbench_signals(session_id);
CREATE INDEX idx_workbench_signals_type ON workbench_signals(signal_type);
CREATE INDEX idx_workbench_signals_projection_key ON workbench_signals(projection_key);
CREATE INDEX idx_workbench_signals_occurred_at ON workbench_signals(occurred_at);
CREATE INDEX idx_tuner_proposals_account_id ON tuner_proposals(account_id);
CREATE INDEX idx_tuner_proposals_user_id ON tuner_proposals(user_id);
CREATE INDEX idx_tuner_proposals_projection_key ON tuner_proposals(projection_key);
CREATE INDEX idx_tuner_proposals_status ON tuner_proposals(promotion_status);
CREATE INDEX idx_tuner_proposals_auto_approve ON tuner_proposals(auto_approve) WHERE auto_approve = true;

-- Runtime Indexes
CREATE INDEX idx_entity_relationships_account_id ON entity_relationships(account_id);
CREATE INDEX idx_entity_relationships_from ON entity_relationships(from_entity_id, from_entity_type);
CREATE INDEX idx_entity_relationships_to ON entity_relationships(to_entity_id, to_entity_type);
CREATE INDEX idx_entity_relationships_type ON entity_relationships(relationship_type);
CREATE INDEX idx_kpi_definitions_account_id ON kpi_definitions(account_id);
CREATE INDEX idx_kpi_definitions_slug ON kpi_definitions(kpi_slug);
CREATE INDEX idx_kpi_definitions_grain_entity ON kpi_definitions(grain_entity_type);
CREATE INDEX idx_kpi_observations_definition_id ON kpi_observations(kpi_definition_id);
CREATE INDEX idx_kpi_observations_grain_entity ON kpi_observations(grain_entity_id, grain_entity_type);
CREATE INDEX idx_kpi_observations_period ON kpi_observations(period_start, period_end);
CREATE INDEX idx_kpi_bindings_account_id ON kpi_bindings(account_id);
CREATE INDEX idx_kpi_bindings_definition_id ON kpi_bindings(kpi_definition_id);
CREATE INDEX idx_kpi_bindings_role_id ON kpi_bindings(role_id);
CREATE INDEX idx_kpi_bindings_domain ON kpi_bindings(business_domain);
CREATE INDEX idx_evidence_objects_account_id ON evidence_objects(account_id);
CREATE INDEX idx_evidence_objects_type ON evidence_objects(evidence_type);
CREATE INDEX idx_evidence_objects_subject_entity ON evidence_objects(subject_entity_id, subject_entity_type);
CREATE INDEX idx_evidence_objects_observed_at ON evidence_objects(observed_at);
CREATE INDEX idx_evidence_objects_expires_at ON evidence_objects(expires_at) WHERE expires_at IS NOT NULL;

-- =====================================================
-- GOVERNANCE FIELD PATTERN NOTE
-- =====================================================
--
-- All tables in this schema follow the universal governance pattern:
--
-- REQUIRED GOVERNANCE FIELDS (for multi-tenant isolation and AI writes):
-- - tenant_id TEXT NOT NULL REFERENCES tenants(account_id)
-- - confidence NUMERIC(4,3) DEFAULT 1.0
-- - approved_by TEXT REFERENCES users(spine_network_id)
-- - approval_id TEXT
--
-- SPINE PROVENANCE FIELDS:
-- - spine_created_at TIMESTAMPTZ NOT NULL DEFAULT now()
-- - spine_updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
--
-- STANDARD OPERATIONAL FIELDS:
-- - spine_network_id TEXT PRIMARY KEY
-- - account_id TEXT NOT NULL REFERENCES tenants(account_id)
-- - lifecycle_stage TEXT NOT NULL
-- - created_at TIMESTAMPTZ NOT NULL DEFAULT now()
-- - updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
-- - version INTEGER NOT NULL DEFAULT 1
-- - origin TEXT NOT NULL
-- - promotion_id TEXT
-- - app_category TEXT NOT NULL
-- - business_domain TEXT NOT NULL
--
-- GOVERNANCE RULE:
-- - No write to these tables without tenant_id
-- - AI-originated writes MUST include confidence, approved_by, approval_id
-- - Human-originated writes may omit confidence/approval fields
-- - All writes are logged in audit_log table
-- - Governance gate enforced by Projection Platform API
--
-- =====================================================
-- END OF CANONICAL SPINE SCHEMA
-- =====================================================