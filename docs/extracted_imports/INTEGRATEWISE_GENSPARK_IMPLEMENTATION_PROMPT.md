# IntegrateWise Core Platform - Complete Implementation Prompt
## For Genspark Opus AI Agent

---

## MISSION

You are tasked with implementing the complete IntegrateWise AI Workspace platform - a universal business intelligence and automation system. This is a production-ready SaaS application that consolidates data from multiple business tools, calculates health scores, enables automations, and generates documents using AI.

**Company:** IntegrateWise LLP (Bengaluru, India)
**Founder:** Nirmal - 12+ years MuleSoft Integration Architect
**Target Launch:** Q1 2026
**Stack:** Cloudflare Workers + Supabase + React + AI APIs

---

## ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    INTEGRATEWISE 8-LAYER ARCHITECTURE                        │
└─────────────────────────────────────────────────────────────────────────────┘

Layer 1: EDGE (Cloudflare)
├── Workers (API + SSR)
├── KV (Sessions, Cache)
├── R2 (File Storage)
├── Queues (Async Jobs)
└── D1 (Edge Cache DB)

Layer 2: API GATEWAY
├── Authentication (JWT + API Keys)
├── Rate Limiting (by plan tier)
├── Request Validation (Zod)
└── CORS + Security Headers

Layer 3: CORE SERVICES
├── AccountService
├── ContactService
├── HealthScoreService
├── IntegrationService
├── AutomationService
├── DocumentService
└── AnalyticsService

Layer 4: DATA LAYER
├── Supabase PostgreSQL (Primary)
├── Row-Level Security (RLS)
├── Real-time Subscriptions
└── Edge Functions

Layer 5: INTEGRATION LAYER
├── OAuth Manager
├── Webhook Processor
├── Sync Engine
└── Field Mapper

Layer 6: AI LAYER
├── OpenAI / Anthropic APIs
├── Prompt Templates
├── Context Builder
├── Response Parser

Layer 7: AUTOMATION ENGINE
├── Trigger System
├── Condition Evaluator
├── Action Executor
└── Workflow Orchestrator

Layer 8: RENDER LAYER
├── React Dashboard
├── API Responses
├── Document Generation
└── Notification Dispatch
```

---

## PHASE 1: FOUNDATION (Priority: CRITICAL)

### 1.1 Project Setup

```bash
# Initialize monorepo structure
integratewise/
├── apps/
│   ├── web/                 # React dashboard (Vite + React Router)
│   ├── api/                 # Cloudflare Workers API
│   └── docs/                # Documentation site
├── packages/
│   ├── database/            # Supabase schema + migrations
│   ├── shared/              # Shared types, utils, constants
│   ├── ui/                  # Shared UI components
│   └── ai/                  # AI utilities and prompts
├── tools/
│   └── scripts/             # Build, deploy, seed scripts
├── package.json             # Workspace root
├── pnpm-workspace.yaml
├── turbo.json               # Turborepo config
└── wrangler.toml            # Cloudflare config
```

### 1.2 Database Schema (Supabase PostgreSQL)

Implement the complete Atlas Spine schema:

```sql
-- ============================================
-- INTEGRATEWISE CORE DATABASE SCHEMA
-- ============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- ORGANIZATIONS (Multi-tenant root)
-- ============================================
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    domain TEXT,
    plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'pro', 'enterprise')),
    settings JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USERS
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
    preferences JSONB DEFAULT '{}',
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(organization_id, email)
);

-- ============================================
-- HUBS (Workspace containers)
-- ============================================
CREATE TABLE hubs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    color TEXT,
    settings JSONB DEFAULT '{}',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hub membership
CREATE TABLE hub_members (
    hub_id UUID NOT NULL REFERENCES hubs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (hub_id, user_id)
);

-- ============================================
-- ACCOUNTS (Customer/Client records)
-- ============================================
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    hub_id UUID REFERENCES hubs(id) ON DELETE SET NULL,
    
    -- Core fields
    name TEXT NOT NULL,
    domain TEXT,
    industry TEXT,
    company_size TEXT,
    status TEXT NOT NULL DEFAULT 'prospect' CHECK (status IN ('prospect', 'onboarding', 'active', 'at_risk', 'churned')),
    
    -- Financial
    mrr DECIMAL(12,2) DEFAULT 0,
    arr DECIMAL(12,2) DEFAULT 0,
    contract_start DATE,
    contract_end DATE,
    
    -- Health
    health_score INTEGER DEFAULT 50 CHECK (health_score >= 0 AND health_score <= 100),
    health_status TEXT DEFAULT 'neutral' CHECK (health_status IN ('healthy', 'neutral', 'at_risk', 'critical')),
    health_components JSONB DEFAULT '{}',
    health_updated_at TIMESTAMPTZ,
    
    -- Assignment
    owner_id UUID REFERENCES users(id),
    
    -- External references
    external_ids JSONB DEFAULT '{}',
    
    -- Metadata
    tags TEXT[] DEFAULT '{}',
    custom_fields JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_accounts_org ON accounts(organization_id);
CREATE INDEX idx_accounts_hub ON accounts(hub_id);
CREATE INDEX idx_accounts_status ON accounts(status);
CREATE INDEX idx_accounts_health ON accounts(health_score);
CREATE INDEX idx_accounts_owner ON accounts(owner_id);

-- ============================================
-- CONTACTS
-- ============================================
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    
    -- Core fields
    email TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    full_name TEXT GENERATED ALWAYS AS (COALESCE(first_name, '') || ' ' || COALESCE(last_name, '')) STORED,
    phone TEXT,
    title TEXT,
    department TEXT,
    
    -- Engagement
    is_primary BOOLEAN DEFAULT FALSE,
    is_champion BOOLEAN DEFAULT FALSE,
    is_decision_maker BOOLEAN DEFAULT FALSE,
    engagement_score INTEGER DEFAULT 0,
    last_contacted_at TIMESTAMPTZ,
    last_activity_at TIMESTAMPTZ,
    
    -- External references
    external_ids JSONB DEFAULT '{}',
    
    -- Metadata
    tags TEXT[] DEFAULT '{}',
    custom_fields JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contacts_org ON contacts(organization_id);
CREATE INDEX idx_contacts_account ON contacts(account_id);
CREATE INDEX idx_contacts_email ON contacts(email);

