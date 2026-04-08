# IntegrateWise OS — Complete Implementation Reference

> **Companion to FULL_DATA_FLOW_SPEC.md**  
> This document provides the implementation details missing from the architectural spec: real API contracts, database schemas, data transformations, error handling, and service wiring.

---

## Table of Contents

1. [Service Bindings & Infrastructure](#1-service-bindings--infrastructure)
2. [API Contracts](#2-api-contracts)
3. [Database Schema (Complete DDL)](#3-database-schema-complete-ddl)
4. [Data Transformation Examples](#4-data-transformation-examples)
5. [Queue Consumers](#5-queue-consumers)
6. [Error Handling & Edge Cases](#6-error-handling--edge-cases)
7. [Real-Time Updates](#7-real-time-updates)
8. [Python Intelligence Integration](#8-python-intelligence-integration)
9. [Testing Strategy](#9-testing-strategy)
10. [Monitoring & Alerting](#10-monitoring--alerting)

---

## 1. Service Bindings & Infrastructure

### 1.1 Gateway Wrangler Configuration

```toml
# services/gateway/wrangler.toml
name = "integratewise-gateway"
main = "src/index.ts"
compatibility_date = "2024-01-01"

# Environment Variables (non-secret)
[vars]
ENVIRONMENT = "production"
CORS_ORIGIN = "https://app.integratewise.ai"
RATE_LIMIT_ENABLED = "true"

# KV Namespaces
[[kv_namespaces]]
binding = "RATE_LIMITS"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"

[[kv_namespaces]]
binding = "SESSIONS"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"

[[kv_namespaces]]
binding = "SIGNAL_CACHE"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"

[[kv_namespaces]]
binding = "METRICS"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"

# Service Bindings (downstream workers)
[[services]]
binding = "CONNECTOR"
service = "integratewise-connector"

[[services]]
binding = "PIPELINE"
service = "integratewise-pipeline"

[[services]]
binding = "INTELLIGENCE"
service = "integratewise-intelligence"

[[services]]
binding = "KNOWLEDGE"
service = "integratewise-knowledge"

[[services]]
binding = "BFF"
service = "integratewise-bff"

[[services]]
binding = "L2"
service = "integratewise-l2"

[[services]]
binding = "WEBHOOK_INGRESS"
service = "integratewise-webhook-ingress"

# Secrets (configured via Cloudflare Dashboard)
# - SUPABASE_URL
# - SUPABASE_SERVICE_ROLE_KEY
# - JWT_SECRET
# - ENCRYPTION_KEY
```

### 1.2 Pipeline Service Wrangler Configuration

```toml
# services/pipeline/wrangler.toml
name = "integratewise-pipeline"
main = "src/index.ts"
compatibility_date = "2024-01-01"

# Self-binding for recursive calls
[[services]]
binding = "SPINE"
service = "integratewise-pipeline"

# Queue Consumers
[[queues.consumers]]
queue = "pipeline-process"
max_batch_size = 10
max_batch_timeout = 30
max_retries = 3
dead_letter_queue = "pipeline-dlq"

[[queues.consumers]]
queue = "accelerator-trigger"
max_batch_size = 1
max_retries = 2

# Queue Producers
[[queues.producers]]
binding = "PIPELINE_QUEUE"
queue = "pipeline-process"

[[queues.producers]]
binding = "DLQ_QUEUE"
queue = "pipeline-dlq"

[[queues.producers]]
binding = "SIGNAL_QUEUE"
queue = "signals"

[[queues.producers]]
binding = "KNOWLEDGE_QUEUE"
queue = "knowledge"

[[queues.producers]]
binding = "INTELLIGENCE_QUEUE"
queue = "intelligence-events"

[[queues.producers]]
binding = "ACCELERATOR_QUEUE"
queue = "accelerator-trigger"

# D1 Database (Edge Cache)
[[d1_databases]]
binding = "DB"
database_name = "pipeline-cache"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"

# KV
[[kv_namespaces]]
binding = "CACHE"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"
```

### 1.3 Connector Service Wrangler Configuration

```toml
# services/connector/wrangler.toml
name = "integratewise-connector"
main = "src/index.ts"
compatibility_date = "2024-01-01"

# Queue Producers
[[queues.producers]]
binding = "PIPELINE_QUEUE"
queue = "pipeline-process"

[[queues.producers]]
binding = "SYNC_QUEUE"
queue = "connector-sync"

# KV
[[kv_namespaces]]
binding = "OAUTH_STATE"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"

[[kv_namespaces]]
binding = "SYNC_STATE"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"

# D1
[[d1_databases]]
binding = "DB"
database_name = "connector-cache"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"

# R2 (File Storage)
[[r2_buckets]]
binding = "FILE_STORAGE"
bucket_name = "integratewise-files"

# Cron Trigger (sync scheduling)
[[triggers]]
crons = ["*/5 * * * *"]  # Every 5 minutes
```

### 1.4 Intelligence Service Wrangler Configuration

```toml
# services/intelligence/wrangler.toml
name = "integratewise-intelligence"
main = "src/index.ts"
compatibility_date = "2024-01-01"

# Self-binding for recursive calls
[[services]]
binding = "INTELLIGENCE"
service = "integratewise-intelligence"

# Queue Consumers
[[queues.consumers]]
queue = "intelligence-events"
max_batch_size = 5
max_batch_timeout = 30
max_retries = 3
dead_letter_queue = "intelligence-dlq"

[[queues.consumers]]
queue = "intelligence-act"
max_batch_size = 1
max_retries = 3

# KV
[[kv_namespaces]]
binding = "DECISION_MEMORY"
id = "xxxxxxxxxxxxxxxxxxxxxxxxx"

# Secrets
# - PYTHON_INTELLIGENCE_URL
# - OPENROUTER_API_KEY
```

### 1.5 Environment Variables (Complete Reference)

```bash
# === GATEWAY SERVICE ===
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
JWT_SECRET=xxx
ENCRYPTION_KEY=xxx
CORS_ORIGIN=https://app.integratewise.ai

# === PIPELINE SERVICE ===
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SPINE_ENDPOINT=http://localhost:8787  # Self-reference for SPINE binding
DLQ_ALERT_THRESHOLD=100

# === CONNECTOR SERVICE ===
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# OAuth Provider Secrets
HUBSPOT_CLIENT_ID=xxx
HUBSPOT_CLIENT_SECRET=xxx
SALESFORCE_CLIENT_ID=xxx
SALESFORCE_CLIENT_SECRET=xxx
SLACK_CLIENT_ID=xxx
SLACK_CLIENT_SECRET=xxx
# ... (51 connectors)

# === INTELLIGENCE SERVICE ===
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
PYTHON_INTELLIGENCE_URL=https://python-intelligence.integratewise.ai
OPENROUTER_API_KEY=sk-or-v1-xxx
THINK_TIMEOUT_MS=30000
GOVERN_TIMEOUT_MS=5000
ACT_TIMEOUT_MS=30000

# === KNOWLEDGE SERVICE ===
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
OPENAI_API_KEY=sk-xxx
EMBEDDING_MODEL=text-embedding-3-small
CHUNK_SIZE=512
CHUNK_OVERLAP=50

# === BFF SERVICE ===
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

---

## 2. API Contracts

### 2.1 Inter-Service Communication Pattern

All service-to-service calls use a standardized pattern:

```typescript
// packages/lib/src/service-client.ts

interface ServiceCallOptions {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  retries?: number;
  idempotencyKey?: string;
}

interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: ServiceError;
  correlationId: string;
  latencyMs: number;
}

interface ServiceError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  retryable: boolean;
}

// Generic service fetch wrapper
export async function callService<T>(
  serviceBinding: Fetcher,
  path: string,
  options: ServiceCallOptions,
  context: { tenantId: string; correlationId: string }
): Promise<ServiceResponse<T>> {
  const startTime = Date.now();
  const url = `${path}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-tenant-id': context.tenantId,
    'x-correlation-id': context.correlationId,
    ...options.headers,
  };
  
  if (options.idempotencyKey) {
    headers['x-idempotency-key'] = options.idempotencyKey;
  }
  
  const fetchOptions: RequestInit = {
    method: options.method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  };
  
  // Timeout wrapper
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 30000);
  
  try {
    const response = await serviceBinding.fetch(url, fetchOptions);
    clearTimeout(timeoutId);
    
    const latencyMs = Date.now() - startTime;
    
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      return {
        success: false,
        error: {
          code: errorBody.code || `HTTP_${response.status}`,
          message: errorBody.message || response.statusText,
          details: errorBody.details,
          retryable: response.status >= 500 || response.status === 429,
        },
        correlationId: context.correlationId,
        latencyMs,
      };
    }
    
    const data = await response.json();
    return {
      success: true,
      data,
      correlationId: context.correlationId,
      latencyMs,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    return {
      success: false,
      error: {
        code: 'SERVICE_CALL_FAILED',
        message: error instanceof Error ? error.message : 'Unknown error',
        retryable: true,
      },
      correlationId: context.correlationId,
      latencyMs: Date.now() - startTime,
    };
  }
}
```

### 2.2 Normalizer → Spine Write Contract

```typescript
// Normalizer calls Spine binding to write entities

// REQUEST
interface SpineWriteRequest {
  tenant_id: string;
  entity_type: string;
  entities: SpineEntity[];
  trace_id: string;
  write_options?: {
    skip_schema_validation?: boolean;
    record_observations?: boolean;
    update_existing?: boolean;
  };
}

interface SpineEntity {
  name: string;
  source: string;
  source_id: string;
  data: Record<string, unknown>;
  metadata?: {
    ingestion_timestamp: string;
    connector_version: string;
    raw_hash: string;
  };
}

// RESPONSE
interface SpineWriteResponse {
  success: boolean;
  written: number;
  updated: number;
  failed: number;
  entities: Array<{
    source_id: string;
    spine_id: string;
    status: 'created' | 'updated' | 'failed';
    error?: string;
  }>;
  schema_observations?: Array<{
    field: string;
    type: string;
    is_new: boolean;
  }>;
  correlation_id: string;
}

// ERROR RESPONSE
interface SpineWriteError {
  code: 'SCHEMA_VIOLATION' | 'INVALID_ENTITY_TYPE' | 'WRITE_FAILED' | 'RATE_LIMITED';
  message: string;
  details: {
    tenant_id: string;
    entity_type: string;
    violations?: Array<{
      field: string;
      reason: string;
    }>;
  };
}

// ACTUAL IMPLEMENTATION
export async function writeToSpine(
  env: Env,
  request: SpineWriteRequest,
  context: { correlationId: string }
): Promise<SpineWriteResponse> {
  const response = await callService<SpineWriteResponse>(
    env.SPINE,
    `/v1/spine/${request.entity_type}`,
    {
      method: 'POST',
      body: request,
      timeoutMs: 30000,
      idempotencyKey: `${request.trace_id}-${request.entity_type}`,
    },
    {
      tenantId: request.tenant_id,
      correlationId: context.correlationId,
    }
  );
  
  if (!response.success) {
    throw new SpineWriteError(response.error!);
  }
  
  return response.data!;
}
```

### 2.3 Think → Govern Check Contract

```typescript
// Think calls Govern (via Intelligence binding) for approval

// REQUEST
interface GovernCheckRequest {
  action_proposal: ActionProposal;
  tenant_id: string;
  user_id: string;
  context: {
    entity_type: string;
    entity_id: string;
    entity_data: Record<string, unknown>;
    triggered_by: string;
    confidence_score: number;
  };
}

interface ActionProposal {
  id: string;
  type: 'create' | 'update' | 'delete' | 'notify' | 'external_call';
  target: {
    system: 'spine' | 'connector' | 'external';
    entity_type?: string;
    connector?: string;
  };
  payload: Record<string, unknown>;
  reasoning: string;
  evidence_refs: EvidenceRef[];
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  estimated_impact: {
    affected_entities: number;
    external_systems: string[];
  };
}

interface EvidenceRef {
  type: 'spine_record' | 'knowledge_chunk' | 'signal' | 'analysis';
  source: string;
  id: string;
  confidence: number;
}

// RESPONSE
interface GovernCheckResponse {
  decision: 'approved' | 'denied' | 'requires_hitl';
  approval_token?: string;  // JWT containing signed approval
  denial_reason?: string;
  hitl_requirements?: {
    minimum_role: string;
    approval_deadline: string;
    required_approvers: number;
  };
  policies_checked: Array<{
    policy_id: string;
    policy_name: string;
    result: 'passed' | 'failed' | 'warning';
  }>;
  audit_log_id: string;
  correlation_id: string;
}

// ERROR RESPONSE
interface GovernCheckError {
  code: 'POLICY_VIOLATION' | 'TIMEOUT' | 'SERVICE_ERROR';
  message: string;
  violating_policies?: string[];
}

// ACTUAL IMPLEMENTATION
export async function checkWithGovern(
  env: Env,
  request: GovernCheckRequest,
  context: { correlationId: string }
): Promise<GovernCheckResponse> {
  const response = await callService<GovernCheckResponse>(
    env.INTELLIGENCE,
    '/v1/govern/check',
    {
      method: 'POST',
      body: request,
      timeoutMs: 5000,  // Govern must be fast
    },
    {
      tenantId: request.tenant_id,
      correlationId: context.correlationId,
    }
  );
  
  if (!response.success) {
    // Govern failures default to HITL for safety
    return {
      decision: 'requires_hitl',
      hitl_requirements: {
        minimum_role: 'admin',
        approval_deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        required_approvers: 1,
      },
      policies_checked: [],
      audit_log_id: 'fallback',
      correlation_id: context.correlationId,
    };
  }
  
  return response.data!;
}
```

### 2.4 Act → Connector Write-Back Contract

```typescript
// Act calls Connector to execute actions on external systems

// REQUEST
interface ActExecutionRequest {
  action_id: string;
  tenant_id: string;
  user_id: string;
  approval_token: string;
  connector: string;
  operation: {
    type: 'create' | 'update' | 'delete';
    entity_type: string;
    data: Record<string, unknown>;
  };
  options?: {
    idempotent?: boolean;
    timeout_seconds?: number;
    retry_on_conflict?: boolean;
  };
}

// RESPONSE
interface ActExecutionResponse {
  success: boolean;
  external_id?: string;
  spine_id?: string;
  result_data?: Record<string, unknown>;
  execution_log: {
    started_at: string;
    completed_at: string;
    attempts: number;
    external_calls: Array<{
      endpoint: string;
      method: string;
      status: number;
      timestamp: string;
    }>;
  };
  correlation_id: string;
}

// ERROR RESPONSE
interface ActExecutionError {
  code: 'CONNECTOR_ERROR' | 'AUTH_FAILED' | 'RATE_LIMITED' | 'VALIDATION_ERROR' | 'TIMEOUT';
  message: string;
  external_error?: string;
  retryable: boolean;
  suggested_action?: 'retry' | 'manual_intervention' | 'cancel';
}
```

### 2.5 Entity 360 Fusion Contract

```typescript
// BFF/Think calls services to build Entity 360 view

// REQUEST
interface Entity360Request {
  tenant_id: string;
  entity_type: string;
  entity_id: string;
  include?: {
    spine_data?: boolean;
    knowledge_context?: boolean;
    signals?: boolean;
    activities?: boolean;
    related_entities?: boolean;
  };
  link_knowledge_ui?: boolean;  // Include Flow C compounding space
}

// RESPONSE
interface Entity360Response {
  entity: {
    id: string;
    type: string;
    name: string;
    source: string;
    source_id: string;
    created_at: string;
    updated_at: string;
    data: Record<string, unknown>;
  };
  spine_data?: Record<string, unknown>;
  knowledge_context?: {
    documents: KnowledgeDocument[];
    chunks: KnowledgeChunk[];
    summary?: string;
  };
  signals?: Signal[];
  activities?: Activity[];
  related_entities?: RelatedEntity[];
  knowledge_ui_items?: KnowledgeUIItem[];  // Flow C
  metadata: {
    hydration_bucket: 'B0' | 'B1' | 'B2' | 'B3' | 'B4' | 'B5' | 'B6' | 'B7';
    last_synced_at: string;
    data_sources: string[];
    confidence_score: number;
  };
  correlation_id: string;
}

interface KnowledgeDocument {
  id: string;
  filename: string;
  mime_type: string;
  source: string;
  extraction_summary?: string;
  linked_at: string;
}

interface KnowledgeChunk {
  id: string;
  text: string;
  source_document: string;
  chunk_index: number;
  similarity_score?: number;
}

interface Signal {
  id: string;
  type: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  generated_at: string;
  source: string;
}

interface Activity {
  id: string;
  type: string;
  description: string;
  performed_by: string;
  performed_at: string;
  metadata: Record<string, unknown>;
}

interface RelatedEntity {
  id: string;
  type: string;
  name: string;
  relationship: string;
  source: string;
}

interface KnowledgeUIItem {
  id: string;
  content: string;
  source: string;
  approved_by: string;
  approved_at: string;
  tags: string[];
}
```

### 2.6 Python Intelligence Contract

```typescript
// Workers call Python Intelligence for signal analysis

// REQUEST
interface PythonAnalyzeRequest {
  signal_id: string;
  tenant_id: string;
  entity_type: string;
  entity_id: string;
  hydration_bucket: string;
  entity_data: Record<string, unknown>;
  context: {
    signals: Signal[];
    activities: Activity[];
    time_range: { start: string; end: string };
  };
}

// RESPONSE
interface PythonAnalyzeResponse {
  signal_id: string;
  analysis: {
    category: 'churn_risk' | 'expansion_opportunity' | 'health_decline' | 'engagement_spike' | 'other';
    confidence: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
    reasoning: string;
    key_indicators: Array<{
      name: string;
      value: number;
      trend: 'up' | 'down' | 'stable';
    }>;
  };
  recommended_action: {
    type: string;
    description: string;
    priority: number;
    estimated_impact: string;
  };
  requires_approval: boolean;
  auto_execute: boolean;
  correlation_id: string;
}
```

---



## 3. Database Schema (Complete DDL)

### 3.1 Core Spine Tables

```sql
-- ============================================
-- TENANT CONFIGURATION
-- ============================================

CREATE TABLE tenant_spine_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL UNIQUE REFERENCES auth.users(id),
    
    -- Workspace configuration
    workspace_name TEXT NOT NULL,
    organization_type TEXT CHECK (organization_type IN ('personal', 'small_business', 'enterprise')),
    
    -- Industry/Domain
    primary_domain TEXT NOT NULL,  -- 'sales', 'support', 'product', etc.
    industry TEXT,
    departments TEXT[],  -- ['sales', 'marketing', 'support']
    
    -- Schema configuration
    baseline_schema_id UUID,
    depth_matrix_snapshot JSONB DEFAULT '{}'::jsonb,
    -- Example: {"link_knowledge_ui_to_entity360": true, "auto_approve_low_risk": false}
    
    -- Connected connectors (encrypted tokens stored here)
    connected_connectors JSONB DEFAULT '[]'::jsonb,
    -- Example: [{"provider": "hubspot", "status": "active", "connected_at": "..."}]
    
    -- Feature flags
    features_enabled JSONB DEFAULT '{}'::jsonb,
    
    -- Onboarding state
    onboarding_complete BOOLEAN DEFAULT false,
    onboarding_step INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    CONSTRAINT valid_tenant_id CHECK (tenant_id IS NOT NULL)
);

-- RLS: Users can only see their own tenant config
ALTER TABLE tenant_spine_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON tenant_spine_config
    USING (tenant_id = auth.uid());

-- ============================================
-- SPINE SCHEMA REGISTRY (Adaptive Schema)
-- ============================================

CREATE TABLE spine_schema_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    
    -- Entity definition
    entity_type TEXT NOT NULL,
    field_name TEXT NOT NULL,
    field_type TEXT NOT NULL,  -- 'string', 'number', 'boolean', 'date', 'json', 'array'
    
    -- Observation tracking
    first_observed_at TIMESTAMPTZ DEFAULT now(),
    last_observed_at TIMESTAMPTZ DEFAULT now(),
    observation_count INTEGER DEFAULT 1,
    
    -- Field metadata
    is_required BOOLEAN DEFAULT false,
    is_indexed BOOLEAN DEFAULT false,
    validation_rules JSONB,  -- {min_length: 1, max_length: 255, pattern: "..."}
    
    -- Source tracking
    observed_from_connectors TEXT[],  -- ['hubspot', 'salesforce']
    
    -- Schema status
    status TEXT DEFAULT 'observed' CHECK (status IN ('observed', 'validated', 'deprecated')),
    
    UNIQUE(tenant_id, entity_type, field_name)
);

CREATE INDEX idx_schema_registry_tenant ON spine_schema_registry(tenant_id);
CREATE INDEX idx_schema_registry_entity ON spine_schema_registry(tenant_id, entity_type);

-- Function to record field observations (called during Spine writes)
CREATE OR REPLACE FUNCTION record_spine_field_observation(
    p_tenant_id UUID,
    p_entity_type TEXT,
    p_field_name TEXT,
    p_field_type TEXT,
    p_connector TEXT
) RETURNS VOID AS $$
BEGIN
    INSERT INTO spine_schema_registry (
        tenant_id, entity_type, field_name, field_type, observed_from_connectors
    ) VALUES (
        p_tenant_id, p_entity_type, p_field_name, p_field_type, ARRAY[p_connector]
    )
    ON CONFLICT (tenant_id, entity_type, field_name) DO UPDATE SET
        last_observed_at = now(),
        observation_count = spine_schema_registry.observation_count + 1,
        observed_from_connectors = array_append_unique(
            spine_schema_registry.observed_from_connectors, 
            p_connector
        );
END;
$$ LANGUAGE plpgsql;

-- Helper function for array append unique
CREATE OR REPLACE FUNCTION array_append_unique(arr TEXT[], val TEXT)
RETURNS TEXT[] AS $$
BEGIN
    IF val = ANY(arr) THEN
        RETURN arr;
    END IF;
    RETURN array_append(arr, val);
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- CORE SPINE ENTITY TABLE
-- ============================================

CREATE TABLE entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    
    -- Entity identity
    entity_type TEXT NOT NULL,
    name TEXT NOT NULL,
    source TEXT NOT NULL,  -- Connector provider name
    source_id TEXT NOT NULL,  -- External system ID
    
    -- Core data
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    first_seen_at TIMESTAMPTZ DEFAULT now(),
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    
    -- Versioning
    version INTEGER DEFAULT 1,
    previous_versions JSONB DEFAULT '[]'::jsonb,  -- Last 5 versions
    
    -- Hydration state
    hydration_bucket TEXT DEFAULT 'B0' CHECK (
        hydration_bucket IN ('B0', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7')
    ),
    
    -- Unique constraint: One entity per tenant/source/source_id
    UNIQUE(tenant_id, source, source_id)
);

CREATE INDEX idx_entities_tenant ON entities(tenant_id);
CREATE INDEX idx_entities_type ON entities(tenant_id, entity_type);
CREATE INDEX idx_entities_hydration ON entities(tenant_id, hydration_bucket);
CREATE INDEX idx_entities_source ON entities(tenant_id, source);
CREATE INDEX idx_entities_data ON entities USING GIN(data);

-- Trigger to maintain version history
CREATE OR REPLACE FUNCTION maintain_entity_version()
RETURNS TRIGGER AS $$
BEGIN
    NEW.version = OLD.version + 1;
    NEW.previous_versions = jsonb_insert(
        COALESCE(OLD.previous_versions, '[]'::jsonb),
        '{0}',
        jsonb_build_object(
            'version', OLD.version,
            'data', OLD.data,
            'updated_at', OLD.updated_at
        )
    );
    -- Keep only last 5 versions
    IF jsonb_array_length(NEW.previous_versions) > 5 THEN
        NEW.previous_versions = NEW.previous_versions - 5;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER entity_version_trigger
    BEFORE UPDATE ON entities
    FOR EACH ROW
    EXECUTE FUNCTION maintain_entity_version();

-- ============================================
-- DOMAIN-SPECIFIC TABLES (Examples)
-- ============================================

-- Contacts
CREATE TABLE spine_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    entity_id UUID UNIQUE REFERENCES entities(id) ON DELETE CASCADE,
    
    -- Contact fields
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    phone TEXT,
    title TEXT,
    company TEXT,
    
    -- Engagement metrics
    last_contact_date TIMESTAMPTZ,
    engagement_score INTEGER DEFAULT 0,
    
    -- Sync metadata
    source TEXT NOT NULL,
    source_id TEXT NOT NULL,
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, source, source_id)
);

-- Accounts/Companies
CREATE TABLE spine_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    entity_id UUID UNIQUE REFERENCES entities(id) ON DELETE CASCADE,
    
    -- Account fields
    name TEXT NOT NULL,
    domain TEXT,
    industry TEXT,
    size_range TEXT,  -- '1-10', '11-50', '51-200', etc.
    
    -- Health metrics
    health_score INTEGER,
    churn_risk_score DECIMAL(3,2),
    expansion_score DECIMAL(3,2),
    
    -- MRR/ARR
    mrr DECIMAL(12,2),
    arr DECIMAL(12,2),
    
    source TEXT NOT NULL,
    source_id TEXT NOT NULL,
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, source, source_id)
);

-- Opportunities/Deals
CREATE TABLE spine_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    entity_id UUID UNIQUE REFERENCES entities(id) ON DELETE CASCADE,
    account_entity_id UUID REFERENCES entities(id),
    
    -- Deal fields
    name TEXT NOT NULL,
    stage TEXT NOT NULL,
    amount DECIMAL(12,2),
    probability INTEGER,
    close_date DATE,
    
    source TEXT NOT NULL,
    source_id TEXT NOT NULL,
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, source, source_id)
);

-- Activities/Interactions
CREATE TABLE spine_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    entity_id UUID REFERENCES entities(id) ON DELETE CASCADE,
    
    -- Activity fields
    activity_type TEXT NOT NULL,  -- 'email', 'call', 'meeting', 'note'
    direction TEXT,  -- 'inbound', 'outbound'
    subject TEXT,
    content TEXT,
    occurred_at TIMESTAMPTZ NOT NULL,
    
    -- Related entities
    related_entity_type TEXT,
    related_entity_id UUID,
    
    source TEXT NOT NULL,
    source_id TEXT NOT NULL,
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, source, source_id)
);

CREATE INDEX idx_activities_entity ON spine_activities(tenant_id, entity_id);
CREATE INDEX idx_activities_occurred ON spine_activities(tenant_id, occurred_at DESC);

-- Tickets (Support)
CREATE TABLE spine_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    entity_id UUID UNIQUE REFERENCES entities(id) ON DELETE CASCADE,
    contact_entity_id UUID REFERENCES entities(id),
    account_entity_id UUID REFERENCES entities(id),
    
    -- Ticket fields
    subject TEXT NOT NULL,
    status TEXT NOT NULL,  -- 'open', 'pending', 'solved', 'closed'
    priority TEXT,  -- 'low', 'medium', 'high', 'urgent'
    
    -- Metrics
    first_response_time_minutes INTEGER,
    resolution_time_minutes INTEGER,
    
    source TEXT NOT NULL,
    source_id TEXT NOT NULL,
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, source, source_id)
);
```

### 3.2 Flow B Context & Knowledge Tables

```sql
-- ============================================
-- FLOW B: UNSTRUCTURED CONTENT
-- ============================================

-- File metadata (stored in Spine)
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    
    -- File metadata
    filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    storage_path TEXT NOT NULL,  -- R2 object key
    
    -- Entity linkage
    entity_type TEXT,
    entity_id UUID REFERENCES entities(id) ON DELETE SET NULL,
    
    -- Source
    source TEXT NOT NULL,  -- 'upload', 'hubspot', 'gdrive', etc.
    source_id TEXT,  -- External file ID if from connector
    uploaded_by UUID REFERENCES auth.users(id),
    
    -- Status
    processing_status TEXT DEFAULT 'pending' 
        CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
    processing_error TEXT,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_files_entity ON files(tenant_id, entity_type, entity_id);
CREATE INDEX idx_files_status ON files(tenant_id, processing_status);

-- Context extractions (structured signals from unstructured content)
CREATE TABLE context_extractions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    file_id UUID REFERENCES files(id) ON DELETE CASCADE,
    
    -- Entity linkage
    entity_type TEXT,
    entity_id UUID REFERENCES entities(id) ON DELETE CASCADE,
    
    -- Extraction data
    extraction_type TEXT NOT NULL,  -- 'summary', 'key_phrases', 'entities', 'sentiment'
    extracted_data JSONB NOT NULL,
    confidence DECIMAL(3,2),
    
    -- Source
    extracted_by TEXT NOT NULL,  -- 'ai_model_name' or 'connector'
    extracted_at TIMESTAMPTZ DEFAULT now(),
    
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_context_extractions_entity ON context_extractions(tenant_id, entity_type, entity_id);

-- ============================================
-- KNOWLEDGE STORE (pgVector)
-- ============================================

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Knowledge chunks (Flow B content + Flow C compounding space)
CREATE TABLE knowledge_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    
    -- Content
    chunk_text TEXT NOT NULL,
    embedding vector(1536),  -- OpenAI text-embedding-3-small
    
    -- Entity linkage (nullable for unlinked content)
    entity_type TEXT,
    entity_id UUID REFERENCES entities(id) ON DELETE SET NULL,
    
    -- Source tracking
    source_type TEXT NOT NULL,  -- 'document', 'email', 'chat', 'flow_c_compound'
    source_id TEXT NOT NULL,  -- file_id or knowledge_library.id
    chunk_index INTEGER NOT NULL,  -- Position in original document
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    -- Example: {"page": 1, "section": "Introduction", "filename": "contract.pdf"}
    
    -- For Flow C compounding space
    is_compounded BOOLEAN DEFAULT false,
    compounded_at TIMESTAMPTZ,
    approved_by UUID,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, source_id, chunk_index)
);

-- Vector similarity search index
CREATE INDEX idx_knowledge_embedding ON knowledge_chunks 
    USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);

CREATE INDEX idx_knowledge_entity ON knowledge_chunks(tenant_id, entity_type, entity_id);
CREATE INDEX idx_knowledge_source ON knowledge_chunks(tenant_id, source_type, source_id);

-- Similarity search function
CREATE OR REPLACE FUNCTION search_knowledge(
    p_tenant_id UUID,
    p_query_embedding vector(1536),
    p_match_threshold FLOAT,
    p_match_count INT
)
RETURNS TABLE(
    id UUID,
    chunk_text TEXT,
    similarity FLOAT,
    source_type TEXT,
    source_id TEXT,
    entity_type TEXT,
    entity_id UUID
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        k.id,
        k.chunk_text,
        1 - (k.embedding <=> p_query_embedding) AS similarity,
        k.source_type,
        k.source_id,
        k.entity_type,
        k.entity_id
    FROM knowledge_chunks k
    WHERE k.tenant_id = p_tenant_id
        AND k.embedding IS NOT NULL
        AND 1 - (k.embedding <=> p_query_embedding) > p_match_threshold
    ORDER BY k.embedding <=> p_query_embedding
    LIMIT p_match_count;
END;
$$ LANGUAGE plpgsql;
```

### 3.3 Flow C Knowledge UI Tables

```sql
-- ============================================
-- FLOW C: KNOWLEDGE UI (TRIAGE & COMPOUNDING)
-- ============================================

-- D1 Buffer (Cloudflare D1) - Edge landing zone
-- Table: flow_c_buffer
-- Note: This is in D1 (not Supabase), schema:
/*
CREATE TABLE flow_c_buffer (
    id TEXT PRIMARY KEY,  -- UUID
    tenant_id TEXT NOT NULL,
    source TEXT NOT NULL,  -- 'mcp', 'custom', 'integratewise', 'slack'
    source_type TEXT NOT NULL,  -- 'session_summary', 'analysis', 'chat'
    content TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    metadata TEXT,  -- JSON string
    status TEXT DEFAULT 'pending',  -- 'pending', 'triaged', 'expired'
    created_at TEXT,  -- ISO timestamp
    expires_at TEXT,  -- ISO timestamp (TTL)
    INDEX idx_tenant_status (tenant_id, status),
    INDEX idx_expires (expires_at)
);
*/

-- Triage items (Supabase)
CREATE TABLE triage_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    
    -- Source reference
    d1_buffer_id TEXT,  -- Reference to D1 record
    source TEXT NOT NULL,
    source_type TEXT NOT NULL,
    
    -- Content
    content TEXT NOT NULL,
    
    -- Optional entity linkage
    entity_type TEXT,
    entity_id UUID REFERENCES entities(id),
    
    -- Triage bot evaluation
    triage_score DECIMAL(3,2),  -- 0.0 to 1.0
    triage_reason TEXT,
    bot_notes JSONB,  -- Detailed bot analysis
    
    -- User approval status
    approval_status TEXT DEFAULT 'awaiting_approval' 
        CHECK (approval_status IN ('awaiting_approval', 'approved', 'discarded', 'deferred')),
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMPTZ,
    discard_reason TEXT,
    deferred_until TIMESTAMPTZ,
    
    -- Audit
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    triaged_at TIMESTAMPTZ,
    
    -- Link to final compounding record
    knowledge_library_id UUID
);

CREATE INDEX idx_triage_status ON triage_items(tenant_id, approval_status);
CREATE INDEX idx_triage_entity ON triage_items(tenant_id, entity_type, entity_id);
CREATE INDEX idx_triage_score ON triage_items(tenant_id, triage_score DESC);

-- Knowledge Library (Compounding Space - No-Hallucination Library)
CREATE TABLE knowledge_library (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    triage_id UUID REFERENCES triage_items(id),
    
    -- Content
    content TEXT NOT NULL,
    content_embedding vector(1536),
    
    -- Entity linkage (optional)
    entity_type TEXT,
    entity_id UUID REFERENCES entities(id),
    
    -- Source provenance
    source TEXT NOT NULL,
    source_type TEXT NOT NULL,
    original_triage_id UUID,
    
    -- Approval provenance
    approved_by UUID NOT NULL REFERENCES auth.users(id),
    approved_at TIMESTAMPTZ NOT NULL,
    
    -- Provenance chain
    provenance JSONB NOT NULL DEFAULT '{}'::jsonb,
    /*
    {
        "original_source": "mcp",
        "model_used": "gpt-4",
        "confidence_original": 0.85,
        "triage_score": 0.92,
        "approval_chain": [{"user_id": "...", "action": "approved", "at": "..."}]
    }
    */
    
    -- Organization
    tags TEXT[],
    category TEXT,
    
    -- Append-only: corrections create new entries
    corrects_id UUID REFERENCES knowledge_library(id),  -- If this corrects another entry
    is_correction BOOLEAN DEFAULT false,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    
    -- Search metadata
    search_vector tsvector  -- For full-text search
);

CREATE INDEX idx_knowledge_lib_tenant ON knowledge_library(tenant_id);
CREATE INDEX idx_knowledge_lib_entity ON knowledge_library(tenant_id, entity_type, entity_id);
CREATE INDEX idx_knowledge_lib_approved ON knowledge_library(tenant_id, approved_at DESC);
CREATE INDEX idx_knowledge_lib_search ON knowledge_library USING GIN(search_vector);

-- Full-text search trigger
CREATE OR REPLACE FUNCTION update_knowledge_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := to_tsvector('english', NEW.content);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER knowledge_search_trigger
    BEFORE INSERT OR UPDATE ON knowledge_library
    FOR EACH ROW
    EXECUTE FUNCTION update_knowledge_search_vector();
```

### 3.4 Cognitive Loop Tables

```sql
-- ============================================
-- COGNITIVE LOOP: THINK → GOVERN → HITL → ACT
-- ============================================

-- Situations (what Think observes)
CREATE TABLE situations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    correlation_id TEXT NOT NULL,
    
    -- Situation description
    title TEXT NOT NULL,
    description TEXT,
    situation_type TEXT NOT NULL,  -- 'trend', 'anomaly', 'opportunity', 'risk'
    
    -- Plane status (missing data detection)
    plane_status JSONB DEFAULT '{}'::jsonb,
    /*
    {
        "spine": "present",
        "context": "partial",
        "ai_memory": "missing",
        "evidence_refs": ["ref1", "ref2"]
    }
    */
    
    -- Source context
    source_entity_type TEXT,
    source_entity_id UUID REFERENCES entities(id),
    
    -- Think output
    analysis_result JSONB,  -- Full Think analysis
    confidence_score DECIMAL(3,2),
    
    created_at TIMESTAMPTZ DEFAULT now(),
    expires_at TIMESTAMPTZ,  -- Situation relevance TTL
    
    UNIQUE(tenant_id, correlation_id)
);

CREATE INDEX idx_situations_correlation ON situations(correlation_id);
CREATE INDEX idx_situations_entity ON situations(tenant_id, source_entity_type, source_entity_id);
CREATE INDEX idx_situations_expires ON situations(expires_at);

-- Actions (governed action proposals)
CREATE TABLE actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    situation_id UUID REFERENCES situations(id),
    correlation_id TEXT NOT NULL,
    
    -- Action definition
    action_type TEXT NOT NULL,  -- 'create', 'update', 'delete', 'notify'
    target_system TEXT NOT NULL,  -- 'spine', 'connector', 'external'
    target_entity_type TEXT,
    
    -- Proposed change
    proposed_payload JSONB NOT NULL,
    reasoning TEXT NOT NULL,
    evidence_refs JSONB,  -- Array of EvidenceRef
    
    -- Risk assessment
    risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    estimated_impact JSONB,
    
    -- Governance state
    status TEXT DEFAULT 'pending_govern' 
        CHECK (status IN ('pending_govern', 'pending_hitl', 'approved', 'denied', 'executing', 'completed', 'failed')),
    
    -- Govern approval
    govern_decision JSONB,  -- {decision, policies_checked, timestamp}
    approval_token TEXT,  -- JWT for Act execution
    
    -- HITL approval
    hitl_required BOOLEAN DEFAULT false,
    hitl_approved_by UUID REFERENCES auth.users(id),
    hitl_approved_at TIMESTAMPTZ,
    hitl_denial_reason TEXT,
    
    -- Execution
    executed_at TIMESTAMPTZ,
    execution_result JSONB,
    execution_error TEXT,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, correlation_id)
);

CREATE INDEX idx_actions_status ON actions(tenant_id, status);
CREATE INDEX idx_actions_situation ON actions(situation_id);
CREATE INDEX idx_actions_correlation ON actions(correlation_id);

-- Governance audit log
CREATE TABLE governance_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    correlation_id TEXT NOT NULL,
    action_id UUID REFERENCES actions(id),
    
    -- Event details
    event_type TEXT NOT NULL,  -- 'proposal_created', 'govern_check', 'hitl_decision', 'act_executed'
    actor TEXT NOT NULL,  -- 'system', 'user:{id}', 'service:{name}'
    
    -- Data
    before_state JSONB,
    after_state JSONB,
    decision_reason TEXT,
    
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_governance_audit ON governance_audit_log(tenant_id, correlation_id, created_at DESC);

-- Decision memory (for Adjust feedback loop)
CREATE TABLE decision_memory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    action_id UUID REFERENCES actions(id),
    
    -- The decision made
    decision_type TEXT NOT NULL,  -- 'approved', 'denied', 'modified'
    original_proposal JSONB,
    final_action JSONB,
    
    -- User feedback
    feedback_reason TEXT,  -- Why user approved/denied
    user_correction JSONB,  -- What user changed
    
    -- Learning
    feature_vector JSONB,  -- Extracted features for ML
    outcome_score DECIMAL(3,2),  -- Was the decision correct (validated later)
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Signals (alerts for dashboard)
CREATE TABLE signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    correlation_id TEXT,
    
    -- Signal content
    signal_type TEXT NOT NULL,  -- 'churn_risk', 'expansion', 'health_change', 'engagement'
    severity TEXT CHECK (severity IN ('info', 'warning', 'critical')),
    title TEXT NOT NULL,
    description TEXT,
    
    -- Source
    entity_type TEXT,
    entity_id UUID REFERENCES entities(id),
    generated_by TEXT NOT NULL,  -- 'python_intelligence', 'think', 'connector'
    
    -- Analysis
    confidence DECIMAL(3,2),
    key_indicators JSONB,
    recommended_action_id UUID REFERENCES actions(id),
    
    -- UI state
    acknowledged_by UUID REFERENCES auth.users(id),
    acknowledged_at TIMESTAMPTZ,
    dismissed_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    expires_at TIMESTAMPTZ
);

CREATE INDEX idx_signals_tenant ON signals(tenant_id, created_at DESC);
CREATE INDEX idx_signals_entity ON signals(tenant_id, entity_type, entity_id);
CREATE INDEX idx_signals_unack ON signals(tenant_id, acknowledged_at) WHERE acknowledged_at IS NULL;
```

### 3.5 Idempotency & Queue Tables

```sql
-- ============================================
-- IDEMPOTENCY & QUEUE STATE
-- ============================================

-- Idempotency keys (7-day TTL via cron)
CREATE TABLE idempotency_keys (
    key TEXT PRIMARY KEY,
    tenant_id UUID NOT NULL,
    
    -- Request fingerprint
    request_hash TEXT NOT NULL,
    
    -- Response storage (for replay)
    response_status INTEGER,
    response_body TEXT,
    response_headers TEXT,  -- JSON
    
    created_at TIMESTAMPTZ DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL  -- 7 days from creation
);

CREATE INDEX idx_idempotency_expires ON idempotency_keys(expires_at);

-- Cron to clean expired keys
-- Runs daily: DELETE FROM idempotency_keys WHERE expires_at < now();

-- Queue dead letter tracking
CREATE TABLE queue_dlq_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    queue_name TEXT NOT NULL,
    message_id TEXT NOT NULL,
    tenant_id UUID,
    
    -- Message content (truncated if large)
    message_preview TEXT,
    message_full JSONB,
    
    -- Failure info
    error_message TEXT,
    error_stack TEXT,
    failed_at TIMESTAMPTZ DEFAULT now(),
    attempts INTEGER DEFAULT 0,
    
    -- Processing
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMPTZ,
    processed_by TEXT,
    resolution TEXT  -- 'manual_retry', 'discarded', 'bug_fix'
);

CREATE INDEX idx_dlq_queue ON queue_dlq_log(queue_name, processed, failed_at DESC);

-- Sync state for connectors (cursor management)
CREATE TABLE connector_sync_state (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES auth.users(id),
    provider TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    
    -- Cursor state
    last_synced_at TIMESTAMPTZ,
    cursor TEXT,  -- Provider-specific cursor/token
    since_timestamp TIMESTAMPTZ,  -- For timestamp-based sync
    
    -- Sync metadata
    sync_phase TEXT CHECK (sync_phase IN ('creamy', 'needed', 'delta')),
    records_synced INTEGER DEFAULT 0,
    last_record_id TEXT,
    
    -- Error tracking
    consecutive_errors INTEGER DEFAULT 0,
    last_error TEXT,
    last_error_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, provider, entity_type)
);

CREATE INDEX idx_sync_state_tenant ON connector_sync_state(tenant_id, provider);
```



---

## 4. Data Transformation Examples

### 4.1 Flow A: HubSpot Contact Through 8-Stage Pipeline

This example shows a real HubSpot webhook payload transforming through each pipeline stage.

```typescript
// ============================================================================
// STAGE 0: INPUT (From HubSpot Webhook)
// ============================================================================

const hubspotWebhookPayload = {
  "eventId": 123456789,
  "subscriptionId": 12345,
  "portalId": 9876543,
  "appId": 123456,
  "occurredAt": 1715432100000,
  "subscriptionType": "contact.creation",
  "attemptNumber": 0,
  "objectId": 12345,
  "changeFlag": "NEW",
  "changeSource": "CRM",
  "propertyName": "createdate",
  "propertyValue": "1715432100000"
};

// Followed by fetch to HubSpot API to get full contact:
const hubspotContactData = {
  "vid": 12345,
  "properties": {
    "firstname": { "value": "John" },
    "lastname": { "value": "Doe" },
    "email": { "value": "john.doe@example.com" },
    "phone": { "value": "+1-555-0123" },
    "company": { "value": "Acme Corp" },
    "jobtitle": { "value": "VP of Engineering" },
    "createdate": { "value": "1715432100000" },
    "hs_object_id": { "value": "12345" },
    "lastmodifieddate": { "value": "1715432100000" }
  },
  "identity-profiles": [...],
  "associations": {
    "companies": { "results": [{"id": 67890}] }
  }
};

// ============================================================================
// STAGE 1: ANALYZE (Pipeline Envelope Creation)
// ============================================================================

const stage1_AnalyzeOutput = {
  // Pipeline envelope metadata
  meta: {
    version: "2.0",
    trace_id: "trace_hubspot_contact_12345_1715432100",
    correlation_id: "corr_abc123def456",
    tenant_id: "550e8400-e29b-41d4-a716-446655440000",
    
    // Source information
    source: {
      provider: "hubspot",
      connector_version: "2.1.0",
      connection_id: "conn_hubspot_main",
      ingestion_method: "webhook",  // or "sync"
      raw_event_type: "contact.creation",
      raw_record_id: "12345"
    },
    
    // Timing
    timing: {
      received_at: "2024-05-11T12:15:00.000Z",
      source_timestamp: "2024-05-11T12:15:00.000Z",
      processing_stages: [
        { stage: "analyze", started_at: "2024-05-11T12:15:00.100Z", completed_at: "2024-05-11T12:15:00.150Z" }
      ]
    },
    
    // Data classification
    data_kind: "entity",  // entity | activity | file | event
    confidence: {
      source_reliability: 0.95,
      data_completeness: 0.8
    }
  },
  
  // Raw payload preserved
  raw: hubspotContactData,
  
  // Placeholder for downstream stages
  analyzed: {
    schema_hints: {
      detected_entity_type: "contact",
      detected_relationships: ["company"],
      field_count: 8,
      has_pii: true
    }
  },
  classified: null,
  filtered: null,
  refined: null,
  extracted: null,
  validated: null,
  sectorized: null
};

// ============================================================================
// STAGE 2: CLASSIFY (Entity Type Resolution)
// ============================================================================

const stage2_ClassifyOutput = {
  ...stage1_AnalyzeOutput,
  meta: {
    ...stage1_AnalyzeOutput.meta,
    timing: {
      ...stage1_AnalyzeOutput.meta.timing,
      processing_stages: [
        ...stage1_AnalyzeOutput.meta.timing.processing_stages,
        { stage: "classify", started_at: "2024-05-11T12:15:00.200Z", completed_at: "2024-05-11T12:15:00.280Z" }
      ]
    }
  },
  
  classified: {
    entity_type: "contact",  // Resolved canonical type
    classification_method: "source_mapping",  // source_mapping | inference | manual
    classification_confidence: 0.98,
    
    // Canonical identity (may change if merged/deduped later)
    canonical_identity: {
      temporary_id: "temp_hubspot_12345",
      merge_candidates: [],  // IDs of potential duplicates
      merge_confidence: null
    },
    
    // Relationship classification
    relationships: [
      {
        type: "belongs_to",
        target_entity_type: "account",
        target_source: "hubspot",
        target_source_id: "67890",
        confidence: 0.95
      }
    ],
    
    // Routing decision
    flow_route: "A",  // A | B | C
    spine_writable: true,
    knowledge_destination: null  // Only for Flow B
  }
};

// ============================================================================
// STAGE 3: FILTER (Schema & Policy Gating)
// ============================================================================

// First, system fetches tenant's resolved schema:
const tenantResolvedSchema = {
  tenant_id: "550e8400-e29b-41d4-a716-446655440000",
  allowed_entity_types: ["contact", "account", "opportunity", "activity"],
  entity_config: {
    contact: {
      allowed_fields: ["first_name", "last_name", "email", "phone", "title", "company"],
      required_fields: ["email"],
      field_validations: {
        email: { pattern: "^[^@]+@[^@]+$" }
      }
    }
  },
  policy_rules: {
    pii_handling: "redact_log",  // redact_log | block | allow
    external_sharing: false
  }
};

const stage3_FilterOutput = {
  ...stage2_ClassifyOutput,
  meta: {
    ...stage2_ClassifyOutput.meta,
    timing: {
      ...stage2_ClassifyOutput.meta.timing,
      processing_stages: [
        ...stage2_ClassifyOutput.meta.timing.processing_stages,
        { stage: "filter", started_at: "2024-05-11T12:15:00.300Z", completed_at: "2024-05-11T12:15:00.350Z" }
      ]
    }
  },
  
  filtered: {
    // Schema compliance check
    schema_compliant: true,
    entity_type_allowed: true,  // "contact" in allowed_entity_types
    
    // Field filtering
    fields_analysis: {
      total_fields: 8,
      allowed_fields: 6,
      dropped_fields: ["createdate", "hs_object_id"],  // Internal HubSpot fields
      dropped_reason: "not_in_schema"
    },
    
    // Policy checks
    policy_checks: {
      pii_detected: ["email", "phone"],
      pii_action: "allow_with_redaction",
      compliance_passed: true
    },
    
    // Filter decision
    drop_record: false,
    drop_reason: null,
    quarantine: false
  }
};

// If drop_record were true, pipeline would end here and message sent to DLQ

// ============================================================================
// STAGE 4: REFINE (Data Cleaning & Normalization)
// ============================================================================

const stage4_RefineOutput = {
  ...stage3_FilterOutput,
  meta: {
    ...stage3_FilterOutput.meta,
    timing: {
      ...stage3_FilterOutput.meta.timing,
      processing_stages: [
        ...stage3_FilterOutput.meta.timing.processing_stages,
        { stage: "refine", started_at: "2024-05-11T12:15:00.400Z", completed_at: "2024-05-11T12:15:00.550Z" }
      ]
    }
  },
  
  refined: {
    // Canonical field mapping
    field_mapping: {
      "firstname": "first_name",
      "lastname": "last_name",
      "email": "email",
      "phone": "phone",
      "jobtitle": "title",
      "company": "company_name"
    },
    
    // Cleaned data
    cleaned_data: {
      first_name: "John",
      last_name: "Doe",
      email: "john.doe@example.com",
      phone: "+1-555-0123",
      title: "VP of Engineering",
      company_name: "Acme Corp"
    },
    
    // Data quality metrics
    quality_score: 0.92,
    transformations: [
      { field: "phone", action: "normalized_e164", original: "555-0123", result: "+1-555-0123" },
      { field: "email", action: "lowercased", original: "John.Doe@Example.COM" }
    ],
    
    // Name composition for display
    display_name: "John Doe",
    name_confidence: 1.0
  }
};

// ============================================================================
// STAGE 5: EXTRACT (Structured Data Extraction)
// ============================================================================

const stage5_ExtractOutput = {
  ...stage4_RefineOutput,
  meta: {
    ...stage4_RefineOutput.meta,
    timing: {
      ...stage4_RefineOutput.meta.timing,
      processing_stages: [
        ...stage4_RefineOutput.meta.timing.processing_stages,
        { stage: "extract", started_at: "2024-05-11T12:15:00.600Z", completed_at: "2024-05-11T12:15:00.750Z" }
      ]
    }
  },
  
  extracted: {
    // Key identifiers
    identifiers: {
      email_primary: "john.doe@example.com",
      email_domain: "example.com",
      phone_normalized: "+15550123"
    },
    
    // Derived attributes
    derived: {
      seniority_level: "executive",  // From title analysis
      department: "engineering",      // From title analysis
      is_decision_maker: true
    },
    
    // Enrichment hints (for later async enrichment)
    enrichment_opportunities: [
      { type: "company_data", source: "clearbit", priority: "medium" },
      { type: "social_profiles", source: "linkedin", priority: "low" }
    ],
    
    // Extraction metadata
    extraction_confidence: 0.88,
    extraction_model: null  // Would be set if AI extraction used
  }
};

// ============================================================================
// STAGE 6: VALIDATE (Quality Gates)
// ============================================================================

const stage6_ValidateOutput = {
  ...stage5_ExtractOutput,
  meta: {
    ...stage5_ExtractOutput.meta,
    timing: {
      ...stage5_ExtractOutput.meta.timing,
      processing_stages: [
        ...stage5_ExtractOutput.meta.timing.processing_stages,
        { stage: "validate", started_at: "2024-05-11T12:15:00.800Z", completed_at: "2024-05-11T12:15:00.900Z" }
      ]
    }
  },
  
  validated: {
    // Validation results
    validations: [
      { rule: "required_fields", field: "email", passed: true },
      { rule: "email_format", field: "email", passed: true },
      { rule: "phone_format", field: "phone", passed: true },
      { rule: "name_length", field: "first_name", passed: true, value: 4 },
      { rule: "no_spam_indicators", passed: true }
    ],
    
    overall_valid: true,
    validation_score: 1.0,
    
    // Quarantine decision (if validation fails)
    quarantine_reason: null,
    
    // Ready for write
    approved_for_write: true
  }
};

// If validation failed, record might be quarantined for manual review

// ============================================================================
// STAGE 7: SANITY SCAN (PII & Security)
// ============================================================================

const stage7_SanityOutput = {
  ...stage6_ValidateOutput,
  meta: {
    ...stage6_ValidateOutput.meta,
    timing: {
      ...stage6_ValidateOutput.meta.timing,
      processing_stages: [
        ...stage6_ValidateOutput.meta.timing.processing_stages,
        { stage: "sanity", started_at: "2024-05-11T12:15:00.950Z", completed_at: "2024-05-11T12:15:01.000Z" }
      ]
    }
  },
  
  sanity: {
    // PII detection
    pii_scan: {
      detected: ["email", "phone"],
      redacted_from_logs: true,
      encryption_required: false
    },
    
    // Malware/file scan (if file attachments)
    security_scan: {
      scanned: false,  // No files in this record
      threats_detected: []
    },
    
    // Data anomaly detection
    anomaly_check: {
      unusual_patterns: [],
      duplicate_risk: "low",
      data_consistency: "passed"
    },
    
    // Final sanity score
    sanity_score: 1.0,
    passed: true
  }
};

// ============================================================================
// STAGE 8: SECTORIZE (Write to Spine)
// ============================================================================

const stage8_SectorizeOutput = {
  ...stage7_SanityOutput,
  meta: {
    ...stage7_SanityOutput.meta,
    timing: {
      ...stage7_SanityOutput.meta.timing,
      processing_stages: [
        ...stage7_SanityOutput.meta.timing.processing_stages,
        { stage: "sectorize", started_at: "2024-05-11T12:15:01.050Z", completed_at: "2024-05-11T12:15:01.200Z" }
      ]
    }
  },
  
  sectorized: {
    // Final Spine entity
    spine_entity: {
      entity_type: "contact",
      name: "John Doe",
      source: "hubspot",
      source_id: "12345",
      data: {
        first_name: "John",
        last_name: "Doe",
        email: "john.doe@example.com",
        phone: "+1-555-0123",
        title: "VP of Engineering",
        company_name: "Acme Corp",
        // Derived fields
        seniority_level: "executive",
        department: "engineering",
        is_decision_maker: true
      },
      metadata: {
        ingestion_timestamp: "2024-05-11T12:15:01.200Z",
        connector_version: "2.1.0",
        raw_hash: "sha256:abc123...",
        pipeline_version: "2.0"
      }
    },
    
    // Write operation result
    write_result: {
      spine_id: "550e8400-e29b-41d4-a716-446655440001",
      status: "created",  // created | updated | unchanged
      operation: "upsert",
      conflict_key: "tenant_id+source+source_id"
    },
    
    // Hydration bucket assignment
    hydration: {
      bucket: "B3",  // First hydration (contact only)
      promotion_criteria: {
        to_b4: "link_account",  // Needs company link
        to_b5: "ai_connected"   // Needs AI analysis
      }
    },
    
    // Downstream triggers
    triggers: {
      entity360_refresh: true,
      signal_analysis: false,  // B3 not signal-ready yet
      knowledge_update: false
    }
  }
};

// ============================================================================
// FINAL OUTPUT: Spine Write + Schema Observations
// ============================================================================

const finalSpineWrite = {
  // Entities table insert
  entity: {
    id: "550e8400-e29b-41d4-a716-446655440001",
    tenant_id: "550e8400-e29b-41d4-a716-446655440000",
    entity_type: "contact",
    name: "John Doe",
    source: "hubspot",
    source_id: "12345",
    data: {
      first_name: "John",
      last_name: "Doe",
      email: "john.doe@example.com",
      phone: "+1-555-0123",
      title: "VP of Engineering",
      company_name: "Acme Corp",
      seniority_level: "executive",
      department: "engineering",
      is_decision_maker: true
    },
    created_at: "2024-05-11T12:15:01.200Z",
    updated_at: "2024-05-11T12:15:01.200Z",
    hydration_bucket: "B3"
  },
  
  // Schema observations recorded
  schema_observations: [
    { field: "first_name", type: "string", is_new: false },
    { field: "last_name", type: "string", is_new: false },
    { field: "email", type: "string", is_new: false },
    { field: "phone", type: "string", is_new: false },
    { field: "title", type: "string", is_new: false },
    { field: "company_name", type: "string", is_new: false },
    { field: "seniority_level", type: "string", is_new: true, derived: true },
    { field: "department", type: "string", is_new: true, derived: true },
    { field: "is_decision_maker", type: "boolean", is_new: true, derived: true }
  ]
};
```

### 4.2 Flow B: PDF Document Through Pipeline

```typescript
// ============================================================================
// INPUT: PDF Upload
// ============================================================================

const pdfUpload = {
  file: Buffer,  // PDF binary
  metadata: {
    filename: "Q2_Contract_AcmeCorp.pdf",
    size_bytes: 2457600,
    mime_type: "application/pdf",
    uploaded_by: "user_123",
    tenant_id: "550e8400-e29b-41d4-a716-446655440000",
    entity_context: {
      entity_type: "account",
      entity_id: "550e8400-e29b-41d4-a716-446655440002"  // Acme Corp account
    }
  }
};

// ============================================================================
// STAGE 1: ANALYZE
// ============================================================================

const flowB_Stage1 = {
  meta: {
    trace_id: "trace_pdf_q2contract_1715432100",
    tenant_id: "550e8400-e29b-41d4-a716-446655440000",
    data_kind: "file",
    source: { provider: "upload", ingestion_method: "api" }
  },
  raw: {
    storage_path: "r2://tenant-xxx/files/Q2_Contract_AcmeCorp.pdf",
    metadata: pdfUpload.metadata
  },
  analyzed: {
    file_analysis: {
      mime_type: "application/pdf",
      size_bytes: 2457600,
      page_count: 15,  // From PDF header
      has_text_layer: true,
      is_scanned: false,
      encryption_status: "none"
    }
  }
};

// ============================================================================
// STAGE 2: CLASSIFY
// ============================================================================

const flowB_Stage2 = {
  ...flowB_Stage1,
  classified: {
    entity_type: "file",  // Special entity type for files
    document_type: "contract",
    document_category: "legal",
    confidence: 0.95,
    entity_link: {
      entity_type: "account",
      entity_id: "550e8400-e29b-41d4-a716-446655440002",
      link_confidence: 1.0  // Explicit from upload context
    },
    flow_route: "B"
  }
};

// ============================================================================
// STAGE 4: REFINE (OCR + Text Extraction)
// ============================================================================

const flowB_Stage4 = {
  ...flowB_Stage2,
  refined: {
    text_extraction: {
      method: "native_pdf",  // native_pdf | ocr | hybrid
      extracted_text: `MASTER SERVICES AGREEMENT...`,
      text_length: 15420,
      languages: ["en"],
      extraction_confidence: 0.98
    },
    document_structure: {
      pages: 15,
      sections: [
        { title: "Agreement Terms", page: 1 },
        { title: "Payment Schedule", page: 5 },
        { title: "Termination Clause", page: 12 }
      ]
    }
  }
};

// ============================================================================
// STAGE 5: EXTRACT (NLP + Entity Extraction)
// ============================================================================

const flowB_Stage5 = {
  ...flowB_Stage4,
  extracted: {
    entities: [
      { type: "company", value: "Acme Corp", confidence: 0.99 },
      { type: "monetary", value: "$50,000", context: "annual value" },
      { type: "date", value: "2024-06-01", context: "start date" },
      { type: "date", value: "2025-05-31", context: "end date" }
    ],
    key_phrases: [
      "annual recurring revenue",
      "auto-renewal clause",
      "termination with 30 days notice"
    ],
    sentiment: "neutral",
    summary: "12-month MSA with Acme Corp for $50K ARR, auto-renewing June 2025"
  }
};

// ============================================================================
// STAGE 8: SECTORIZE (Dual Write: Spine + Knowledge)
// ============================================================================

const flowB_Stage8 = {
  ...flowB_Stage5,
  sectorized: {
    // Write 1: Spine (structured references)
    spine_writes: {
      files: {
        id: "file_xxx",
        tenant_id: "550e8400-e29b-41d4-a716-446655440000",
        filename: "Q2_Contract_AcmeCorp.pdf",
        mime_type: "application/pdf",
        size_bytes: 2457600,
        storage_path: "r2://tenant-xxx/files/Q2_Contract_AcmeCorp.pdf",
        entity_type: "account",
        entity_id: "550e8400-e29b-41d4-a716-446655440002",
        processing_status: "completed"
      },
      context_extractions: {
        id: "extr_xxx",
        tenant_id: "550e8400-e29b-41d4-a716-446655440000",
        file_id: "file_xxx",
        entity_type: "account",
        entity_id: "550e8400-e29b-41d4-a716-446655440002",
        extraction_type: "contract_summary",
        extracted_data: {
          contract_value: 50000,
          currency: "USD",
          start_date: "2024-06-01",
          end_date: "2025-05-31",
          renewal_type: "auto",
          key_terms: ["30-day termination notice", "annual billing"]
        },
        confidence: 0.92
      }
    },
    
    // Write 2: Knowledge Queue (chunks for vector DB)
    knowledge_queue_message: {
      tenant_id: "550e8400-e29b-41d4-a716-446655440000",
      source_type: "document",
      source_id: "file_xxx",
      entity_type: "account",
      entity_id: "550e8400-e29b-41d4-a716-446655440002",
      content: flowB_Stage4.refined.text_extraction.extracted_text,
      chunks: [
        { index: 0, text: "MASTER SERVICES AGREEMENT...", start_char: 0, end_char: 512 },
        { index: 1, text: "This agreement between...", start_char: 512, end_char: 1024 },
        // ... 30 chunks total
      ],
      metadata: {
        filename: "Q2_Contract_AcmeCorp.pdf",
        page_count: 15,
        extraction_confidence: 0.98
      }
    }
  }
};

// After KNOWLEDGE_QUEUE processing:
const knowledgeStoreResult = {
  chunks_stored: 30,
  embeddings_generated: 30,
  linked_to_entity: "550e8400-e29b-41d4-a716-446655440002",
  search_indexed: true
};
```

### 4.3 Flow C: AI Session Summary Through Triage

```typescript
// ============================================================================
// INPUT: AI Twin Session Summary
// ============================================================================

const aiSessionSummary = {
  session_id: "session_abc123",
  tenant_id: "550e8400-e29b-41d4-a716-446655440000",
  user_id: "user_456",
  source: "integratewise",  // Our AI Twin
  content: {
    summary: "User discussed Q3 renewal concerns with Acme Corp. Key points: pricing sensitivity, exploring alternatives, needs executive sponsor.",
    key_insights: [
      "Renewal at risk (60% confidence)",
      "Price is primary concern",
      "Competitor mentions: VendorX, VendorY"
    ],
    suggested_actions: [
      "Schedule executive business review",
      "Prepare discount options"
    ],
    entity_context: {
      entity_type: "account",
      entity_id: "550e8400-e29b-41d4-a716-446655440002",
      confidence: 0.85
    }
  },
  model: "gpt-4",
  confidence: 0.75,
  timestamp: "2024-05-11T14:30:00.000Z"
};

// ============================================================================
// STEP 1: Write to D1 Buffer
// ============================================================================

const d1BufferRecord = {
  id: "d1_buf_xxx",
  tenant_id: "550e8400-e29b-41d4-a716-446655440000",
  source: "integratewise",
  source_type: "session_summary",
  content: JSON.stringify(aiSessionSummary.content),
  entity_type: "account",
  entity_id: "550e8400-e29b-41d4-a716-446655440002",
  metadata: JSON.stringify({
    session_id: aiSessionSummary.session_id,
    user_id: aiSessionSummary.user_id,
    model: aiSessionSummary.model,
    confidence: aiSessionSummary.confidence
  }),
  status: "pending",
  created_at: aiSessionSummary.timestamp,
  expires_at: "2024-05-18T14:30:00.000Z"  // 7-day TTL
};

// ============================================================================
// STEP 2: Triage Bot Evaluation
// ============================================================================

const triageBotEvaluation = {
  d1_buffer_id: "d1_buf_xxx",
  evaluation: {
    relevance_score: 0.92,  // High relevance - mentions specific account
    quality_score: 0.85,    // Well-structured, actionable
    novelty_score: 0.78,    // Similar to previous summary about this account
    
    // 7-day memory check
    similar_items: [
      { id: "prev_123", similarity: 0.65, action_taken: "approved" }
    ],
    
    // Value-add assessment
    value_add: {
      new_information: true,
      actionable: true,
      time_sensitive: true  // Renewal concern
    },
    
    // Final score
    triage_score: 0.88,
    decision: "pass_to_triage",  // pass_to_triage | auto_discard
    reason: "High-value actionable insight about at-risk renewal"
  }
};

// ============================================================================
// STEP 3: Create Triage Item
// ============================================================================

const triageItem = {
  id: "triage_xxx",
  tenant_id: "550e8400-e29b-41d4-a716-446655440000",
  d1_buffer_id: "d1_buf_xxx",
  source: "integratewise",
  source_type: "session_summary",
  content: aiSessionSummary.content.summary,
  entity_type: "account",
  entity_id: "550e8400-e29b-41d4-a716-446655440002",
  
  triage_score: 0.88,
  triage_reason: "High-value actionable insight about at-risk renewal",
  bot_notes: {
    full_evaluation: triageBotEvaluation,
    extracted_insights: aiSessionSummary.content.key_insights,
    suggested_actions: aiSessionSummary.content.suggested_actions
  },
  
  approval_status: "awaiting_approval",
  created_at: "2024-05-11T14:35:00.000Z",
  triaged_at: "2024-05-11T14:35:00.000Z"
};

// ============================================================================
// STEP 4: User Approves (via UI or Slack)
// ============================================================================

// PATCH /api/v1/knowledge/triage/triage_xxx
const approvalRequest = {
  action: "approve",  // approve | discard | defer
  reason: "Accurate assessment, scheduling EBR"  // Optional
};

const approvedTriageItem = {
  ...triageItem,
  approval_status: "approved",
  approved_by: "user_456",
  approved_at: "2024-05-11T15:00:00.000Z"
};

// ============================================================================
// STEP 5: Memory Consolidator → Compounding Space
// ============================================================================

const consolidatedMemory = {
  id: "kl_xxx",
  tenant_id: "550e8400-e29b-41d4-a716-446655440000",
  triage_id: "triage_xxx",
  
  content: "Q3 renewal at risk for Acme Corp (60% confidence). Primary concern: pricing. Competitors mentioned: VendorX, VendorY. Recommended: Executive business review, discount options.",
  content_embedding: [0.023, -0.045, ...],  // 1536-dim vector
  
  entity_type: "account",
  entity_id: "550e8400-e29b-41d4-a716-446655440002",
  
  source: "integratewise",
  source_type: "session_summary",
  original_triage_id: "triage_xxx",
  
  approved_by: "user_456",
  approved_at: "2024-05-11T15:00:00.000Z",
  
  provenance: {
    original_source: "integratewise",
    model_used: "gpt-4",
    confidence_original: 0.75,
    triage_score: 0.88,
    approval_chain: [
      { user_id: "user_456", action: "approved", at: "2024-05-11T15:00:00.000Z", reason: "Accurate assessment" }
    ]
  },
  
  tags: ["renewal", "risk", "pricing", "acme_corp"],
  category: "risk_assessment"
};

// ============================================================================
// STEP 6: Optional Entity 360 Linkage
// ============================================================================

// If tenant_spine_config.depth_matrix_snapshot.link_knowledge_ui_to_entity360 = true:

const entity360View = {
  entity: { /* ... Acme Corp account data ... */ },
  knowledge_ui_items: [
    {
      id: "kl_xxx",
      content: consolidatedMemory.content,
      source: "integratewise",
      approved_by: "user_456",
      approved_at: "2024-05-11T15:00:00.000Z",
      tags: consolidatedMemory.tags
    }
  ],
  // Think can reference this in reasoning but CANNOT cite as Spine truth
};

// If user later creates an action based on this:
const thinkProposal = {
  type: "create",
  target: { system: "spine", entity_type: "task" },
  payload: {
    title: "Schedule EBR for Acme Corp renewal",
    due_date: "2024-05-18"
  },
  reasoning: "Knowledge UI indicates renewal risk (60% confidence). Scheduling EBR to address pricing concerns.",
  evidence_refs: [
    { type: "knowledge_ui", source: "knowledge_library", id: "kl_xxx", confidence: 0.75 }
  ],
  // Goes through Govern → HITL → Act → pipeline → Spine (indirect write)
};
```



---

## 5. Queue Consumers

### 5.1 Pipeline Queue Consumer

```typescript
// services/pipeline/src/queue-consumer.ts

import { processStage } from './stages';
import { writeToSpine } from './spine-client';
import { checkIdempotency, recordIdempotency } from './idempotency';
import { logPipelineStep, logError } from './observability';

export interface PipelineMessage {
  version: string;
  trace_id: string;
  correlation_id: string;
  tenant_id: string;
  stage: 'analyze' | 'classify' | 'filter' | 'refine' | 'extract' | 'validate' | 'sanity' | 'sectorize';
  payload: PipelinePayload;
  metadata: {
    attempt: number;
    received_at: string;
    source: string;
    idempotency_key?: string;
  };
}

interface PipelinePayload {
  meta: PipelineMeta;
  raw: unknown;
  analyzed?: AnalyzedData;
  classified?: ClassifiedData;
  filtered?: FilterData;
  refined?: RefinedData;
  extracted?: ExtractedData;
  validated?: ValidatedData;
  sanity?: SanityData;
  sectorized?: SectorizedData;
}

// Main queue consumer handler
export async function consumePipelineQueue(
  batch: MessageBatch<PipelineMessage>,
  env: Env
): Promise<void> {
  const results = await Promise.allSettled(
    batch.messages.map(msg => processPipelineMessage(msg, env))
  );
  
  // Acknowledge processed messages
  for (let i = 0; i < batch.messages.length; i++) {
    const result = results[i];
    const message = batch.messages[i];
    
    if (result.status === 'fulfilled') {
      message.ack();
    } else {
      await handlePipelineFailure(message, result.reason, env);
    }
  }
}

async function processPipelineMessage(
  message: Message<PipelineMessage>,
  env: Env
): Promise<void> {
  const startTime = Date.now();
  const { trace_id, tenant_id, stage, payload, metadata } = message.body;
  
  // Check idempotency
  if (metadata.idempotency_key) {
    const isDuplicate = await checkIdempotency(env, metadata.idempotency_key);
    if (isDuplicate) {
      logPipelineStep(env, {
        trace_id,
        tenant_id,
        stage: 'idempotency_check',
        status: 'duplicate_detected',
        duration_ms: Date.now() - startTime,
      });
      return; // Already processed
    }
  }
  
  try {
    // Process the current stage
    const result = await processStage(stage, payload, env, {
      tenantId: tenant_id,
      correlationId: trace_id,
    });
    
    // Determine next stage
    const nextStage = getNextStage(stage, result);
    
    if (nextStage === 'complete') {
      // Final stage - write to Spine
      await finalizePipeline(result, env, trace_id, tenant_id);
    } else {
      // Enqueue for next stage
      await env.PIPELINE_QUEUE.send({
        version: '2.0',
        trace_id,
        correlation_id: trace_id,
        tenant_id,
        stage: nextStage,
        payload: result,
        metadata: {
          attempt: 0,
          received_at: new Date().toISOString(),
          source: metadata.source,
          idempotency_key: metadata.idempotency_key,
        },
      });
    }
    
    // Record idempotency
    if (metadata.idempotency_key) {
      await recordIdempotency(env, metadata.idempotency_key, {
        status: 'processed',
        stage_completed: stage,
        timestamp: new Date().toISOString(),
      });
    }
    
    // Log success
    logPipelineStep(env, {
      trace_id,
      tenant_id,
      stage,
      status: 'success',
      duration_ms: Date.now() - startTime,
      next_stage: nextStage,
    });
    
  } catch (error) {
    throw new PipelineStageError(stage, error, trace_id);
  }
}

async function handlePipelineFailure(
  message: Message<PipelineMessage>,
  error: Error,
  env: Env
): Promise<void> {
  const { trace_id, tenant_id, stage, metadata } = message.body;
  const attempt = metadata.attempt + 1;
  const maxRetries = 3;
  
  logError(env, {
    trace_id,
    tenant_id,
    stage,
    error: error.message,
    attempt,
    max_retries: maxRetries,
  });
  
  if (attempt >= maxRetries) {
    // Send to DLQ
    await env.DLQ_QUEUE.send({
      original_message: message.body,
      error: {
        message: error.message,
        stack: error.stack,
        stage,
      },
      failed_at: new Date().toISOString(),
      tenant_id,
      trace_id,
    });
    
    message.ack();
  } else {
    // Retry with exponential backoff
    const delaySeconds = 30 * attempt; // 30s, 60s, 90s
    
    await env.PIPELINE_QUEUE.send(
      {
        ...message.body,
        metadata: {
          ...message.body.metadata,
          attempt,
        },
      },
      { delaySeconds }
    );
    
    message.ack();
  }
}

function getNextStage(
  currentStage: string,
  result: PipelinePayload
): string | 'complete' {
  const stageOrder = ['analyze', 'classify', 'filter', 'refine', 'extract', 'validate', 'sanity', 'sectorize'];
  const currentIndex = stageOrder.indexOf(currentStage);
  
  // Check for early termination
  if (currentStage === 'filter' && result.filtered?.drop_record) {
    return 'complete'; // Will be handled as dropped
  }
  
  if (currentStage === 'validate' && !result.validated?.approved_for_write) {
    return 'complete'; // Will be quarantined
  }
  
  if (currentIndex === stageOrder.length - 1) {
    return 'complete';
  }
  
  return stageOrder[currentIndex + 1];
}

async function finalizePipeline(
  result: PipelinePayload,
  env: Env,
  trace_id: string,
  tenant_id: string
): Promise<void> {
  // Handle dropped records
  if (result.filtered?.drop_record) {
    await logPipelineStep(env, {
      trace_id,
      tenant_id,
      stage: 'finalize',
      status: 'dropped',
      reason: result.filtered.drop_reason,
    });
    return;
  }
  
  // Handle quarantined records
  if (result.validated && !result.validated.approved_for_write) {
    await env.QUARANTINE_QUEUE?.send({
      payload: result,
      reason: result.validated.quarantine_reason,
      trace_id,
      tenant_id,
    });
    return;
  }
  
  // Write to Spine
  if (result.sectorized?.spine_entity) {
    const spineResult = await writeToSpine(
      env,
      {
        tenant_id,
        entity_type: result.sectorized.spine_entity.entity_type,
        entities: [result.sectorized.spine_entity],
        trace_id,
      },
      { correlationId: trace_id }
    );
    
    // Emit to Knowledge Queue if Flow B
    if (result.sectorized.knowledge_queue_message) {
      await env.KNOWLEDGE_QUEUE.send(result.sectorized.knowledge_queue_message);
    }
    
    // Emit to Signal Queue if signal-ready bucket
    if (result.sectorized.triggers?.signal_analysis) {
      await env.SIGNAL_QUEUE.send({
        tenant_id,
        entity_type: result.sectorized.spine_entity.entity_type,
        entity_id: spineResult.entities[0]?.spine_id,
        hydration_bucket: result.sectorized.hydration?.bucket,
        trace_id,
      });
    }
    
    // Trigger Entity 360 refresh
    if (result.sectorized.triggers?.entity360_refresh) {
      await env.INTELLIGENCE_QUEUE.send({
        type: 'entity360_refresh',
        tenant_id,
        entity_type: result.sectorized.spine_entity.entity_type,
        entity_id: spineResult.entities[0]?.spine_id,
        trace_id,
      });
    }
  }
}

// Error class
class PipelineStageError extends Error {
  constructor(
    public stage: string,
    public originalError: Error,
    public traceId: string
  ) {
    super(`Pipeline stage ${stage} failed: ${originalError.message}`);
    this.name = 'PipelineStageError';
  }
}
```

### 5.2 Intelligence Queue Consumer

```typescript
// services/intelligence/src/queue-consumer.ts

export interface IntelligenceMessage {
  type: 'entity360_refresh' | 'signal_analysis' | 'think_trigger' | 'action_execute';
  tenant_id: string;
  correlation_id: string;
  payload: unknown;
  metadata: {
    attempt: number;
    received_at: string;
  };
}

export async function consumeIntelligenceQueue(
  batch: MessageBatch<IntelligenceMessage>,
  env: Env
): Promise<void> {
  const results = await Promise.allSettled(
    batch.messages.map(msg => processIntelligenceMessage(msg, env))
  );
  
  for (let i = 0; i < batch.messages.length; i++) {
    const result = results[i];
    const message = batch.messages[i];
    
    if (result.status === 'fulfilled') {
      message.ack();
    } else {
      await handleIntelligenceFailure(message, result.reason, env);
    }
  }
}

async function processIntelligenceMessage(
  message: Message<IntelligenceMessage>,
  env: Env
): Promise<void> {
  const { type, tenant_id, correlation_id, payload } = message.body;
  
  switch (type) {
    case 'entity360_refresh':
      await handleEntity360Refresh(payload as Entity360Payload, env, correlation_id);
      break;
      
    case 'signal_analysis':
      await handleSignalAnalysis(payload as SignalPayload, env, correlation_id);
      break;
      
    case 'think_trigger':
      await handleThinkTrigger(payload as ThinkPayload, env, correlation_id);
      break;
      
    case 'action_execute':
      await handleActionExecution(payload as ActionPayload, env, correlation_id);
      break;
      
    default:
      throw new Error(`Unknown intelligence message type: ${type}`);
  }
}

async function handleSignalAnalysis(
  payload: SignalPayload,
  env: Env,
  correlationId: string
): Promise<void> {
  // Only process signal-ready buckets
  if (!['B5', 'B6', 'B7'].includes(payload.hydration_bucket)) {
    return;
  }
  
  // Call Python Intelligence
  const pythonResult = await callPythonIntelligence(env, {
    signal_id: correlationId,
    tenant_id: payload.tenant_id,
    entity_type: payload.entity_type,
    entity_id: payload.entity_id,
    hydration_bucket: payload.hydration_bucket,
    // Fetch entity data from Spine
    entity_data: await fetchEntityData(env, payload),
  });
  
  // If signal detected, store and potentially trigger Think
  if (pythonResult.analysis.severity !== 'info') {
    await storeSignal(env, {
      tenant_id: payload.tenant_id,
      correlation_id: correlationId,
      signal_type: pythonResult.analysis.category,
      severity: pythonResult.analysis.severity,
      title: `${pythonResult.analysis.category}: ${payload.entity_type}`,
      description: pythonResult.analysis.reasoning,
      entity_type: payload.entity_type,
      entity_id: payload.entity_id,
      confidence: pythonResult.analysis.confidence,
      key_indicators: pythonResult.analysis.key_indicators,
      generated_by: 'python_intelligence',
    });
    
    // Trigger Think if actionable
    if (pythonResult.recommended_action) {
      await env.INTELLIGENCE_QUEUE.send({
        type: 'think_trigger',
        tenant_id: payload.tenant_id,
        correlation_id: `${correlationId}_think`,
        payload: {
          signal_id: correlationId,
          entity_type: payload.entity_type,
          entity_id: payload.entity_id,
          analysis: pythonResult.analysis,
          recommended_action: pythonResult.recommended_action,
        },
      });
    }
  }
}

async function handleThinkTrigger(
  payload: ThinkPayload,
  env: Env,
  correlationId: string
): Promise<void> {
  // Build Entity 360 view
  const entity360 = await buildEntity360(env, {
    tenant_id: payload.tenant_id,
    entity_type: payload.entity_type,
    entity_id: payload.entity_id,
  });
  
  // Call Think Engine
  const thinkResult = await thinkEngine.analyze({
    situation: {
      title: `${payload.analysis.category} detected`,
      description: payload.analysis.reasoning,
      entity_context: entity360,
      signal: payload.analysis,
    },
    tenant_id: payload.tenant_id,
    correlation_id: correlationId,
  });
  
  // Store situation
  const situationId = await storeSituation(env, {
    tenant_id: payload.tenant_id,
    correlation_id: correlationId,
    title: thinkResult.situation.title,
    description: thinkResult.situation.description,
    source_entity_type: payload.entity_type,
    source_entity_id: payload.entity_id,
    analysis_result: thinkResult.analysis,
    confidence_score: thinkResult.confidence,
  });
  
  // For each action proposal, check with Govern
  for (const proposal of thinkResult.proposals) {
    const governResult = await checkWithGovern(env, {
      action_proposal: proposal,
      tenant_id: payload.tenant_id,
      user_id: null, // System-triggered
      context: {
        entity_type: payload.entity_type,
        entity_id: payload.entity_id,
        entity_data: entity360.entity.data,
        triggered_by: 'think',
        confidence_score: thinkResult.confidence,
      },
    }, { correlationId });
    
    // Store action
    const actionId = await storeAction(env, {
      tenant_id: payload.tenant_id,
      correlation_id: `${correlationId}_action_${proposal.id}`,
      situation_id: situationId,
      action_type: proposal.type,
      target_system: proposal.target.system,
      proposed_payload: proposal.payload,
      reasoning: proposal.reasoning,
      evidence_refs: proposal.evidence_refs,
      risk_level: proposal.risk_level,
      govern_decision: governResult,
      status: governResult.decision === 'approved' ? 'approved' : 
              governResult.decision === 'denied' ? 'denied' : 'pending_hitl',
      approval_token: governResult.approval_token,
      hitl_required: governResult.decision === 'requires_hitl',
    });
    
    // If requires HITL, notify user
    if (governResult.decision === 'requires_hitl') {
      await notifyHitlRequired(env, {
        tenant_id: payload.tenant_id,
        action_id: actionId,
        proposal,
        minimum_role: governResult.hitl_requirements?.minimum_role,
      });
    }
    
    // If approved, queue for execution
    if (governResult.decision === 'approved') {
      await env.INTELLIGENCE_QUEUE.send({
        type: 'action_execute',
        tenant_id: payload.tenant_id,
        correlation_id: `${correlationId}_execute`,
        payload: {
          action_id: actionId,
          proposal,
          approval_token: governResult.approval_token,
        },
      });
    }
  }
}

async function handleActionExecution(
  payload: ActionPayload,
  env: Env,
  correlationId: string
): Promise<void> {
  const { action_id, proposal, approval_token } = payload;
  
  try {
    let result;
    
    if (proposal.target.system === 'connector') {
      // Call connector for external write
      result = await executeConnectorAction(env, proposal, approval_token);
    } else if (proposal.target.system === 'spine') {
      // Direct Spine write (rare - usually goes through pipeline)
      result = await executeSpineAction(env, proposal, approval_token);
    }
    
    // Update action status
    await updateActionStatus(env, action_id, {
      status: 'completed',
      executed_at: new Date().toISOString(),
      execution_result: result,
    });
    
  } catch (error) {
    await updateActionStatus(env, action_id, {
      status: 'failed',
      executed_at: new Date().toISOString(),
      execution_error: error.message,
    });
    
    throw error;
  }
}
```

### 5.3 Knowledge Queue Consumer

```typescript
// services/knowledge/src/queue-consumer.ts

export interface KnowledgeMessage {
  tenant_id: string;
  source_type: 'document' | 'email' | 'chat' | 'flow_c_compound';
  source_id: string;
  entity_type?: string;
  entity_id?: string;
  content: string;
  chunks?: Array<{
    index: number;
    text: string;
    start_char: number;
    end_char: number;
  }>;
  metadata: Record<string, unknown>;
}

export async function consumeKnowledgeQueue(
  batch: MessageBatch<KnowledgeMessage>,
  env: Env
): Promise<void> {
  for (const message of batch.messages) {
    try {
      await processKnowledgeMessage(message.body, env);
      message.ack();
    } catch (error) {
      // Knowledge queue failures don't block pipeline
      // Log and ack to prevent retry storms
      logError(env, {
        queue: 'knowledge',
        message_id: message.id,
        error: error.message,
        tenant_id: message.body.tenant_id,
      });
      message.ack();
    }
  }
}

async function processKnowledgeMessage(
  message: KnowledgeMessage,
  env: Env
): Promise<void> {
  const { tenant_id, source_id, content, chunks: preChunked } = message;
  
  // Chunk if not already chunked
  const textChunks = preChunked || chunkText(content, {
    size: 512,
    overlap: 50,
  });
  
  // Generate embeddings for each chunk
  const embeddings = await generateEmbeddings(
    env,
    textChunks.map(c => c.text)
  );
  
  // Store in Knowledge store
  const chunkRecords = textChunks.map((chunk, i) => ({
    tenant_id,
    chunk_text: chunk.text,
    embedding: embeddings[i],
    entity_type: message.entity_type,
    entity_id: message.entity_id,
    source_type: message.source_type,
    source_id,
    chunk_index: chunk.index || i,
    metadata: {
      ...message.metadata,
      char_range: [chunk.start_char, chunk.end_char],
    },
    is_compounded: message.source_type === 'flow_c_compound',
  }));
  
  await storeKnowledgeChunks(env, chunkRecords);
  
  // Update file processing status if from document
  if (message.source_type === 'document') {
    await updateFileProcessingStatus(env, source_id, 'completed');
  }
}

function chunkText(
  text: string,
  options: { size: number; overlap: number }
): Array<{ text: string; index: number; start_char: number; end_char: number }> {
  const chunks = [];
  let index = 0;
  let start = 0;
  
  while (start < text.length) {
    const end = Math.min(start + options.size, text.length);
    chunks.push({
      text: text.slice(start, end),
      index: index++,
      start_char: start,
      end_char: end,
    });
    start = end - options.overlap;
  }
  
  return chunks;
}

async function generateEmbeddings(
  env: Env,
  texts: string[]
): Promise<number[][]> {
  // Call embedding API (OpenAI or Workers AI)
  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input: texts,
      model: 'text-embedding-3-small',
    }),
  });
  
  const data = await response.json();
  return data.data.map((d: any) => d.embedding);
}
```

### 5.4 DLQ Consumer

```typescript
// services/pipeline/src/dlq-consumer.ts

export async function consumeDLQ(
  batch: MessageBatch<DLQMessage>,
  env: Env
): Promise<void> {
  for (const message of batch.messages) {
    const { original_message, error, tenant_id, trace_id } = message.body;
    
    // Log to DLQ table for visibility
    await logToDLQTable(env, {
      queue_name: original_message.stage ? 'pipeline-process' : 'unknown',
      message_id: trace_id,
      tenant_id,
      message_preview: JSON.stringify(original_message).slice(0, 1000),
      message_full: original_message,
      error_message: error.message,
      error_stack: error.stack,
      failed_at: error.failed_at,
      attempts: original_message.metadata?.attempt || 0,
    });
    
    // Send alert if threshold exceeded
    const dlqDepth = await getDLQDepth(env);
    if (dlqDepth > parseInt(env.DLQ_ALERT_THRESHOLD || '100')) {
      await sendAlert(env, {
        severity: 'critical',
        message: `DLQ depth exceeded threshold: ${dlqDepth}`,
        tenant_id,
        trace_id,
      });
    }
    
    // Always ack DLQ messages - manual intervention required
    message.ack();
  }
}
```



---

## 6. Error Handling & Edge Cases

### 6.1 Error Classification Matrix

```typescript
// packages/lib/src/errors.ts

export enum ErrorCategory {
  // Infrastructure errors
  NETWORK = 'network',
  TIMEOUT = 'timeout',
  RATE_LIMIT = 'rate_limit',
  SERVICE_UNAVAILABLE = 'service_unavailable',
  
  // Application errors
  VALIDATION = 'validation',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  NOT_FOUND = 'not_found',
  CONFLICT = 'conflict',
  
  // Business logic errors
  SCHEMA_VIOLATION = 'schema_violation',
  POLICY_VIOLATION = 'policy_violation',
  CONNECTOR_ERROR = 'connector_error',
  
  // System errors
  UNKNOWN = 'unknown',
  INTERNAL = 'internal',
}

export interface ErrorClassification {
  category: ErrorCategory;
  code: string;
  retryable: boolean;
  userMessage: string;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  alertThreshold?: number;
}

export const ERROR_REGISTRY: Record<string, ErrorClassification> = {
  // Network errors
  'ECONNRESET': {
    category: ErrorCategory.NETWORK,
    code: 'NETWORK_RESET',
    retryable: true,
    userMessage: 'Connection interrupted. Retrying...',
    logLevel: 'warn',
  },
  'ETIMEDOUT': {
    category: ErrorCategory.TIMEOUT,
    code: 'REQUEST_TIMEOUT',
    retryable: true,
    userMessage: 'Request timed out. Please try again.',
    logLevel: 'warn',
  },
  
  // HTTP errors
  '429': {
    category: ErrorCategory.RATE_LIMIT,
    code: 'RATE_LIMITED',
    retryable: true,
    userMessage: 'Rate limit exceeded. Please slow down.',
    logLevel: 'info',
    alertThreshold: 100, // Alert if >100/minute
  },
  '503': {
    category: ErrorCategory.SERVICE_UNAVAILABLE,
    code: 'SERVICE_DOWN',
    retryable: true,
    userMessage: 'Service temporarily unavailable.',
    logLevel: 'error',
    alertThreshold: 10,
  },
  
  // Business errors
  'SCHEMA_VIOLATION': {
    category: ErrorCategory.SCHEMA_VIOLATION,
    code: 'INVALID_ENTITY_TYPE',
    retryable: false,
    userMessage: 'Data does not match expected schema.',
    logLevel: 'warn',
  },
  'POLICY_DENY': {
    category: ErrorCategory.POLICY_VIOLATION,
    code: 'ACTION_DENIED',
    retryable: false,
    userMessage: 'Action denied by policy.',
    logLevel: 'info',
  },
  
  // Connector errors
  'CONNECTOR_AUTH_EXPIRED': {
    category: ErrorCategory.CONNECTOR_ERROR,
    code: 'OAUTH_EXPIRED',
    retryable: false, // Requires re-auth
    userMessage: 'Connection expired. Please reconnect.',
    logLevel: 'warn',
  },
  'CONNECTOR_RATE_LIMIT': {
    category: ErrorCategory.CONNECTOR_ERROR,
    code: 'CONNECTOR_RATE_LIMITED',
    retryable: true,
    userMessage: 'External service rate limit. Retrying...',
    logLevel: 'info',
  },
};
```

### 6.2 Pipeline Error Scenarios

```typescript
// services/pipeline/src/error-handling.ts

/**
 * SCENARIO 1: Schema Violation (Filter Stage)
 * 
 * When: Connector sends entity type not in tenant's allowed schema
 * Action: Drop record, log observation, alert if pattern emerges
 */
async function handleSchemaViolation(
  payload: PipelinePayload,
  violation: { entity_type: string; reason: string },
  env: Env
): Promise<void> {
  const { trace_id, tenant_id } = payload.meta;
  
  // Log the violation
  await logPipelineStep(env, {
    trace_id,
    tenant_id,
    stage: 'filter',
    status: 'schema_violation',
    details: violation,
  });
  
  // Record schema observation (helps track new entity requests)
  await recordSchemaObservation(env, {
    tenant_id,
    entity_type: violation.entity_type,
    observation_type: 'violation',
    source: payload.meta.source.provider,
  });
  
  // Check if we should alert (e.g., >10 violations/hour for same type)
  const violationCount = await getViolationCount(env, tenant_id, violation.entity_type, '1 hour');
  if (violationCount > 10) {
    await sendAlert(env, {
      severity: 'warning',
      message: `Frequent schema violations for ${violation.entity_type}`,
      tenant_id,
      trace_id,
      suggestion: 'Consider adding entity type to schema or filtering at source',
    });
  }
  
  // Drop the record (don't retry)
  throw new NonRetryableError('SCHEMA_VIOLATION', violation.reason);
}

/**
 * SCENARIO 2: Spine Write Failure (Sectorize Stage)
 * 
 * When: Database connection fails or constraint violation
 * Action: Retry with backoff, then DLQ
 */
async function handleSpineWriteFailure(
  payload: PipelinePayload,
  error: Error,
  attempt: number,
  env: Env
): Promise<{ action: 'retry' | 'dlq' | 'quarantine'; delayMs?: number }> {
  const { trace_id, tenant_id } = payload.meta;
  
  // Classify error
  const classified = classifyError(error);
  
  // Constraint violations = non-retryable
  if (error.message.includes('unique constraint')) {
    await logPipelineStep(env, {
      trace_id,
      tenant_id,
      stage: 'sectorize',
      status: 'constraint_violation',
      error: error.message,
    });
    
    // Check if it's a duplicate
    if (error.message.includes('tenant_id,source,source_id')) {
      // Duplicate - record already exists, update instead
      return { action: 'retry' }; // Will retry as update
    }
    
    return { action: 'dlq' };
  }
  
  // Connection errors = retryable
  if (classified.category === ErrorCategory.NETWORK || 
      classified.category === ErrorCategory.SERVICE_UNAVAILABLE) {
    
    if (attempt >= 3) {
      return { action: 'dlq' };
    }
    
    // Exponential backoff: 1s, 2s, 4s
    const delayMs = Math.pow(2, attempt) * 1000;
    
    await logPipelineStep(env, {
      trace_id,
      tenant_id,
      stage: 'sectorize',
      status: 'retry_scheduled',
      attempt: attempt + 1,
      delay_ms: delayMs,
    });
    
    return { action: 'retry', delayMs };
  }
  
  // Unknown errors = quarantine for review
  return { action: 'quarantine' };
}

/**
 * SCENARIO 3: Connector Sync Failure
 * 
 * When: OAuth expired, rate limited, or API error
 * Action: Update sync state, notify user if auth expired
 */
async function handleConnectorSyncFailure(
  tenantId: string,
  provider: string,
  entityType: string,
  error: Error,
  env: Env
): Promise<void> {
  const errorCode = extractErrorCode(error);
  
  // Update sync state
  await updateSyncState(env, {
    tenant_id: tenantId,
    provider,
    entity_type: entityType,
    consecutive_errors: { increment: 1 },
    last_error: error.message,
    last_error_at: new Date().toISOString(),
  });
  
  switch (errorCode) {
    case 'OAUTH_EXPIRED':
    case 'REFRESH_TOKEN_INVALID':
      // Mark connector as disconnected
      await updateConnectorStatus(env, tenantId, provider, {
        status: 'auth_expired',
        disconnected_at: new Date().toISOString(),
      });
      
      // Notify user
      await createNotification(env, {
        tenant_id: tenantId,
        type: 'connector_auth_expired',
        priority: 'high',
        message: `${provider} connection expired. Please reconnect.`,
        metadata: { provider, entity_type: entityType },
      });
      break;
      
    case 'RATE_LIMITED':
      // Back off and retry later
      const backoffMinutes = calculateBackoff(error);
      await scheduleSyncRetry(env, tenantId, provider, entityType, {
        retry_after: new Date(Date.now() + backoffMinutes * 60000).toISOString(),
      });
      break;
      
    case 'API_ERROR':
      // Log and continue (temporary issue)
      await logConnectorError(env, {
        tenant_id: tenantId,
        provider,
        error: error.message,
        severity: 'warning',
      });
      break;
      
    default:
      // Unknown error - alert
      await sendAlert(env, {
        severity: 'error',
        message: `Unexpected ${provider} sync error`,
        tenant_id: tenantId,
        error: error.message,
      });
  }
}

/**
 * SCENARIO 4: Idempotency Conflict
 * 
 * When: Same message processed twice (e.g., webhook retry)
 * Action: Return cached response, don't reprocess
 */
async function handleIdempotencyConflict(
  idempotencyKey: string,
  env: Env
): Promise<{ handled: boolean; cachedResponse?: unknown }> {
  const cached = await getCachedResponse(env, idempotencyKey);
  
  if (cached) {
    // Check if still processing
    if (cached.status === 'processing') {
      // Wait and check again (up to 5s)
      for (let i = 0; i < 5; i++) {
        await sleep(1000);
        const refreshed = await getCachedResponse(env, idempotencyKey);
        if (refreshed.status !== 'processing') {
          return { handled: true, cachedResponse: refreshed.response };
        }
      }
      // Still processing - return 202 Accepted
      return { handled: true, cachedResponse: { status: 'processing' } };
    }
    
    return { handled: true, cachedResponse: cached.response };
  }
  
  return { handled: false };
}

/**
 * SCENARIO 5: Partial Batch Failure
 * 
 * When: Writing 100 entities, 5 fail
 * Action: Retry failed individually, report partial success
 */
async function handlePartialBatchFailure(
  spineResult: SpineWriteResponse,
  originalEntities: SpineEntity[],
  env: Env
): Promise<void> {
  const failed = spineResult.entities.filter(e => e.status === 'failed');
  
  if (failed.length === 0) return; // All succeeded
  
  // Log partial failure
  await logPipelineStep(env, {
    trace_id: spineResult.correlation_id,
    tenant_id: originalEntities[0]?.tenant_id,
    stage: 'sectorize',
    status: 'partial_failure',
    total: originalEntities.length,
    failed: failed.length,
    failed_ids: failed.map(f => f.source_id),
  });
  
  // Retry failed individually
  for (const failure of failed) {
    const entity = originalEntities.find(e => e.source_id === failure.source_id);
    if (!entity) continue;
    
    // Send to retry queue with individual processing
    await env.PIPELINE_QUEUE.send({
      version: '2.0',
      trace_id: `${spineResult.correlation_id}_retry_${failure.source_id}`,
      correlation_id: spineResult.correlation_id,
      tenant_id: entity.tenant_id,
      stage: 'sectorize',
      payload: {
        meta: { /* ... */ },
        sectorized: { spine_entity: entity },
      },
      metadata: {
        attempt: 1,
        received_at: new Date().toISOString(),
        source: 'partial_batch_retry',
      },
    }, { delaySeconds: 60 });
  }
}
```

### 6.3 Cognitive Loop Error Handling

```typescript
// services/intelligence/src/error-handling.ts

/**
 * SCENARIO 6: Think Engine Timeout
 * 
 * When: LLM call takes too long
 * Action: Return cached/default response, queue for background processing
 */
async function handleThinkTimeout(
  situation: Situation,
  env: Env
): Promise<ThinkResult> {
  // Log timeout
  await logCognitiveEvent(env, {
    type: 'think_timeout',
    tenant_id: situation.tenant_id,
    correlation_id: situation.correlation_id,
    situation_id: situation.id,
  });
  
  // Return safe default (no proposals)
  const fallbackResult: ThinkResult = {
    situation: {
      title: situation.title,
      description: situation.description,
    },
    analysis: {
      summary: 'Analysis pending - system timeout',
      confidence: 0,
    },
    proposals: [], // No automated actions
    confidence: 0,
  };
  
  // Queue for background processing
  await env.INTELLIGENCE_QUEUE.send({
    type: 'think_trigger',
    tenant_id: situation.tenant_id,
    correlation_id: `${situation.correlation_id}_background`,
    payload: {
      situation_id: situation.id,
      priority: 'background',
    },
  }, { delaySeconds: 300 }); // Retry in 5 minutes
  
  return fallbackResult;
}

/**
 * SCENARIO 7: Govern Service Down
 * 
 * When: Cannot reach Govern service
 * Action: Default to HITL (safest), queue Govern check for later
 */
async function handleGovernUnavailable(
  proposal: ActionProposal,
  env: Env
): Promise<GovernCheckResponse> {
  // Alert on-call
  await sendAlert(env, {
    severity: 'critical',
    message: 'Govern service unavailable - defaulting to HITL',
    proposal_id: proposal.id,
  });
  
  // Default to HITL (safest option when Govern can't be reached)
  const fallbackDecision: GovernCheckResponse = {
    decision: 'requires_hitl',
    hitl_requirements: {
      minimum_role: 'admin',
      approval_deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      required_approvers: 1,
    },
    policies_checked: [],
    audit_log_id: 'fallback_govern_down',
    correlation_id: proposal.id,
  };
  
  // Queue for policy check when Govern recovers
  await env.INTELLIGENCE_QUEUE.send({
    type: 'govern_backfill',
    tenant_id: proposal.tenant_id,
    correlation_id: proposal.id,
    payload: { proposal },
  }, { delaySeconds: 60 });
  
  return fallbackDecision;
}

/**
 * SCENARIO 8: Act Execution Failure
 * 
 * When: External API call fails (e.g., HubSpot update fails)
 * Action: Retry with backoff, compensate if needed, notify user
 */
async function handleActExecutionFailure(
  actionId: string,
  proposal: ActionProposal,
  error: Error,
  attempt: number,
  env: Env
): Promise<void> {
  const classified = classifyError(error);
  
  // Update action status
  await updateActionStatus(env, actionId, {
    status: 'failed',
    executed_at: new Date().toISOString(),
    execution_error: error.message,
    retry_count: attempt,
  });
  
  if (classified.retryable && attempt < 3) {
    // Retry with exponential backoff
    const delaySeconds = Math.pow(2, attempt) * 60; // 2min, 4min, 8min
    
    await env.INTELLIGENCE_QUEUE.send({
      type: 'action_execute',
      tenant_id: proposal.tenant_id,
      correlation_id: `${actionId}_retry_${attempt}`,
      payload: {
        action_id: actionId,
        proposal,
        attempt: attempt + 1,
      },
    }, { delaySeconds });
    
  } else {
    // Non-retryable or max retries - notify user
    await createNotification(env, {
      tenant_id: proposal.tenant_id,
      type: 'action_failed',
      priority: 'high',
      message: `Action failed: ${proposal.type} ${proposal.target.entity_type}`,
      metadata: {
        action_id: actionId,
        proposal,
        error: error.message,
      },
    });
    
    // If partial write occurred, attempt compensation
    if (error.message.includes('partial')) {
      await compensateFailedAction(actionId, proposal, env);
    }
  }
}

/**
 * SCENARIO 9: Compensation for Failed Action
 * 
 * When: Action partially succeeded (e.g., created in external system but failed to update Spine)
 * Action: Rollback external change, log compensation
 */
async function compensateFailedAction(
  actionId: string,
  proposal: ActionProposal,
  env: Env
): Promise<void> {
  if (proposal.target.system === 'connector') {
    // Attempt to delete/revert external change
    try {
      await callConnector(env, {
        connector: proposal.target.connector,
        operation: 'delete', // or 'revert'
        entity_type: proposal.target.entity_type,
        external_id: proposal.execution_result?.external_id,
      });
      
      await logCompensation(env, {
        action_id: actionId,
        status: 'compensated',
        method: 'delete_external',
      });
      
    } catch (compError) {
      // Compensation failed - requires manual intervention
      await sendAlert(env, {
        severity: 'critical',
        message: 'Action compensation failed - manual intervention required',
        action_id: actionId,
        proposal,
        compensation_error: compError.message,
      });
      
      await logCompensation(env, {
        action_id: actionId,
        status: 'compensation_failed',
        error: compError.message,
      });
    }
  }
}

/**
 * SCENARIO 10: HITL Approval Timeout
 * 
 * When: User doesn't approve within deadline
 * Action: Escalate, auto-deny, or auto-approve based on policy
 */
async function handleHitlTimeout(
  actionId: string,
  env: Env
): Promise<void> {
  const action = await getAction(env, actionId);
  
  // Get escalation policy
  const policy = await getEscalationPolicy(env, action.tenant_id, action.risk_level);
  
  switch (policy.timeout_action) {
    case 'escalate':
      // Notify manager
      await escalateToManager(env, action);
      break;
      
    case 'auto_deny':
      await updateActionStatus(env, actionId, {
        status: 'denied',
        denial_reason: 'Approval timeout - auto-denied per policy',
      });
      break;
      
    case 'auto_approve':
      // Only for low-risk actions
      if (action.risk_level === 'low') {
        await env.INTELLIGENCE_QUEUE.send({
          type: 'action_execute',
          tenant_id: action.tenant_id,
          correlation_id: `${actionId}_auto_approved`,
          payload: {
            action_id: actionId,
            proposal: action.proposed_payload,
            auto_approved: true,
          },
        });
      } else {
        await updateActionStatus(env, actionId, {
          status: 'denied',
          denial_reason: 'Approval timeout - auto-denied (high-risk)',
        });
      }
      break;
  }
}
```

### 6.4 Flow C Error Handling

```typescript
// services/knowledge/src/error-handling.ts

/**
 * SCENARIO 11: Triage Bot Error
 * 
 * When: Triage bot fails to evaluate content
 * Action: Pass to manual triage queue, don't lose content
 */
async function handleTriageBotError(
  d1BufferId: string,
  error: Error,
  env: Env
): Promise<void> {
  // Log error
  await logError(env, {
    component: 'triage_bot',
    d1_buffer_id: d1BufferId,
    error: error.message,
  });
  
  // Move to manual triage queue
  await createManualTriageItem(env, {
    d1_buffer_id: d1BufferId,
    reason: 'bot_evaluation_failed',
    priority: 'normal',
  });
  
  // Update D1 status
  await updateD1BufferStatus(env, d1BufferId, 'manual_triage');
}

/**
 * SCENARIO 12: Memory Consolidator Conflict
 * 
 * When: Approved item conflicts with existing knowledge
 * Action: Merge or flag for user review
 */
async function handleKnowledgeConflict(
  approvedItem: TriageItem,
  existingItems: KnowledgeLibraryItem[],
  env: Env
): Promise<void> {
  // Check semantic similarity
  const conflicts = existingItems.filter(item => 
    calculateSimilarity(approvedItem.content, item.content) > 0.85
  );
  
  if (conflicts.length === 0) {
    // No conflict - proceed
    await consolidateToLibrary(approvedItem, env);
    return;
  }
  
  // Check if it's an update to existing
  const exactMatch = conflicts.find(c => 
    c.entity_id === approvedItem.entity_id &&
    c.source === approvedItem.source
  );
  
  if (exactMatch) {
    // Create new version
    await consolidateToLibrary({
      ...approvedItem,
      corrects_id: exactMatch.id, // Link to previous
      is_correction: true,
    }, env);
  } else {
    // Similar but different - flag for review
    await createMergeReviewTask(env, {
      new_item: approvedItem,
      conflicts,
      suggested_action: 'merge_or_separate',
    });
  }
}
```



---

## 7. Real-Time Updates

### 7.1 WebSocket Architecture

```typescript
// services/workflow/src/websocket.ts

import { DurableObject } from 'cloudflare:workers';

// WebSocket Durable Object for tenant-specific connections
export class WebSocketHub extends DurableObject {
  private connections: Map<string, WebSocket> = new Map();
  
  constructor(state: DurableObjectState, env: Env) {
    super(state, env);
    this.state = state;
  }
  
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const tenantId = url.searchParams.get('tenant');
    const userId = url.searchParams.get('user');
    const token = url.searchParams.get('token');
    
    // Validate JWT
    const isValid = await validateWebSocketToken(token, tenantId, userId);
    if (!isValid) {
      return new Response('Unauthorized', { status: 401 });
    }
    
    // Upgrade to WebSocket
    const [client, server] = Object.values(new WebSocketPair());
    
    const connectionId = crypto.randomUUID();
    this.connections.set(connectionId, server);
    
    // Store connection metadata
    await this.state.storage.put(`conn:${connectionId}`, {
      tenant_id: tenantId,
      user_id: userId,
      connected_at: new Date().toISOString(),
    });
    
    // Handle messages from client
    server.addEventListener('message', async (event) => {
      const message = JSON.parse(event.data as string);
      await this.handleClientMessage(connectionId, message);
    });
    
    // Handle disconnect
    server.addEventListener('close', async () => {
      this.connections.delete(connectionId);
      await this.state.storage.delete(`conn:${connectionId}`);
    });
    
    server.accept();
    
    // Send connection acknowledgment
    server.send(JSON.stringify({
      type: 'connected',
      connection_id: connectionId,
      tenant_id: tenantId,
    }));
    
    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }
  
  async handleClientMessage(connectionId: string, message: ClientMessage): Promise<void> {
    switch (message.type) {
      case 'subscribe':
        // Subscribe to entity updates
        await this.state.storage.put(`sub:${connectionId}:${message.entity_type}:${message.entity_id}`, {
          entity_type: message.entity_type,
          entity_id: message.entity_id,
        });
        break;
        
      case 'ping':
        const ws = this.connections.get(connectionId);
        ws?.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
        break;
    }
  }
  
  // Called by other services to broadcast events
  async broadcast(event: ServerEvent): Promise<void> {
    const connections = Array.from(this.connections.entries());
    
    for (const [connectionId, ws] of connections) {
      // Check if connection should receive this event
      const shouldReceive = await this.shouldReceiveEvent(connectionId, event);
      
      if (shouldReceive) {
        ws.send(JSON.stringify(event));
      }
    }
  }
  
  async shouldReceiveEvent(connectionId: string, event: ServerEvent): Promise<boolean> {
    const connData = await this.state.storage.get<{ tenant_id: string }>(`conn:${connectionId}`);
    
    // Tenant isolation
    if (event.tenant_id !== connData?.tenant_id) {
      return false;
    }
    
    // Check subscriptions for entity-specific events
    if (event.entity_type && event.entity_id) {
      const subscription = await this.state.storage.get(
        `sub:${connectionId}:${event.entity_type}:${event.entity_id}`
      );
      return !!subscription;
    }
    
    // Global events (signals, notifications) go to all connections
    return true;
  }
}

// WebSocket event types
interface ClientMessage {
  type: 'subscribe' | 'unsubscribe' | 'ping';
  entity_type?: string;
  entity_id?: string;
}

interface ServerEvent {
  type: 'entity_updated' | 'signal_created' | 'hitl_task' | 'action_complete' | 'notification';
  tenant_id: string;
  timestamp: string;
  payload: unknown;
  // For entity-specific events
  entity_type?: string;
  entity_id?: string;
}
```

### 7.2 Event Broadcasting

```typescript
// services/workflow/src/event-broadcaster.ts

export async function broadcastEntityUpdate(
  env: Env,
  params: {
    tenant_id: string;
    entity_type: string;
    entity_id: string;
    change_type: 'created' | 'updated' | 'deleted';
    changed_fields?: string[];
  }
): Promise<void> {
  const event: ServerEvent = {
    type: 'entity_updated',
    tenant_id: params.tenant_id,
    timestamp: new Date().toISOString(),
    entity_type: params.entity_type,
    entity_id: params.entity_id,
    payload: {
      change_type: params.change_type,
      changed_fields: params.changed_fields,
    },
  };
  
  await broadcastToTenant(env, params.tenant_id, event);
}

export async function broadcastSignal(
  env: Env,
  signal: Signal
): Promise<void> {
  const event: ServerEvent = {
    type: 'signal_created',
    tenant_id: signal.tenant_id,
    timestamp: new Date().toISOString(),
    entity_type: signal.entity_type,
    entity_id: signal.entity_id,
    payload: {
      signal_id: signal.id,
      signal_type: signal.signal_type,
      severity: signal.severity,
      title: signal.title,
      description: signal.description,
    },
  };
  
  await broadcastToTenant(env, signal.tenant_id, event);
}

export async function broadcastHitlTask(
  env: Env,
  action: Action
): Promise<void> {
  const event: ServerEvent = {
    type: 'hitl_task',
    tenant_id: action.tenant_id,
    timestamp: new Date().toISOString(),
    payload: {
      action_id: action.id,
      action_type: action.action_type,
      target_system: action.target_system,
      target_entity_type: action.target_entity_type,
      reasoning: action.reasoning,
      risk_level: action.risk_level,
      expires_at: action.hitl_deadline,
    },
  };
  
  await broadcastToTenant(env, action.tenant_id, event);
}

async function broadcastToTenant(
  env: Env,
  tenantId: string,
  event: ServerEvent
): Promise<void> {
  // Get Durable Object for this tenant
  const id = env.WEBSOCKET_HUB.idFromName(tenantId);
  const hub = env.WEBSOCKET_HUB.get(id);
  
  // Send broadcast request
  await hub.fetch('http://internal/broadcast', {
    method: 'POST',
    body: JSON.stringify(event),
  });
}
```

### 7.3 Real-Time Triggers from Pipeline

```typescript
// services/pipeline/src/realtime-triggers.ts

export async function triggerRealtimeUpdates(
  spineResult: SpineWriteResponse,
  originalPayload: PipelinePayload,
  env: Env
): Promise<void> {
  const { tenant_id, entity_type } = originalPayload.meta;
  const spineId = spineResult.entities[0]?.spine_id;
  
  if (!spineId) return;
  
  // Determine what changed
  const changeType = spineResult.entities[0]?.status; // 'created' | 'updated'
  
  // Broadcast to BFF for WebSocket distribution
  await env.BFF.fetch('http://internal/broadcast/entity-update', {
    method: 'POST',
    headers: { 'x-tenant-id': tenant_id },
    body: JSON.stringify({
      tenant_id,
      entity_type,
      entity_id: spineId,
      change_type: changeType,
      changed_fields: extractChangedFields(originalPayload),
    }),
  });
  
  // If entity is in signal-ready bucket, trigger signal analysis
  const bucket = originalPayload.sectorized?.hydration?.bucket;
  if (['B5', 'B6', 'B7'].includes(bucket)) {
    await env.SIGNAL_QUEUE.send({
      tenant_id,
      entity_type,
      entity_id: spineId,
      hydration_bucket: bucket,
      trace_id: originalPayload.meta.trace_id,
    });
  }
}

function extractChangedFields(payload: PipelinePayload): string[] {
  if (!payload.refined?.cleaned_data) return [];
  
  return Object.keys(payload.refined.cleaned_data);
}
```

### 7.4 Client-Side WebSocket Handler

```typescript
// apps/web/src/lib/websocket.ts

export class IntegrateWiseWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private subscriptions: Set<string> = new Set();
  private messageHandlers: Map<string, ((payload: any) => void)[]> = new Map();
  
  constructor(
    private tenantId: string,
    private userId: string,
    private getToken: () => Promise<string>
  ) {}
  
  async connect(): Promise<void> {
    const token = await this.getToken();
    const wsUrl = `wss://gateway.integratewise.ai/ws?tenant=${this.tenantId}&user=${this.userId}&token=${token}`;
    
    this.ws = new WebSocket(wsUrl);
    
    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
      
      // Resubscribe to previous subscriptions
      this.subscriptions.forEach(sub => {
        const [entityType, entityId] = sub.split(':');
        this.subscribe(entityType, entityId);
      });
    };
    
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleMessage(message);
    };
    
    this.ws.onclose = () => {
      this.attemptReconnect();
    };
    
    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }
  
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }
    
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    
    setTimeout(() => {
      console.log(`Reconnecting... attempt ${this.reconnectAttempts}`);
      this.connect();
    }, delay);
  }
  
  subscribe(entityType: string, entityId: string): void {
    const key = `${entityType}:${entityId}`;
    this.subscriptions.add(key);
    
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe',
        entity_type: entityType,
        entity_id: entityId,
      }));
    }
  }
  
  unsubscribe(entityType: string, entityId: string): void {
    const key = `${entityType}:${entityId}`;
    this.subscriptions.delete(key);
    
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'unsubscribe',
        entity_type: entityType,
        entity_id: entityId,
      }));
    }
  }
  
  on(eventType: string, handler: (payload: any) => void): void {
    if (!this.messageHandlers.has(eventType)) {
      this.messageHandlers.set(eventType, []);
    }
    this.messageHandlers.get(eventType)!.push(handler);
  }
  
  off(eventType: string, handler: (payload: any) => void): void {
    const handlers = this.messageHandlers.get(eventType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) handlers.splice(index, 1);
    }
  }
  
  private handleMessage(message: ServerEvent): void {
    const handlers = this.messageHandlers.get(message.type);
    handlers?.forEach(handler => handler(message.payload));
    
    // Also call wildcard handlers
    const wildcards = this.messageHandlers.get('*');
    wildcards?.forEach(handler => handler(message));
  }
  
  disconnect(): void {
    this.ws?.close();
    this.ws = null;
  }
}

