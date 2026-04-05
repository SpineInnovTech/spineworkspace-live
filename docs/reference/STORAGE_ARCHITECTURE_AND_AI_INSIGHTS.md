# Storage Architecture & AI Insights Configuration

## Flow C Storage: Beyond Just D1

### Current Flow C Architecture

```
OAuth → D1 Buffer → Triage → Knowledge UI → AI Chat (Twin) + AI Insights
```

**You're correct** - we don't store ONLY in D1. The storage architecture is multi-layered with specific purposes:

---

## Storage Layers

### 1. D1 Buffer (Cloudflare Edge) - Short-Term Ingest

**Purpose**: Temporary operational buffer, NOT a truth store
- **Location**: Cloudflare D1 (edge database)
- **Role**: Ingest AI content temporarily until Triage Bot processes it
- **Schema**: `triage_results` table (see `sql-migrations/restore_usage/051_triage_bot.sql`)
- **TTL**: Configurable expiry (typically 7 days)
- **Data**: Raw AI interactions before human review

**Key Tables:**
- `triage_results` - AI-generated content from Flow C sources
  - `id`, `message_id`, `platform`, `content`, `priority`, `category`, `confidence`
  - `suggested_actions`, `sentiment`, `keywords`, `assignee_suggestion`
  - `requires_immediate_attention`, `metadata`, `created_at`, `updated_at`
- `triage_actions` - Human actions taken on triaged items

**Important**: No data from D1 is served to Entity 360 or Think unless it graduates through triage and user approval.

### 2. Supabase PostgreSQL - Single Source of Truth (Spine)

**Purpose**: Long-term storage, verified truth, production data
- **Location**: Supabase (PostgreSQL)
- **Role**: System of record for all verified data
- **Access**: Only Flow A and Flow B write directly here
- **Flow C Rule**: NEVER writes directly to Spine - only via govern loop

**Key Insights Tables:**
- `generated_insights` - AI-generated operational insights
- `brainstorm_insights` - Brainstorming session outputs
- `spine_insights` - Spine-attached intelligence insights
- `csm_ai_insights` - Customer Success Management insights
- `learning_insights` - AI learning/refinement insights
- `daily_insights` - Summarized daily AI insights

### 3. Knowledge UI - Triage Write Space & Compounding Space

**Purpose**: Human-curated knowledge base (No-Hallucination Library)
- **Location**: Supabase (separate schema/tables)
- **Role**: Stores approved AI content, serves as context for AI Chat
- **Access**: Triage Center Bot writes here after human approval

**Key Concept**: After AI content is approved in Triage, it's promoted from D1 to Knowledge UI. This becomes the "No-Hallucination Library" that AI Chat can safely reference.

### 4. KV Storage (Cloudflare) - L2 Cognitive Layer

**Purpose**: Caching and fast access for AI recommendations
- **Location**: Cloudflare KV
- **Role**: Stores L2 insights and recommendations
- **Access**: L2 service (`services/l2/src/index.ts`)
- **Persistence**: Optional (falls back to demo data if KV not bound)

**Key Features:**
- `L2_INSIGHTS` namespace
- AI-derived recommendations for workspace
- Evidence-based suggestions
- Human approval workflow (pending/approved/rejected)

---

## Flow C Data Flow with Storage

```
External AI Sources (MCP, OpenAI, Claude, Moonshot)
    ↓
OAuth Service (verify + store credentials)
    ↓
D1 Buffer (triage_results table)
    ↓
Triage Bot (process, classify, enrich)
    ↓
Human Review (HITL - Approve/Deny)
    ↓
    ├─→ APPROVED → Knowledge UI (compounding space)
    │                ↓
    │            AI Chat (consumes knowledge)
    │                ↓
    │            AI Insights (generates recommendations)
    │                ↓
    │            Govern Loop → Act → Spine (via pipeline)
    │
    └─→ DENIED → Adjust (decision_memory for learning)
```

---

## AI Insights Configuration

### What AI Insights Are

**AI Insights** are generated from:
1. Flow C accumulated knowledge (Knowledge UI)
2. Spine data (Entity 360 from Flow A/B)
3. AI Chat interactions and context
4. Decision memory (approved/denied actions)

**Types of Insights:**
- **Operational Insights** - Day-to-day recommendations
- **Learning Insights** - AI model calibration and improvement
- **Strategic Insights** - Long-term patterns and trends
- **Predictive Insights** - Churn risk, opportunity scoring

### Where AI Insights Live

#### 1. L2 Cognitive Layer (KV + Supabase)
```typescript
// services/l2/src/index.ts
interface L2Insight {
  id: string;
  title: string;
  body: string;
  whyItMatters?: string;
  severity?: "low" | "medium" | "high";
  entities?: { type: string; id: string }[];
  createdAt: string;
}

interface L2Recommendation {
  id: string;
  title: string;
  description: string;
  evidenceRefs: { type: string; id: string }[];
  evidenceSummary?: string;
  status: "pending" | "approved" | "rejected";
  suggestedAction?: string;
  entity?: { id: string; name: string; type: string };
}
```

**Endpoints:**
- `GET /api/v1/l2/insights` - AI-derived signals
- `GET /api/v1/l2/recommendations` - Pending/decided recommendations
- `POST /api/v1/l2/recommendations/:id/decision` - Approve/reject

#### 2. Domain-Specific Insights Tables (Supabase)
- `csm_ai_insights` - Customer Success insights
- `spend_insights_snapshots` - Financial/spend analysis
- `spine_insights` - Cross-domain Spine intelligence
- `generated_insights` - General AI operations insights

