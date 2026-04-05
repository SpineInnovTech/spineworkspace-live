# Flow C Architecture - AI Pipeline for the Knowledge Workspace

**Part of**: IntegrateWise Knowledge Workspace  
**Version:** 1.0.0  
**Date:** March 22, 2026  
**Status:** Production Ready

## Overview

Flow C is the **AI-First Data Pipeline** that powers the Knowledge Workspace's intelligence features. It handles external AI sources (MCP, OpenAI, Claude, Moonshot) with **Human-in-the-Loop (HITL)** approval before content enters the system.

**Tagline**: AI thinks in context — and works for approvals.

### Core Principle
**Flow C NEVER writes directly to Spine.** All AI-generated content goes through:
1. D1 Buffer (temporary ingest)
2. Configuration Check (auto-approve rules)
3. Triage Bot (enrichment & classification)
4. Human Review (approve/deny)
5. Knowledge UI (approved content only)
6. AI Systems (Chat, Insights, etc.)

---

## Architecture Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                    EXTERNAL AI SOURCES (Flow C)                     │
│  ┌─────────┐  ┌──────────┐  ┌─────────┐  ┌──────────┐             │
│  │  MCP    │  │ OpenAI   │  │ Claude  │  │ Moonshot │             │
│  └────┬────┘  └────┬─────┘  └────┬────┘  └────┬─────┘             │
│       │            │             │            │                     │
└───────┼────────────┼─────────────┼────────────┼─────────────────────┘
        │            │             │            │
        │            │             │            │
        │            │             │            │
┌───────▼────────────▼─────────────▼────────────▼─────────────────────┐
│                    OAUTH SERVICE (JWT Verification)                  │
│  - Verify JWT token (Supabase PKCE)                                  │
│  - Extract tenant_id, user_id, roles                                 │
│  - Rate limiting & audit logging                                     │
└───────┬──────────────────────────────────────────────────────────────┘
        │
        │
┌───────▼──────────────────────────────────────────────────────────────┐
│                    D1 BUFFER (Cloudflare Edge)                       │
│  Table: triage_results                                               │
│  - Temporary storage (7-day TTL)                                     │
│  - Raw AI content before triage                                     │
│  - Indexed by: message_id, platform, priority, category             │
└───────┬──────────────────────────────────────────────────────────────┘
        │
        │
┌───────▼──────────────────────────────────────────────────────────────┐
│                    CONFIGURATION CHECK                               │
│  D1 Table: flow_c_config                                             │
│  - JSON rules: auto_approve_sources, min_confidence, rules[]        │
│  - If matched → Auto-approve to Knowledge UI                        │
│  - If not matched → Send to Triage Bot                               │
└───────┬──────────────────────────────────────────────────────────────┘
        │
        ├──────────────────────┬──────────────────────────┐
        │                      │                          │
┌───────▼──────────┐  ┌──────▼──────────┐      ┌───────▼───────────┐
│   AUTO-APPROVE   │  │   TRIAGE BOT    │      │   HITL QUEUE      │
│  (Rules match)   │  │  (AI enrichment)│      │  (Human review)   │
│                  │  │                 │      │                   │
│  Direct write    │  │ - Classify      │      │ - Approve →       │
│  to Knowledge UI │  │ - Score         │      │   Knowledge UI    │
│                  │  │ - Enrich        │      │ - Deny →          │
│                  │  │ - Recommend     │      │   decision_memory │
└────────┬─────────┘  └──────┬──────────┘      └────────┬──────────┘
         │                   │                         │
         │                   └────────┬────────────────┘
         │                        │
┌────────▼────────────────────────▼──────────────────────────────────┐
│                    KNOWLEDGE UI (Supabase)                         │
│  Tables:                                                            │
│  - knowledge_entries (approved content)                           │
│  - generated_insights (AI insights from knowledge)                │
│  - triage_results_mirror (synced from D1 after approval)          │
│                                                                     │
│  **SEPARATE from Spine tables - NO foreign keys**                 │
└────────┬───────────────────────────────────────────────────────────┘
         │
         │