// React hook usage
export function useEntityRealtime(entityType: string, entityId: string) {
  const { ws } = useWebSocket(); // From WebSocket context
  const queryClient = useQueryClient();
  
  useEffect(() => {
    if (!ws) return;
    
    ws.subscribe(entityType, entityId);
    
    ws.on('entity_updated', (payload) => {
      if (payload.entity_id === entityId) {
        // Invalidate React Query cache
        queryClient.invalidateQueries({
          queryKey: ['entity', entityType, entityId],
        });
      }
    });
    
    return () => {
      ws.unsubscribe(entityType, entityId);
    };
  }, [ws, entityType, entityId]);
}
```

### 7.5 SSE Alternative for Dashboard

```typescript
// services/workflow/src/sse.ts

// Server-Sent Events for dashboard updates (simpler than WebSockets for one-way)

export async function handleSSE(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const tenantId = request.headers.get('x-tenant-id');
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  
  // Validate
  if (!tenantId || !await validateToken(token, tenantId)) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection event
      controller.enqueue(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);
      
      // Set up interval for heartbeat
      const heartbeat = setInterval(() => {
        controller.enqueue(`: heartbeat\n\n`);
      }, 30000);
      
      // Listen for events
      const eventListener = async (event: ServerEvent) => {
        if (event.tenant_id === tenantId) {
          controller.enqueue(`data: ${JSON.stringify(event)}\n\n`);
        }
      };
      
      // Register listener
      env.EVENT_BUS.subscribe(tenantId, eventListener);
      
      // Cleanup on close
      request.signal.addEventListener('abort', () => {
        clearInterval(heartbeat);
        env.EVENT_BUS.unsubscribe(tenantId, eventListener);
      });
    },
  });
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
```

---

## 8. Python Intelligence Integration

### 8.1 Python Service Deployment

```yaml
# python-intelligence/docker-compose.yml
version: '3.8'

