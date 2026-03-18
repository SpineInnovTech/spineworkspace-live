# System Architecture Index

> Single entry point for **system architecture** and its main sub-topics. Each section below links to the canonical doc(s) and, where useful, to code or migrations.  
> **Technical reference (terminology, code paths, full doc index):** [../TECHNICAL_DOCUMENT.md](../TECHNICAL_DOCUMENT.md).

---

## High-level system architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              SYSTEM ARCHITECTURE                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│   ┌──────────────┐     ┌─────────────────────────────────────┐     ┌──────────┐ │
│   │  Connector   │     │         ADAPTIVE SPINE (SSOT)        │     │Governance │ │
│   │ Architecture │────▶│  tenant_spine_config + Spine tables │◀────▶│/ Approval │ │
│   │  (50 catalog)│     │  + spine_schema_registry (growth)   │     │   Flow    │ │
│   └──────────────┘     └──────────────────┬──────────────────┘     └──────────┘ │
│              │                            │                           ▲          │
│              │                            │                           │          │
│   ┌──────────▼──────────┐     ┌──────────▼──────────┐     ┌──────────┴──────────┐│
│   │     DATA FLOW       │     │   WORKSPACE LAYER   │     │   COGNITIVE LAYER    ││
│   │  Flow A → Spine     │     │   L1: nav, modules  │     │ Entity 360 → THINK   ││
│   │  Flow B → Context→Spine│  │   dashboard, views │◀────│ → GOVERN → HITL → ACT││
│   │  Flow C → Knowledge │     │   (Spine-driven)   │     │ Agent System (Twin)  ││
│   └─────────────────────┘     └────────────────────┘     └─────────────────────┘│
│              │                            │                                        │
│              └────────────────────────────┴────────────────────────────────────────┤
│                           CORE PRODUCT LOOP                                        │
│              LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE → ACT → REPEAT    │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. System Architecture

**What it is:** Overall structure of IntegrateWise OS — layers (L0–L3), Spine as SSOT, flows, and wiring.

| Doc                                                                    | Purpose                                                                                                                                  |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                                     | **One-pager** — layers, engine loop, schema model (Traits + Resource Types), key paths.                                                  |
| [PRODUCTION_SERVICE_RUNTIME_MAP.md](PRODUCTION_SERVICE_RUNTIME_MAP.md) | **Runtime truth map** — what Gateway routes directly in production, what is consolidated, and what runs via queue/cron/external runtime. |
| [COMPLETE_PRODUCT_ARCHITECTURE.md](COMPLETE_PRODUCT_ARCHITECTURE.md)   | **Complete product architecture** — Adaptive Spine rule, cognitive layer, Flow A/B/C, load/sync, connectors, workspace.                  |
| [REPO_STRUCTURE.md](../REPO_STRUCTURE.md)                              | Where code lives (apps, services, packages).                                                                                             |

---

## 2. Adaptive Spine

**What it is:** The adaptive schema — single source of truth. Everything (connectors, onboarding, workspace, cognitive layer) is based on the Spine only. Baseline = industry × department; growth = tenant syncs → `spine_schema_registry`. Schema Router merges baseline ∪ tenant-grown.

| Doc                                                                        | Purpose                                                                                                         |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) | **Canonical Spine doc** — 12×11, wiring, Depth Matrix, onboarding, connectors, L2, no parallel schema.          |
| [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md)     | **Schema Router** — how schema grows (sync → registry); router rule baseline ∪ tenant-grown; where implemented. |
| [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md)                     | §5a Schema selector, §5b Schema Router alignment with catalog.                                                  |

---

## 3. Core Product Loop

**What it is:** The engine loop: LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT. All stages operate on Spine-only data.

| Doc                                                                  | Purpose                                                                                                                    |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) | **Canonical loop** — inputs → truth → cognitive loop; one full sequence; Python Intelligence placement; governance stages. |
| [ARCHITECTURE.md](ARCHITECTURE.md)                                   | Engine loop summary.                                                                                                       |
| [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)                   | § Cognitive loop wiring (L2); Flow A/B/C request path.                                                                     |

---

## 4. Workspace Layer

**What it is:** L1 — per-user workspace: nav, modules, dashboards, views. All driven by tenant Spine config (domains, industry) and Schema Router (allowed entity types). No screen or module exists independently of the Adaptive Spine.

| Doc                                                                                        | Purpose                                                                           |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                                                         | L1 description; layers overview.                                                  |
| [INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md) | Initial workspace hydration rule and the "no linking during first load" boundary. |
| [COMPLETE_PRODUCT_ARCHITECTURE.md](COMPLETE_PRODUCT_ARCHITECTURE.md)                       | Workspace based on adaptive schema only.                                          |
| [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md)                             | Per-domain and per-industry wiring status; 17+ views; entity-360 read.            |
| [ONBOARDING_FLOW.md](../ONBOARDING_FLOW.md)                                                | L0 onboarding → tenant_spine_config → first domain, nav.                          |

---

## 5. Cognitive Layer

**What it is:** L2 — Entity 360, THINK, GOVERN, HITL, ACT, ADJUST. Reads and writes **only** Spine tables/views. Entity 360 = Spine + Knowledge + Signals (Flow A+B only). No parallel “intelligence schema.”

| Doc                                                                                        | Purpose                                                                                   |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md)                       | Cognitive loop diagram; agents (Twin); governance stages.                                 |
| [INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md) | Defines that linking belongs later in Entity 360, not in initial ingestion and hydration. |
| [ARCHITECTURE.md](ARCHITECTURE.md)                                                         | §1 Cognitive layer (L2).                                                                  |
| [INTELLIGENCE_LAYER_SERVICES.md](INTELLIGENCE_LAYER_SERVICES.md)                           | If present — Think, Govern, Act, signals, accelerators.                                   |
| [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)                                         | §2 Cognitive loop wiring.                                                                 |

