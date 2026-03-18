# Product Architecture (One-Pager)

**Purpose:** Single-page product architecture: layers, flows, spine, and integrations. For code-derived detail see [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md).

**References:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md), [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md), [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md).

---

## 1. Four layers

```
┌─────────────────────────────────────────────────────────────────┐
│  L0  Onboarding          Entry, Who/Why, domain, first connectors │
├─────────────────────────────────────────────────────────────────┤
│  L1  Context-Aware        Personal + Work (12 departments);       │
│      Workspace           modules, nav, domain shells              │
├─────────────────────────────────────────────────────────────────┤
│  L2  Cognitive Layer     Truth UI, Knowledge, Signals, Think,    │
│                          Govern, HITL, Act, Evidence, Audit      │
├─────────────────────────────────────────────────────────────────┤
│  L3  Backend Engine      Gateway, BFF, Connector, Pipeline,      │
│                          Normalizer, Spine, Knowledge, Think/Act │
└─────────────────────────────────────────────────────────────────┘
```

**Rule:** Every piece of data flows through L3 before reaching L1/L2. No shortcuts.

---

## 2. Spine at center

- **Spine** = Single source of truth (Supabase PostgreSQL). Schema: 12 department schemas + 11 industry schemas + universal `spine.*`.
- **Schema model:** Resource Types + Traits only (1:Many). Industry = base schema; Department = functional layer. See [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md).
- **Wiring:** All value is Spine-derived. Loader, Normalizer, BFF, Entity 360, THINK, GOVERN, ACT, and Workspace read/write Spine or Spine-shaped data only.
- **Strategic moat:** The Spine is the **core moat** of IntegrateWise — a data and intelligence layer underneath tools (cross-tool knowledge, context-aware AI, accumulating intelligence). For a real moat it must be the **system of context**, **power the intelligence layer**, and **improve over time**. Pitfalls: not just a database; not a dumping ground — value from normalization, entity modeling, signal extraction, context linking. **Principle:** Truth (Spine) + Context + Intelligence (AI). Full rationale: [INTEGRATEWISE_PORTFOLIO.md](../INTEGRATEWISE_PORTFOLIO.md) §6; [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Strategic rationale.

---

## 3. Engine loop

```
LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT
```

- **LOAD:** Connectors (Flow A) + document ingest (Flow B). Flow C (AI/MCP) does not write to Spine.
- **NORMALIZE:** 8-stage pipeline; tenant-scoped; Spine-shaped only.
- **STORE:** Spine (Supabase) + Knowledge (embeddings, sessions).
- **THINK → GOVERN → HITL → ACT:** Entity 360 → proposals → hard gate → approve/reject → execute or ADJUST.

---

## 4. Three data flows

| Flow  | Name                                     | Writes to Spine?    | Entry                      |
| ----- | ---------------------------------------- | ------------------- | -------------------------- |
| **A** | Structured tool data (CRM, ERP, billing) | Yes                 | Connector sync, webhooks   |
| **B** | Unstructured docs (PDF, email, Notion)   | Yes (entity-linked) | Ingest API, Knowledge      |
| **C** | AI chat / MCP                            | No (Knowledge only) | MCP tools, session capture |

**Truth boundary:** Only A and B update Spine. Entity 360 = Spine + Knowledge + Signals (A+B only).

---

## 5. Request path (simplified)

```
Frontend (api-client) → Gateway (JWT, x-tenant-id) → Worker (BFF | CONNECTOR | PIPELINE | INTELLIGENCE | KNOWLEDGE)
                                                                        ↓
                                                            Spine (Supabase) | Knowledge | D1/KV/R2/Queues
```

- **BFF:** workspace, tenant-config, dashboard, HITL, evidence, audit, analytics, stream.
- **CONNECTOR:** sync, OAuth, MCP (config, tools, invoke, session).
- **PIPELINE:** loader, normalizer, spine read/write.
- **INTELLIGENCE:** think, govern, act, signals, brainstorm, twin, insights, accelerators.
- **KNOWLEDGE:** documents, embeddings, memories.

Full route table: [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §2; [API_ROUTES.md](API_ROUTES.md).

---

## 6. 12 × 11

| Axis               | Role                                                                                                                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **12 Departments** | Sales, Marketing, RevOps, CS, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Ops. Each: nav, modules, connectors, pipeline entity types, governance.                 |
| **11 Industries**  | SaaS/Tech, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail/Commerce, Financial Services, Logistics, Media, Public Sector. Each: schema extensions, compliance. |
| **Composition**    | Tenant config = f(Industry, Department). Example: Healthcare × Sales = Sales pipeline + Patient, Provider, Claim, HIPAA.                                                                       |

Status per department/industry: [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md).

---

## 7. Integrations (summary)

- **Connectors:** CRM (HubSpot, Salesforce, etc.), billing (Stripe, Chargebee), support (Zendesk, Intercom), productivity, engineering (GitHub, Jira). Catalog: [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md); spec: [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md).
- **Sync:** Creamy (fast first value) → Needed (chunked) → Delta (incremental). No full migration.
- **Webhooks:** 20+ providers; signature verification; Gateway → CONNECTOR / Loader.

---

## 8. Data stores

| Store              | Type                          | Purpose                                           |
| ------------------ | ----------------------------- | ------------------------------------------------- |
| Spine              | Supabase PostgreSQL           | SSOT; tenant_spine_config; domain/industry tables |
| Knowledge          | Supabase (pgVector, tables)   | Documents, chunks, embeddings, ai_sessions        |
| Audit / Operations | Supabase / immutable          | actions, audit_log, evidence                      |
| Edge / Ops         | Cloudflare D1, KV, R2, Queues | Analytics, rate limits, blobs, pipeline queues    |

---

_For implementation details, gateway routes, and code locations use PRODUCT_ARCHITECTURE_FROM_CODE.md and HARDENING_AND_WIRING.md._
