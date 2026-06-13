# IntegrateWise — Canonical Product Architecture

> **Status:** Canonical architecture doctrine (front-door index)
> **Date:** June 12, 2026
> **Authority:** Nirmal (Founder)
> **This is the single entry point.** It points to the deeper canonical docs; it does not duplicate them.
> When a doc contradicts this file or its referenced canon, the canon wins. When in doubt — halt, ask Nirmal.

---

## 0. What the product is

**IntegrateWise is the IW Continuity Bridge** (DECISION 23): the shared, normalized, governed
memory/context across every AI, tool, and session — built on the Spine.

```text
The Engine that drives it  +  the Memory that accumulates  +  the layered Views we project.
```

It is **not** an OS, **not** a platform, **not** a tool. "Knowledge Workspace" is an acceptable
plain-language descriptor; the product name is **Continuity Bridge**.

---

## 1. The three things, in one picture

```text
                 ┌─────────────────────────────────────────────┐
   SURFACES      │  apps/web (L0–L7)   ·   CF-native Twin (L3)   │   ← the Views we project
                 └───────────────────────┬─────────────────────┘
                                         │ Gateway (auth, tenant, rate limit)  + approval gate
                 ┌───────────────────────┴─────────────────────┐
   THE ENGINE    │  Loader → Normalizer → Spine → Intelligence  │   ← the Engine that drives it
                 │  → Governance (HARD GATE) → Act → writeback   │
                 └───────────────────────┬─────────────────────┘
                 ┌───────────────────────┴─────────────────────┐
   THE MEMORY    │  Spine (D1 partitions) + conversational/org/ │   ← the Memory that accumulates
                 │  personal memory + Continuity Bridge          │
                 └─────────────────────────────────────────────┘
                       all on Cloudflare (DECISION 22)
```

Detailed models:

- **Data / Spine:** `docs/architecture/SPINE_MODEL.md`
- **Layers (user) & Stages (system):** `docs/architecture/USER_SYSTEM_JOURNEY_BLUEPRINT.md`
- **Locked decisions 18–23:** `AGENTS.md`

---

## 2. Two journeys, one Spine

```text
One app. Two journeys. Eight layers. One Spine.
The user sees surfaces; the system sees stages. They meet only at the Gateway and the approval gate.
```

- **User journey (frontend):** L0 Onboarding · L0.5 Always-On Operating Layer · L1 User Workbench ·
  L2 Intelligence Overlay · L3 Twin Workbench · L4 Knowledge Workbench · L5 Operations Workbench ·
  L6 Execution/Handoff Workbench · L7 Governance Workbench.
- **System journey (backend, never user-visible):** S1 Connectivity · S2 Loader · S3 Normalizer ·
  S4 Entity Resolution · S5 Spine Write · S6 Intelligence · S7 Memory · S8 Governance (HARD GATE) ·
  S9 Continuity Bridge · S10 Twin Runtime · S11 Execution · S12 Writeback.

Full detail + implementation status: the journey blueprint.

---

## 3. Runtime — 100% Cloudflare (DECISION 22)

The product stores state in Cloudflare only (D1/KV/R2/Vectorize/AI Search/Durable Objects). No
Supabase, no second store, no CouchDB, no n8n, no OpenWebUI, no VPS in the product. Hostinger/VPS is
permitted ONLY for IntegrateWise's own ops (Customer Zero), never the product.

### Service inventory (v3.6 consolidated + v3.7 runtime)

