# IntegrateWise OS — Technical Document

**Purpose:** Single technical reference for architecture, terminology, code paths, and APIs. Use this doc for onboarding engineers, aligning implementations, and tracing where concepts are defined in code and docs.

**Audience:** Engineers, technical PMs, and anyone needing a code-derived view of the system.

**Product/company narrative:** [INTEGRATEWISE_PORTFOLIO.md](INTEGRATEWISE_PORTFOLIO.md). **Repo navigation:** [CLAUDE.md](../CLAUDE.md), [AGENTS.md](../AGENTS.md).

---

## 1. Overview

IntegrateWise OS is a **Universal Cognitive Operating System**. The **Spine (SSOT)** is the single source of truth — a canonical, tenant-partitioned store of structured entities and relationships whose schema is seeded from onboarding (industry × department) and grows via schema registry observations during writes. The Spine is the foundation that **powers** the intelligence layer; it connects the full tech stack, emails, conversations, and docs into one living nervous system. All value (workspace, cognitive layer, connectors) is Spine-based.

> **Architecture v3.7** — March 16, 2026

- **Infrastructure:** Supabase (auth, Spine, actions, audit) + Cloudflare (Gateway, Workers, Queues, D1, R2). See [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md).
- **Layers:** L0 (onboarding) → L1 (workspace) → L2 (cognitive) → L3 (backend). See [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md).
- **Core loop:** LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT. See [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md) §3.

---

## 2. Terminology reference

