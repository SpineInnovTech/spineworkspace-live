# IntegrateWise OS - Core Architecture Implementation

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

### Usage in Pipeline
```typescript
const resolvedSchema = await resolveTenantAdaptiveSchema({
  supabaseUrl, serviceRoleKey, tenantId
});
// Filters entities during S3 (Filter stage)
// Prunes fields during S5 (Extractor stage)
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

## 3. L2 COGNITIVE LAYER

**Location:** `services/l2/src/index.ts`

### Purpose
AI-derived insights and recommendations for the workspace.

### Core Concepts

```typescript
type L2Insight = {
  id: string;
  title: string;
  body: string;
  whyItMatters?: string;
  severity?: "low" | "medium" | "high";
  entities?: { type: string; id: string }[];
};

type L2Recommendation = {
  id: string;
  title: string;
  description: string;
  evidenceRefs: { type: string; id: string }[];
  evidenceSummary?: string;
  status: "pending" | "approved" | "rejected";
  suggestedAction?: string;
  entity?: { id: string; name: string; type: string };
};
```

### API Endpoints
```
GET  /api/v1/l2/insights?userId=&viewId=
GET  /api/v1/l2/recommendations?userId=&viewId=&status=
POST /api/v1/l2/recommendations/:id/decision
POST /api/v1/l2/events
```

### Data Flow
```
Spine Write → Normalizer → Intelligence Queue → L2
                                               ↓
                                    Generate Insights
                                               ↓
                                    Store in KV (L2_INSIGHTS)
                                               ↓
                                    Frontend Queries L2 API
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
│ S4: REFINER    → Split arrays, normalize field names (snake_case)       │
│ S5: EXTRACTOR  → Map to canonical schema, prune by resolvedSchema       │
│ S6: VALIDATOR  → Required fields, type validation, date parsing         │
│ S7: ROUTER     → Generate write plan (Spine/Context/Audit/DLQ)          │
│ S8: WRITERS    → Execute writes, enqueue to Think Queue                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### Stage Details

#### S1: Analyzer
- Generates SHA-256 fingerprint: `${tenant_id}:${source}:${payload}`
- Creates pipeline envelope with metadata
- Timestamp and request tracking

#### S2: Classifier
- **Entity Detection:** Keywords → entity_type (contact, deal, account, etc.)
- **Domain Mapping:** source → domain (hubspot → crm, slack → communication)
- **PII Scan:** Regex patterns for email, phone, SSN, credit card, API keys
- **Sensitivity:** public | internal | confidential | restricted

#### S3: Filter
- **Idempotency:** D1 fingerprint check (prevent duplicates)
- **Schema Validation:** Only allow entity types in tenant's resolved schema
- **Domain Filter:** Skip if domain not in tenant's Spine config
- **Freshness:** Filter out data > 90 days old (except accounts/contacts)

#### S4: Refiner
- Split composite payloads (arrays, `.results`, `.data`, `.records`)
- Normalize field names to snake_case
- Extract cross-reference IDs (hubspot_id, salesforce_id, etc.)

#### S5: Extractor
- **Field Mapping:** CANONICAL_FIELDS per domain
  ```typescript
  CANONICAL_FIELDS = {
    crm: { firstname → "first_name", dealname → "deal_name" },
    support: { subject → "title", requester → "requester" },
    // ... 12 domains
  };
  ```
- **Schema Pruning:** Remove fields not in resolved schema
- **Text Extraction:** Extract content for Knowledge (Flow B)

#### S6: Validator
- Required field checks per entity type
- Email format validation
- Date parsing and normalization
- Numeric field validation

#### S7: Split Router
```typescript
write_plan = {
  spine: boolean;        // Write to Spine if valid entity
  context_store: boolean; // Write to Knowledge if text content
  audit: boolean;        // Always true
  targets: ["audit", "spine", "context_store"]
};
```
- Routes to DLQ if > 3 validation errors
- Skips Spine if duplicate

#### S8: Writers
- Write to Spine v2
- Enqueue to THINK_QUEUE for AI analysis
- Emit accelerator triggers
- Log audit trail

### Error Handling
```typescript
PIPELINE_ERROR_CODES = {
  S1_FINGERPRINT_FAILED: "PIPE_S1_001",
  S2_CLASSIFIER_FAILED: "PIPE_S2_001",
  S3_DEDUP_DB_ERROR: "PIPE_S3_001",
  S4_SPLIT_FAILED: "PIPE_S4_001",
  S5_MAPPING_FAILED: "PIPE_S5_001",
  S6_REQUIRED_MISSING: "PIPE_S6_001",
  S7_ROUTING_FAILED: "PIPE_S7_001",
  S8_WRITE_FAILED: "PIPE_S8_001",
};
```

