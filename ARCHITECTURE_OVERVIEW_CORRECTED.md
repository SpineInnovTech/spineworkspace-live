# IntegrateWise OS - Core Architecture Implementation (Corrected)

## 1. SCHEMA GENERATOR (Adaptive Schema System)

**Location:** `packages/types/src/adaptive-schema.ts`

### Purpose
Dynamic schema resolution based on tenant's industry + department selection. Generates "Traits" and "Resource Types" for each tenant.

### Key Components

```typescript
// Domain aliases map user selections to canonical domains
ADAPTIVE_TENANT_DOMAIN_ALIASES = {
  "Customer Success": "CUSTOMER_SUCCESS",
  "Sales": "SALES",
  "Marketing": "MARKETING",
  "RevOps": "REVOPS",
  // ... 12 total domains
};

// Entity types per domain (Traits)
ADAPTIVE_DOMAIN_TO_ENTITY_TYPES = {
  SALES: ["account", "contact", "deal", "opportunity", "activity"],
  CUSTOMER_SUCCESS: ["account", "contact", "success_plan", "ticket", "risk_register"],
  MARKETING: ["campaign", "account", "contact", "audience", "lead_attribution"],
  // ... etc
};

// Cross-domain shared types
ADAPTIVE_CROSS_DOMAIN_ENTITY_TYPES = [
  "interaction_event", "file", "audience", 
  "platform_health_metric", "value_stream"
];
```

### Schema Resolution Flow
```
1. User selects Industry + Department during onboarding
2. System resolves domains → ADAPTIVE_TENANT_DOMAIN_ALIASES
3. Collects allowed entity types from ADAPTIVE_DOMAIN_TO_ENTITY_TYPES
4. Merges with tenant-grown schema from spine_entity_registry
5. Returns ResolvedAdaptiveSchema:
   - tenantId
   - domains (e.g., ["SALES", "CUSTOMER_SUCCESS"])
   - allowedEntityTypes (filtered by schema)
   - fieldsByEntity (canonical fields per entity)
   - connectedConnectors
```

---

## 2. AI LOADER - CREAMY LAYER

**Location:** `services/connector-sync/src/index.ts`

### Purpose
Manages data ingestion from 51+ connectors with phased sync strategy.

### Sync Phases

| Phase | Timing | Records | Purpose |
|-------|--------|---------|---------|
| **Creamy** | Immediate after OAuth | ~10 records | Quick user feedback, workspace population |
| **Full** | 3 days after creamy | All records | Complete data sync |
| **Delta** | Every 6 hours | Changes since last sync | Incremental updates |

### Implementation
```typescript
type SyncPhase = "creamy" | "full";

interface SyncJob {
  tenantId: string;
  provider: ProviderType; // 51 providers
  entities: string[];     // e.g., ["contact", "account", "deal"]
  phase?: SyncPhase;
  since?: string;         // For delta sync
  cursor?: string;        // Pagination
}

// Entity mapping per provider
PROVIDER_ENTITY_MAP = {
  hubspot: ["contact", "account", "deal"],
  salesforce: ["contact", "account", "opportunity", "renewal"],
  stripe: ["account", "subscription", "invoice"],
  zendesk: ["ticket"],
  // ... 51 providers
};
```

### Flow
```
OAuth Complete → Trigger Creamy (immediate)
                 ↓
            Queue Sync Job
                 ↓
    3 days later → Trigger Full
                 ↓
    Every 6 hours → Delta Sync (cron)
```

---

## 3. L2 COGNITIVE LAYER (COMPREHENSIVE)

**Location:** `services/l2/src/index.ts` + `services/intelligence/` + `services/think/` + `services/govern/` + `services/act/`

### ⚠️ CORRECTION: L2 is NOT just insights/recommendations

L2 is the **entire Cognitive Layer** comprising:

