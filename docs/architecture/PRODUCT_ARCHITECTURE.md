# Product Architecture (One-Pager) — Workspace First

**Purpose:** Single-page product architecture: layers, flows, spine, and integrations. For code-derived detail see [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md). For the full Workspace First architecture, see [PRODUCT_ARCHITECTURE_WORKSPACE_FIRST.md](PRODUCT_ARCHITECTURE_WORKSPACE_FIRST.md).

**References:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md), [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md), [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md).

---

## 1. Five Layers (Workspace First)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  L0  Workspace Shell     Entry point; renders immediately; guides users │
│                          to connect tools and see value                 │
├─────────────────────────────────────────────────────────────────────────┤
│  L1  WorkShell           Daily work surface: Accounts, Pipeline, Docs, │
│                          Tasks, Calendar, Risks, domain modules         │
├─────────────────────────────────────────────────────────────────────────┤
│  L2  Cognitive Drawer    Truth UI, Knowledge, Signals, Think, Govern,  │
│                          HITL, Act, Evidence, Audit (rises from L1)     │
├─────────────────────────────────────────────────────────────────────────┤
│  L3  Onboarding (in-     Embedded in workspace: connector prompts,     │
│      workspace)          empty states, progressive hydration            │
├─────────────────────────────────────────────────────────────────────────┤
│  L4  Backend Engine      Gateway, BFF, Connector, Pipeline,             │
│                          Normalizer, Spine, Knowledge, Think/Act        │
└─────────────────────────────────────────────────────────────────────────┘
```

**Rule 1:** Every user lands in L0/L1 first. No pre-workscreen onboarding.

**Rule 2:** Every piece of data flows through L4 before reaching L1/L2. No shortcuts.

---

## 2. Workspace First Activation Flow

```
Landing → Auth → WORKSPACE SHELL (L0) → [Empty State with Guidance]
   → Connect FROM Workspace → OAuth/API → Pipeline → Spine
   → Workspace Updates IN PLACE with Data (L1)
```

**Principle:** Users never leave the workspace during activation. Connection and hydration happen progressively within the workspace experience.

---

## 3. Spine at Center

- **Spine** = Single source of truth (Supabase PostgreSQL). Schema: 12 department schemas + 11 industry schemas + universal `spine.*`.
- **Schema model:** Resource Types + Traits only (1:Many). Industry = base schema; Department = functional layer. See [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md).
- **Wiring:** All value is Spine-derived. Loader, Normalizer, BFF, Entity 360, THINK, GOVERN, ACT, and Workspace read/write Spine or Spine-shaped data only.
- **Strategic moat:** The Spine is the **core moat** of IntegrateWise — a data and intelligence layer underneath tools (cross-tool knowledge, context-aware AI, accumulating intelligence). For a real moat it must be the **system of context**, **power the intelligence layer**, and **improve over time**. Pitfalls: not just a database; not a dumping ground — value from normalization, entity modeling, signal extraction, context linking. **Principle:** Truth (Spine) + Context + Intelligence (AI). Full rationale: [INTEGRATEWISE_PORTFOLIO.md](../INTEGRATEWISE_PORTFOLIO.md) §6; [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Strategic rationale.

---

## 4. Engine Loop

```
LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT
     ↑                                                                    │
     └────────────── WEBHOOK/SYNC RETURN ← EXTERNAL SYSTEM ←──────────────┘
