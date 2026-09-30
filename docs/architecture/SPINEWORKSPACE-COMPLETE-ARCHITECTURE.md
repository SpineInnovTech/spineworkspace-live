# SpineWorkspace Complete Architecture
## Unified Spine Fabric + Projection-Based Views

**Date:** 2026-09-25
**Status:** Architecture document — maps existing infrastructure to target product

---

## 1. Marketing Site → Domain Landing → Descope → Workspace

```
marketing.spineworkspace.com
        ↓
Common landing (apps/marketing)
        ↓
sales.spineworkspace.com
marketing.spineworkspace.com
finance.spineworkspace.com
productengineering.spineworkspace.com
...
        ↓
Domain-specific landing page (public)
        ↓
Sign in / Sign up (Descope — sole identity authority)
        ↓
entry_domain preserved through callback
```

**Status:** ✅ Built
- Marketing site at `apps/marketing/`
- Subdomain routing in `proxy.ts` — `sales.spineworkspace.com/` → `/entry/sales`
- Domain landing pages at `/domains/{domain}` (13 domains)
- Descope authentication with `entry_domain` preservation

---

## 2. Onboarding: Tenant Creation + Schema + Role-Based Domain

```
Descope authenticated
        ↓
User info collected (from Descope identity)
        ↓
Tenant creation (if new)
        ↓
Tenant schema creation (schema-ai service)
  - Based on domain + industry + role
  - Defines what tables/fields this tenant needs
  - tenant_spine_config is the SSOT
        ↓
Role-based domain assignment
  - User's role determines accessible domains
  - Domain determines which projections are available
        ↓
Host discovery (automatic — reads filesystem)
        ↓
Workspace ready
```

**Status:** Partially built
- ✅ Descope authentication
- ✅ Onboarding flow (discovery-only)
- ✅ `tenant_spine_config` table
- ✅ Schema-AI service (infer, register, drift, adapt, generate)
- ⚠️ Tenant creation needs gateway integration
- ⚠️ Role-based domain assignment needs Descope claims

---

## 3. Connected Data → Spine Fabric

```
Connected Hosts (Claude, Devin, ChatGPT, Cursor, etc.)
        ↓
MCP Servers (86 registered)
        ↓
Loader (8-stage pipeline)
  S1 Analyzer → SHA-256 fingerprint
  S2 Classifier → data_kind detection, domain mapping
  S3 Filter → idempotency check, tenant validation
  S4 Refiner → split composites, extract cross-refs
  S5 Extractor → map to canonical schema
  S6 Validator → required fields, type validation
  S7 Split Router → generate write plan
  S8 Writers → execute write plan
        ↓
Pipeline Queue
        ↓
Pipeline (ONLY service with Spine write credentials)
  Normalizer → validates, deduplicates, identity resolution
  Canonical Writer → writes to Neon Postgres (Spine SSOT)
  KPI Signal Chain → KPI evaluation → signal generation
  Work Continuity Writer → Work object management
  Memory Promoter → triage → governance → publish
```

**Status:** ✅ Built
- Loader with 8-stage pipeline
- Pipeline with canonical writer
- R2 storage for binary blobs
- Normalizer with R2 reference resolution

---

## 4. Spine Fabric — Unified Data Fabric (NOT just D1)

The Spine Fabric is the **single source of truth** for all business context. It is NOT just a structured database — it handles:

### Structured Data (Neon Postgres)
```
spine.account (ROOT ANCHOR)
  ├── spine.contact, goal, metric, signal, file
  ├── sales.deal, opportunity
  ├── marketing.campaign, interaction_event
  ├── revops.quota, forecast, kpi
  ├── cs.account_health, renewal, outcome, risk_register
  ├── support.ticket, csat
  ├── eng.sprint, incident, deploy
  ├── product.feature, usage_metric
  ├── finance.invoice, payment, rev_rec_schedule
  ├── legal.contract, clause, obligation
  └── hr.employee, comp_band, engagement, attrition_risk
```

### Unstructured Data (R2 + Neon metadata)
```
spine.file
  ├── file_id (UUID)
  ├── filename
  ├── mime_type
  ├── storage_provider (R2, Supabase Storage)
  ├── storage_key (R2 object key)
  └── metadata (JSONB)

knowledge.documents
  ├── document content
  ├── chunks (knowledge.document_chunks)
  └── embeddings (knowledge.embeddings)

industry_media.content_asset
  ├── creative assets
  └── performance metrics (industry_media.metric)
```

### Edge Entity Store (D1)
```
spine_entities, relationships, timeline, entity_resolution
connections, connectors, sync-jobs, webhooks
org_memory (staging → approved lifecycle)
```

**Status:** ✅ Schema exists
- `spine.file` table for binary blobs (docs, images, PDFs)
- `knowledge.documents` + `document_chunks` + `embeddings`
- `industry_media.content_asset` for creative assets
- R2 storage integration in pipeline/normalizer
- D1 entity store for edge data

