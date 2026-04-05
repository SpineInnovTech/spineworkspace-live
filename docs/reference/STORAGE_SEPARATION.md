# Storage Separation: Spine vs Knowledge UI

**Version:** 1.0.0  
**Date:** March 22, 2026  
**Purpose:** Visual documentation of table separation and access patterns

**Figma (Dev Mode):** This markdown is the written specification for the same boundaries as the **Storage Separation** diagram in Figma. Inspect and measure the diagram in **Dev Mode** (`?m=dev`). When the diagram or this file changes, the other must be updated so they stay aligned.

---

## Overview

IntegrateWise uses a **strict storage separation** between Flow A/B (Spine) and Flow C (Knowledge UI) with **NO foreign keys** between the two systems. This ensures data integrity and enforces the human-in-the-loop approval process.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        INTEGRATEWISE DATABASE                           │
│                        (Supabase PostgreSQL)                            │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                 ┌─────────────────┼─────────────────┐
                 │                 │                 │
        ┌────────▼────────┐ ┌─────▼──────┐  ┌──────▼──────┐
        │     SPINE       │ │ KNOWLEDGE  │  │     L2      │
        │   (Flow A/B)    │ │   UI       │  │  INSIGHTS   │
        │                 │ │ (Flow C)   │  │             │
        └────────┬────────┘ └─────┬──────┘  └──────┬──────┘
                 │                │                │
                 └────────────────┼────────────────┘
                                  │
                       ┌──────────▼──────────┐
                       │  AI CHAT (TWIN)     │
                       │  MCP CONNECTOR      │
                       │  OPENAI/CLAUDE      │
                       │  MOONSHOT           │
                       └─────────────────────┘
```

**Key Rule:** NO foreign keys between Spine ↔ Knowledge UI tables

---

## Table Structure

### SPINE Tables (Flow A/B)

**Core Entity Tables**
```sql
-- Single source of truth for entities
CREATE TABLE entities (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  entity_type TEXT NOT NULL,  -- 'account', 'contact', 'opportunity'
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);

-- Account master data
CREATE TABLE account_master (
  id UUID PRIMARY KEY REFERENCES entities(id),
  tenant_id UUID NOT NULL,
  name TEXT NOT NULL,
  domain TEXT,
  industry TEXT,
  employee_count INTEGER,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);

-- Contact master data
CREATE TABLE contact_master (
  id UUID PRIMARY KEY REFERENCES entities(id),
  tenant_id UUID NOT NULL,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  title TEXT,
  account_id UUID REFERENCES account_master(id),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);
```

**Spine Domain Tables**
```sql
-- Sales Spine data
CREATE TABLE spine_opportunity (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES account_master(id),
  name TEXT NOT NULL,
  amount DECIMAL,
  stage TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);

-- Customer Success Spine data
CREATE TABLE spine_csm_health (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  account_id UUID REFERENCES account_master(id),
  health_score INTEGER,
  last_checkin TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);

-- Engineering Spine data
CREATE TABLE spine_project (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  name TEXT NOT NULL,
  status TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
);
```

**Access Pattern:**
- ✅ Flow A (Structured) → Direct write
- ✅ Flow B (Context) → Direct write
- ❌ Flow C (AI) → NEVER writes here
- ✅ AI Chat → Read only (for Entity 360 context)
- ✅ Analytics → Read only

---

### Knowledge UI Tables (Flow C)

**Knowledge Entries**
```sql
-- Approved AI content from Flow C
CREATE TABLE knowledge_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  source TEXT NOT NULL,           -- 'claude', 'openai', 'mcp', 'moonshot'
  confidence NUMERIC(3,2),
  categories TEXT[],              -- AI-generated tags
  approval_status TEXT DEFAULT 'pending',
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_knowledge_tenant ON knowledge_entries(tenant_id);
CREATE INDEX idx_knowledge_approval ON knowledge_entries(approval_status);
CREATE INDEX idx_knowledge_source ON knowledge_entries(source);
CREATE INDEX idx_knowledge_created ON knowledge_entries(created_at DESC);
```

**AI Insights Tables**
```sql
-- Insights generated from knowledge
CREATE TABLE generated_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  knowledge_entry_id UUID REFERENCES knowledge_entries(id),
  title TEXT NOT NULL,
  insight TEXT NOT NULL,
  insight_type TEXT,              -- 'operational', 'strategic', 'predictive'
  confidence NUMERIC(3,2),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Brainstorming session outputs