services:
  python-intelligence:
    build: .
    ports:
      - "8000:8000"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - ENVIRONMENT=production
    deploy:
      replicas: 3
      resources:
        limits:
          memory: 2G
          cpus: '1.0'
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

```dockerfile
# python-intelligence/Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Download spaCy models
RUN python -m spacy download en_core_web_sm

# Copy application
COPY . .

# Run with uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

### 8.2 Python Service API

```python
# python-intelligence/main.py

from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
from datetime import datetime

from twin_agent import TwinAgent
from analysis_modules import ChurnAnalyzer, HealthAnalyzer, QualityAnalyzer

app = FastAPI(title="IntegrateWise Python Intelligence")

# Initialize Twin Agent
twin = TwinAgent()

class SignalPayload(BaseModel):
    signal_id: str
    tenant_id: str
    entity_type: str
    entity_id: str
    hydration_bucket: str
    entity_data: Dict[str, Any]
    context: Optional[Dict[str, Any]] = None

class AnalysisResult(BaseModel):
    signal_id: str
    analysis: Dict[str, Any]
    recommended_action: Optional[Dict[str, Any]]
    requires_approval: bool
    auto_execute: bool
    correlation_id: str

@app.post("/analyze", response_model=AnalysisResult)
async def analyze_signal(payload: SignalPayload):
    """
    Twin Agent analysis - evaluates entity signals and recommends actions
    """
    try:
        # Route to appropriate analysis based on entity type and signals
        if payload.entity_type == 'account':
            analysis = await analyze_account(payload)
        elif payload.entity_type == 'contact':
            analysis = await analyze_contact(payload)
        elif payload.entity_type == 'opportunity':
            analysis = await analyze_opportunity(payload)
        else:
            analysis = await twin.generic_analysis(payload)
        
        # Determine execution strategy
        confidence = analysis.get('confidence', 0.5)
        severity = analysis.get('severity', 'low')
        
        requires_approval = confidence < 0.8 or severity in ['high', 'critical']
        auto_execute = confidence > 0.95 and severity == 'low'
        
        return AnalysisResult(
            signal_id=payload.signal_id,
            analysis=analysis,
            recommended_action=analysis.get('recommended_action'),
            requires_approval=requires_approval,
            auto_execute=auto_execute,
            correlation_id=payload.signal_id
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def analyze_account(payload: SignalPayload) -> Dict[str, Any]:
    """Analyze account for churn risk, expansion opportunity, etc."""
    
    # Get historical data
    historical = await fetch_historical_data(payload.tenant_id, payload.entity_id)
    
    # Run churn analysis
    churn_risk = ChurnAnalyzer.analyze(
        current_data=payload.entity_data,
        historical=historical,
        signals=payload.context.get('signals', [])
    )
    
    # Run health analysis
    health = HealthAnalyzer.analyze(
        entity_data=payload.entity_data,
        activities=payload.context.get('activities', [])
    )
    
    # Determine primary category
    if churn_risk['score'] > 0.7:
        category = 'churn_risk'
        severity = 'critical' if churn_risk['score'] > 0.9 else 'high'
    elif health['expansion_score'] > 0.8:
        category = 'expansion_opportunity'
        severity = 'medium'
    elif health['health_score'] < 0.4:
        category = 'health_decline'
        severity = 'high'
    else:
        category = 'stable'
        severity = 'low'
    
    # Generate recommendation
    recommended_action = generate_account_recommendation(
        category, churn_risk, health, payload.entity_data
    )
    
    return {
        'category': category,
        'confidence': max(churn_risk['confidence'], health['confidence']),
        'severity': severity,
        'reasoning': generate_reasoning(category, churn_risk, health),
        'key_indicators': [
            {'name': 'churn_risk', 'value': churn_risk['score'], 'trend': churn_risk['trend']},
            {'name': 'health_score', 'value': health['health_score'], 'trend': health['trend']},
            {'name': 'engagement', 'value': health['engagement_score'], 'trend': 'stable'},
        ],
        'recommended_action': recommended_action
    }

async def analyze_contact(payload: SignalPayload) -> Dict[str, Any]:
    """Analyze contact for engagement, influence, etc."""
    
    activities = payload.context.get('activities', [])
    
    # Calculate engagement metrics
    engagement = calculate_engagement(activities)
    
    # Determine seniority from title
    seniority = assess_seniority(payload.entity_data.get('title', ''))
    
    return {
        'category': 'engagement_analysis',
        'confidence': 0.75,
        'severity': 'info',
        'reasoning': f"Contact shows {engagement['level']} engagement over last 30 days",
        'key_indicators': [
            {'name': 'engagement_score', 'value': engagement['score'], 'trend': engagement['trend']},
            {'name': 'seniority', 'value': seniority['score'], 'trend': 'stable'},
        ],
        'recommended_action': None  # Contacts usually don't trigger actions directly
    }

async def analyze_opportunity(payload: SignalPayload) -> Dict[str, Any]:
    """Analyze opportunity for win probability, risk factors, etc."""
    
    stage = payload.entity_data.get('stage', '')
    amount = payload.entity_data.get('amount', 0)
    
    # Stage progression analysis
    stage_analysis = analyze_stage_progression(
        payload.entity_id,
        payload.tenant_id,
        payload.context.get('activities', [])
    )
    
    # Risk factors
    risks = identify_opportunity_risks(payload.entity_data, stage_analysis)
    
    win_probability = calculate_win_probability(stage, stage_analysis, risks)
    
    return {
        'category': 'opportunity_health',
        'confidence': 0.8,
        'severity': 'high' if risks else 'low',
        'reasoning': generate_opportunity_reasoning(win_probability, risks),
        'key_indicators': [
            {'name': 'win_probability', 'value': win_probability, 'trend': stage_analysis['trend']},
            {'name': 'days_in_stage', 'value': stage_analysis['days_in_stage'], 'trend': 'up'},
            {'name': 'risk_count', 'value': len(risks), 'trend': 'stable' if not risks else 'up'},
        ],
        'recommended_action': generate_opportunity_recommendation(
            win_probability, risks, payload.entity_data
        ) if risks else None
    }

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}
```

### 8.3 Workers to Python Client

```typescript
// services/intelligence/src/python-client.ts