---

## 6. Data Flow

**What it is:** How data moves: Flow A (structured → Spine), Flow B (context → Spine linking → Truth), Flow C (AI → Knowledge UI only, never Spine). Sequence and data-flow diagrams for onboarding → sync → Schema Router → dashboard.

| Doc                                                                                        | Purpose                                                                                                                    |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| [INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md) | Canonical sequence for onboarding and later connector additions: hydrate first, link later.                                |
| [SEQUENCE_AND_DATA_FLOW_DIAGRAM.md](SEQUENCE_AND_DATA_FLOW_DIAGRAM.md)                     | **Sequence + data flow** — Mermaid diagrams: onboarding → tenant config → sync → Spine; Schema Router; Flow A/B/C summary. |
| [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)                                         | Flow A/B/C — request path, gateway path, writes, truth boundary.                                                           |
| [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md)                       | Truth boundary rule; three-flow summary.                                                                                   |

---

## 7. Spine ERD

**What it is:** Entity-relationship view of the Spine — core entities, department/industry schemas, tenant_spine_config, spine_schema_registry. Schema is defined in SQL migrations; sample ERD exists for Customer Success.

| Doc / location                                                 | Purpose                                                                                                                                                                                                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md)   | §11 **Sample ER diagram (Customer Success – SaaS)** — Mermaid ERD (Account, Contact, Ticket, Subscription, Plan).                                                                                                                       |
| [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) | References **12 department schemas + 11 industry schemas** in `sql-migrations/055_adaptive_spine_12x11_full.sql`; entity-360 view `spine.v_entity360`.                                                                                  |
| **SQL migrations**                                             | Spine schema source of truth: `026_universal_spine_schema.sql`, `035_spine_adaptive_registry.sql`, `051_tenant_spine_config.sql`, `055_adaptive_spine_12x11_full.sql`, `053_adaptive_spine_tenant_id_text.sql` (spine_schema_registry). |

---

## 8. Agent System

**What it is:** Product agent workflows — Twin Agent, Colony (Orchestrator + specialists), Brainstorm, HITL, Triage, AI relay, Python/n8n. All run on Spine-only data; ACT executes only after GOVERN + HITL approval.

| Doc                                                                  | Purpose                                                                                                         |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [AGENT_WORKFLOWS_INDEX.md](../AGENT_WORKFLOWS_INDEX.md)              | **Index of all agent workflows** — Colony, Twin, Brainstorm, HITL, Triage, Python, n8n; routes; status in live. |
| [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) | § Agents run — Twin Agent activation; one sequence + agents.                                                    |
| [TRIAGE_SERVICE.md](../TRIAGE_SERVICE.md)                            | Triage (Cloudflare AI, Knowledge `/v1/triage/*`).                                                               |

---

## 9. Connector Architecture

**What it is:** 50-connector catalog; three roles (frontend discovery, backend routing, domain intelligence). Schema selector (onboarding industry + departments) and Schema Router align with catalog. Connectors feed Flow A (and B where applicable) → Pipeline → Spine.

| Doc                                                          | Purpose                                                                                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md)       | **Connector plan from code** — 50 connectors, catalog roles, schema selector (§5a), Schema Router (§5b), implementation status. |
| [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md) | Enterprise inventory by dept/industry, profiles, onboarding, pipeline order, Spine mapping; sample ERD.                         |
| [INTEGRATIONS_SUPPORT.md](../INTEGRATIONS_SUPPORT.md)        | Integrations catalog, spine mapping, MVP list.                                                                                  |

---

## 10. Governance / Approval Flow

**What it is:** Hard gate before any execution: policy check (GOVERN), audit log, correlation ID, approval token, tenant/role resolution, HITL (human review), idempotency, evidence/citations. No token = no ACT.

| Doc                                                                  | Purpose                                                                                                         |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) | §3 **Governance stages (full list)** — policy, audit, correlation, approval token, HITL, idempotency, evidence. |
| [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)                   | §2 Cognitive loop (GOVERN, HITL, ACT); step 11 GOVERN → HITL → Act.                                             |
| [ARCHITECTURE.md](ARCHITECTURE.md)                                   | Cognitive layer (GOVERN, HITL, ACT, ADJUST).                                                                    |

---

## Quick reference

| Topic                      | Canonical doc                                                                                                                                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| System Architecture        | [ARCHITECTURE.md](ARCHITECTURE.md), [COMPLETE_PRODUCT_ARCHITECTURE.md](COMPLETE_PRODUCT_ARCHITECTURE.md)                                                                                                                |
| Adaptive Spine             | [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md)                                                                      |
| Core Product Loop          | [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md)                                                                                                                                                    |
| Workspace Layer            | [ARCHITECTURE.md](ARCHITECTURE.md), [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md), [INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md)                          |
| Cognitive Layer            | [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §2, [INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md) |
| Data Flow                  | [SEQUENCE_AND_DATA_FLOW_DIAGRAM.md](SEQUENCE_AND_DATA_FLOW_DIAGRAM.md), [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md), [INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md)  |
| Spine ERD                  | [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md) §11, `sql-migrations/055_adaptive_spine_12x11_full.sql`                                                                                                    |
| Agent System               | [AGENT_WORKFLOWS_INDEX.md](../AGENT_WORKFLOWS_INDEX.md)                                                                                                                                                                 |
| Connector Architecture     | [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md), [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md)                                                                                                    |
| Governance / Approval Flow | [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) §3, [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)                                                                                             |