CREATE TABLE brainstorm_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  session_id TEXT,
  topic TEXT NOT NULL,
  insights JSONB,                 -- Array of insights
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Customer Success insights
CREATE TABLE csm_ai_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  account_id TEXT,                -- TEXT reference (NO FK to Spine)
  health_score_delta INTEGER,
  risk_factors TEXT[],
  recommendations TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Triage Mirror Tables**
```sql
-- Mirror of D1 triage_results for querying
CREATE TABLE triage_results_mirror (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  message_id TEXT NOT NULL,
  platform TEXT NOT NULL,         -- 'claude', 'openai', 'mcp', 'moonshot'
  content TEXT NOT NULL,
  priority TEXT,
  category TEXT,
  confidence NUMERIC(3,2),
  sentiment TEXT,
  keywords TEXT[],
  approval_status TEXT,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  metadata JSONB,
  created_at TIMESTAMPTZ,
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_triage_mirror_tenant ON triage_results_mirror(tenant_id);
CREATE INDEX idx_triage_mirror_approval ON triage_results_mirror(approval_status);
CREATE INDEX idx_triage_mirror_platform ON triage_results_mirror(platform);
```

**Access Pattern:**
- ❌ Flow A/B → NEVER writes here
- ✅ Flow C → Writes after approval only
- ✅ AI Chat → Read primary source
- ✅ MCP Connector → Read primary source
- ✅ OpenAI/Claude/Moonshot → Read for context
- ✅ Analytics → Read only

---

### L2 Insights Tables

```sql
-- L2 cognitive layer insights
CREATE TABLE l2_insights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  why_it_matters TEXT,
  severity TEXT,                  -- 'low', 'medium', 'high'
  entities JSONB,                 -- [{type: 'account', id: '123'}]
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE l2_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_refs JSONB,           -- References to knowledge/spine
  evidence_summary TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  suggested_action TEXT,
  entity JSONB,                  -- {id: '123', name: 'Acme Corp', type: 'account'}
  created_at TIMESTAMPTZ DEFAULT NOW(),
  decided_at TIMESTAMPTZ
);

CREATE INDEX idx_l2_insights_tenant ON l2_insights(tenant_id);
CREATE INDEX idx_l2_recommendations_tenant ON l2_recommendations(tenant_id);
CREATE INDEX idx_l2_recommendations_status ON l2_recommendations(status);
```

**Access Pattern:**
- ✅ AI Insights generator → Writes here
- ✅ Govern service → Reads/writes status
- ✅ AI Chat → Reads for recommendations
- ✅ Analytics → Read only

---