-- ============================================
-- DEALS / OPPORTUNITIES
-- ============================================
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    
    -- Core fields
    name TEXT NOT NULL,
    value DECIMAL(12,2) DEFAULT 0,
    currency TEXT DEFAULT 'USD',
    stage TEXT NOT NULL DEFAULT 'discovery',
    probability INTEGER DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
    
    -- Dates
    expected_close_date DATE,
    actual_close_date DATE,
    
    -- Assignment
    owner_id UUID REFERENCES users(id),
    
    -- External references
    external_ids JSONB DEFAULT '{}',
    
    -- Metadata
    tags TEXT[] DEFAULT '{}',
    custom_fields JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TASKS
-- ============================================
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Polymorphic relation
    related_type TEXT CHECK (related_type IN ('account', 'contact', 'deal')),
    related_id UUID,
    
    -- Core fields
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Dates
    due_date TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    
    -- Assignment
    assignee_id UUID REFERENCES users(id),
    created_by UUID REFERENCES users(id),
    
    -- Automation
    is_automated BOOLEAN DEFAULT FALSE,
    automation_id UUID,
    
    -- Metadata
    tags TEXT[] DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tasks_org ON tasks(organization_id);
CREATE INDEX idx_tasks_related ON tasks(related_type, related_id);
CREATE INDEX idx_tasks_assignee ON tasks(assignee_id);
CREATE INDEX idx_tasks_status ON tasks(status);

-- ============================================
-- ACTIVITIES (Timeline events)
-- ============================================
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Polymorphic relation
    related_type TEXT NOT NULL CHECK (related_type IN ('account', 'contact', 'deal', 'task')),
    related_id UUID NOT NULL,
    
    -- Activity details
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    data JSONB DEFAULT '{}',
    
    -- Source tracking
    source TEXT DEFAULT 'manual' CHECK (source IN ('manual', 'integration', 'automation', 'system')),
    source_integration TEXT,
    external_id TEXT,
    
    -- Actor
    performed_by UUID REFERENCES users(id),
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activities_org ON activities(organization_id);
CREATE INDEX idx_activities_related ON activities(related_type, related_id);
CREATE INDEX idx_activities_type ON activities(type);
CREATE INDEX idx_activities_created ON activities(created_at DESC);

-- ============================================
-- INTEGRATIONS
-- ============================================
CREATE TABLE integrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Integration identity
    provider TEXT NOT NULL,
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error', 'syncing')),
    
    -- OAuth credentials (encrypted)
    credentials_encrypted TEXT,
    
    -- Sync configuration
    sync_enabled BOOLEAN DEFAULT TRUE,
    sync_frequency TEXT DEFAULT '15min',
    last_sync_at TIMESTAMPTZ,
    last_sync_status TEXT,
    last_sync_error TEXT,
    
    -- Field mappings
    field_mappings JSONB DEFAULT '{}',
    
    -- Settings
    settings JSONB DEFAULT '{}',
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(organization_id, provider)
);

-- ============================================
-- AUTOMATIONS
-- ============================================
CREATE TABLE automations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    hub_id UUID REFERENCES hubs(id) ON DELETE SET NULL,
    
    -- Automation details
    name TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'error')),
    
    -- Trigger configuration
    trigger_type TEXT NOT NULL,
    trigger_config JSONB NOT NULL DEFAULT '{}',
    
    -- Conditions (optional filter)
    conditions JSONB DEFAULT '[]',
    
    -- Actions
    actions JSONB NOT NULL DEFAULT '[]',
    
    -- Execution tracking
    last_triggered_at TIMESTAMPTZ,
    trigger_count INTEGER DEFAULT 0,
    error_count INTEGER DEFAULT 0,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Automation execution logs
CREATE TABLE automation_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    automation_id UUID NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Execution details
    status TEXT NOT NULL CHECK (status IN ('started', 'completed', 'failed', 'skipped')),
    trigger_data JSONB,
    actions_executed JSONB DEFAULT '[]',
    error_message TEXT,
    
    -- Timing
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    duration_ms INTEGER
);

CREATE INDEX idx_automation_logs_automation ON automation_logs(automation_id);
CREATE INDEX idx_automation_logs_status ON automation_logs(status);

-- ============================================
-- DOCUMENTS (AI-generated)
-- ============================================
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Document identity
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    format TEXT NOT NULL DEFAULT 'markdown' CHECK (format IN ('markdown', 'html', 'pdf', 'docx')),
    
    -- Content
    content TEXT,
    content_html TEXT,
    
    -- Versioning
    version INTEGER DEFAULT 1,
    
    -- Relations
    related_type TEXT,
    related_id UUID,
    template_id UUID,
    
    -- AI generation
    ai_prompt TEXT,
    ai_model TEXT,
    ai_tokens_used INTEGER,
    
    -- Storage
    file_url TEXT,
    file_size INTEGER,
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TEMPLATES
-- ============================================
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Template details
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    type TEXT NOT NULL,
    
    -- Content
    content TEXT NOT NULL,
    variables JSONB DEFAULT '[]',
    
    -- AI configuration
    ai_prompt TEXT,
    ai_instructions TEXT,
    
    -- Access
    is_system BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT FALSE,
    
    created_by UUID REFERENCES users(id),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WEBHOOKS
-- ============================================
CREATE TABLE webhooks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Webhook configuration
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    secret TEXT NOT NULL,
    
    -- Events
    events TEXT[] NOT NULL DEFAULT '{}',
    
    -- Status
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'error')),
    
    -- Delivery tracking
    last_triggered_at TIMESTAMPTZ,
    last_status_code INTEGER,
    failure_count INTEGER DEFAULT 0,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- API KEYS
-- ============================================
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Key details
    name TEXT NOT NULL,
    key_hash TEXT NOT NULL UNIQUE,
    key_prefix TEXT NOT NULL,
    
    -- Permissions
    scopes TEXT[] DEFAULT '{}',
    
    -- Status
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    
    -- Usage
    last_used_at TIMESTAMPTZ,
    usage_count INTEGER DEFAULT 0,
    
    -- Expiry
    expires_at TIMESTAMPTZ,
    
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AUDIT LOG
-- ============================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Event details
    event_type TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    
    -- Actor
    actor_type TEXT NOT NULL CHECK (actor_type IN ('user', 'api_key', 'system', 'integration')),
    actor_id TEXT,
    
    -- Change data
    old_data JSONB,
    new_data JSONB,
    
    -- Context
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_org ON audit_logs(organization_id);
CREATE INDEX idx_audit_logs_event ON audit_logs(event_type);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE hubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE hub_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies (organization-based isolation)
-- Example policy for accounts
CREATE POLICY accounts_org_isolation ON accounts
    FOR ALL
    USING (organization_id = current_setting('app.current_org_id')::UUID);