| Component | Location | Purpose |
|-----------|----------|---------|
| **Spine** | `services/spine-v2/` | SSOT - canonical entities |
| **Context** | `services/knowledge/src/chunking/` | Flow B extractions |
| **Knowledge** | `services/knowledge/` | Flow C triage, embeddings, search |
| **Entity 360** | `services/normalizer/src/index.ts` | Fusion of Spine + Context + Signals |
| **Think** | `services/think/src/` | AI reasoning, proposal generation |
| **Act** | `services/act/src/` | Action execution engine |
| **Govern** | `services/govern/src/` | Policy validation, approval gating |
| **HITL** | `services/workflow/src/durable-objects/hitl.ts` | Human-in-the-loop approvals |
| **Workflows** | `services/workflow/src/` | BFF, stream gateway, configuration |
| **Evidence** | `services/govern/src/audit.ts` | Audit trail, decision logs |
| **Signals** | `services/normalizer/src/index.ts` | AI-generated alerts, maturity triggers |

### L2 Architecture
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           L2 COGNITIVE LAYER                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐                  │
│  │  SPINE   │   │ CONTEXT  │   │ KNOWLEDGE│   │ SIGNALS  │                  │
│  │  (SSOT)  │   │(Flow B)  │   │(Flow C)  │   │ (Alerts) │                  │
│  └────┬─────┘   └────┬─────┘   └────┬─────┘   └────┬─────┘                  │
│       │              │              │              │                         │
│       └──────────────┴──────────────┴──────────────┘                         │
│                          │                                                   │
│                          ▼                                                   │
│                 ┌─────────────────┐                                          │
│                 │   ENTITY 360    │                                          │
│                 │  (Fused View)   │                                          │
│                 └────────┬────────┘                                          │
│                          │                                                   │
│                          ▼                                                   │
│  ┌─────────────────────────────────────────────────────────────┐            │
│  │                     TWIN AGENT (AI)                          │            │
│  │  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐      │            │
│  │  │  THINK  │ → │ GOVERN  │ → │  HITL   │ → │   ACT   │      │            │
│  │  │(Reason) │   │(Policy) │   │(Approve)│   │(Execute)│      │            │
│  │  └─────────┘   └─────────┘   └─────────┘   └─────────┘      │            │
│  │       ↑                                            │         │            │
│  │       └──────────── ADJUST ←───────────────────────┘         │            │
│  │              (On rejection, record decision)                 │            │
│  └─────────────────────────────────────────────────────────────┘            │
│                                                                              │
│  Supporting: Workflows (BFF), Evidence (Audit), Configuration                │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Think → Govern → HITL → Act Loop
```typescript
// 1. THINK analyzes Entity 360 and generates proposals
const proposal = await thinkEngine.analyze({
  entity360,           // Spine + Context + Knowledge
  goals,               // Tenant goals
  metrics,             // KPIs/SLAs
  policies,            // Governance rules
});

// 2. GOVERN validates against policies
const validation = await governEngine.check({
  action: proposal.action,
  riskLevel: proposal.risk,
  tenantPolicies: policies,
});

// 3. HITL (Human-in-the-Loop) for high-risk actions
if (validation.requiresApproval) {
  const approval = await hitl.createTask({
    proposal,
    assignee: proposal.suggestedApprover,
    evidence: proposal.evidenceRefs,
  });
  // User approves/rejects in UI
}

// 4. ACT executes approved actions
const result = await actEngine.execute({
  action: proposal.action,
  approvalToken: approval.token,
  connector: proposal.targetConnector,
});

// 5. ADJUST records rejection reasons (if rejected)
if (approval.decision === 'rejected') {
  await adjustEngine.record({
    proposal,
    reason: approval.reason,
    alternateApproach: approval.suggestion,
  });
}
```

---

## 4. 8-STAGE NORMALIZATION PIPELINE

**Primary:** `services/loader/src/pipeline-stages.ts`  
**Queue Consumer:** `services/normalizer/src/index.ts`