## Visual Table Map

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         SUPABASE DATABASE                               │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                         SPINE SCHEMA                              │  │
│  │  (Flow A/B - Single Source of Truth)                             │  │
│  │                                                                  │  │
│  │  entities (id, tenant_id, entity_type, name)                     │  │
│  │     ↑                                                            │  │
│  │     │ REFERENCES                                                 │  │
│  │     │                                                            │  │
│  │  account_master (id→entities.id, name, domain)                   │  │
│  │  contact_master (id→entities.id, name, email)                    │  │
│  │  spine_opportunity (id, account_id→account_master.id)            │  │
│  │  spine_csm_health (id, account_id→account_master.id)             │  │
│  │  spine_project (id, tenant_id)                                   │  │
│  │                                                                  │  │
│  │  FOREIGN KEYS: Only within Spine schema                        │  │
│  │  ACCESS: Flow A/B direct write, Flow C NEVER writes            │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                      KNOWLEDGE UI SCHEMA                          │  │
│  │  (Flow C - AI-Generated, Human-Approved)                         │  │
│  │                                                                  │  │
│  │  knowledge_entries (id, tenant_id, title, content, source)       │  │
│  │     ↑                                                            │  │
│  │     │ REFERENCES (within Knowledge UI only)                    │  │
│  │     │                                                            │  │
│  │  generated_insights (id, knowledge_entry_id→knowledge_entries)   │  │
│  │  brainstorm_insights (id, tenant_id)                             │  │
│  │  csm_ai_insights (id, tenant_id, account_id TEXT)                │  │
│  │  triage_results_mirror (id, tenant_id, platform, content)        │  │
│  │                                                                  │  │
│  │  FOREIGN KEYS: Only within Knowledge UI schema                 │  │
│  │  NO FOREIGN KEYS TO SPINE TABLES                                │  │
│  │                                                                  │  │
│  │  ACCESS: Flow C after approval, ALL AI systems read from here  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                         L2 INSIGHTS SCHEMA                        │  │
│  │  (AI-Generated Recommendations)                                  │  │
│  │                                                                  │  │
│  │  l2_insights (id, tenant_id, title, body, severity)              │  │
│  │  l2_recommendations (id, tenant_id, title, status)               │  │
│  │                                                                  │  │
│  │  FOREIGN KEYS: None (references are stored as JSONB)           │  │
│  │  ACCESS: AI Insights, Govern, AI Chat                           │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │                         │                         │
┌────────▼────────┐      ┌────────▼────────┐      ┌────────▼────────┐
│   AI CHAT       │      │   AI INSIGHTS   │      │  AI CONNECTORS  │
│   (Twin)        │      │   GENERATOR     │      │  (MCP/Claude/etc)│
│                 │      │                 │      │                 │
│  Reads from:    │      │  Reads from:    │      │  Reads from:    │
│  ✓ Knowledge UI │      │  ✓ Knowledge UI │      │  ✓ Knowledge UI │
│  ✓ Spine (ctx)  │      │  ✓ Spine (ctx)  │      │  ✓ Spine (ctx)  │
│  ✓ L2 Insights  │      │  ✓ L2 history   │      │                 │
│                 │      │                 │      │  WRITES to:     │
│  WRITES to:     │      │  WRITES to:     │      │  ✗ NEVER Spine  │
│  ✗ NEVER Spine  │      │  ✗ NEVER Spine  │      │  ✓ D1 Buffer    │
│  ✓ D1 Sessions  │      │  ✓ L2 tables    │      │                 │
└─────────────────┘      └─────────────────┘      └─────────────────┘
```

---

## Access Control Matrix

| Service/Flow | Spine Tables | Knowledge UI | L2 Tables | D1 Buffer |
|--------------|--------------|--------------|-----------|-----------|
| **Flow A** (Structured) | ✅ Write | ❌ No access | ❌ No access | ❌ No access |
| **Flow B** (Context) | ✅ Write | ❌ No access | ❌ No access | ❌ No access |
| **Flow C** (AI) | ❌ NEVER writes | ✅ Write (post-approval) | ✅ Write insights | ✅ Write buffer |
| **AI Chat** | ✅ Read only | ✅ Read primary | ✅ Read | ❌ No access |
| **MCP Conn.** | ✅ Read only | ✅ Read primary | ✅ Read | ✅ Write sessions |
| **Govern** | ✅ Read/Write | ✅ Read/Write | ✅ Read/Write | ❌ No access |
| **L2 Service** | ✅ Read only | ✅ Read primary | ✅ Read/Write | ❌ No access |
| **Analytics** | ✅ Read only | ✅ Read only | ✅ Read only | ✅ Read only |

---

## Why No Foreign Keys?

### Technical Reasons

1. **Decoupling:** Spine and Knowledge UI evolve independently
2. **Performance:** No referential integrity checks on write
3. **Flexibility:** Knowledge UI can reference "soft" entity IDs without strict schema
4. **Scale:** Different storage patterns and access patterns

### Governance Reasons

1. **Enforces HITL:** Cannot accidentally promote AI content to Spine
2. **Clear Boundaries:** Flow C content is clearly separated
3. **Audit Trail:** Explicit promotion actions are logged
4. **Data Quality:** Only verified data in Spine

### Example of "Soft" References

```sql
-- Knowledge UI stores entity references as TEXT, not UUID FKs
-- This is intentional - Flow C content may reference entities
-- that don't exist in Spine yet or are from AI hallucination