-- Repeat for all tables...

-- ============================================
-- FUNCTIONS
-- ============================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at();
-- ... repeat for all tables

-- Health score calculation function
CREATE OR REPLACE FUNCTION calculate_health_score(account_id UUID)
RETURNS INTEGER AS $$
DECLARE
    engagement_score INTEGER;
    support_score INTEGER;
    billing_score INTEGER;
    relationship_score INTEGER;
    total_score INTEGER;
BEGIN
    -- Get component scores from health_components JSONB
    SELECT 
        COALESCE((health_components->>'engagement')::INTEGER, 50),
        COALESCE((health_components->>'support')::INTEGER, 50),
        COALESCE((health_components->>'billing')::INTEGER, 50),
        COALESCE((health_components->>'relationship')::INTEGER, 50)
    INTO engagement_score, support_score, billing_score, relationship_score
    FROM accounts WHERE id = account_id;
    
    -- Weighted calculation
    total_score := (engagement_score * 30 + support_score * 25 + billing_score * 25 + relationship_score * 20) / 100;
    
    RETURN GREATEST(0, LEAST(100, total_score));
END;
$$ LANGUAGE plpgsql;
```

### 1.3 Environment Configuration

```typescript
// packages/shared/src/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  // Environment
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  
  // URLs
  APP_URL: z.string().url(),
  API_URL: z.string().url(),
  
  // Supabase
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string(),
  SUPABASE_SERVICE_KEY: z.string(),
  
  // Cloudflare
  CF_ACCOUNT_ID: z.string(),
  CF_API_TOKEN: z.string(),
  
  // AI Providers
  OPENAI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  
  // Auth
  JWT_SECRET: z.string().min(32),
  
  // Feature flags
  ENABLE_AI_FEATURES: z.string().transform(v => v === 'true').default('true'),
});

export type Env = z.infer<typeof envSchema>;
export const validateEnv = (env: Record<string, string | undefined>) => envSchema.parse(env);
```

---

## PHASE 2: API LAYER (Priority: HIGH)

### 2.1 Cloudflare Worker Structure

```typescript
// apps/api/src/index.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { authMiddleware } from './middleware/auth';
import { rateLimiter } from './middleware/rate-limit';
import { errorHandler } from './middleware/error';

// Route imports
import { authRoutes } from './routes/auth';
import { accountRoutes } from './routes/accounts';
import { contactRoutes } from './routes/contacts';
import { dealRoutes } from './routes/deals';
import { taskRoutes } from './routes/tasks';
import { integrationRoutes } from './routes/integrations';
import { automationRoutes } from './routes/automations';
import { documentRoutes } from './routes/documents';
import { webhookRoutes } from './routes/webhooks';
import { healthRoutes } from './routes/health';

const app = new Hono<{ Bindings: Env }>();

// Global middleware
app.use('*', logger());
app.use('*', secureHeaders());
app.use('*', cors({
  origin: ['https://app.integratewise.com', 'http://localhost:3000'],
  credentials: true,
}));

// Health check (no auth)
app.route('/health', healthRoutes);

// Auth routes
app.route('/v1/auth', authRoutes);

// Protected routes
app.use('/v1/*', authMiddleware);
app.use('/v1/*', rateLimiter);

app.route('/v1/accounts', accountRoutes);
app.route('/v1/contacts', contactRoutes);
app.route('/v1/deals', dealRoutes);
app.route('/v1/tasks', taskRoutes);
app.route('/v1/integrations', integrationRoutes);
app.route('/v1/automations', automationRoutes);
app.route('/v1/documents', documentRoutes);
app.route('/v1/webhooks', webhookRoutes);

// Error handler
app.onError(errorHandler);

// 404 handler
app.notFound((c) => c.json({ error: { code: 'NOT_FOUND', message: 'Endpoint not found' } }, 404));

export default app;
```

### 2.2 Account Service (Complete CRUD)

```typescript
// apps/api/src/services/account.service.ts
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

// Validation schemas
export const createAccountSchema = z.object({
  name: z.string().min(1).max(255),
  domain: z.string().optional(),
  industry: z.string().optional(),
  company_size: z.string().optional(),
  status: z.enum(['prospect', 'onboarding', 'active', 'at_risk', 'churned']).default('prospect'),
  mrr: z.number().min(0).optional(),
  arr: z.number().min(0).optional(),
  contract_start: z.string().datetime().optional(),
  contract_end: z.string().datetime().optional(),
  owner_id: z.string().uuid().optional(),
  hub_id: z.string().uuid().optional(),
  tags: z.array(z.string()).optional(),
  custom_fields: z.record(z.any()).optional(),
});

export const updateAccountSchema = createAccountSchema.partial();

export const listAccountsSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
  status: z.enum(['prospect', 'onboarding', 'active', 'at_risk', 'churned']).optional(),
  health_min: z.coerce.number().min(0).max(100).optional(),
  health_max: z.coerce.number().min(0).max(100).optional(),
  owner_id: z.string().uuid().optional(),
  hub_id: z.string().uuid().optional(),
  search: z.string().optional(),
  sort_by: z.enum(['name', 'health_score', 'mrr', 'created_at', 'updated_at']).default('updated_at'),
  sort_order: z.enum(['asc', 'desc']).default('desc'),
});

export class AccountService {
  constructor(
    private db: ReturnType<typeof createClient>,
    private orgId: string
  ) {}