┌────────▼───────────────────────────────────────────────────────────┐
│                    OPEN MEMORY (AI Access Layer)                   │
│  All AI systems read from Knowledge UI:                           │
│  - AI Chat (Twin)                                                  │
│  - MCP Connector                                                   │
│  - OpenAI integration                                             │
│  - Claude integration                                              │
│  - Moonshot integration                                            │
│                                                                     │
│  **NO direct access to Spine from Flow C**                        │
└────────────────────────────────────────────────────────────────────┘
```

---

## Storage Layer Separation

### Spine Tables (Flow A/B ONLY)
- `entities` - Core entity records
- `account_master` - Account entity master
- `contact_master` - Contact entity master
- `spine_* tables` - Domain-specific Spine data
- **Foreign keys:** Between Spine tables only
- **Access:** Flow A (structured) and Flow B (context) only

### Knowledge UI Tables (Flow C ONLY)
- `knowledge_entries` - Approved AI content
- `generated_insights` - AI insights generated from knowledge
- `brainstorm_insights` - Brainstorming outputs
- `triage_results_mirror` - Synced from D1 (post-approval)
- **Foreign keys:** Within Knowledge UI schema only
- **Access:** Flow C AI systems (Chat, MCP, OpenAI, Claude, Moonshot)
- **Policy:** NO foreign keys to/from Spine

### D1 Buffer (Temporary)
- `triage_results` - Raw AI content (7-day TTL)
- `flow_c_config` - Configuration rules
- `ai_sessions` - MCP session data
- `ai_session_memories` - Session memories

---

## Configuration System

### D1 Schema: flow_c_config

```sql
CREATE TABLE flow_c_config (
  id INTEGER PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  config JSON NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_flow_c_config_tenant ON flow_c_config(tenant_id);
```

### Configuration JSON Structure

```typescript
{
  "auto_approve_sources": ["claude", "openai"],  // Auto-approve from these sources
  "min_confidence": 0.85,                           // Minimum confidence for auto-approve
  "max_daily_auto_approve": 100,                  // Daily auto-approve limit
  "rules": [
    {
      "name": "High Confidence Claude",
      "source": "claude",
      "min_confidence": 0.90,
      "max_content_length": 5000,
      "action": "auto_approve"
    },
    {
      "name": "Medium Confidence Review",
      "source": "*",                                // Any source
      "min_confidence": 0.70,
      "max_content_length": 10000,
      "action": "triage"
    },
    {
      "name": "Low Confidence Block",
      "source": "*",
      "max_confidence": 0.50,
      "action": "discard"
    }
  ],
  "notifications": {
    "urgent_threshold": 0.95,
    "slack_webhook": "https://hooks.slack.com/...",
    "email": "admin@integratewise.ai"
  },
  "allowed_entity_types": ["account", "contact", "opportunity"]
}
```

---

## Flow C Connectors

### OAuth Configuration

All Flow C connectors use **API key authentication** with JWT verification:

```typescript
// services/tenants/src/oauth-configs.ts

export const MCP_OAUTH: OAuthConfig = {
  provider: "mcp",
  flowType: "C",              // ← Flow C marker
  category: "ai",
  authType: "apikey",
  endpoints: {
    token: "",                // MCP is internal
  },
  scopes: [],
};

export const OPENAI_OAUTH: OAuthConfig = {
  provider: "openai",
  flowType: "C",              // ← Flow C marker
  category: "ai",
  authType: "apikey",
  endpoints: {
    token: "https://api.openai.com/v1/",
  },
  scopes: [],
};

export const CLAUDE_OAUTH: OAuthConfig = {
  provider: "claude",
  flowType: "C",              // ← Flow C marker
  category: "ai",
  authType: "apikey",
  endpoints: {
    token: "https://api.anthropic.com/v1/",
  },
  scopes: [],
};

export const MOONSHOT_OAUTH: OAuthConfig = {
  provider: "moonshot",
  flowType: "C",              // ← Flow C marker
  category: "ai",
  authType: "apikey",
  endpoints: {
    token: "https://api.moonshot.cn/v1/",
  },
  scopes: [],
};
```

### JWT Verification

All Flow C endpoints require JWT verification:

```typescript
// JWT verification for Flow C
const jwtVerify = await import("../lib/jwt-verify");
const result = await jwtVerify.verifySupabaseJWT(
  token,
  supabaseUrl,
  serviceKey
);
// Returns: { tenant_id, user_id, roles }
```

---

## Triage Bot Processing

### D1 Schema: triage_results

```sql
CREATE TABLE triage_results (
  id UUID PRIMARY KEY,
  message_id TEXT NOT NULL,
  platform TEXT NOT NULL,           -- 'mcp', 'claude', 'openai', 'moonshot'
  content TEXT NOT NULL,
  priority TEXT NOT NULL,           -- 'low', 'medium', 'high', 'urgent'
  category TEXT NOT NULL,           -- 'question', 'bug_report', 'feature_request', etc.
  confidence NUMERIC(3,2),          -- 0.00 to 1.00
  reasoning TEXT,
  suggested_actions TEXT[],
  sentiment TEXT,                   -- 'positive', 'neutral', 'negative'
  keywords TEXT[],
  requires_immediate_attention BOOLEAN DEFAULT false,
  approval_status TEXT DEFAULT 'pending',  -- 'pending', 'approved', 'discarded', 'deferred'
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Triage Processing Flow

```typescript
// 1. AI generates content → Store in D1
createTriageResult({
  message_id: "msg_123",
  platform: "claude",
  content: "AI generated insight...",
  priority: "medium",
  category: "insight",
  confidence: 0.85,
  metadata: { source: "claude-api" }
});

// 2. Configuration check
const config = await getFlowCConfig(tenantId);
const rule = evaluateRules(config, triageResult);

if (rule.action === "auto_approve") {
  // Auto-write to Knowledge UI
  await promoteToKnowledgeUI(triageResult);
} else {
  // Send to HITL queue
  await addToHITLQueue(triageResult);
}

// 3. Human review (HITL)
// UI shows pending items in Triage Center

// 4. Approval action
if (action === "approve") {
  await promoteToKnowledgeUI(triageResult);
  await updateTriageStatus(triageResult.id, "approved", userId);
} else if (action === "deny") {
  await updateTriageStatus(triageResult.id, "discarded", userId);
  await logDecisionMemory(triageResult);  // For AI learning
}
```

---

## Knowledge UI Promotion

### From D1 to Knowledge UI

```typescript
async function promoteToKnowledgeUI(triageResult: TriageResult) {
  // 1. Write to Supabase knowledge_entries
  const { data, error } = await supabase
    .from("knowledge_entries")
    .insert({
      tenant_id: triageResult.tenant_id,
      title: generateTitle(triageResult.content),
      content: triageResult.content,
      source: triageResult.platform,
      confidence: triageResult.confidence,
      categories: triageResult.keywords,
      approval_status: "approved",
      created_at: new Date().toISOString()
    });

  // 2. Mirror to triage_results_mirror
  await supabase
    .from("triage_results_mirror")
    .insert({
      ...triageResult,
      approval_status: "approved"
    });

  // 3. Generate insights
  await generateInsightsFromKnowledge(triageResult);

  // 4. Optional: Notify via Slack/email
  await sendNotification(triageResult);
}
```

---

## Open Memory Architecture

### AI Systems Access Pattern

All AI systems read from **Knowledge UI only**, never directly from D1 or Spine:

```typescript
// AI Chat (Twin) - services/chat/src/index.ts
async function getChatContext(tenantId: string, query: string) {
  // 1. Search Knowledge UI
  const knowledge = await supabase
    .from("knowledge_entries")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("approval_status", "approved")
    .textSearch("content", query);

  // 2. Get recent insights
  const insights = await supabase
    .from("generated_insights")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(10);

  // 3. Combine for context
  return {
    knowledge: knowledge.data,
    insights: insights.data
  };
}

// MCP Connector - services/mcp-connector/src/index.ts
app.get("/tools", async (c) => {
  // Lists tools that access Knowledge UI
  return c.json({
    tools: [
      "kb.search",
      "kb.get_artifact",
      "kb.list_recent"
    ]
  });
});

// OpenAI/Claude/Moonshot integrations
// All follow same pattern: Auth → D1 → Config → Knowledge UI
```

---

## Security & Governance

### Tenant Isolation

Every Flow C operation is scoped to tenant:

```typescript
// All queries include tenant_id
function enforceTenantIsolation(tenantId: string, query: any) {
  return {
    ...query,
    tenant_id: tenantId  // Mandatory filter
  };
}
```

### Audit Trail

All actions logged to `audit_log`:

```typescript
async function logFlowCAction(action: FlowCAction) {
  await supabase.from("audit_log").insert({
    tenant_id: action.tenantId,
    user_id: action.userId,
    action_type: "flow_c_promotion",
    entity_type: "knowledge_entry",
    entity_id: action.knowledgeId,
    previous_value: null,
    new_value: action.content,
    ip_address: action.ipAddress,
    created_at: new Date().toISOString()
  });
}
```

---

## Configuration Examples

### Example 1: Auto-approve High Confidence Claude

```json
{
  "auto_approve_sources": ["claude"],
  "min_confidence": 0.90,
  "rules": [
    {
      "name": "Claude High Confidence",
      "source": "claude",
      "min_confidence": 0.90,
      "action": "auto_approve"
    }
  ]
}
```

**Result:** Claude content with >90% confidence bypasses HITL and writes directly to Knowledge UI.

### Example 2: Conservative - All to HITL

```json
{
  "auto_approve_sources": [],
  "min_confidence": 1.0,
  "rules": [
    {
      "name": "All to HITL",
      "source": "*",
      "action": "triage"
    }
  ]
}
```

**Result:** All Flow C content requires human approval.

### Example 3: Mixed Mode

```json
{
  "auto_approve_sources": ["claude", "openai"],
  "min_confidence": 0.85,
  "max_daily_auto_approve": 50,
  "rules": [
    {
      "name": "High Confidence Auto",
      "source": "claude",
      "min_confidence": 0.90,
      "action": "auto_approve"
    },
    {
      "name": "Medium Confidence Review",
      "source": "*",
      "min_confidence": 0.70,
      "action": "triage"
    }
  ]
}
```

**Result:** Claude >90% auto-approves (max 50/day), everything else goes to HITL.

---

## Monitoring & Observability

### Metrics to Track

```typescript
interface FlowCMetrics {
  // Ingest metrics
  total_ingested: number;           // Total items from Flow C
  by_source: Record<string, number>; // By AI source (claude, openai, etc.)

  // Processing metrics
  auto_approved: number;            // Auto-approved items
  triage_sent: number;              // Sent to triage
  human_review: number;             // Sent to HITL

  // Approval metrics
  approved: number;                 // Human approved
  denied: number;                   // Human denied
  avg_review_time: number;          // Average HITL review time

  // Knowledge metrics
  promoted_to_knowledge: number;    // Written to Knowledge UI
  insights_generated: number;       // AI insights from knowledge

  // Quality metrics
  avg_confidence: number;           // Average confidence score
  accuracy_score: number;           // Approved vs appropriate
}
```

---

## Implementation Checklist

### Completed ✅
- [x] OAuth configs for MCP, OpenAI, Claude, Moonshot (Flow C markers)
- [x] JWT verification for all Flow C endpoints
- [x] D1 buffer schema (`triage_results`)
- [x] Configuration system foundation
- [x] Triage Bot processing logic
- [x] HITL approval workflow
- [x] Knowledge UI tables in Supabase
- [x] AI systems reading from Knowledge UI

### In Progress 🔄
- [ ] UI for Flow C configuration management
- [ ] Enhanced rule engine with ML suggestions
- [ ] Decision memory aggregation for learning
- [ ] Automated insight generation from knowledge
- [ ] Cross-tenant knowledge sharing (opt-in)

### Planned 📋
- [ ] Advanced pattern matching in rules
- [ ] Confidence calibration based on history
- [ ] Knowledge UI search & discovery UI
- [ ] API endpoints for external knowledge consumption

---

## Open Questions

1. **Knowledge UI Schema:** What are the exact columns for `knowledge_entries` and related tables?
2. **D1 to Supabase Sync:** How frequently should we sync approved triage results to Knowledge UI?
3. **Decision Memory:** Where should we store learning data (approved/denied patterns)?
4. **Cross-tenant:** Should we support cross-tenant knowledge sharing (opt-in)?

---

## References

- [STORAGE_ARCHITECTURE_AND_AI_INSIGHTS.md](./STORAGE_ARCHITECTURE_AND_AI_INSIGHTS.md)
- [services/tenants/src/oauth-configs.ts](./services/tenants/src/oauth-configs.ts)
- [services/mcp-connector/src/index.ts](./services/mcp-connector/src/index.ts)
- [sql-migrations/restore_usage/051_triage_bot.sql](./sql-migrations/restore_usage/051_triage_bot.sql)
- [supabase/migrations/20260314000000_triage_approval_status.sql](./supabase/migrations/20260314000000_triage_approval_status.sql)

---

**Document Maintained By:** IntegrateWise Engineering  
**Last Updated:** March 22, 2026