---

## 5. PYTHON INTELLIGENCE SERVICE

**Location:** `services/python-intelligence/main.py`

### Purpose
FastAPI backend for ML/AI analysis that feeds back into Spine via Think Engine.

### Agents

| Agent | Purpose | Endpoint |
|-------|---------|----------|
| **ChurnShield** | Churn prediction | `POST /api/v1/analyze/churn` |
| **SuccessPilot** | Account health scoring | `POST /api/v1/analyze/health` |
| **DataSentinel** | Data quality analysis | `POST /api/v1/analyze/quality` |
| **ArchitectIQ** | Integration architecture | `POST /api/v1/analyze/architecture` |

### Core Model: Signal Analysis
```python
class SignalPayload(BaseModel):
    signal_id: str
    spine_id: str
    workspace_id: str
    domain_schema: str
    hydration_bucket: str      # B1-B7 maturity level
    entity_snapshot: Dict      # Current entity state
    recent_context: List[Dict] # Related context
    recent_knowledge: List[Dict] # Knowledge chunks

class AnalysisResult(BaseModel):
    signal_id: str
    recommended_action: str
    confidence: float
    reasoning: List[str]
    requires_approval: bool
    auto_execute: bool
```

### Integration Flow
```
Normalizer S8 → Call Python Intelligence (/analyze)
                      ↓
            Analyze Entity + Context
                      ↓
            Return Recommended Action
                      ↓
            Create Signal in SIGNAL_QUEUE
                      ↓
            Think Engine Processes Signal
                      ↓
            Action Proposed → Govern → Act
```

### Churn Prediction Model
```python
churn_prob = (
    (100 - feature_adoption_score) / 100 * 0.7 +
    (support_tickets / 10) * 0.3
)

Risk Levels:
- > 0.8: Critical
- > 0.6: High  
- > 0.3: Medium
- < 0.3: Low
```

### Health Score Model (5-factor)
```python
overall = (
    adoption * 0.30 +
    engagement * 0.25 +
    support * 0.20 +
    commercial * 0.15 +
    relationship * 0.10
)
```

---

## 6. DATA FLOW END-TO-END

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
  ├─ S7: Route (write plan: Spine/Context/Audit)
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
  └─ sectorize: Write to Spine, emit signals
  ↓
SPINE v2 → Canonical entity stored
  ↓
PYTHON INTELLIGENCE → Analyze entity + context
  ├─ Churn prediction
  ├─ Health scoring
  ├─ Data quality
  └─ Recommended actions
  ↓
SIGNAL QUEUE → Emit signal
  ↓
THINK ENGINE → Context + Truth Fusion
  ↓
L2 COGNITIVE LAYER → Insights + Recommendations
  ↓
WORKSPACE → Real-time UI updates
```

---

## 7. KEY FILES REFERENCE

| Component | File | Purpose |
|-----------|------|---------|
| **Schema Generator** | `packages/types/src/adaptive-schema.ts` | Tenant schema resolution |
| **Success Schema** | `packages/types/src/success-schema.ts` | CS-specific schema (deprecated) |
| **Creamy Sync** | `services/connector-sync/src/index.ts` | Phased connector sync |
| **8-Stage Pipeline** | `services/loader/src/pipeline-stages.ts` | Universal ingestion |
| **Loader Pipeline** | `services/loader/src/pipeline.ts` | Webhook processing |
| **Normalizer** | `services/normalizer/src/index.ts` | Queue-based 8-stage |
| **L2 Cognitive** | `services/l2/src/index.ts` | Insights/recommendations |
| **Python Intelligence** | `services/python-intelligence/main.py` | ML/AI analysis |
| **Think Engine** | `services/think/src/index.ts` | Context fusion |
| **Flow Classifier** | `packages/types/src/flow-classifier.ts` | A/B/C routing |

---

## 8. HYDARTION BUCKETS (Entity Maturity)

```
B1: Source-raw (webhook received)
B2: Normalized (pipeline processed)
B3: Linked (cross-references resolved)
B4: Enriched (with related entities)
B5: Contextual (with knowledge chunks) ← Signal ready
B6: Analyzed (AI insights attached)    ← Signal ready
B7: Actionable (recommendations ready) ← Signal ready
```

Signals only emitted at B5-B7 (mature entities).

---

*Last Updated: 2024-03-19*