---

## 5. Views — Complete Projection-Based Views on Spine

Every view is a **projection** of the Spine Fabric. Views do not store data — they consume the SharedWorkbench.

### View Architecture
```
Gateway
        ↓
SharedWorkbench (canonical projection envelope)
        ↓
Projection State (LIVE/STALE/EMPTY/UNAUTHORIZED/ERROR)
        ↓
ViewBinding (139 bindings, capabilityIds, governedCommands)
        ↓
6 View Adapters (table/board/dashboard/calendar/feed/canvas)
        ↓
Domain Views (453 view entries across 26 projections)
```

### View Types
| Kind | Purpose | Data Source |
|---|---|---|
| **table** | Entity lists with filters | `entities[type]` |
| **board** | Kanban/pipeline | `entities[type]` grouped by stage |
| **dashboard** | KPIs + signals + readiness | `business_kpis`, `signals`, `readiness` |
| **calendar** | Time-bound events | `entities[type]` with dates |
| **feed** | Activity/timeline | `signals` + `timeline` |
| **canvas** | Contextual Business Context + Twin | `goals`, `kpis`, `signals`, `work`, `twinContext` |

### Domain Projections (26)
```
founder, founderops, sales, account-success, technical-account-success,
businessops, operations, finance, revops, marketing, content, service,
productengineering, personal, humanresources, legal, support, ops,
brandstore, orgmemory, business-intelligence, book-of-records,
campaigns, knowledge-management
```

**Status:** ✅ Architecture built
- SharedWorkbench contract defined
- 6 view adapters implemented
- 139 view bindings with capabilityIds + governedCommands
- 453 view entries across 26 projections
- Projection state machine (LIVE/STALE/EMPTY/UNAUTHORIZED/ERROR)

---

## 6. What's Missing — The Delivery Gap

### A. Views render mock data (not live Spine)
Most views use hardcoded sample data instead of consuming SharedWorkbench. The adapter infrastructure exists but views aren't wired to it.

**Fix:** Wire views to `useHydrateProjection()` hook → adapters → real data.

### B. Spine Fabric doesn't yet serve unstructured data through views
The `spine.file` table and R2 storage exist, but views don't yet render documents, images, PDFs, or presentations.

**Fix:** Add document/media rendering to canvas and feed views.

### C. Onboarding doesn't create tenant schema
The schema-ai service exists but isn't connected to the onboarding flow.

**Fix:** Wire onboarding → schema-ai → tenant_spine_config.

### D. Role-based domain assignment isn't enforced
Descope provides identity but role → domain mapping isn't enforced.

**Fix:** Read Descope claims → resolve accessible domains → filter projections.

### E. Cross-agent continuation not proven
The architecture supports it but no runtime proof exists.

**Fix:** Need live gateway + Descope auth → full lifecycle certification.

---

## 7. The Complete Product Loop

```
MARKETING SITE
    ↓
DOMAIN LANDING (sales.spineworkspace.com)
    ↓
DESCOPE (sign in / sign up)
    ↓
ONBOARDING
  → User info (from Descope)
  → Tenant creation
  → Tenant schema creation (schema-ai)
  → Role-based domain assignment
  → Host discovery (automatic)
    ↓
WORKSPACE
    ↓
AUTHORIZED DOMAIN PROJECTION
  → SharedWorkbench (from Gateway)
  → LIVE state
  → ViewBinding → Adapter → Domain View
    ↓
BUSINESS CONTEXT
  → Goals / Objectives / Priorities
  → KPIs / Targets
  → Entities / Relationships
  → Signals / Risks
  → Work / Decisions / Commitments
  → Evidence / Sources
  → Documents / Images / PDFs (via R2)
    ↓
WORK W
    ↓
TWIN / OODA
  → Observe → Orient → Decide → Propose
  → CapabilityIntent
    ↓
GOVERNANCE
  → Permission → Policy → Approval
  → Immutable execution plan
    ↓
CAPABILITY RESOLUTION
  → HostBinding / MCP / managed / IW-native
    ↓
HOST EXECUTION
  → Claude / Devin / ChatGPT / etc.
  → MCP / plugin / API / tool
  → Source system
    ↓
SOURCE CHANGE
    ↓
OBSERVATION → LOADER → NORMALIZER → RECONCILIATION
    ↓
SPINE UPDATE
    ↓
PROJECTION REFRESH
    ↓
CROSS-AGENT CONTINUATION
  → Another host reads same updated Work W
```

---

## 8. Key Principle

> **Spine Fabric is the unified data fabric. It handles structured data (Neon), unstructured data (R2 + documents), edge data (D1), and knowledge (embeddings). Views are complete projections of this unified fabric — not separate data stores.**

> **Connected hosts contribute observations. SpineWorkspace owns canonicalization. Every host obeys the same governance. Every view reads from the same Spine.**