interface PythonConfig {
  baseUrl: string;
  timeoutMs: number;
  retries: number;
  retryDelayMs: number;
}

const DEFAULT_CONFIG: PythonConfig = {
  baseUrl: 'https://python-intelligence.integratewise.ai',
  timeoutMs: 30000,
  retries: 2,
  retryDelayMs: 1000,
};

export async function callPythonIntelligence(
  env: Env,
  request: PythonAnalyzeRequest,
  config: Partial<PythonConfig> = {}
): Promise<PythonAnalyzeResponse> {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const url = `${cfg.baseUrl}/analyze`;
  
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= cfg.retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), cfg.timeoutMs);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Correlation-ID': request.signal_id,
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Python service error: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      
      // Log success
      await logPythonCall(env, {
        signal_id: request.signal_id,
        tenant_id: request.tenant_id,
        status: 'success',
        latency_ms: Date.now() - startTime,
        attempt: attempt + 1,
      });
      
      return result;
      
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on 4xx errors
      if (error instanceof Error && error.message.includes('4')) {
        break;
      }
      
      if (attempt < cfg.retries) {
        await sleep(cfg.retryDelayMs * Math.pow(2, attempt));
      }
    }
  }
  
  // All retries failed - log and return fallback
  await logPythonCall(env, {
    signal_id: request.signal_id,
    tenant_id: request.tenant_id,
    status: 'failed',
    error: lastError?.message,
    attempts: cfg.retries + 1,
  });
  
  // Return safe fallback
  return createFallbackResponse(request);
}