INSERT INTO csm_ai_insights (
  tenant_id,
  account_id,           -- TEXT, not UUID FK
  health_score_delta,
  risk_factors
) VALUES (
  'tenant_123',
  'acct_456',           -- Could be Spine ID or AI-generated reference
  -20,
  ARRAY['low_usage', 'no_engagement']
);

-- Only after human review and entity verification would this
-- be promoted to Spine via Govern → Act → Pipeline flow
```

---

## Migration & Sync Strategy

### From D1 Buffer to Knowledge UI

```typescript
// services/loader/src/sync-d1-to-supabase.ts

async function syncApprovedTriageToKnowledgeUI() {
  // 1. Query D1 for approved items
  const approved = await d1.prepare(`
    SELECT * FROM triage_results
    WHERE approval_status = 'approved'
    AND synced_to_supabase = false
    LIMIT 100
  `).all();

  // 2. Write to Knowledge UI
  for (const item of approved.results) {
    await supabase.from("knowledge_entries").insert({
      tenant_id: item.tenant_id,
      title: generateTitle(item.content),
      content: item.content,
      source: item.platform,
      confidence: item.confidence,
      categories: item.keywords,
      created_at: item.created_at
    });

    // 3. Mirror to triage_results_mirror
    await supabase.from("triage_results_mirror").insert(item);

    // 4. Mark as synced in D1
    await d1.prepare(`
      UPDATE triage_results
      SET synced_to_supabase = true
      WHERE id = ?
    `).bind(item.id).run();
  }
}

// Run every 5 minutes via Cloudflare Cron Trigger
export default {
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    await syncApprovedTriageToKnowledgeUI();
  }
};
```

---

## Query Examples

### Query Spine (Entity 360)

```sql
-- Get account with all related data
SELECT
  a.*,
  c.*,
  o.*
FROM account_master a
LEFT JOIN contact_master c ON c.account_id = a.id
LEFT JOIN spine_opportunity o ON o.account_id = a.id
WHERE a.tenant_id = 'tenant_123'
  AND a.id = 'account_456';
```

### Query Knowledge UI (AI Chat Context)

```sql
-- Get recent approved knowledge for AI context
SELECT
  k.title,
  k.content,
  k.confidence,
  k.categories
FROM knowledge_entries k
WHERE k.tenant_id = 'tenant_123'
  AND k.approval_status = 'approved'
  AND k.created_at > NOW() - INTERVAL '30 days'
ORDER BY k.confidence DESC
LIMIT 50;
```

### Query L2 Insights (Recommendations)

```sql
-- Get pending recommendations for Govern queue
SELECT
  r.id,
  r.title,
  r.description,
  r.evidence_summary,
  r.entity
FROM l2_recommendations r
WHERE r.tenant_id = 'tenant_123'
  AND r.status = 'pending'
ORDER BY r.created_at DESC;
```

### Cross-System Query (Application Layer)

```typescript
// Get unified view in application code
async function getUnifiedView(tenantId: string, accountId: string) {
  // 1. Get Spine data (system of record)
  const { data: account } = await supabase
    .from("account_master")
    .select("*, contacts:contact_master(*), opportunities:spine_opportunity(*)")
    .eq("id", accountId)
    .single();

  // 2. Get Knowledge UI data (AI context)
  const { data: knowledge } = await supabase
    .from("knowledge_entries")
    .select("*")
    .eq("tenant_id", tenantId)
    .contains("categories", ["account", accountId]);

  // 3. Get L2 insights (recommendations)
  const { data: insights } = await supabase
    .from("csm_ai_insights")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("account_id", accountId);

  return {
    account,      // Truth from Spine
    knowledge,    // AI context from Knowledge UI
    insights      // Recommendations from L2
  };
}
```

---

## Security Policies (RLS)

### Spine Tables

```sql
-- Enable RLS
ALTER TABLE account_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_master ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their tenant's data
CREATE POLICY tenant_isolation ON account_master
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