```

- **LOAD:** Connectors (Flow A) + document ingest (Flow B). Flow C (AI/MCP) does not write to Spine.
- **NORMALIZE:** 8-stage pipeline; tenant-scoped; Spine-shaped only.
- **STORE:** Spine (Supabase) + Knowledge (embeddings, sessions).
- **THINK → GOVERN → HITL → ACT:** Entity 360 → proposals → hard gate → approve/reject → execute or ADJUST.

**All loop stages serve the workspace experience.**

---

## 5. Three Data Flows (Serving the Workspace)

| Flow  | Name                                     | Writes to Spine?    | User Experience                     |
| ----- | ---------------------------------------- | ------------------- | ----------------------------------- |
| **A** | Structured tool data (CRM, ERP, billing) | Yes                 | Data appears in workspace modules   |
| **B** | Unstructured docs (PDF, email, Notion)   | Yes (entity-linked) | Knowledge panel in workspace        |
| **C** | AI chat / MCP                            | No (Knowledge only) | Knowledge UI, triage, approval      |

**Truth boundary:** Only A and B update Spine. Entity 360 = Spine + Knowledge + Signals (A+B only).

---

## 6. Request Path (simplified)

```
Frontend (api-client) → Gateway (JWT, x-tenant-id) → Worker (BFF | CONNECTOR | PIPELINE | INTELLIGENCE | KNOWLEDGE)
                                                                        ↓
                                                            Spine (Supabase) | Knowledge | D1/KV/R2/Queues
                                                                        ↓
                                                            WORKSPACE UPDATE (in place)
```

- **BFF:** workspace, tenant-config, dashboard, HITL, evidence, audit, analytics, stream.
- **CONNECTOR:** sync, OAuth, MCP (config, tools, invoke, session).
- **PIPELINE:** loader, normalizer, spine read/write.
- **INTELLIGENCE:** think, govern, act, signals, brainstorm, twin, insights, accelerators.
- **KNOWLEDGE:** documents, embeddings, memories.

Full route table: [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §2; [API_ROUTES.md](API_ROUTES.md).

---

## 7. 12 × 11 (Shaping the Workspace)

| Axis               | Role                                                                                                                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **12 Departments** | Sales, Marketing, RevOps, CS, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Ops. Each: nav, modules, connectors, pipeline entity types, governance.                 |
| **11 Industries**  | SaaS/Tech, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail/Commerce, Financial Services, Logistics, Media, Public Sector. Each: schema extensions, compliance. |
| **Composition**    | Tenant config = f(Industry, Department). Example: Healthcare × Sales = Sales pipeline + Patient, Provider, Claim, HIPAA.                                                                       |

Status per department/industry: [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md).

---

## 8. Integrations (summary)

- **Connectors:** CRM (HubSpot, Salesforce, etc.), billing (Stripe, Chargebee), support (Zendesk, Intercom), productivity, engineering (GitHub, Jira). Catalog: [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md); spec: [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md).
- **Sync:** Creamy (fast first value) → Needed (chunked) → Delta (incremental). No full migration.
- **Webhooks:** 20+ providers; signature verification; Gateway → CONNECTOR / Loader.

**Connector discovery and activation happen FROM the workspace.**

---

## 9. Data Stores

| Store              | Type                          | Purpose                                           |
| ------------------ | ----------------------------- | ------------------------------------------------- |
| Spine              | Supabase PostgreSQL           | SSOT; tenant_spine_config; domain/industry tables |
| Knowledge          | Supabase (pgVector, tables)   | Documents, chunks, embeddings, ai_sessions        |
| Audit / Operations | Supabase / immutable          | actions, audit_log, evidence                      |
| Edge / Ops         | Cloudflare D1, KV, R2, Queues | Analytics, rate limits, blobs, pipeline queues    |

---

## 10. Key Principles (Workspace First)

1. **Workspace is the entry point** — No pre-workspace onboarding funnel
2. **Workspace shell renders immediately** — Empty states guide to value
3. **Connect FROM the workspace** — Connector discovery embedded in work surface
4. **Hydrate in place** — Data appears where the user already is
5. **Spine-grounded truth** — Everything displayed derives from Spine
6. **Approval-first actions** — No execution without governance

---

_For full Workspace First architecture details, see [PRODUCT_ARCHITECTURE_WORKSPACE_FIRST.md](PRODUCT_ARCHITECTURE_WORKSPACE_FIRST.md). For implementation details, gateway routes, and code locations use PRODUCT_ARCHITECTURE_FROM_CODE.md and HARDENING_AND_WIRING.md._