All terms used in technical and product docs are defined below. For the same table in the product portfolio context, see [INTEGRATEWISE_PORTFOLIO.md](INTEGRATEWISE_PORTFOLIO.md#terminology--references).

| Term                              | Definition / role                                                                                                                                                                                                         | Where defined (code/docs)                                                                                                                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine / SSOT / Adaptive Spine** | Canonical, tenant-partitioned store of structured truth, relationships, and signals; foundation that powers the intelligence layer; schema = baseline (industry × department) ∪ tenant-grown (via spine_schema_registry). | [SPINE_AS_FOUNDATION_ARCHITECTURE](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md), [ARCHITECTURE](architecture/ARCHITECTURE.md), [FULL_DATA_FLOW_SPEC](FULL_DATA_FLOW_SPEC.md)                           |
| **Entity 360**                    | Unified view: Spine + Knowledge + Signals; only input THINK reads from.                                                                                                                                                   | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1, [SPINE_END_TO_END_FLOW_DIAGRAM](architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md)                                                                             |
| **THINK**                         | Reasoning engine; consumes Entity 360; produces action proposals (Spine-shaped).                                                                                                                                          | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; `services/think/`                                                                                                                                          |
| **GOVERN**                        | Approval gate; no execution without approval token; policy checks.                                                                                                                                                        | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1, [HARDENING_AND_WIRING](architecture/HARDENING_AND_WIRING.md); `services/govern/`                                                                           |
| **ACT**                           | Execution engine; runs only when GOVERN allows and HITL approved.                                                                                                                                                         | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; `services/act/`                                                                                                                                            |
| **ADJUST**                        | Learns from denials; feedback into extraction/scoring; decision memory.                                                                                                                                                   | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1                                                                                                                                                             |
| **HITL**                          | Human-in-the-loop; Pending / Approved / Rejected queues; approve or deny actions.                                                                                                                                         | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1, [HARDENING_AND_WIRING](architecture/HARDENING_AND_WIRING.md)                                                                                               |
| **Flow A**                        | Structured tools (CRM, support, productivity, etc.); connector → Loader → Normalizer → Spine.                                                                                                                             | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2, [SPINE_END_TO_END_FLOW_DIAGRAM](architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md)                                                                             |
| **Flow B**                        | Unstructured (docs, email, PDFs, chats); ingest → entity linking → Spine/Knowledge.                                                                                                                                       | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2                                                                                                                                                             |
| **Flow C**                        | AI connectors / chat; knowledge-first and governed; never writes to the Spine directly. Approved actions from Flow C sessions can update Spine truth only through Act → connector write-back → pipeline re-ingestion.     | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2, [FULL_DATA_FLOW_SPEC](FULL_DATA_FLOW_SPEC.md) §21                                                                                                          |
| **Schema Router**                 | Resolves “which spine applies” = baseline (industry × department) ∪ tenant-grown.                                                                                                                                         | [SPINE_SCHEMA_GROWTH_AND_ROUTER](architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md), [CONNECTOR_CATALOG_PLAN](architecture/CONNECTOR_CATALOG_PLAN.md) §5b; `services/workflow`                                 |
| **8-stage pipeline**              | Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer.                                                                                                                              | [ARCHITECTURE](architecture/ARCHITECTURE.md) §3, [HARDENING_AND_WIRING](architecture/HARDENING_AND_WIRING.md); Loader                                                                                       |
| **Loader / Normalizer**           | Loader runs 8 stages; Normalizer sectorizes and writes Spine-shaped data.                                                                                                                                                 | [ARCHITECTURE](architecture/ARCHITECTURE.md), [SEQUENCE_AND_DATA_FLOW_DIAGRAM](architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md); `services/loader/`                                                          |
| **creamy / needed / delta**       | Initial sync phases (creamy = first value fast; needed = selective; delta = incremental).                                                                                                                                 | [ARCHITECTURE](architecture/ARCHITECTURE.md) §3                                                                                                                                                             |
| **12 × 11 model**                 | 12 departments × 11 industries; trait (department) × resource type (industry).                                                                                                                                            | [PRODUCT_BLUEPRINT](PRODUCT_BLUEPRINT.md) §2, [DEPARTMENTS_INDUSTRIES_SPINE_MODEL](architecture/DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md), [CONNECTOR_CATALOG_PLAN](architecture/CONNECTOR_CATALOG_PLAN.md) §5 |
| **Knowledge layer**               | Documents, embeddings, summaries; Flow B lands here; Flow C reads; linked to Spine.                                                                                                                                       | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2; `services/knowledge/`                                                                                                                                      |
| **Connector catalog**             | 50 connectors; catalog types, registry, domain masters.                                                                                                                                                                   | [CONNECTOR_CATALOG_PLAN](architecture/CONNECTOR_CATALOG_PLAN.md); `packages/connectors/src/catalog.ts`, `registry.ts`                                                                                       |
| **tenant_spine_config**           | Per-tenant Spine config (domains, industry, connected_connectors); from onboarding.                                                                                                                                       | [SPINE_SCHEMA_GROWTH_AND_ROUTER](architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md); Supabase                                                                                                                  |
| **spine_schema_registry**         | Tenant-grown entity types/fields from connector sync; Schema Router reads this.                                                                                                                                           | [SPINE_SCHEMA_GROWTH_AND_ROUTER](architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md); Supabase                                                                                                                  |

---

## 3. Architecture summary

- **Spine (SSOT):** Single source of truth. Baseline from onboarding (industry × department); growth from sync (`spine_schema_registry`). Schema Router = baseline ∪ tenant-grown. Everything (connectors, workspace, L2) is Spine-based.
- **Layers:** Workspace (L1) = domain modules, dashboards, queues; Cognitive (L2) = Entity 360 → THINK → GOVERN → HITL → ACT; Data = Spine + Knowledge + connectors + pipeline.
- **Flows:** Flow A (structured → Spine), Flow B (unstructured → Spine/Knowledge), Flow C (AI chat → Knowledge-first path; approved actions can route back to Spine through Act + pipeline).
- **Sync:** Connector → Loader (8 stages) → Normalizer → Spine. Phases: creamy, needed, delta. No full sync.

Detailed architecture: [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md), [architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md), [architecture/SYSTEM_ARCHITECTURE_INDEX.md](architecture/SYSTEM_ARCHITECTURE_INDEX.md).

---

## 4. Key code paths

| Area               | Location                                                 | Purpose                                                                                              |
| ------------------ | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Frontend (SPA)** | `apps/web/src/`                                          | Landing, auth, onboarding, workspace; `AppShell.tsx`, `api-client.ts`, `stream-client.ts`            |
| **Onboarding**     | `apps/web/src/components/onboarding/onboarding-flow.tsx` | Industry, departments, tools; writes tenant_spine_config via BFF                                     |
| **Gateway**        | `services/gateway/src/index.ts`                          | Routes all requests; JWT + RBAC; bindings to Workers                                                 |
| **Support intake** | `services/admin/src/index.ts`                            | Public contact/newsletter, authenticated support/feedback, admin ops lists, and Zendesk linkage      |
| **BFF / workflow** | `services/workflow/src/index.ts`                         | Tenant config, Schema Router, readiness, dashboard; `getAllowedEntityTypesForTenant`, `getReadiness` |
| **Loader**         | `services/loader/`                                       | 8-stage pipeline; consumes queue; calls Normalizer                                                   |
| **Connectors**     | `packages/connectors/src/`                               | `catalog.ts`, `registry.ts`, domain-master; adapters per provider                                    |
| **Schema Router**  | `services/workflow/`                                     | `getAllowedEntityTypesForTenant`, `getTenantGrownSchema`, `getAllowedEntityTypesForTenantWithGrowth` |

Repo layout and where to put new code: [REPO_STRUCTURE.md](REPO_STRUCTURE.md).

---

## 5. API and routes

- **Route map:** [API_ROUTES.md](API_ROUTES.md) (from `services/gateway/src/index.ts`).
- **Auth headers:** `Authorization` (Bearer JWT), `x-tenant-id`, `x-view-context`, `x-idempotency-key`, `x-approval-token` (for actions). See [CLAUDE.md](../CLAUDE.md).
- **Catalog API:** `GET /api/v1/connectors/catalog` → serializable catalog + authReady per tenant.
- **Sync:** Connector sync → Gateway → CONNECTOR binding; Loader consumes pipeline queue.
- **Support ingress:** public contact/newsletter and authenticated support/feedback routes are Gateway-first and admin-backed. See [architecture/CUSTOMER_SUPPORT_AND_FEEDBACK_ARCHITECTURE.md](architecture/CUSTOMER_SUPPORT_AND_FEEDBACK_ARCHITECTURE.md).

---

## 6. Document index (technical)

| Doc                                                                                                      | Purpose                                                                                                                                                             |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [INTEGRATEWISE_PORTFOLIO.md](INTEGRATEWISE_PORTFOLIO.md)                                                 | Company/product portfolio; Spine-as-core narrative; founder profile; terminology table                                                                              |
| [FULL_DATA_FLOW_SPEC.md](FULL_DATA_FLOW_SPEC.md)                                                         | **Single spec** — Flow A/B/C, Entity 360, Think, Govern, HITL, Act, Adjust; Schema Picker, Adaptive Spine, SSOT; §16 gaps audit; §17 implementation resolution plan |
| [END_TO_END_COMPLETENESS_AUDIT.md](END_TO_END_COMPLETENESS_AUDIT.md)                                     | **Product completeness** — logical checklist; Flow A/B/C, Entity 360, Think, hard rules, goals/metrics; P0–P2 gaps to close                                         |
| [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md)                                             | Complete product architecture — Spine rule, cognitive layer, Flow A/B/C, load/sync                                                                                  |
| [architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md)     | Canonical Spine doc — 12×11, wiring, Depth Matrix                                                                                                                   |
| [architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md](architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md)         | Schema Router; baseline ∪ tenant-grown; where implemented                                                                                                           |
| [architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md](architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md)           | End-to-end flow; cognitive loop; governance stages                                                                                                                  |
| [architecture/CONNECTOR_CATALOG_PLAN.md](architecture/CONNECTOR_CATALOG_PLAN.md)                         | 50 connectors; schema selector (§5a); Schema Router (§5b)                                                                                                           |
| [architecture/HARDENING_AND_WIRING.md](architecture/HARDENING_AND_WIRING.md)                             | Request path; Flow A/B/C; Schema Router; wiring checklist                                                                                                           |
| [architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md](architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md)         | Sequence (onboarding → sync → Spine) and data flow (Mermaid)                                                                                                        |
| [architecture/SYSTEM_ARCHITECTURE_INDEX.md](architecture/SYSTEM_ARCHITECTURE_INDEX.md)                   | Index of all architecture docs                                                                                                                                      |
| [architecture/WIRING_ROADMAP.md](architecture/WIRING_ROADMAP.md)                                         | Connector path; Phase 1 (5 depts); Flow B; Initial Sync; 12 depts                                                                                                   |
| [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md)                                                             | Vision, 12×11, engine loop, phases, outcomes                                                                                                                        |
| [architecture/DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](architecture/DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md) | 12 departments × 11 industries model                                                                                                                                |
| [REPO_STRUCTURE.md](REPO_STRUCTURE.md)                                                                   | Repo organization; where to put new code                                                                                                                            |
| [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md)                                                           | Supabase + Cloudflare; no Neon as primary                                                                                                                           |
| [API_ROUTES.md](API_ROUTES.md)                                                                           | Route prefix → Worker binding                                                                                                                                       |
| [GETTING_STARTED.md](GETTING_STARTED.md)                                                                 | Install, dev, build, deploy                                                                                                                                         |

---

_Keep this doc in sync with code and architecture. When adding new terminology, add a row to §2 and point to the defining doc or code path._