### Stage Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    8-STAGE PIPELINE                                     │
├─────────────────────────────────────────────────────────────────────────┤
│ S1: ANALYZER   → SHA-256 fingerprint, create envelope                   │
│ S2: CLASSIFIER → Detect entity_type, domain, PII scan                   │
│ S3: FILTER     → Idempotency check, tenant schema validation            │
│ S4: REFINER    → Split composites, normalize field names (snake_case)   │
│ S5: EXTRACTOR  → Map to canonical schema, prune by resolvedSchema       │
│ S6: VALIDATOR  → Required fields, type validation, date parsing         │
│ S7: ROUTER     → Generate write plan (Spine / Context / Audit / DLQ)    │
│ S8: WRITERS    → Execute write plan, emit signals (B5-B7 only)          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 5. PYTHON INTELLIGENCE SERVICE

**Location:** `services/python-intelligence/main.py`

### ⚠️ CORRECTION: NOT 4 Agents - Single Data Processing Engine

Python Intelligence is a **data processing engine**, not multiple agents.

**Consolidated to ONE Agent:**
- **Twin Agent** (AI Twin / Cognitive Twin / Brain Agent) - The ONLY agent

### Python Service Purpose
```
FastAPI backend for data processing and ML/AI analysis
- Reads Spine-shaped data
- Returns analysis for Think Engine
- NO direct agents - only processing
```

### Endpoints (Data Processing Only)
```python
# Core signal analysis (used by Normalizer)
POST /analyze
  Input:  SignalPayload (Spine-shaped)
  Output: AnalysisResult (action, confidence, reasoning)

# Churn/Health/Quality are DATA ANALYSIS endpoints, not agents
POST /api/v1/analyze/churn      → Churn probability calculation
POST /api/v1/analyze/health     → Health score calculation  
POST /api/v1/analyze/quality    → Data quality scoring
POST /api/v1/analyze/architecture → Architecture recommendations
```

### Integration Flow
```
Normalizer S8 → Call Python Intelligence (/analyze)
                      ↓
            Data Processing (NOT agent reasoning)
                      ↓
            Return Recommended Action + Confidence
                      ↓
            Think Engine creates Signal
                      ↓
            Govern/HITL/Act loop
```

---

## 6. HYDRATION BUCKETS (B0-B7) - ENTITY MATURITY MODEL

**Definition:** Progressive hydration/maturity levels for workspace and entities.

### Bucket Definitions

| Bucket | Name | Description | Signal Ready? |
|--------|------|-------------|---------------|
| **B0** | Identity | Basic tenant/workspace identity established | ❌ |
| **B1** | Context | Industry + department context loaded | ❌ |
| **B2** | First Tool | First connector connected | ❌ |
| **B3** | First Hydration | Creamy sync complete, basic data visible | ❌ |
| **B4** | Multi-Tool | Multiple connectors active | ❌ |
| **B5** | AI Connected | AI services connected, context enriched | ✅ YES |
| **B6** | Team Activated | Team collaboration features active | ✅ YES |
| **B7** | Full Intelligence | Complete AI twin intelligence available | ✅ YES |

### Usage in Code
```typescript
// Only B5, B6, B7 emit signals
function isSignalReadyBucket(bucket: string): boolean {
  return ["B5", "B6", "B7"].includes(bucket.toUpperCase());
}

// Higher bucket = higher confidence
const confidence = payload.hydration_bucket === "B7" ? 0.9 : 0.7;
const requiresApproval = payload.hydration_bucket !== "B7";
```

### Progressive Hydration Flow
```
Onboarding → B0 (Identity)
    ↓
Industry Selection → B1 (Context)
    ↓
Department Selection → B2 (First Tool prep)
    ↓
Connector OAuth → B3 (First Hydration - Creamy)
    ↓
Additional Connectors → B4 (Multi-Tool)
    ↓
AI Services Connected → B5 (AI Connected) ← Signals start
    ↓
Team Features → B6 (Team Activated)
    ↓
Full Deployment → B7 (Full Intelligence)
```

---

## 7. FLOW A/B/C - COMPLETE DATA FLOWS