#### 3. Brainstorm Insights
- `brainstorm_insights` - AI-assisted brainstorming outputs
- `daily_insights` - Summarized daily AI analysis

---

## Configuration for AI Insights

### 1. Enable AI Insights Generation

**In Supabase schema** (already configured):
```sql
-- Enable RLS for insights tables
ALTER TABLE generated_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE csm_ai_insights ENABLE ROW LEVEL SECURITY;

-- Create policies for tenant isolation
CREATE POLICY tenant_isolation ON generated_insights
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
```

### 2. Connect AI Chat to Knowledge UI

**Configuration flag** (in tenant settings):
```typescript
// Enable linking Knowledge UI to Entity 360
link_knowledge_ui_to_entity360: true

// This allows AI Chat to reference approved knowledge
// when generating insights and recommendations
```

### 3. Configure L2 Service

**Environment variables** (Cloudflare Workers):
```bash
# KV namespace for caching insights
L2_INSIGHTS=kv_namespace_id

# Supabase connection for persistent storage
SUPABASE_URL=https://tenant.supabase.co
SUPABASE_SERVICE_ROLE_KEY=xyz
```

### 4. Set Up Triage Bot

**D1 Buffer schema** (already exists):
```sql
CREATE TABLE triage_results (
  id UUID PRIMARY KEY,
  content TEXT NOT NULL,
  priority TEXT NOT NULL,
  category TEXT NOT NULL,
  confidence NUMERIC(3,2),
  suggested_actions TEXT[],
  status TEXT DEFAULT 'pending', -- pending, approved, rejected
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Storage Comparison

| Storage | Location | Purpose | Data Type | Retention |
|---------|----------|---------|-----------|-----------|
| **D1 Buffer** | Cloudflare | Short-term ingest | Raw AI content | 7 days (TTL) |
| **Spine** | Supabase | Single source of truth | Verified entities | Permanent |
| **Knowledge UI** | Supabase | Curated knowledge | Approved AI content | Permanent |
| **L2 KV** | Cloudflare | Cached insights | AI recommendations | Ephemeral |
| **L2 Supabase** | Supabase | Persistent insights | Approved recommendations | Permanent |

---

## Key Principles

### 1. Flow C NEVER Writes Directly to Spine
- ✅ MCP/Claude/Moonshot → D1 Buffer → Triage → Approval → Knowledge UI
- ❌ Never: MCP → D1 → Spine (bypasses human review)

### 2. Spine Remains Verified Truth
- Only Flow A (structured) and Flow B (context) write directly to Spine
- Flow C must go through govern loop: Approval → Act → Pipeline → Spine

### 3. Knowledge UI is the AI Chat Context
- AI Chat references Knowledge UI for Entity 360 context
- Knowledge UI = approved, curated content (No-Hallucination Library)

### 4. AI Insights Feed on Everything
- AI Insights pull from:
  - Knowledge UI (approved Flow C content)
  - Spine (Entity 360 from Flow A/B)
  - AI Chat interactions
  - Decision memory (HITL outcomes)

---

## Security & Governance

### JWT Verification (Flow C Entry)
```typescript
// All Flow C connectors require JWT verification
const jwtVerify = await import("../lib/jwt-verify");
const result = await jwtVerify.verifySupabaseJWT(
  token, supabaseUrl, serviceKey
);
// Returns: { tenant_id, user_id, roles }
```

### HITL for AI Insights
```typescript
// All AI recommendations require human approval
interface L2Recommendation {
  status: "pending" | "approved" | "rejected";
  decidedBy?: string; // Approver
  reason?: string; // Rejection reason
}

// Flow:
// 1. AI generates recommendation → status: "pending"
// 2. Human reviews in HITL queue
// 3. Approve → Act executes → insights stored
// 4. Reject → Adjust records decision_memory
```

---

## Implementation Checklist

### Currently Implemented ✅
- [x] D1 Buffer schema (`triage_results`)
- [x] JWT verification for all Flow C connectors
- [x] Claude & Moonshot OAuth configs
- [x] L2 Cognitive Layer (KV + endpoints)
- [x] Insights tables in Supabase (multiple types)
- [x] Knowledge UI (triage/compounding space)
- [x] HITL approval workflow

### To Be Configured 🔧
- [ ] Link Knowledge UI to Entity 360 (tenant flag)
- [ ] Configure L2 KV namespace binding
- [ ] Set up Triage Bot to process D1 → Knowledge UI
- [ ] Enable AI Chat to reference Knowledge UI context
- [ ] Configure AI Insights generation frequency
- [ ] Set up decision_memory aggregation for learning

---

## Summary

**Answer to your question**: We store Flow C data in **multiple places**:

1. **D1 Buffer** - Temporary staging (short-term, raw AI content)
2. **Knowledge UI** - Approved content (long-term, curated library)  
3. **L2 KV** - Cached insights (ephemeral, fast access)
4. **Supabase** - Persistent insights (permanent, verified)
5. **Spine** - Only after govern loop (ultimate truth)

**AI Insights** are configured through:
- L2 Cognitive Layer (generates from Knowledge + Spine)
- Domain-specific insight tables (CSM, Sales, etc.)
- HITL approval workflow (all recommendations approved)
- Decision memory (learns from approvals/denials)

**AI Chat** (the Twin) consumes Knowledge UI + Spine + decision_memory to generate contextual responses with Entity 360 understanding.