  async list(params: z.infer<typeof listAccountsSchema>) {
    let query = this.db
      .from('accounts')
      .select('*, owner:users!owner_id(id, name, email, avatar_url)', { count: 'exact' })
      .eq('organization_id', this.orgId);

    // Apply filters
    if (params.status) query = query.eq('status', params.status);
    if (params.health_min) query = query.gte('health_score', params.health_min);
    if (params.health_max) query = query.lte('health_score', params.health_max);
    if (params.owner_id) query = query.eq('owner_id', params.owner_id);
    if (params.hub_id) query = query.eq('hub_id', params.hub_id);
    if (params.search) query = query.or(`name.ilike.%${params.search}%,domain.ilike.%${params.search}%`);

    // Apply sorting
    query = query.order(params.sort_by, { ascending: params.sort_order === 'asc' });

    // Apply pagination
    query = query.range(params.offset, params.offset + params.limit - 1);

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      data,
      meta: {
        total: count || 0,
        limit: params.limit,
        offset: params.offset,
        has_more: (count || 0) > params.offset + params.limit,
      },
    };
  }

  async getById(id: string) {
    const { data, error } = await this.db
      .from('accounts')
      .select(`
        *,
        owner:users!owner_id(id, name, email, avatar_url),
        hub:hubs(id, name),
        contacts:contacts(id, email, full_name, is_primary),
        deals:deals(id, name, value, stage)
      `)
      .eq('id', id)
      .eq('organization_id', this.orgId)
      .single();

    if (error) throw error;
    return data;
  }

  async create(input: z.infer<typeof createAccountSchema>) {
    const { data, error } = await this.db
      .from('accounts')
      .insert({
        ...input,
        organization_id: this.orgId,
      })
      .select()
      .single();

    if (error) throw error;

    // Create activity
    await this.createActivity(data.id, 'account.created', 'Account created');

    return data;
  }

  async update(id: string, input: z.infer<typeof updateAccountSchema>) {
    const { data, error } = await this.db
      .from('accounts')
      .update(input)
      .eq('id', id)
      .eq('organization_id', this.orgId)
      .select()
      .single();

    if (error) throw error;

    // Create activity
    await this.createActivity(id, 'account.updated', 'Account updated');

    return data;
  }

  async delete(id: string) {
    const { error } = await this.db
      .from('accounts')
      .delete()
      .eq('id', id)
      .eq('organization_id', this.orgId);

    if (error) throw error;
    return { success: true };
  }

  async calculateHealthScore(id: string) {
    // Fetch account with related data
    const { data: account, error } = await this.db
      .from('accounts')
      .select('*, activities(type, created_at)')
      .eq('id', id)
      .eq('organization_id', this.orgId)
      .single();

    if (error) throw error;

    // Calculate component scores
    const components = {
      engagement: this.calculateEngagementScore(account),
      support: this.calculateSupportScore(account),
      billing: this.calculateBillingScore(account),
      relationship: this.calculateRelationshipScore(account),
    };

    // Weighted total
    const weights = { engagement: 0.30, support: 0.25, billing: 0.25, relationship: 0.20 };
    const totalScore = Math.round(
      Object.entries(components).reduce((sum, [key, value]) => {
        return sum + value * weights[key as keyof typeof weights];
      }, 0)
    );

    // Determine status
    const healthStatus = 
      totalScore >= 70 ? 'healthy' :
      totalScore >= 50 ? 'neutral' :
      totalScore >= 30 ? 'at_risk' : 'critical';

    // Update account
    await this.db
      .from('accounts')
      .update({
        health_score: totalScore,
        health_status: healthStatus,
        health_components: components,
        health_updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    return { score: totalScore, status: healthStatus, components };
  }

  private calculateEngagementScore(account: any): number {
    // Implement based on activities, logins, feature usage
    return 50; // Placeholder
  }

  private calculateSupportScore(account: any): number {
    // Implement based on tickets, CSAT
    return 50; // Placeholder
  }

  private calculateBillingScore(account: any): number {
    // Implement based on payment status, growth
    return 50; // Placeholder
  }

  private calculateRelationshipScore(account: any): number {
    // Implement based on meetings, NPS
    return 50; // Placeholder
  }

  private async createActivity(accountId: string, type: string, title: string) {
    await this.db.from('activities').insert({
      organization_id: this.orgId,
      related_type: 'account',
      related_id: accountId,
      type,
      title,
      source: 'system',
    });
  }
}
```

### 2.3 Account Routes

```typescript
// apps/api/src/routes/accounts.ts
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { 
  AccountService, 
  createAccountSchema, 
  updateAccountSchema, 
  listAccountsSchema 
} from '../services/account.service';

export const accountRoutes = new Hono<{ Bindings: Env; Variables: { orgId: string; userId: string } }>();

// List accounts
accountRoutes.get('/', zValidator('query', listAccountsSchema), async (c) => {
  const params = c.req.valid('query');
  const service = new AccountService(c.get('db'), c.get('orgId'));
  const result = await service.list(params);
  return c.json(result);
});

// Get account by ID
accountRoutes.get('/:id', async (c) => {
  const id = c.req.param('id');
  const service = new AccountService(c.get('db'), c.get('orgId'));
  const account = await service.getById(id);
  if (!account) return c.json({ error: { code: 'NOT_FOUND', message: 'Account not found' } }, 404);
  return c.json({ data: account });
});

// Create account
accountRoutes.post('/', zValidator('json', createAccountSchema), async (c) => {
  const input = c.req.valid('json');
  const service = new AccountService(c.get('db'), c.get('orgId'));
  const account = await service.create(input);
  return c.json({ data: account }, 201);
});

// Update account
accountRoutes.patch('/:id', zValidator('json', updateAccountSchema), async (c) => {
  const id = c.req.param('id');
  const input = c.req.valid('json');
  const service = new AccountService(c.get('db'), c.get('orgId'));
  const account = await service.update(id, input);
  return c.json({ data: account });
});

// Delete account
accountRoutes.delete('/:id', async (c) => {
  const id = c.req.param('id');
  const service = new AccountService(c.get('db'), c.get('orgId'));
  await service.delete(id);
  return c.json({ data: { deleted: true } });
});

// Calculate health score
accountRoutes.post('/:id/health/calculate', async (c) => {
  const id = c.req.param('id');
  const service = new AccountService(c.get('db'), c.get('orgId'));
  const health = await service.calculateHealthScore(id);
  return c.json({ data: health });
});

// Get account activities
accountRoutes.get('/:id/activities', async (c) => {
  const id = c.req.param('id');
  const db = c.get('db');
  const { data, error } = await db
    .from('activities')
    .select('*')
    .eq('related_type', 'account')
    .eq('related_id', id)
    .order('created_at', { ascending: false })
    .limit(50);
  
  if (error) throw error;
  return c.json({ data });
});
```

---

## PHASE 3: INTEGRATION ENGINE (Priority: HIGH)

### 3.1 Integration Manager

```typescript
// apps/api/src/services/integration/manager.ts
import { HubSpotProvider } from './providers/hubspot';
import { SalesforceProvider } from './providers/salesforce';
import { SlackProvider } from './providers/slack';
import { IntercomProvider } from './providers/intercom';

export type IntegrationProvider = 'hubspot' | 'salesforce' | 'slack' | 'intercom' | 'zendesk' | 'stripe';

export interface IntegrationConfig {
  provider: IntegrationProvider;
  credentials: Record<string, string>;
  settings: Record<string, any>;
}

export abstract class BaseIntegrationProvider {
  abstract readonly provider: IntegrationProvider;
  abstract readonly requiredScopes: string[];
  
  abstract getAuthUrl(state: string): string;
  abstract exchangeCode(code: string): Promise<{ access_token: string; refresh_token?: string }>;
  abstract refreshToken(refreshToken: string): Promise<{ access_token: string }>;
  abstract testConnection(): Promise<boolean>;
  abstract sync(config: SyncConfig): Promise<SyncResult>;
}

export interface SyncConfig {
  objects: string[];
  since?: Date;
  fullSync?: boolean;
}

export interface SyncResult {
  success: boolean;
  records: {
    created: number;
    updated: number;
    deleted: number;
    errors: number;
  };
  errors?: Array<{ record: any; error: string }>;
}

export class IntegrationManager {
  private providers: Map<IntegrationProvider, BaseIntegrationProvider> = new Map();

  constructor() {
    // Register providers
    this.providers.set('hubspot', new HubSpotProvider());
    this.providers.set('salesforce', new SalesforceProvider());
    this.providers.set('slack', new SlackProvider());
    this.providers.set('intercom', new IntercomProvider());
  }

  getProvider(name: IntegrationProvider): BaseIntegrationProvider {
    const provider = this.providers.get(name);
    if (!provider) throw new Error(`Unknown provider: ${name}`);
    return provider;
  }

  async initiateOAuth(provider: IntegrationProvider, orgId: string): Promise<string> {
    const state = this.generateState(orgId, provider);
    return this.getProvider(provider).getAuthUrl(state);
  }

  async handleCallback(provider: IntegrationProvider, code: string, state: string): Promise<any> {
    const { orgId } = this.parseState(state);
    const tokens = await this.getProvider(provider).exchangeCode(code);
    return { orgId, tokens };
  }

  private generateState(orgId: string, provider: string): string {
    const data = { orgId, provider, timestamp: Date.now() };
    return Buffer.from(JSON.stringify(data)).toString('base64');
  }

  private parseState(state: string): { orgId: string; provider: string } {
    return JSON.parse(Buffer.from(state, 'base64').toString());
  }
}
```

### 3.2 HubSpot Provider

```typescript
// apps/api/src/services/integration/providers/hubspot.ts
import { BaseIntegrationProvider, SyncConfig, SyncResult } from '../manager';

export class HubSpotProvider extends BaseIntegrationProvider {
  readonly provider = 'hubspot' as const;
  readonly requiredScopes = ['crm.objects.contacts.read', 'crm.objects.companies.read', 'crm.objects.deals.read'];
  
  private clientId = process.env.HUBSPOT_CLIENT_ID!;
  private clientSecret = process.env.HUBSPOT_CLIENT_SECRET!;
  private redirectUri = process.env.HUBSPOT_REDIRECT_URI!;

  getAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: this.requiredScopes.join(' '),
      state,
    });
    return `https://app.hubspot.com/oauth/authorize?${params}`;
  }

  async exchangeCode(code: string): Promise<{ access_token: string; refresh_token: string }> {
    const response = await fetch('https://api.hubapi.com/oauth/v1/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.redirectUri,
        code,
      }),
    });
    return response.json();
  }

  async refreshToken(refreshToken: string): Promise<{ access_token: string }> {
    const response = await fetch('https://api.hubapi.com/oauth/v1/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken,
      }),
    });
    return response.json();
  }

  async testConnection(): Promise<boolean> {
    // Implement connection test
    return true;
  }

  async sync(config: SyncConfig): Promise<SyncResult> {
    const result: SyncResult = {
      success: true,
      records: { created: 0, updated: 0, deleted: 0, errors: 0 },
    };

    for (const objectType of config.objects) {
      switch (objectType) {
        case 'contacts':
          await this.syncContacts(result, config);
          break;
        case 'companies':
          await this.syncCompanies(result, config);
          break;
        case 'deals':
          await this.syncDeals(result, config);
          break;
      }
    }

    return result;
  }

  private async syncContacts(result: SyncResult, config: SyncConfig): Promise<void> {
    // Fetch contacts from HubSpot
    let after: string | undefined;
    
    do {
      const response = await this.fetchContacts(after, config.since);
      const contacts = response.results;
      
      for (const contact of contacts) {
        // Transform and upsert to database
        // ... implementation
        result.records.created++;
      }
      
      after = response.paging?.next?.after;
    } while (after);
  }

  private async fetchContacts(after?: string, since?: Date): Promise<any> {
    const params = new URLSearchParams({
      limit: '100',
      properties: 'email,firstname,lastname,phone,jobtitle',
    });
    if (after) params.set('after', after);
    
    const response = await fetch(`https://api.hubapi.com/crm/v3/objects/contacts?${params}`, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    return response.json();
  }

  private async syncCompanies(result: SyncResult, config: SyncConfig): Promise<void> {
    // Similar implementation for companies
  }

  private async syncDeals(result: SyncResult, config: SyncConfig): Promise<void> {
    // Similar implementation for deals
  }

  private accessToken: string = '';
}
```

### 3.3 Sync Engine

```typescript
// apps/api/src/services/integration/sync-engine.ts
import { createClient } from '@supabase/supabase-js';
import { IntegrationManager } from './manager';

