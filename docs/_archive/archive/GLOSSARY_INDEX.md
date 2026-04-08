# Glossary of terms and terminology

Single index for all terms and abbreviations used across IntegrateWise OS docs and code. Terms are ordered by **product flow** — the order in which concepts appear in the system (Spine → layers → flows → load → pipeline → context → cognitive loop → infrastructure).

**See also:** [INTEGRATEWISE_PORTFOLIO.md](INTEGRATEWISE_PORTFOLIO.md#9-terminology-self-contained) (product-facing terminology, self-contained), [TECHNICAL_DOCUMENT.md](TECHNICAL_DOCUMENT.md#2-terminology-reference) (technical terminology + code paths).

---

## How to use

- **Term** — Canonical name or abbreviation.
- **Definition** — Short meaning in this codebase.
- **Where defined** — Primary doc or code path; use for deeper detail.

When adding new terms, add them in the section that matches their place in the product flow, and keep the defining doc in sync.

---

## 1. Schema model (12×11, traits, resource types)

| Term              | Definition                                                                                                                                      | Where defined                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **12 × 11 model** | 12 departments × 11 industries. Trait (department) × Resource Type (industry). Defines baseline schema and domain expansion.                    | [PRODUCT_BLUEPRINT](PRODUCT_BLUEPRINT.md) §2; [DEPARTMENTS_INDUSTRIES_SPINE_MODEL](architecture/DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md) |
| **Resource Type** | In Spine schema model: base entity vocabulary (e.g. industry). One Resource Type has many Traits. Industry = Resource Type; Department = Trait. | [ARCHITECTURE](architecture/ARCHITECTURE.md); [SCHEMA_DISCOVERY](architecture/SCHEMA_DISCOVERY.md)                                     |
| **Trait**         | In Spine schema model: typed attribute/behaviour (e.g. department). Department = Trait; Industry = Resource Type. 1:Many.                       | [ARCHITECTURE](architecture/ARCHITECTURE.md); [SCHEMA_DISCOVERY](architecture/SCHEMA_DISCOVERY.md)                                     |

---

## 2. Spine (foundation — where truth lives)

| Term                      | Definition                                                                                                                                                                         | Where defined                                                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine / SSOT**          | Single source of truth. The Adaptive Spine schema + tenant config + Depth Matrix. Everything (connectors, workspace, L2) is Spine-based.                                           | [SPINE_AS_FOUNDATION_ARCHITECTURE](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md), [ARCHITECTURE](architecture/ARCHITECTURE.md) §0 |
| **Adaptive Spine**        | The Spine as adaptive schema: baseline (industry × department from onboarding) ∪ tenant-grown (from connector sync). Single source of truth; “intelligent plumbing.”               | [SPINE_AS_FOUNDATION_ARCHITECTURE](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md), [ARCHITECTURE](architecture/ARCHITECTURE.md) §0 |
| **tenant_spine_config**   | Per-tenant Spine config (domains, active_ctx, industry, connected_connectors, depth_matrix_snapshot, etc.). Created/updated at onboarding.                                         | [ONBOARDING_FLOW](ONBOARDING_FLOW.md) §4; [SPINE_SCHEMA_GROWTH_AND_ROUTER](architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md); Supabase  |
| **spine_schema_registry** | Tenant-grown entity types/fields from connector sync. Schema Router reads baseline ∪ this.                                                                                         | [SPINE_SCHEMA_GROWTH_AND_ROUTER](architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md); Supabase                                            |
| **Schema Router**         | Resolves “which Spine applies” = baseline (industry × department) ∪ tenant-grown (spine_schema_registry). Used for allowed entity types, readiness keys.                           | [SPINE_SCHEMA_GROWTH_AND_ROUTER](architecture/SPINE_SCHEMA_GROWTH_AND_ROUTER.md); `services/workflow/`                                |
| **DOMAIN_SPINE_CONFIG**   | Server-side map of domain keys to Spine/readiness config (entity types, priority fields). Readiness and Schema Router use tenant domains to filter to allowed keys.                | [SPINE_AS_FOUNDATION_ARCHITECTURE](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md); BFF readiness                                   |
| **Depth Matrix**          | Per-tenant definition of what is “unlocked” (domains, entity types, readiness keys). Workspace and connectors are scoped by Spine schema + Depth Matrix.                           | [ARCHITECTURE](architecture/ARCHITECTURE.md) §4, §5; tenant_spine_config, DOMAIN_SPINE_CONFIG                                         |
| **depth_matrix_snapshot** | Snapshot stored in `tenant_spine_config`: domains, connected_connectors, industry, company_size, desired_outcome, workspace_name. Used for readiness, projection, Getting Started. | [ONBOARDING_FLOW](ONBOARDING_FLOW.md) §4; [SPINE_AS_FOUNDATION_ARCHITECTURE](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md)        |
| **goal_refs**             | References from Spine entities to goals; used for “no metric without goal” and goal-aware intelligence.                                                                            | [ARCHITECTURE](architecture/ARCHITECTURE.md); Spine schema                                                                            |

---

## 3. Layers (L0 → L1 → L2 → L3)

| Term                     | Definition                                                                                                                                                              | Where defined                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **L0**                   | Onboarding layer. Who/why/domain → tenant_spine_config, initialize, initialize-spine. “L0 introduces reality”: declared intent gates all later data and scope.          | [ARCHITECTURE](architecture/ARCHITECTURE.md) §5; [ONBOARDING_FLOW](ONBOARDING_FLOW.md) |
| **L1**                   | Workspace layer. Personal + Work (domain from L0); nav and content from Spine + Depth Matrix. Where people work.                                                        | [ARCHITECTURE](architecture/ARCHITECTURE.md) §5                                        |
| **L1 mission**           | “Be THE workplace that cannot be eliminated.” Truth comes from other systems (L3); work happens here (L1); intelligence supports (L2). Reinforces Preserved Work Layer. | Canonical / strategy; [INTEGRATEWISE_PORTFOLIO](INTEGRATEWISE_PORTFOLIO.md)            |
| **Preserved Work Layer** | Principle: enhance, don’t replace existing workflows. L1 is where work lives and cannot be eliminated.                                                                  | [.github/agent.md](../.github/agent.md); product narrative                             |
| **L2**                   | Cognitive layer. Entity 360 → THINK → GOVERN → HITL → ACT → ADJUST. All Spine-only.                                                                                     | [ARCHITECTURE](architecture/ARCHITECTURE.md) §5                                        |
| **L3**                   | Backend layer. Gateway, BFF, connector, loader, normalizer, spine-v2, think, govern, act, knowledge. All Spine-shaped.                                                  | [ARCHITECTURE](architecture/ARCHITECTURE.md) §5                                        |

---

## 4. Data flows (what feeds truth)

| Term       | Definition                                                                                                                                  | Where defined                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **Flow A** | Structured tools (CRM, support, productivity, billing, etc.). Connector → Loader (8 stages) → Normalizer → Spine. Links to truth.           | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2 |
| **Flow B** | Unstructured (docs, email, PDFs, chats). Ingest → entity linking → Spine/Knowledge. Links to truth.                                         | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2 |
| **Flow C** | AI connectors / AI chat. Read-only to Knowledge and No-Hallucination Library; **never** writes to Spine or Entity 360. Actions always HITL. | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2 |

---

## 5. Load and sync (creamy → needed → delta)

| Term                        | Definition                                                                                                                                                                       | Where defined                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| **creamy / needed / delta** | Sync phases: **creamy** = first value in ~60s (capped, high-value subset); **needed** = selective extraction over ~1 day; **delta** = incremental since last sync. No full sync. | [ARCHITECTURE](architecture/ARCHITECTURE.md) §3 |

---

## 6. Pipeline (Loader → 8 stages → Normalizer → Spine)

| Term                 | Definition                                                                                                                                                                | Where defined                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **PIPELINE_QUEUE**   | Cloudflare Queue: connector-sync / webhooks push messages here; Loader consumes; then Normalizer.                                                                         | [ARCHITECTURE](architecture/ARCHITECTURE.md) §3; [EVENT_DRIVEN_QUEUE_CHECKLIST](EVENT_DRIVEN_QUEUE_CHECKLIST.md) |
| **8-stage pipeline** | Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer. Loader runs these; output → Normalizer → Spine.                              | [ARCHITECTURE](architecture/ARCHITECTURE.md) §3; [HARDENING_AND_WIRING](architecture/HARDENING_AND_WIRING.md)    |
| **Loader**           | Service that runs the 8-stage pipeline; consumes pipeline queue; calls Normalizer. Writes Spine-shaped data only.                                                         | [ARCHITECTURE](architecture/ARCHITECTURE.md) §3; `services/loader/`                                              |
| **Normalizer**       | Consumes pipeline output; sectorizes and writes to Spine. Retry with backoff; DLQ on max retries.                                                                         | [ARCHITECTURE](architecture/ARCHITECTURE.md); `services/normalizer/`                                             |
| **DLQ**              | Dead-letter queue; messages that exceed retry limit (e.g. Normalizer) are sent here for inspection/reprocess. Payload includes tenant_id, correlation_id, error, attempt. | [EVENT_DRIVEN_QUEUE_CHECKLIST](EVENT_DRIVEN_QUEUE_CHECKLIST.md); `services/normalizer/`                          |

---

## 7. Context and knowledge (input to intelligence)

| Term                | Definition                                                                                                            | Where defined                                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Knowledge layer** | Documents, embeddings, summaries. Flow B lands here; Flow C reads. Linked to Spine.                                   | [ARCHITECTURE](architecture/ARCHITECTURE.md) §2; `services/knowledge/`                                                          |
| **Entity 360**      | Unified view: Spine + Knowledge + Signals. The only input THINK reads from. Flow A + Flow B feed it; Flow C does not. | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; [SPINE_END_TO_END_FLOW_DIAGRAM](architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md) |

---

## 8. Cognitive loop (THINK → GOVERN → HITL → ACT → ADJUST)

| Term                | Definition                                                                                                                                                                | Where defined                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **THINK**           | Reasoning engine; consumes Entity 360; produces action proposals (Spine-shaped).                                                                                          | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; `services/think/`                                               |
| **Twin Agent**      | The platform’s single AI agent. Reads Entity 360, goals, metrics; produces insights and action proposals; does not execute without human approval. Product name: AI Twin. | [MASTER_ARCHITECTURE_NARRATIVE](MASTER_ARCHITECTURE_NARRATIVE.md); [FULL_DATA_FLOW_SPEC](FULL_DATA_FLOW_SPEC.md) |
| **GOVERN**          | Approval gate (hard gate). No execution without approval token; policy checks use Spine + proposal.                                                                       | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; `services/govern/`                                              |
| **HITL**            | Human-in-the-loop. Pending / Approved / Rejected queues; user approves or denies proposed actions.                                                                        | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; [HARDENING_AND_WIRING](architecture/HARDENING_AND_WIRING.md)    |
| **ACT**             | Execution engine; runs only when GOVERN allows and HITL has approved. Writes back to Spine/Knowledge.                                                                     | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; `services/act/`                                                 |
| **ADJUST**          | Learns from denials; feedback into extraction/scoring; decision memory.                                                                                                   | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1                                                                  |
| **Evidence Drawer** | UI/surface for evidence snapshot, signals, reasoning chain, and policy state behind a decision; supports Decision Replay.                                                 | [ARCHITECTURE](architecture/ARCHITECTURE.md) §1; cognitive loop                                                  |

---

## 9. Infrastructure and request path

| Term        | Definition                                                                                                                                          | Where defined                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Gateway** | API Gateway; single entry for all requests. JWT + RBAC; routes by path prefix to Workers (BFF, CONNECTOR, PIPELINE, INTELLIGENCE, KNOWLEDGE, etc.). | [ARCHITECTURE](architecture/ARCHITECTURE.md) §4; `services/gateway/`                            |
| **BFF**     | Backend-for-frontend; the workflow service that serves tenant config, dashboard, readiness, projection, initialize, HITL, analytics.                | [ONBOARDING_FLOW](ONBOARDING_FLOW.md) §3; `services/workflow/`                                  |
| **CTX\_\*** | View context (domain) sent in header `x-view-context`. E.g. CTX_SALES, CTX_CS, CTX_EXECUTIVE. Drives which workspace/module and L2 context apply.   | [PRODUCT_ARCHITECTURE_FROM_CODE](architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md); workspace nav |

---

## 10. Execution and strategy

| Term                | Definition                                                                                                                                                                                                                                    | Where defined                                                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **First hardening** | Precise sequence: (1) MuleSoft Account Success, (2) IntegrateWise Business Ops (full platform), (3) Automotive industry expansion, (4) SGA Automobiles, Coimbatore — Business Owners complete. Workspace: from 5 departments (Partial) to 12. | [FIRST_HARDENING_SCOPE](architecture/FIRST_HARDENING_SCOPE.md), [HARDENING_AND_WIRING](architecture/HARDENING_AND_WIRING.md) § First hardening |

---

## HTTP headers (auth and context)

| Header                | Purpose                                                                | Where used                                                                 |
| --------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Authorization**     | Bearer JWT (Supabase PKCE). Required for authenticated API routes.     | Gateway; all Workers                                                       |
| **x-tenant-id**       | Tenant (user/org) isolation. Required.                                 | Gateway; BFF; downstream                                                   |
| **x-view-context**    | Domain/view context (e.g. CTX_SALES). Drives L1 module and L2 context. | Frontend → Gateway → BFF/L2                                                |
| **x-idempotency-key** | Prevents duplicate writes. Recommended for mutations.                  | Gateway CORS; BFF/actions                                                  |
| **x-correlation-id**  | Request trace ID. Propagated for logging and audit.                    | Gateway; Normalizer, Think, Act, Govern; `packages/lib/src/correlation.ts` |
| **x-approval-token**  | Govern gate token. Required for executing approved actions.            | [API_ROUTES](API_ROUTES.md); Govern, Act                                   |

---

## Quick reference by layer

| Layer  | Summary                                                                               |
| ------ | ------------------------------------------------------------------------------------- |
| **L0** | Onboarding, tenant_spine_config, “reality” boundary.                                  |
| **L1** | Workspace (Personal + Work), nav, modules, dashboards, queues; Spine + Depth Matrix.  |
| **L2** | Entity 360, THINK, GOVERN, HITL, ACT, ADJUST.                                         |
| **L3** | Gateway, BFF, connector, loader, normalizer, spine-v2, think, govern, act, knowledge. |

---

_When adding new terms, place them in the section that matches their position in the product flow (Spine → layers → flows → load → pipeline → context → cognitive loop → infrastructure)._