function createFallbackResponse(request: PythonAnalyzeRequest): PythonAnalyzeResponse {
  return {
    signal_id: request.signal_id,
    analysis: {
      category: 'other',
      confidence: 0,
      severity: 'low',
      reasoning: 'Analysis unavailable - service error',
      key_indicators: [],
    },
    recommended_action: null,
    requires_approval: false,
    auto_execute: false,
    correlation_id: request.signal_id,
  };
}

// Circuit breaker pattern
class CircuitBreaker {
  private failures = 0;
  private lastFailureTime: number = 0;
  private state: 'closed' | 'open' | 'half-open' = 'closed';
  
  constructor(
    private threshold = 5,
    private timeoutMs = 30000
  ) {}
  
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailureTime > this.timeoutMs) {
        this.state = 'half-open';
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }
    
    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess(): void {
    this.failures = 0;
    this.state = 'closed';
  }
  
  private onFailure(): void {
    this.failures++;
    this.lastFailureTime = Date.now();
    
    if (this.failures >= this.threshold) {
      this.state = 'open';
    }
  }
}

// Global circuit breaker for Python service
const pythonCircuitBreaker = new CircuitBreaker(5, 60000);

export async function callPythonWithCircuitBreaker(
  env: Env,
  request: PythonAnalyzeRequest
): Promise<PythonAnalyzeResponse> {
  return pythonCircuitBreaker.execute(() => callPythonIntelligence(env, request));
}
```



---

## 9. Testing Strategy

### 9.1 Unit Testing

```typescript
// services/pipeline/src/__tests__/stages.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { processStage } from '../stages';