export class SyncEngine {
  constructor(
    private db: ReturnType<typeof createClient>,
    private integrationManager: IntegrationManager
  ) {}

  async runSync(integrationId: string): Promise<void> {
    // Get integration config
    const { data: integration, error } = await this.db
      .from('integrations')
      .select('*')
      .eq('id', integrationId)
      .single();

    if (error || !integration) throw new Error('Integration not found');

    // Update status to syncing
    await this.db
      .from('integrations')
      .update({ status: 'syncing' })
      .eq('id', integrationId);

    try {
      const provider = this.integrationManager.getProvider(integration.provider);
      
      // Decrypt credentials
      const credentials = this.decryptCredentials(integration.credentials_encrypted);
      
      // Run sync
      const result = await provider.sync({
        objects: ['contacts', 'companies', 'deals'],
        since: integration.last_sync_at ? new Date(integration.last_sync_at) : undefined,
      });

      // Update integration status
      await this.db
        .from('integrations')
        .update({
          status: 'connected',
          last_sync_at: new Date().toISOString(),
          last_sync_status: 'success',
          last_sync_error: null,
        })
        .eq('id', integrationId);

      // Log sync result
      console.log(`Sync completed for ${integrationId}:`, result);

    } catch (error) {
      // Update integration with error
      await this.db
        .from('integrations')
        .update({
          status: 'error',
          last_sync_status: 'error',
          last_sync_error: (error as Error).message,
        })
        .eq('id', integrationId);

      throw error;
    }
  }