### Flow A: Structured Data (35 Connectors)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ FLOW A: STRUCTURED                                                          │
│ CRM, Support, Billing, Marketing, Analytics, Project, Engineering, etc.    │
└─────────────────────────────────────────────────────────────────────────────┘

PATH:
OAuth → Loader → Pipeline (8 stages) → Spine (DIRECT WRITE) → Entity 360

DETAILS:
1. OAuth callback stores tokens + triggers Creamy sync
2. Connector fetches ~10 records (Creamy)
3. Each record → Pipeline Queue
4. 8-Stage Pipeline processes:
   - S1: Fingerprint
   - S2: Classify (entity_type, domain)
   - S3: Filter (schema validation)
   - S4: Refine (normalize fields)
   - S5: Extract (canonical mapping)
   - S6: Validate (required fields)
   - S7: Route (write plan)
   - S8: Write to Spine
5. Spine stores canonical truth
6. Entity 360 reads from Spine
7. If B5+: Signals emitted to Think

STORAGE:
- Spine: Full canonical entities
- Knowledge: None (Flow A is structured)
- Entity 360: Spine + Signals only
```

### Flow B: Unstructured Context (13 Connectors)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ FLOW B: UNSTRUCTURED                                                        │
│ Gmail, Outlook, Slack, Teams, Discord, Zoom, Calendar, Notion, Drive, etc. │
└─────────────────────────────────────────────────────────────────────────────┘

PATH:
OAuth → Loader → Pipeline (8 stages) → Spine (refs) + Knowledge → Entity 360

DETAILS:
1. OAuth callback stores tokens + triggers Creamy sync
2. Connector fetches content (emails, messages, docs)
3. Each item → Pipeline Queue
4. 8-Stage Pipeline processes:
   - S1-S4: Same as Flow A
   - S5: Extract + chunk text content
   - S6: Validate
   - S7: Route (Spine + Context Store)
   - S8: Dual write:
     * Spine: References (metadata, links)
     * Knowledge: Chunks (embeddings)
5. Entity 360 = Spine + Knowledge chunks + Signals
6. Context UI shows evidence with citations

STORAGE:
- Spine: Entity references (not full content)
- Knowledge: Text chunks with embeddings
- Entity 360: Spine refs + Knowledge chunks
```

### Flow C: AI/Knowledge (3+ Connectors)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ FLOW C: AI/KNOWLEDGE                                                        │
│ AI Chat, MCP, OpenAI, Custom AI, Slack Bots, etc.                          │
└─────────────────────────────────────────────────────────────────────────────┘

⚠️ CRITICAL: Flow C NEVER writes directly to Spine

PATH:
OAuth → D1 Buffer → Triage → Knowledge UI → (Governed Loop) → Spine

DETAILS:
1. OAuth/token setup for AI service
2. AI interactions buffered in D1 (NOT Spine)
3. Triage process:
   - Analyze AI output
   - Determine if action needed
   - Route to Knowledge UI
4. Knowledge UI shows AI content in Triage Center
5. IF action needed AND approved:
   - User approves in HITL
   - Act service executes
   - Connector write-back to source system
   - Source system emits webhook
   - Webhook → Pipeline → Spine (governed loop)
6. Entity 360 only includes Flow C when:
   link_knowledge_ui_to_entity360 = true

STORAGE:
- D1 Buffer: AI interaction staging
- Knowledge: Triage space + compounding
- Spine: NEVER directly (only via approved actions)
- Entity 360: Optional (flag-controlled)