describe('Pipeline Stages', () => {
  const mockEnv = {
    SPINE: { fetch: vi.fn() },
    SUPABASE_URL: 'https://test.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'test-key',
  };
  
  const context = {
    tenantId: 'tenant-123',
    correlationId: 'corr-456',
  };
  
  describe('Filter Stage', () => {
    it('should allow valid entity types', async () => {
      const payload = {
        meta: { tenant_id: 'tenant-123' },
        classified: { entity_type: 'contact' },
      };
      
      // Mock schema lookup
      vi.spyOn(schemaModule, 'getTenantAllowedEntityTypes')
        .mockResolvedValue(['contact', 'account']);
      
      const result = await processStage('filter', payload, mockEnv, context);
      
      expect(result.filtered?.entity_type_allowed).toBe(true);
      expect(result.filtered?.drop_record).toBe(false);
    });
    
    it('should drop disallowed entity types', async () => {
      const payload = {
        meta: { tenant_id: 'tenant-123' },
        classified: { entity_type: 'unknown_type' },
      };
      
      vi.spyOn(schemaModule, 'getTenantAllowedEntityTypes')
        .mockResolvedValue(['contact', 'account']);
      
      const result = await processStage('filter', payload, mockEnv, context);
      
      expect(result.filtered?.entity_type_allowed).toBe(false);
      expect(result.filtered?.drop_record).toBe(true);
    });
    
    it('should filter fields not in schema', async () => {
      const payload = {
        meta: { tenant_id: 'tenant-123' },
        refined: {
          cleaned_data: {
            first_name: 'John',
            last_name: 'Doe',
            custom_field: 'value',
          },
        },
      };
      
      vi.spyOn(schemaModule, 'getEntitySchema')
        .mockResolvedValue({
          allowed_fields: ['first_name', 'last_name'],
        });
      
      const result = await processStage('filter', payload, mockEnv, context);
      
      expect(result.filtered?.fields_analysis?.allowed_fields).toBe(2);
      expect(result.filtered?.fields_analysis?.dropped_fields).toContain('custom_field');
    });
  });
  
  describe('Validate Stage', () => {
    it('should pass valid records', async () => {
      const payload = {
        meta: { tenant_id: 'tenant-123' },
        refined: {
          cleaned_data: {
            email: 'john@example.com',
            first_name: 'John',
          },
        },
      };
      
      const result = await processStage('validate', payload, mockEnv, context);
      
      expect(result.validated?.overall_valid).toBe(true);
      expect(result.validated?.approved_for_write).toBe(true);
    });
    
    it('should fail records with invalid email', async () => {
      const payload = {
        meta: { tenant_id: 'tenant-123' },
        refined: {
          cleaned_data: {
            email: 'not-an-email',
            first_name: 'John',
          },
        },
      };
      
      const result = await processStage('validate', payload, mockEnv, context);
      
      expect(result.validated?.overall_valid).toBe(false);
      expect(result.validated?.validations?.some(
        v => v.rule === 'email_format' && !v.passed
      )).toBe(true);
    });
    
    it('should quarantine records with missing required fields', async () => {
      const payload = {
        meta: { tenant_id: 'tenant-123' },
        refined: {
          cleaned_data: {
            first_name: 'John',
            // email is required but missing
          },
        },
        classified: { entity_type: 'contact' },
      };
      
      vi.spyOn(schemaModule, 'getRequiredFields')
        .mockResolvedValue(['email']);
      
      const result = await processStage('validate', payload, mockEnv, context);
      
      expect(result.validated?.quarantine_reason).toBe('missing_required_fields');
      expect(result.validated?.approved_for_write).toBe(false);
    });
  });
});
```

### 9.2 Integration Testing

```typescript
// services/pipeline/src/__tests__/integration.test.ts

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { setupTestEnv, cleanupTestEnv, createTestTenant } from '@integratewise/integration-tests';