  private decryptCredentials(encrypted: string): Record<string, string> {
    // Implement decryption
    return JSON.parse(encrypted); // Placeholder
  }
}
```

---

## PHASE 4: AUTOMATION ENGINE (Priority: HIGH)

### 4.1 Automation Service

```typescript
// apps/api/src/services/automation/automation.service.ts
import { z } from 'zod';

// Trigger types
export const triggerTypes = [
  'health_score.changed',
  'health_score.below_threshold',
  'account.status_changed',
  'account.created',
  'account.updated',
  'deal.stage_changed',
  'deal.won',
  'deal.lost',
  'task.due_soon',
  'task.overdue',
  'contact.activity',
  'schedule.daily',
  'schedule.weekly',
  'webhook.received',
] as const;

// Action types
export const actionTypes = [
  'task.create',
  'email.send',
  'slack.message',
  'webhook.call',
  'account.update',
  'contact.update',
  'document.generate',
  'notification.send',
] as const;

export const automationSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  trigger_type: z.enum(triggerTypes),
  trigger_config: z.record(z.any()),
  conditions: z.array(z.object({
    field: z.string(),
    operator: z.enum(['equals', 'not_equals', 'contains', 'greater_than', 'less_than', 'in', 'not_in']),
    value: z.any(),
  })).optional(),
  actions: z.array(z.object({
    type: z.enum(actionTypes),
    config: z.record(z.any()),
  })).min(1),
});

export class AutomationService {
  constructor(
    private db: any,
    private orgId: string
  ) {}