CREATE POLICY tenant_isolation ON contact_master
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
```

### Knowledge UI Tables

```sql
-- Enable RLS
ALTER TABLE knowledge_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_insights ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see approved content from their tenant
CREATE POLICY tenant_isolation ON knowledge_entries
  FOR ALL USING (
    tenant_id = current_setting('app.current_tenant_id')::uuid
    AND approval_status = 'approved'
  );

CREATE POLICY tenant_isolation ON generated_insights
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
```

---

## Backup & Retention

### Spine Tables
- **Retention:** Permanent (system of record)
- **Backup:** Daily snapshots (Point-in-time recovery)
- **Replication:** Read replicas for analytics

### Knowledge UI Tables
- **Retention:** Permanent (approved content library)
- **Backup:** Daily snapshots
- **Archival:** Archive knowledge > 2 years old to cold storage

### D1 Buffer
- **Retention:** 7 days (temporary ingest)
- **Cleanup:** Auto-delete after 7 days or after sync to Supabase
- **Backup:** Not required (transitory data)

---

## Common Patterns

### ✅ Correct: Join at Application Layer

```typescript
// Application code joins Spine + Knowledge UI
const view = {
  account: await getFromSpine(accountId),
  relatedKnowledge: await getFromKnowledgeUI(accountId)
};
```

### ❌ Incorrect: Foreign Key Between Systems

```sql
-- DON'T do this - violates separation
ALTER TABLE knowledge_entries
  ADD CONSTRAINT fk_account
  FOREIGN KEY (account_id)          -- This should be TEXT, not UUID FK
  REFERENCES account_master(id);    -- ❌ Breaks Flow C isolation
```

### ✅ Correct: Soft Reference with Verification

```typescript
// Verify entity exists before promotion
async function promoteToSpine(knowledgeId: string) {
  const knowledge = await getKnowledge(knowledgeId);

  // Verify entity exists in Spine
  const entity = await supabase
    .from("entities")
    .select("id")
    .eq("id", knowledge.entity_id)
    .single();

  if (entity) {
    // Safe to promote - entity verified
    await createGovernTask(knowledge);
  } else {
    // Entity not in Spine - needs entity resolution
    await createEntityResolutionTask(knowledge);
  }
}
```

---

## FAQ

**Q: Why can't Flow C write directly to Spine?**
A: Flow C is AI-generated content that requires human verification. Allowing direct writes would bypass the HITL approval process and risk polluting the system of record.

**Q: How does AI Chat get Entity 360 context?**
A: AI Chat reads from both Spine (structured data) and Knowledge UI (AI context). The application layer combines these for a complete view.

**Q: What happens if an AI system needs Spine data?**
A: AI systems can READ from Spine, but never WRITE. Writes to Spine must go through: Approval → Govern → Act → Pipeline.

**Q: How do we maintain data quality?**
A: Spine has strict schema validation. Knowledge UI is more flexible. Only approved, verified content can be promoted to Spine via the Govern loop.

---

## References

- [ARCHITECTURE_FLOW_C.md](./ARCHITECTURE_FLOW_C.md)
- [services/tenants/src/oauth-configs.ts](./services/tenants/src/oauth-configs.ts)
- [supabase/migrations/](./supabase/migrations/)
- [sql-migrations/restore_usage/051_triage_bot.sql](./sql-migrations/restore_usage/051_triage_bot.sql)

---

Canonical visual (Figma Dev Mode): Storage Separation diagram — URL is owned by design; not embedded in this file.

**Document Maintained By:** IntegrateWise Engineering  
**Last Updated:** March 25, 2026