GOVERNED LOOP:
Flow C Content → Triage → User Review → Approve → Act → Write Back → 
Source System → Webhook → Pipeline → Spine (truth update)
```

---

## 8. DATA FLOW END-TO-END

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         COMPLETE DATA FLOW                                   │
└─────────────────────────────────────────────────────────────────────────────┘

USER → OAuth Connect (51 connectors)
  ↓
CLASSIFY → Flow A/B/C determined
  ↓
TRIGGER → Creamy Sync (~10 records)
  ↓
LOADER → 8-Stage Pipeline
  ├─ S1: Fingerprint
  ├─ S2: Classify (entity_type, domain, PII)
  ├─ S3: Filter (idempotency, schema check)
  ├─ S4: Refine (normalize, split composites)
  ├─ S5: Extract (canonical mapping, schema prune)
  ├─ S6: Validate (required fields, types)
  ├─ S7: Route (write plan: Spine/Context/Audit/DLQ)
  └─ S8: Write (Spine + enqueue Think)
  ↓
NORMALIZER → 8-Stage Queue Processing
  ├─ analyze: Detect entity, resolve schema
  ├─ classify: Priority assignment
  ├─ filter: Adaptive Spine filtering
  ├─ refine: Field normalization
  ├─ extract: Relationship extraction → Knowledge
  ├─ validate: Business rules
  ├─ sanity: Anomaly detection
  └─ sectorize: Write to Spine, emit signals (B5-B7)
  ↓
SPINE v2 → Canonical entity stored
  ↓
If B5-B7: PYTHON INTELLIGENCE → Analyze entity + context
  ↓
TWIN AGENT (THINK) → Context + Truth Fusion
  ├─ Reason over Entity 360
  ├─ Generate proposals
  └─ Send to GOVERN
  ↓
GOVERN → Policy validation
  ├─ Pass: Auto-execute (low risk)
  └─ Fail: Send to HITL
  ↓
HITL → User approval/rejection
  ├─ Approved: Send to ACT
  └─ Rejected: ADJUST records decision
  ↓
ACT → Execute approved action
  ├─ Update external system (CRM, etc.)
  ├─ Emit webhook/confirmation
  └─ Result re-ingested via Pipeline
  ↓
SPINE → Updated with action outcome
  ↓
L2 COGNITIVE LAYER → Insights + Recommendations
  ↓
WORKSPACE → Real-time UI updates
```

---

## 9. KEY FILES REFERENCE

| Component | File | Purpose |
|-----------|------|---------|
| **Schema Generator** | `packages/types/src/adaptive-schema.ts` | Tenant schema resolution |
| **Creamy Sync** | `services/connector-sync/src/index.ts` | Phased connector sync |
| **8-Stage Pipeline** | `services/loader/src/pipeline-stages.ts` | Universal ingestion |
| **Normalizer** | `services/normalizer/src/index.ts` | Queue-based 8-stage |
| **Spine v2** | `services/spine-v2/src/index.ts` | Canonical storage |
| **Think Engine** | `services/think/src/index.ts` | AI reasoning |
| **Govern** | `services/govern/src/index.ts` | Policy & approval |
| **Act** | `services/act/src/index.ts` | Action execution |
| **HITL** | `services/workflow/src/durable-objects/hitl.ts` | Human approval |
| **Knowledge** | `services/knowledge/src/index.ts` | Context chunks, search |
| **L2 BFF** | `services/l2/src/index.ts` | Insights API |
| **Python Intelligence** | `services/python-intelligence/main.py` | Data processing |
| **Flow Classifier** | `packages/types/src/flow-classifier.ts` | A/B/C routing |

---

## 10. SUMMARY OF CORRECTIONS

| Previous Understanding | Correct Understanding |
|------------------------|----------------------|
| L2 = Insights/Recommendations only | L2 = Full Cognitive Layer (Think, Govern, Act, HITL, Spine, Knowledge, Entity 360, Signals, Evidence, Workflows) |
| 4 Agents (ChurnShield, SuccessPilot, etc.) | 1 Agent ONLY: Twin Agent (AI Twin / Cognitive Twin) |
| Python = Agent runtime | Python = Data processing engine for Think Engine |
| Flow A/B/C simple routing | Complex storage patterns: A=Spine direct, B=Spine+Knowledge, C=Knowledge only (never direct) |
| B1-B7 unclear | B0-B7 = Progressive workspace/entity maturity, B5-B7 = Signal-ready |

---

*Last Updated: 2024-03-19 (Corrected)*