  async create(input: z.infer<typeof automationSchema>) {
    const { data, error } = await this.db
      .from('automations')
      .insert({
        ...input,
        organization_id: this.orgId,
        status: 'draft',
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async activate(id: string) {
    const { data, error } = await this.db
      .from('automations')
      .update({ status: 'active' })
      .eq('id', id)
      .eq('organization_id', this.orgId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async pause(id: string) {
    const { data, error } = await this.db
      .from('automations')
      .update({ status: 'paused' })
      .eq('id', id)
      .eq('organization_id', this.orgId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}
```

### 4.2 Trigger System

```typescript
// apps/api/src/services/automation/triggers.ts
import { AutomationExecutor } from './executor';

export interface TriggerEvent {
  type: string;
  data: Record<string, any>;
  metadata: {
    orgId: string;
    timestamp: Date;
    source: string;
  };
}

export class TriggerSystem {
  constructor(
    private db: any,
    private executor: AutomationExecutor
  ) {}

  async processTrigger(event: TriggerEvent): Promise<void> {
    // Find matching automations
    const { data: automations, error } = await this.db
      .from('automations')
      .select('*')
      .eq('organization_id', event.metadata.orgId)
      .eq('status', 'active')
      .eq('trigger_type', event.type);

    if (error) throw error;

    // Process each matching automation
    for (const automation of automations || []) {
      // Check conditions
      if (this.checkConditions(automation.conditions, event.data)) {
        // Execute automation
        await this.executor.execute(automation, event);
      }
    }
  }

  private checkConditions(conditions: any[], data: Record<string, any>): boolean {
    if (!conditions || conditions.length === 0) return true;

    return conditions.every(condition => {
      const value = this.getNestedValue(data, condition.field);
      
      switch (condition.operator) {
        case 'equals':
          return value === condition.value;
        case 'not_equals':
          return value !== condition.value;
        case 'contains':
          return String(value).includes(condition.value);
        case 'greater_than':
          return Number(value) > Number(condition.value);
        case 'less_than':
          return Number(value) < Number(condition.value);
        case 'in':
          return condition.value.includes(value);
        case 'not_in':
          return !condition.value.includes(value);
        default:
          return false;
      }
    });
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
}
```

### 4.3 Action Executor

```typescript
// apps/api/src/services/automation/executor.ts
import { TriggerEvent } from './triggers';

export class AutomationExecutor {
  constructor(
    private db: any,
    private services: {
      email: any;
      slack: any;
      webhook: any;
      task: any;
      document: any;
    }
  ) {}

  async execute(automation: any, event: TriggerEvent): Promise<void> {
    const logId = await this.startLog(automation.id, event);

    try {
      const actionsExecuted: any[] = [];

      for (const action of automation.actions) {
        const result = await this.executeAction(action, event.data);
        actionsExecuted.push({ ...action, result });
      }

      await this.completeLog(logId, 'completed', actionsExecuted);

      // Update automation stats
      await this.db
        .from('automations')
        .update({
          last_triggered_at: new Date().toISOString(),
          trigger_count: automation.trigger_count + 1,
        })
        .eq('id', automation.id);

    } catch (error) {
      await this.completeLog(logId, 'failed', [], (error as Error).message);
      
      // Update error count
      await this.db
        .from('automations')
        .update({ error_count: automation.error_count + 1 })
        .eq('id', automation.id);

      throw error;
    }
  }

  private async executeAction(action: any, data: Record<string, any>): Promise<any> {
    // Interpolate variables in config
    const config = this.interpolateVariables(action.config, data);

    switch (action.type) {
      case 'task.create':
        return this.services.task.create(config);
      
      case 'email.send':
        return this.services.email.send(config);
      
      case 'slack.message':
        return this.services.slack.sendMessage(config);
      
      case 'webhook.call':
        return this.services.webhook.call(config);
      
      case 'document.generate':
        return this.services.document.generate(config);
      
      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }
  }

  private interpolateVariables(config: any, data: Record<string, any>): any {
    const json = JSON.stringify(config);
    const interpolated = json.replace(/\{\{(\w+(?:\.\w+)*)\}\}/g, (_, path) => {
      const value = path.split('.').reduce((obj: any, key: string) => obj?.[key], data);
      return value !== undefined ? String(value) : '';
    });
    return JSON.parse(interpolated);
  }

  private async startLog(automationId: string, event: TriggerEvent): Promise<string> {
    const { data } = await this.db
      .from('automation_logs')
      .insert({
        automation_id: automationId,
        organization_id: event.metadata.orgId,
        status: 'started',
        trigger_data: event.data,
      })
      .select('id')
      .single();
    return data.id;
  }

  private async completeLog(
    logId: string, 
    status: 'completed' | 'failed', 
    actionsExecuted: any[], 
    errorMessage?: string
  ): Promise<void> {
    await this.db
      .from('automation_logs')
      .update({
        status,
        actions_executed: actionsExecuted,
        error_message: errorMessage,
        completed_at: new Date().toISOString(),
      })
      .eq('id', logId);
  }
}
```

---

## PHASE 5: AI LAYER (Priority: MEDIUM)

### 5.1 AI Service

```typescript
// packages/ai/src/ai-service.ts
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export interface AIConfig {
  provider: 'openai' | 'anthropic';
  model: string;
  apiKey: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export class AIService {
  private openai?: OpenAI;
  private anthropic?: Anthropic;

  constructor(private config: AIConfig) {
    if (config.provider === 'openai') {
      this.openai = new OpenAI({ apiKey: config.apiKey });
    } else {
      this.anthropic = new Anthropic({ apiKey: config.apiKey });
    }
  }

  async complete(messages: AIMessage[]): Promise<AIResponse> {
    if (this.config.provider === 'openai') {
      return this.completeOpenAI(messages);
    } else {
      return this.completeAnthropic(messages);
    }
  }

  private async completeOpenAI(messages: AIMessage[]): Promise<AIResponse> {
    const response = await this.openai!.chat.completions.create({
      model: this.config.model,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      temperature: this.config.temperature ?? 0.7,
      max_tokens: this.config.maxTokens ?? 2000,
    });

    return {
      content: response.choices[0]?.message?.content || '',
      usage: {
        promptTokens: response.usage?.prompt_tokens || 0,
        completionTokens: response.usage?.completion_tokens || 0,
        totalTokens: response.usage?.total_tokens || 0,
      },
    };
  }

  private async completeAnthropic(messages: AIMessage[]): Promise<AIResponse> {
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const response = await this.anthropic!.messages.create({
      model: this.config.model,
      system: systemMessage?.content,
      messages: userMessages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      max_tokens: this.config.maxTokens ?? 2000,
    });

    const textContent = response.content.find(c => c.type === 'text');

    return {
      content: textContent?.text || '',
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }
}
```

### 5.2 Document Generator

```typescript
// packages/ai/src/document-generator.ts
import { AIService, AIMessage } from './ai-service';

export interface DocumentContext {
  account?: any;
  contacts?: any[];
  deals?: any[];
  activities?: any[];
  customData?: Record<string, any>;
}

export interface GenerateOptions {
  templateId?: string;
  customPrompt?: string;
  format: 'markdown' | 'html';
  maxLength?: number;
}

export class DocumentGenerator {
  constructor(
    private aiService: AIService,
    private db: any
  ) {}

  async generate(
    type: string,
    context: DocumentContext,
    options: GenerateOptions
  ): Promise<{ content: string; tokensUsed: number }> {
    
    // Get template if specified
    let template = null;
    if (options.templateId) {
      const { data } = await this.db
        .from('templates')
        .select('*')
        .eq('id', options.templateId)
        .single();
      template = data;
    }

    // Build prompt
    const prompt = this.buildPrompt(type, context, template, options);

    // Generate with AI
    const response = await this.aiService.complete(prompt);

    return {
      content: response.content,
      tokensUsed: response.usage.totalTokens,
    };
  }

  private buildPrompt(
    type: string,
    context: DocumentContext,
    template: any | null,
    options: GenerateOptions
  ): AIMessage[] {
    const messages: AIMessage[] = [];

    // System message
    messages.push({
      role: 'system',
      content: `You are an expert business writer for IntegrateWise, a customer success platform. 
Generate professional ${type} documents in ${options.format} format.
Be concise, data-driven, and actionable.
${template?.ai_instructions || ''}`,
    });

    // Context message
    const contextStr = this.formatContext(context);
    messages.push({
      role: 'user',
      content: `Generate a ${type} document based on the following context:

${contextStr}

${template ? `Use this template structure:\n${template.content}` : ''}
${options.customPrompt ? `Additional instructions: ${options.customPrompt}` : ''}`,
    });

    return messages;
  }

  private formatContext(context: DocumentContext): string {
    const parts: string[] = [];

    if (context.account) {
      parts.push(`## Account Information
- Name: ${context.account.name}
- Status: ${context.account.status}
- Health Score: ${context.account.health_score}
- MRR: $${context.account.mrr || 0}
- Industry: ${context.account.industry || 'N/A'}`);
    }

    if (context.contacts?.length) {
      parts.push(`## Key Contacts
${context.contacts.map(c => `- ${c.full_name} (${c.title || 'N/A'}) - ${c.email}`).join('\n')}`);
    }

    if (context.deals?.length) {
      parts.push(`## Active Deals
${context.deals.map(d => `- ${d.name}: $${d.value} (${d.stage})`).join('\n')}`);
    }

    if (context.activities?.length) {
      parts.push(`## Recent Activity
${context.activities.slice(0, 10).map(a => `- ${a.type}: ${a.title}`).join('\n')}`);
    }

    return parts.join('\n\n');
  }
}
```

---

## PHASE 6: FRONTEND (Priority: HIGH)

### 6.1 React App Structure

```typescript
// apps/web/src/App.tsx
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/auth';
import { ThemeProvider } from './contexts/theme';

// Layouts
import { DashboardLayout } from './layouts/DashboardLayout';
import { AuthLayout } from './layouts/AuthLayout';

// Pages
import { LoginPage } from './pages/auth/Login';
import { DashboardPage } from './pages/Dashboard';
import { AccountsPage } from './pages/accounts/List';
import { AccountDetailPage } from './pages/accounts/Detail';
import { ContactsPage } from './pages/contacts/List';
import { DealsPage } from './pages/deals/List';
import { TasksPage } from './pages/tasks/List';
import { AutomationsPage } from './pages/automations/List';
import { IntegrationsPage } from './pages/integrations/List';
import { SettingsPage } from './pages/settings/Settings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

const router = createBrowserRouter([
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
    ],
  },
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'accounts', element: <AccountsPage /> },
      { path: 'accounts/:id', element: <AccountDetailPage /> },
      { path: 'contacts', element: <ContactsPage /> },
      { path: 'deals', element: <DealsPage /> },
      { path: 'tasks', element: <TasksPage /> },
      { path: 'automations', element: <AutomationsPage /> },
      { path: 'integrations', element: <IntegrationsPage /> },
      { path: 'settings/*', element: <SettingsPage /> },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
```

### 6.2 API Client

```typescript
// apps/web/src/lib/api.ts
import { QueryClient } from '@tanstack/react-query';

const API_URL = import.meta.env.VITE_API_URL;

class APIClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    options?: RequestInit
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
    };

    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'API Error');
    }

    return response.json();
  }

  // Accounts
  accounts = {
    list: (params?: Record<string, any>) => 
      this.request<any>('GET', `/v1/accounts?${new URLSearchParams(params)}`),
    get: (id: string) => 
      this.request<any>('GET', `/v1/accounts/${id}`),
    create: (data: any) => 
      this.request<any>('POST', '/v1/accounts', data),
    update: (id: string, data: any) => 
      this.request<any>('PATCH', `/v1/accounts/${id}`, data),
    delete: (id: string) => 
      this.request<any>('DELETE', `/v1/accounts/${id}`),
    calculateHealth: (id: string) =>
      this.request<any>('POST', `/v1/accounts/${id}/health/calculate`),
  };

  // Contacts
  contacts = {
    list: (params?: Record<string, any>) => 
      this.request<any>('GET', `/v1/contacts?${new URLSearchParams(params)}`),
    get: (id: string) => 
      this.request<any>('GET', `/v1/contacts/${id}`),
    create: (data: any) => 
      this.request<any>('POST', '/v1/contacts', data),
    update: (id: string, data: any) => 
      this.request<any>('PATCH', `/v1/contacts/${id}`, data),
    delete: (id: string) => 
      this.request<any>('DELETE', `/v1/contacts/${id}`),
  };

  // Similar methods for deals, tasks, automations, etc.
}

export const api = new APIClient();
```

### 6.3 Account List Component

```typescript
// apps/web/src/pages/accounts/List.tsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable } from '@/components/ui/data-table';
import { HealthBadge } from '@/components/HealthBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

export function AccountsPage() {
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    sort_by: 'updated_at',
    sort_order: 'desc',
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['accounts', filters],
    queryFn: () => api.accounts.list(filters),
  });

  const columns = [
    {
      accessorKey: 'name',
      header: 'Account',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="font-medium">{row.original.name}</div>
          {row.original.domain && (
            <span className="text-sm text-muted-foreground">{row.original.domain}</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'health_score',
      header: 'Health',
      cell: ({ row }) => (
        <HealthBadge score={row.original.health_score} status={row.original.health_status} />
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <span className={`badge badge-${row.original.status}`}>
          {row.original.status}
        </span>
      ),
    },
    {
      accessorKey: 'mrr',
      header: 'MRR',
      cell: ({ row }) => `$${row.original.mrr?.toLocaleString() || 0}`,
    },
    {
      accessorKey: 'owner',
      header: 'Owner',
      cell: ({ row }) => row.original.owner?.name || 'Unassigned',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Accounts</h1>
        <Button>New Account</Button>
      </div>

      <div className="flex gap-4">
        <Input
          placeholder="Search accounts..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="max-w-sm"
        />
        <Select
          value={filters.status}
          onValueChange={(value) => setFilters({ ...filters, status: value })}
        >
          <option value="">All statuses</option>
          <option value="prospect">Prospect</option>
          <option value="active">Active</option>
          <option value="at_risk">At Risk</option>
          <option value="churned">Churned</option>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        pagination={{
          total: data?.meta?.total || 0,
          pageSize: 20,
        }}
      />
    </div>
  );
}
```

---

## PHASE 7: DEPLOYMENT & INFRASTRUCTURE (Priority: HIGH)

### 7.1 Wrangler Configuration

```toml
# wrangler.toml
name = "integratewise-api"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[vars]
ENVIRONMENT = "production"

# KV Namespaces
[[kv_namespaces]]
binding = "CACHE"
id = "xxx"

[[kv_namespaces]]
binding = "SESSIONS"
id = "xxx"

# R2 Buckets
[[r2_buckets]]
binding = "FILES"
bucket_name = "integratewise-files"

# D1 Database
[[d1_databases]]
binding = "DB"
database_name = "integratewise-edge"
database_id = "xxx"

# Queues
[[queues.producers]]
queue = "sync-queue"
binding = "SYNC_QUEUE"

[[queues.producers]]
queue = "automation-queue"
binding = "AUTOMATION_QUEUE"

# Cron Triggers
[triggers]
crons = ["*/15 * * * *"]  # Every 15 minutes for sync

# Environment-specific
[env.staging]
name = "integratewise-api-staging"
vars = { ENVIRONMENT = "staging" }

[env.production]
name = "integratewise-api"
vars = { ENVIRONMENT = "production" }
routes = [
  { pattern = "api.integratewise.com/*", zone_name = "integratewise.com" }
]
```

### 7.2 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test

  deploy-staging:
    if: github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CF_API_TOKEN }}
          command: deploy --env staging

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CF_API_TOKEN }}
          command: deploy --env production
```

---

## SUCCESS CRITERIA

### Functional Requirements
- [ ] Multi-tenant organization isolation with RLS
- [ ] Complete CRUD for all entities (Accounts, Contacts, Deals, Tasks)
- [ ] Health score calculation with 4 components
- [ ] OAuth integrations (HubSpot, Salesforce minimum)
- [ ] Automation engine with triggers, conditions, actions
- [ ] AI document generation
- [ ] Real-time sync from integrations
- [ ] Webhook delivery system
- [ ] API key authentication
- [ ] Audit logging

### Non-Functional Requirements
- [ ] API response time < 200ms (p95)
- [ ] 99.9% uptime
- [ ] SOC 2 compliant architecture
- [ ] GDPR compliant data handling
- [ ] Horizontal scalability
- [ ] Zero-downtime deployments

### Deliverables
1. Complete monorepo with all packages
2. Deployed API on Cloudflare Workers
3. Deployed web app on Cloudflare Pages
4. Database migrations for Supabase
5. Documentation for API and deployment
6. Test suite with >80% coverage

---

## EXECUTION INSTRUCTIONS

1. **Start with Phase 1** - Set up the monorepo, database schema, and environment configuration
2. **Build Phase 2** - Implement the API layer with all routes and services
3. **Complete Phase 3** - Build the integration engine with at least HubSpot
4. **Implement Phase 4** - Create the automation engine
5. **Add Phase 5** - Integrate AI capabilities
6. **Build Phase 6** - Create the React dashboard
7. **Deploy Phase 7** - Configure CI/CD and deploy

**Work systematically through each phase. Test as you build. Commit frequently.**

---

*IntegrateWise LLP — Building the Universal AI Workspace*