describe('Pipeline Integration', () => {
  let testEnv: TestEnvironment;
  let tenantId: string;
  
  beforeAll(async () => {
    testEnv = await setupTestEnv();
    tenantId = await createTestTenant(testEnv);
  });
  
  afterAll(async () => {
    await cleanupTestEnv(testEnv);
  });
  
  it('should process HubSpot contact end-to-end', async () => {
    // 1. Send message to PIPELINE_QUEUE
    const message = {
      version: '2.0',
      trace_id: 'test-trace-123',
      correlation_id: 'test-corr-456',
      tenant_id: tenantId,
      stage: 'analyze',
      payload: {
        meta: {
          version: '2.0',
          trace_id: 'test-trace-123',
          correlation_id: 'test-corr-456',
          tenant_id: tenantId,
          source: {
            provider: 'hubspot',
            connector_version: '2.1.0',
            raw_record_id: '12345',
          },
          timing: {
            received_at: new Date().toISOString(),
            source_timestamp: new Date().toISOString(),
          },
        },
        raw: {
          properties: {
            firstname: { value: 'Jane' },
            lastname: { value: 'Smith' },
            email: { value: 'jane@example.com' },
          },
        },
      },
      metadata: {
        attempt: 0,
        received_at: new Date().toISOString(),
        source: 'hubspot_webhook',
      },
    };
    
    await testEnv.PIPELINE_QUEUE.send(message);
    
    // 2. Wait for processing (in real test, trigger consumer)
    await testEnv.triggerPipelineConsumer();
    
    // 3. Verify entity written to Spine
    const entity = await testEnv.supabase
      .from('entities')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('source', 'hubspot')
      .eq('source_id', '12345')
      .single();
    
    expect(entity.data).not.toBeNull();
    expect(entity.data.name).toBe('Jane Smith');
    expect(entity.data.data.email).toBe('jane@example.com');
    
    // 4. Verify schema observations recorded
    const observations = await testEnv.supabase
      .from('spine_schema_registry')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('entity_type', 'contact');
    
    expect(observations.data?.length).toBeGreaterThan(0);
  });
  
  it('should handle OAuth expired error', async () => {
    // Setup connector with expired token
    await testEnv.supabase.from('connected_connectors').insert({
      tenant_id: tenantId,
      provider: 'salesforce',
      status: 'active',
      token_expires_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    });
    
    // Attempt sync
    const result = await testEnv.connectorSync({
      tenant_id: tenantId,
      provider: 'salesforce',
    });
    
    // Should fail with auth error
    expect(result.error).toContain('OAUTH_EXPIRED');
    
    // Should update connector status
    const connector = await testEnv.supabase
      .from('connected_connectors')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('provider', 'salesforce')
      .single();
    
    expect(connector.data?.status).toBe('auth_expired');
  });
  
  it('should respect Flow C isolation (no direct Spine write)', async () => {
    // Attempt to write Flow C content directly
    const result = await testEnv.attemptDirectSpineWrite({
      tenant_id: tenantId,
      source: 'flow_c_test',
      entity_type: 'knowledge',
      data: { content: 'Test' },
    });
    
    // Should be rejected
    expect(result.success).toBe(false);
    expect(result.error).toContain('INVALID_FLOW');
  });
});
```

### 9.3 E2E Testing (Playwright)

```typescript
// apps/web/e2e/flows/onboarding.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Onboarding Flow', () => {
  test('complete onboarding and see initial data', async ({ page }) => {
    // 1. Start at landing
    await page.goto('/');
    await expect(page).toHaveTitle(/IntegrateWise/);
    
    // 2. Sign up
    await page.click('text=Get Started');
    await page.fill('[name="email"]', `test-${Date.now()}@example.com`);
    await page.fill('[name="password"]', 'TestPassword123!');
    await page.click('button[type="submit"]');
    
    // 3. Complete onboarding wizard
    // Screen 0: Welcome
    await page.click('text=Business');
    await page.click('text=Next');
    
    // Screen 1: Profile
    await page.selectOption('[name="industry"]', 'Technology');
    await page.selectOption('[name="department"]', 'Sales');
    await page.fill('[name="workspace_name"]', 'Test Workspace');
    await page.click('text=Next');
    
    // Screen 2: Goals
    await page.fill('[name="goals"]', 'Increase conversion');
    await page.click('text=Next');
    
    // Screen 3: Connect
    await expect(page.locator('text=HubSpot')).toBeVisible();
    await expect(page.locator('text=Salesforce')).toBeVisible();
    
    // Skip for now
    await page.click('text=Skip for now');
    
    // 4. Dashboard loads
    await expect(page).toHaveURL(/\/workspace/);
    await expect(page.locator('text=Test Workspace')).toBeVisible();
    
    // 5. Verify tenant config created
    const tenantId = await page.evaluate(() => 
      localStorage.getItem('tenant_id')
    );
    expect(tenantId).toBeTruthy();
  });
  
  test('connect HubSpot and see data sync', async ({ page }) => {
    // Setup: Complete onboarding first
    await completeOnboarding(page);
    
    // Go to connectors
    await page.click('text=Settings');
    await page.click('text=Connectors');
    
    // Connect HubSpot (mock OAuth)
    await page.click('text=HubSpot');
    await page.click('text=Connect');
    
    // Mock OAuth flow
    await mockHubSpotOAuth(page);
    
    // Should see sync in progress
    await expect(page.locator('text=Syncing')).toBeVisible();
    
    // Wait for sync complete (mock)
    await page.waitForTimeout(2000);
    
    // Go to contacts
    await page.click('text=Contacts');
    
    // Should see synced contacts
    await expect(page.locator('.contact-row')).toHaveCount.greaterThan(0);
  });
  
  test('approve HITL task and see action execute', async ({ page }) => {
    // Setup: Have pending HITL task
    await setupPendingHitlTask(page);
    
    // Go to notifications
    await page.click('[data-testid="notifications"]');
    await expect(page.locator('text=Action Required')).toBeVisible();
    
    // View task
    await page.click('text=View Details');
    await expect(page.locator('text=Create follow-up task')).toBeVisible();
    
    // Approve
    await page.click('text=Approve');
    
    // Confirm
    await page.click('text=Confirm Approval');
    
    // Should see success
    await expect(page.locator('text=Action executed')).toBeVisible();
    
    // Verify task created
    await page.click('text=Tasks');
    await expect(page.locator('text=Follow-up')).toBeVisible();
  });
});
```

### 9.4 Load Testing

```typescript
// tests/load/pipeline-load.test.ts

