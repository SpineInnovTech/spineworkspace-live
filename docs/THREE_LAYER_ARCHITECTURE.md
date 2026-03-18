# IntegrateWise — 3-Layer Architecture

IntegrateWise is described as three layers: **Experience Layer** (where real work happens), **Middle Tier** (the Cognitive System), and **Backend** (services and the rest). The Spine is the single source of truth across all three; every layer reads from or writes to Spine-shaped data only.

---

## 1. Experience Layer — Where Real Work Happens

The Experience Layer is where users and teams do their day-to-day work. It includes onboarding, the workspace, domain modules, dashboards, approval queues, and any surface that people interact with directly.

| What                          | Role                                                                                                                        |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Onboarding**                | Who/why/domain; tenant Spine config and schema selection; connector list and first connect.                                 |
| **Workspace**                 | Personal + Work; navigation and content driven by Spine and Depth Matrix (industry × department).                           |
| **Domain modules**            | Sales/RevOps, CSM, Marketing, Support, Finance, Legal, HR, Engineering, etc. — shells and list/drill-down views from Spine. |
| **Dashboards and list views** | Built from Spine (and BFF); current entities, status, metrics.                                                              |
| **Entity 360 (read)**         | Fused view of Spine + Knowledge + optional compounding space; the primary “single view” the user sees.                      |
| **HITL queue (approval UI)**  | Pending actions from the Cognitive System; user approves, edits, or rejects; no execution without approval.                 |
| **AI Twin / chat surfaces**   | User-facing AI (Flow C); reads context from Spine and Knowledge; proposals go through HITL.                                 |
| **Landing, auth, signup**     | Entry into the product; auth (e.g. Supabase PKCE) and tenant context.                                                       |

**Principle:** The Experience Layer never writes directly to the Spine. It displays data from the Backend and Middle Tier and sends user actions (e.g. approvals, goals, connector choices) into the Cognitive System and Backend. Real work happens here in the sense that decisions, approvals, and daily use of the product occur in this layer.

---

## 2. Middle Tier — The Cognitive System

The Middle Tier is the **Cognitive System**: reasoning, governance, approval, and execution. It sits between the Experience Layer and the Backend. It reads from the Spine (and Knowledge) and proposes or performs only Spine-shaped actions; it does not hold a separate “intelligence schema.”

| Component                    | Role                                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Entity 360 (fusion)**      | Fused read from Spine + Knowledge + Signals (Flow A + B base); optional compounding space when linked. Primary input for THINK. |
| **THINK**                    | Consumes Entity 360; produces action proposals (Spine-shaped).                                                                  |
| **GOVERN**                   | Hard gate: no execution without approval; policy checks use Spine + proposal.                                                   |
| **HITL (human-in-the-loop)** | Pending actions (e.g. Supabase `actions` table); approval queue surfaced in the Experience Layer; Approve/Deny.                 |
| **ACT**                      | Executes only when GOVERN allows and HITL has approved; writes back via connectors/pipeline into Spine/Knowledge.               |
| **ADJUST**                   | Learns from denials; feedback into extraction and scoring.                                                                      |
| **Evidence Drawer**          | Evidence and context for decisions; consumed by the Cognitive System and surfaced in the Experience Layer where needed.         |
| **Twin Agent (AI)**          | Single product agent; reasons over Entity 360 and Knowledge; proposes actions that always go through GOVERN and HITL.           |

**Principle:** The Cognitive System reads and writes **only** Spine (and Spine-aligned Knowledge). The engine repeat loop — LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT — is executed across the Middle Tier (THINK, GOVERN, HITL, ACT, ADJUST) and the Backend (LOAD, NORMALIZE, STORE). Value is delivered only when the full loop is Spine-based.

---

## 3. Backend — Services and the Rest

The Backend is services, data stores, pipelines, and infrastructure. It ingests data, stores it in the Spine, and executes approved actions. It does not make autonomous decisions; execution is triggered by the Cognitive System after approval.

| What                                | Role                                                                                                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gateway**                         | Single entry; JWT + RBAC; tenant isolation; routes to all downstream services.                                                                             |
| **BFF (workflow)**                  | Tenant config, dashboard APIs, readiness, HITL/analytics APIs, workspace APIs.                                                                             |
| **Connector / Loader**              | Connector sync (OAuth, webhooks, catalog); 8-stage pipeline (Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer). |
| **Normalizer**                      | Maps pipeline output to Spine schema; writes to Spine.                                                                                                     |
| **Spine (spine-v2)**                | Canonical store (Supabase PostgreSQL); schema per tenant; observations, entity types, canonical fields.                                                    |
| **Knowledge**                       | Flow B (docs, mail, chat); linked to Spine; compounding space and triage.                                                                                  |
| **Think / Govern / Act (services)** | Backend implementations of the Cognitive System components; invoked by BFF or Gateway.                                                                     |
| **MCP connector**                   | Tool discovery, session capture (Flow C); read-only Library and Knowledge UI; no direct Spine writes.                                                      |
| **Data stores**                     | Supabase (auth, profiles, Spine, actions, audit_log, connector tokens); Cloudflare D1 (analytics, ops), KV, R2, Queues.                                    |

**Principle:** The Backend is schema-bound. Connectors and the pipeline extract and write only what the Spine schema allows. No “sync all” or parallel schema; the Spine is the single source of truth. Flow A (structured tools) and Flow B (unstructured docs) land in the Spine; Flow C (AI) influences truth only through approved Act → connector write-back → pipeline → Spine.

---

## Flow Across the Three Layers

- **Experience Layer** → user actions (connect connector, approve/reject proposal, set goals) → **Middle Tier** (Cognitive System) and/or **Backend** (e.g. connector sync).
- **Backend** → LOAD (connectors) → NORMALIZE → STORE (Spine) → data and events available to **Middle Tier**.
- **Middle Tier** → THINK (reads Entity 360) → GOVERN → HITL (queue in Experience Layer) → user approves → ACT (Backend executes) → write-back via pipeline → Spine; on denial, ADJUST.
- **Experience Layer** → reads from Backend and Middle Tier (Entity 360, dashboards, HITL queue) so that real work — viewing, deciding, approving — happens there.

---

## Summary

| Layer | Name                               | Where real work happens / what it does                                                                                                                                      |
| ----- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **Experience Layer**               | Where real work happens: onboarding, workspace, domain modules, dashboards, Entity 360 views, HITL approval UI, AI Twin surfaces. User-facing only; no direct Spine writes. |
| **2** | **Middle Tier (Cognitive System)** | Reasoning and governance: Entity 360 fusion, THINK, GOVERN, HITL, ACT, ADJUST, Evidence Drawer, Twin Agent. Spine-only read/write.                                          |
| **3** | **Backend**                        | Services and the rest: Gateway, BFF, connector, loader, pipeline, normalizer, Spine, Knowledge, MCP, data stores. Schema-bound ingest and execution.                        |

The Spine is the single source of truth for all three layers. The engine loop (LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE → ACT → REPEAT) runs across Backend (LOAD, NORMALIZE, STORE) and Middle Tier (THINK, GOVERN, HITL, ACT, ADJUST), with the Experience Layer as the place where users do real work and approve or reject what the Cognitive System proposes.

---

Canonical extended architecture (stack, connectors, flows): `docs/architecture/ARCHITECTURE.md`.