| Service                                                                    | Role                                                                               |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `services/pipeline`                                                        | Spine Writer — writes the Cloudflare Spine (S3–S5)                                 |
| `services/connector`                                                       | Intake & Storage (Loader + MCP-Connector + Store)                                  |
| `services/intelligence`                                                    | The Mind — Think + Act + Govern + agents (sandboxed from raw DB)                   |
| `services/iw-agent-runtime`                                                | CF-native Twin runtime — `TwinAgent` + `TenantBrainDO` (Agents SDK)                |
| `services/knowledge`                                                       | KB ingestion, org memory, knowledge search & publication                           |
| `services/gateway`                                                         | API gateway, credential auth, tenant resolution, D1-direct projections, rate limit |
| `services/continuity`                                                      | Session continuity memory (conversational/org/personal)                            |
| `services/connector-sync`                                                  | Delta background pollers                                                           |
| `services/webhook-ingress`                                                 | Webhook intake membrane (Nango/Stripe)                                             |
| `services/folder-watcher`                                                  | Durable-Object filesystem event monitor                                            |
| `services/workflow`                                                        | Workflow orchestration (CF Workflows/Queues — NOT n8n)                             |
| `services/billing` · `services/tenants` · `services/l2` · `services/admin` | billing, RBAC, Entity360 overlay, admin                                            |

Authoritative inventory + bindings + live URLs: `AGENTS.md` and `docs/operations/CF_WIRE_STATUS.md`.
Deprecated services (merged): normalizer, spine-v2, think, govern, act, agents, loader,
mcp-connector, store — see `AGENTS.md`.

### Inference & boundaries

- Model choice is abstracted: capability-contract → ai-gateway → `INTELLIGENCE` binding, Workers AI
  fallback. The Twin (and any provider — OpenRouter, Google, Vercel AI SDK, Claude/GPT) is a model
  behind the contract, not the product. (`services/iw-agent-runtime/src/capability-contract.ts`)
- **Execution Boundary:** IntegrateWise does not run customers' workflows on our servers. The Twin
  analyzes context and hands off a functional PLAYBOOK (JSON); the customer's local agent executes it.
- **Twin is READ-ONLY to the Spine.** Memory writes go via the continuity pipeline only.

---

## 4. Surfaces vs the product

Other tools (Claude, ChatGPT, Cursor, Perplexity, etc.) integrate via MCP / AI-provider / Nango /
API and may act as **surfaces onto the Spine** — they are not the product runtime. The product
surface is `apps/web` + the CF-native Twin. Connector infrastructure runs on **Nango**.

MCP is a first-class surface: any MCP-compatible client connects via OAuth 2.0 at
`mcp.integratewise.ai` (18 tools: `kb.* memory.* spine.* signal.* proposal.* search.*`).

---

## 5. The moat (why this is defensible)

```text
N tools × M tools  →  N + M.  Each tool speaks to the Spine once; normalization is paid once.
```

The individual pieces (ETL, MDM, entity resolution, RAG) are proven and not unique on their own.
The **synthesis** is the moat: AI Loader + MuleSoft-style trait/resource-type resolution + Spine +
ADK/Agents-SDK + MCP, unified into one normalized, governed continuity substrate with a hard
governance gate and cross-session/cross-tool memory. See `SPINE_MODEL.md` §7.

---

## 6. Canon index

| Topic                                | Canonical doc                                        |
| ------------------------------------ | ---------------------------------------------------- |
| Product front door (this)            | `docs/architecture/PRODUCT_ARCHITECTURE.md`          |
| Spine data model                     | `docs/architecture/SPINE_MODEL.md`                   |
| Projection model (views from Spine)  | `docs/architecture/PROJECTION_MODEL.md`              |
| Onboarding flow (L0 → Spine Context) | `docs/architecture/ONBOARDING_FLOW.md`               |
| Layers & stages                      | `docs/architecture/USER_SYSTEM_JOURNEY_BLUEPRINT.md` |
| Locked decisions, services, bindings | `AGENTS.md`                                          |
| Code-derived guide                   | `CLAUDE.md`                                          |
| De-Supabase migration tracker        | `docs/migrations/DE_SUPABASE_MIGRATION.md`           |
| Live CF wiring                       | `docs/operations/CF_WIRE_STATUS.md`                  |

---

_This file is the canonical front door. It is pointer-based by design: update the pointers, never
fork the content. The actual architecture lives in code + these few authoritative assets — not in
session history._