import { check, sleep } from 'k6';
import http from 'k6/http';

export const options = {
  stages: [
    { duration: '2m', target: 100 },  // Ramp up
    { duration: '5m', target: 100 },  // Steady state
    { duration: '2m', target: 200 },  // Spike
    { duration: '5m', target: 200 },  // Sustained load
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% under 500ms
    http_req_failed: ['rate<0.01'],     // <1% errors
  },
};

export default function () {
  const payload = JSON.stringify({
    tenant_id: `load-test-${__VU}`,
    entity_type: 'contact',
    entities: [{
      name: `Test Contact ${__ITER}`,
      source: 'load_test',
      source_id: `load-${__VU}-${__ITER}`,
      data: {
        email: `test-${__VU}-${__ITER}@example.com`,
        first_name: 'Load',
        last_name: `Test ${__ITER}`,
      },
    }],
    trace_id: `load-${__VU}-${__ITER}-${Date.now()}`,
  });
  
  const res = http.post('https://gateway.integratewise.ai/api/v1/pipeline/write', payload, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${__ENV.API_TOKEN}`,
      'x-tenant-id': `load-test-${__VU}`,
    },
  });
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  sleep(0.1); // 100ms between requests per VU
}
```

### 9.5 Chaos Testing

```typescript
// tests/chaos/chaos.test.ts

import { describe, it } from 'vitest';
import { ChaosMonkey } from '@integratewise/chaos-testing';

describe('Chaos Tests', () => {
  const chaos = new ChaosMonkey({
    target: 'staging',
    duration: '10m',
  });
  
  it('should handle Spine service degradation', async () => {
    await chaos.run({
      fault: {
        type: 'latency',
        service: 'spine',
        latency: '500ms',
        probability: 0.3, // 30% of requests
      },
      assertions: {
        pipeline_success_rate: '> 0.95',
        max_retry_count: '< 3',
        no_data_loss: true,
      },
    });
  });
  
  it('should handle Python Intelligence downtime', async () => {
    await chaos.run({
      fault: {
        type: 'failure',
        service: 'python-intelligence',
        error_rate: 1.0, // 100% failure
      },
      assertions: {
        cognitive_loop_continues: true, // Falls back to default
        user_notifications_sent: true,
        recovery_on_service_return: true,
      },
    });
  });
  
  it('should handle queue consumer crash', async () => {
    await chaos.run({
      fault: {
        type: 'crash',
        service: 'pipeline-consumer',
        restart_after: '30s',
      },
      assertions: {
        no_message_loss: true,
        dlq_empty_after_recovery: true,
        processing_resumes: true,
      },
    });
  });
});
```

---

## 10. Monitoring & Alerting

### 10.1 Metrics Collection

```typescript
// packages/lib/src/metrics.ts

export interface MetricPayload {
  name: string;
  value: number;
  timestamp: number;
  tags: Record<string, string>;
  type: 'counter' | 'gauge' | 'histogram' | 'timing';
}

export async function recordMetric(
  env: Env,
  metric: MetricPayload
): Promise<void> {
  // Send to metrics collector (Datadog, CloudWatch, etc.)
  const metricsEndpoint = env.METRICS_ENDPOINT || 'https://metrics.integratewise.ai';
  
  await fetch(`${metricsEndpoint}/api/v1/metrics`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${env.METRICS_API_KEY}`,
    },
    body: JSON.stringify(metric),
  }).catch(err => {
    // Don't fail on metrics errors
    console.error('Failed to record metric:', err);
  });
}

// Decorator for timing functions
export function timed(metricName: string, tags: Record<string, string> = {}) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const start = Date.now();
      try {
        const result = await originalMethod.apply(this, args);
        await recordMetric(this.env, {
          name: `${metricName}.duration`,
          value: Date.now() - start,
          timestamp: Date.now(),
          tags: { ...tags, status: 'success' },
          type: 'timing',
        });
        return result;
      } catch (error) {
        await recordMetric(this.env, {
          name: `${metricName}.duration`,
          value: Date.now() - start,
          timestamp: Date.now(),
          tags: { ...tags, status: 'error', error_type: error.name },
          type: 'timing',
        });
        throw error;
      }
    };
    
    return descriptor;
  };
}
```

### 10.2 Key Metrics Definitions

```typescript
// metrics/definitions.ts

export const METRICS = {
  // Pipeline metrics
  pipeline: {
    messages_processed: {
      name: 'pipeline.messages.processed',
      type: 'counter',
      description: 'Total messages processed by pipeline',
      tags: ['stage', 'tenant_id', 'status'],
    },
    processing_duration: {
      name: 'pipeline.processing.duration',
      type: 'histogram',
      description: 'Time spent processing messages',
      tags: ['stage', 'tenant_id'],
      buckets: [10, 50, 100, 250, 500, 1000, 2500, 5000],
    },
    dlq_depth: {
      name: 'pipeline.dlq.depth',
      type: 'gauge',
      description: 'Current DLQ message count',
      tags: ['queue_name'],
    },
    schema_violations: {
      name: 'pipeline.schema.violations',
      type: 'counter',
      description: 'Schema violations detected',
      tags: ['tenant_id', 'entity_type'],
    },
  },
  
  // Cognitive loop metrics
  cognitive: {
    think_latency: {
      name: 'cognitive.think.latency',
      type: 'histogram',
      description: 'Think engine response time',
      tags: ['tenant_id'],
      buckets: [100, 500, 1000, 2000, 5000, 10000],
    },
    proposals_generated: {
      name: 'cognitive.proposals.generated',
      type: 'counter',
      description: 'Action proposals created',
      tags: ['tenant_id', 'entity_type'],
    },
    govern_decisions: {
      name: 'cognitive.govern.decisions',
      type: 'counter',
      description: 'Govern decisions by type',
      tags: ['decision', 'risk_level'],
    },
    hitl_queue_depth: {
      name: 'cognitive.hitl.queue_depth',
      type: 'gauge',
      description: 'Pending HITL tasks',
      tags: ['tenant_id'],
    },
    hitl_response_time: {
      name: 'cognitive.hitl.response_time',
      type: 'histogram',
      description: 'Time from proposal to approval/denial',
      tags: ['tenant_id', 'risk_level'],
      buckets: [60000, 300000, 900000, 3600000, 86400000],
    },
    act_execution_duration: {
      name: 'cognitive.act.execution_duration',
      type: 'timing',
      description: 'Action execution time',
      tags: ['connector', 'action_type'],
    },
  },
  
  // Connector metrics
  connector: {
    sync_duration: {
      name: 'connector.sync.duration',
      type: 'histogram',
      description: 'Sync operation duration',
      tags: ['provider', 'entity_type', 'phase'],
      buckets: [1000, 5000, 10000, 30000, 60000, 300000],
    },
    records_synced: {
      name: 'connector.records.synced',
      type: 'counter',
      description: 'Records synced from external systems',
      tags: ['provider', 'entity_type', 'phase'],
    },
    oauth_errors: {
      name: 'connector.oauth.errors',
      type: 'counter',
      description: 'OAuth authentication errors',
      tags: ['provider', 'error_type'],
    },
    rate_limit_hits: {
      name: 'connector.rate_limit.hits',
      type: 'counter',
      description: 'External API rate limit hits',
      tags: ['provider'],
    },
  },
  
  // Business metrics
  business: {
    entities_by_bucket: {
      name: 'business.entities.by_bucket',
      type: 'gauge',
      description: 'Entity count by hydration bucket',
      tags: ['tenant_id', 'bucket'],
    },
    signals_generated: {
      name: 'business.signals.generated',
      type: 'counter',
      description: 'Signals generated by severity',
      tags: ['tenant_id', 'signal_type', 'severity'],
    },
    time_to_value: {
      name: 'business.time_to_value',
      type: 'timing',
      description: 'Time from OAuth to first dashboard view',
      tags: ['tenant_id'],
    },
  },
};
```

### 10.3 Alerting Rules

```yaml
# monitoring/alerts.yml

groups:
  - name: pipeline_alerts
    rules:
      - alert: HighDLQDepth
        expr: pipeline_dlq_depth > 100
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High DLQ depth in {{ $labels.queue_name }}"
          description: "DLQ has {{ $value }} messages for 5+ minutes"
          runbook_url: "https://wiki.internal/dlq-runbook"
          
      - alert: PipelineProcessingSlow
        expr: histogram_quantile(0.95, rate(pipeline_processing_duration_bucket[5m])) > 5000
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Pipeline processing is slow"
          description: "95th percentile processing time is {{ $value }}ms"
          
      - alert: HighSchemaViolationRate
        expr: rate(pipeline_schema_violations[1h]) > 10
        for: 15m
        labels:
          severity: warning
        annotations:
          summary: "High schema violation rate for {{ $labels.entity_type }}"
          description: "{{ $value }} violations per hour"

  - name: cognitive_alerts
    rules:
      - alert: ThinkEngineDown
        expr: up{job="think-engine"} == 0
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Think Engine is down"
          description: "Think Engine has been down for 2+ minutes"
          
      - alert: HighHitlQueueDepth
        expr: cognitive_hitl_queue_depth > 50
        for: 30m
        labels:
          severity: warning
        annotations:
          summary: "High HITL queue depth for {{ $labels.tenant_id }}"
          description: "{{ $value }} pending approvals"
          
      - alert: HitlResponseSlow
        expr: histogram_quantile(0.95, cognitive_hitl_response_time_bucket) > 86400000
        for: 1h
        labels:
          severity: warning
        annotations:
          summary: "HITL responses are taking >24 hours"

  - name: connector_alerts
    rules:
      - alert: ConnectorAuthExpired
        expr: increase(connector_oauth_errors{error_type="expired"}[1h]) > 5
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Multiple OAuth expirations for {{ $labels.provider }}"
          
      - alert: ConnectorSyncStuck
        expr: time() - connector_last_successful_sync > 3600
        for: 15m
        labels:
          severity: warning
        annotations:
          summary: "Connector sync stuck for {{ $labels.provider }}"
          description: "No successful sync in over an hour"

  - name: business_alerts
    rules:
      - alert: ChurnRiskSpike
        expr: increase(business_signals_generated{signal_type="churn_risk",severity="critical"}[1h]) > 10
        for: 5m
        labels:
          severity: info
        annotations:
          summary: "Churn risk spike detected"
          description: "{{ $value }} critical churn risks in the last hour"
```

### 10.4 Dashboards

```json
// monitoring/dashboards/pipeline.json
{
  "dashboard": {
    "title": "Pipeline Health",
    "panels": [
      {
        "title": "Messages Processed / Second",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(pipeline_messages_processed[1m])",
            "legendFormat": "{{ stage }}"
          }
        ]
      },
      {
        "title": "Processing Latency (p95)",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(pipeline_processing_duration_bucket[5m]))",
            "legendFormat": "{{ stage }}"
          }
        ]
      },
      {
        "title": "DLQ Depth",
        "type": "singlestat",
        "targets": [
          {
            "expr": "pipeline_dlq_depth"
          }
        ],
        "thresholds": [10, 50, 100],
        "colorBackground": true
      },
      {
        "title": "Error Rate by Stage",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(pipeline_messages_processed{status=\"error\"}[1m])",
            "legendFormat": "{{ stage }}"
          }
        ]
      },
      {
        "title": "Schema Violations",
        "type": "table",
        "targets": [
          {
            "expr": "topk(10, rate(pipeline_schema_violations[1h]))",
            "format": "table"
          }
        ]
      }
    ]
  }
}
```

### 10.5 Logging Standards

```typescript
// packages/lib/src/logging.ts

export interface LogEntry {
  timestamp: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  correlation_id?: string;
  tenant_id?: string;
  trace_id?: string;
  service: string;
  context?: Record<string, unknown>;
  error?: {
    name: string;
    message: string;
    stack?: string;
    code?: string;
  };
}

export function logWithContext(
  env: Env,
  level: LogEntry['level'],
  message: string,
  context: {
    correlationId?: string;
    tenantId?: string;
    traceId?: string;
    [key: string]: unknown;
  }
): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    service: env.SERVICE_NAME || 'unknown',
    correlation_id: context.correlationId,
    tenant_id: context.tenantId,
    trace_id: context.traceId,
    context: Object.fromEntries(
      Object.entries(context).filter(([k]) => 
        !['correlationId', 'tenantId', 'traceId'].includes(k)
      )
    ),
  };
  
  // Send to log aggregator
  console.log(JSON.stringify(entry));
}

// Structured pipeline logging
export function logPipelineStep(
  env: Env,
  params: {
    trace_id: string;
    tenant_id: string;
    stage: string;
    status: string;
    duration_ms?: number;
    details?: Record<string, unknown>;
    error?: Error;
  }
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level: params.error ? 'error' : 'info',
    message: `Pipeline ${params.stage}: ${params.status}`,
    service: 'pipeline',
    trace_id: params.trace_id,
    tenant_id: params.tenant_id,
    context: {
      stage: params.stage,
      status: params.status,
      duration_ms: params.duration_ms,
      ...params.details,
    },
  };
  
  if (params.error) {
    entry.context.error = {
      name: params.error.name,
      message: params.error.message,
    };
  }
  
  console.log(JSON.stringify(entry));
}
```

### 10.6 Tracing

```typescript
// packages/lib/src/tracing.ts

export interface TraceSpan {
  trace_id: string;
  span_id: string;
  parent_span_id?: string;
  name: string;
  start_time: number;
  end_time?: number;
  tags: Record<string, string>;
  logs: Array<{
    timestamp: number;
    fields: Record<string, unknown>;
  }>;
}

export class Tracer {
  private spans: Map<string, TraceSpan> = new Map();
  
  constructor(private env: Env) {}
  
  startSpan(
    name: string,
    options: {
      traceId?: string;
      parentSpanId?: string;
      tags?: Record<string, string>;
    } = {}
  ): TraceSpan {
    const span: TraceSpan = {
      trace_id: options.traceId || crypto.randomUUID(),
      span_id: crypto.randomUUID(),
      parent_span_id: options.parentSpanId,
      name,
      start_time: Date.now(),
      tags: options.tags || {},
      logs: [],
    };
    
    this.spans.set(span.span_id, span);
    return span;
  }
  
  finishSpan(spanId: string): void {
    const span = this.spans.get(spanId);
    if (span) {
      span.end_time = Date.now();
      this.emitSpan(span);
      this.spans.delete(spanId);
    }
  }
  
  log(spanId: string, fields: Record<string, unknown>): void {
    const span = this.spans.get(spanId);
    if (span) {
      span.logs.push({
        timestamp: Date.now(),
        fields,
      });
    }
  }
  
  private async emitSpan(span: TraceSpan): Promise<void> {
    // Send to tracing backend (Jaeger, Zipkin, etc.)
    const tracingEndpoint = this.env.TRACING_ENDPOINT;
    if (!tracingEndpoint) return;
    
    await fetch(`${tracingEndpoint}/api/v1/spans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(span),
    }).catch(() => {
      // Tracing failures shouldn't affect main flow
    });
  }
}

// Distributed tracing across services
export async function propagateTrace(
  env: Env,
  targetService: Fetcher,
  request: Request,
  span: TraceSpan
): Promise<Response> {
  // Add trace context headers
  const headers = new Headers(request.headers);
  headers.set('x-trace-id', span.trace_id);
  headers.set('x-span-id', span.span_id);
  
  const newRequest = new Request(request, { headers });
  
  // Create child span for the outgoing call
  const tracer = new Tracer(env);
  const childSpan = tracer.startSpan('outgoing_call', {
    traceId: span.trace_id,
    parentSpanId: span.span_id,
    tags: {
      'http.url': request.url,
      'http.method': request.method,
    },
  });
  
  try {
    const response = await targetService.fetch(newRequest);
    
    tracer.log(childSpan.span_id, {
      event: 'response',
      'http.status_code': response.status,
    });
    
    return response;
  } finally {
    tracer.finishSpan(childSpan.span_id);
  }
}
```

---

## Appendices

### A. Environment Variables Reference

```bash
# Core
ENVIRONMENT=production|staging|development
SERVICE_NAME=gateway|pipeline|intelligence|...
LOG_LEVEL=debug|info|warn|error

# Supabase
SUPABASE_URL=https://xxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Cloudflare
CF_ACCOUNT_ID=xxx
CF_API_TOKEN=xxx

# Queue Names (internal)
PIPELINE_QUEUE=pipeline-process
DLQ_QUEUE=pipeline-dlq
SIGNAL_QUEUE=signals
KNOWLEDGE_QUEUE=knowledge
INTELLIGENCE_QUEUE=intelligence-events

# Python Intelligence
PYTHON_INTELLIGENCE_URL=https://python-intelligence.integratewise.ai
PYTHON_INTELLIGENCE_TIMEOUT_MS=30000

# External APIs
OPENROUTER_API_KEY=sk-or-v1-xxx
OPENAI_API_KEY=sk-xxx

# Security
JWT_SECRET=xxx
ENCRYPTION_KEY=xxx

# Monitoring
METRICS_ENDPOINT=https://metrics.integratewise.ai
METRICS_API_KEY=xxx
TRACING_ENDPOINT=https://tracing.integratewise.ai
ALERT_ENDPOINT=https://alerts.integratewise.ai

# Feature Flags
ENABLE_PYTHON_INTELLIGENCE=true
ENABLE_SIGNALS=true
SIGNAL_READY_BUCKETS=B5,B6,B7
DLQ_ALERT_THRESHOLD=100
```

### B. HTTP Status Code Reference

| Code | Usage |
|------|-------|
| 200 | Success (GET, PUT, PATCH) |
| 201 | Created (POST) |
| 202 | Accepted (async processing) |
| 204 | No Content (DELETE) |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (invalid/missing JWT) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 409 | Conflict (duplicate, state conflict) |
| 429 | Too Many Requests (rate limit) |
| 500 | Internal Server Error |
| 502 | Bad Gateway (downstream error) |
| 503 | Service Unavailable |

### C. Queue Message Size Limits

| Queue | Max Size | Max Batch |
|-------|----------|-----------|
| PIPELINE_QUEUE | 128 KB | 100 messages |
| DLQ_QUEUE | 128 KB | 10 messages |
| SIGNAL_QUEUE | 32 KB | 100 messages |
| KNOWLEDGE_QUEUE | 256 KB | 50 messages |
| INTELLIGENCE_QUEUE | 128 KB | 10 messages |

### D. Retry Configuration

| Component | Max Retries | Backoff Strategy |
|-----------|-------------|------------------|
| Pipeline stages | 3 | Linear: 30s × attempt |
| Spine writes | 3 | Exponential: 1s, 2s, 4s |
| Connector sync | 5 | Exponential: 1min, 2min, 4min, 8min, 16min |
| Python Intelligence | 2 | Fixed: 1s delay |
| Act execution | 3 | Exponential: 2min, 4min, 8min |

---

*Document Version: 1.0*  
*Last Updated: 2024-05-11*  
*Companion to: FULL_DATA_FLOW_SPEC.md*
