# User Journey ≠ System Journey — Canonical Blueprint

> **Status:** Canonical architecture doctrine
> **Date:** June 10, 2026
> **Supersedes:** journey sections scattered across README.md, USER_FLOW_AND_VIEWS.md, FRONTEND_LAYER_MAP.md (those remain valid as detail maps; this doc is the separation doctrine)

---

## 0. The Doctrine

```text
USER ENTRY  ≠  SYSTEM ENTRY
```

These are two completely different journeys and must never be mixed:

- **User Journey (Frontend Path):** the user never sees loaders, normalizers, queues, MCP routing, or Spine internals. They see surfaces, briefs, and approvals.
- **System Journey (Backend Path):** data and AI traffic enters through connectors, webhooks, APIs, and MCP — never through the UI.

This separation IS the architecture. Schema is backend IP. The frontend consumes
organic projections only.

### Implementation Status Legend

| Tag        | Meaning                                              |
| ---------- | ---------------------------------------------------- |
| ✅ SHIPPED | Exists in code today (file references given)         |
| 🟡 PARTIAL | Foundation exists; dedicated surface/service pending |
| 🎯 TARGET  | Blueprint decision; not yet in code                  |

---

## 1. Final Layer Stack

```text
L0    Onboarding                 ✅ apps/web/src/components/activation/onboarding/
                                    (Onboarding & Spine hydration: identity, workspace, sources → Spine.
                                     Includes the "Building your Spine…" loader as an onboarding sub-step.)
L0.5  Always-On Operating Layer  🟡 services/iw-agent-runtime (crons/DO alarms) + services/workflow (crons/queues)
                                    (System health, jobs, routing, policies, guardrails, continuity.
                                     No UI — outputs surface in L1/L2. Docs: docs/internal/status/L05_*.md)
L1    User Workbench             ✅ apps/web/src/components/l1/workspace/workspace-shell-new.tsx
                                    (Personal + Work role-scoped projections)
L2    Intelligence Overlay       ✅ apps/web/src/components/l2/cognitive/ (⌘J Awareness Drawer)
L3    Twin Workbench             🟡 NATIVE chat surface on the runtime (twin-workbench.tsx +
                                    hooks/use-twin-chat.ts → POST /api/v1/cognitive/twin/:userId/chat SSE).
                                    NO OpenWebUI, NO Agent Zero. Pending: reroute "Open Twin" entry points
                                    (openTwinWorkbench/OWUI) in UnifiedShell, L2 drawer/insights, accounts,
                                    workspace-shell to the native surface; voice + proposals-in-context.
L4    Knowledge Workbench        🟡 Connected Knowledge Ecosystem (projection only; truth stays in Spine)
L5    Operations Workbench       🟡 workbench panels exist; dedicated ops surface pending
L6    Execution / Handoff Workbench  🟡 services/act shipped; dedicated execution/handoff UI pending
L7  Governance Workbench    🟡 GovernancePanel + services/govern shipped; dedicated surface pending
```

Underneath all of them (Cloudflare-only — DECISION 22):

```text
Continuity Bridge   🟡 services/continuity (session memory + triage + MCP binding) — the product engine
        ↓
Spine               ✅ Cloudflare D1 (integratewise-spine-cache) + spine_schema_registry  [Supabase retired]
        ↓
Memory              ✅ services/knowledge + continuity (org/conversational/personal) → D1/KV/AI Search/Vectorize
        ↓
Intelligence        ✅ services/intelligence (signals, twin, insights, fusion) [think/act/govern consolidated]
        ↓
Governance          ✅ services/intelligence (govern) (policies, proposals, audit — HARD GATE)
```

---

## 2. USER JOURNEY (Frontend Path)

The user sees only:

```text
Landing → Auth → Onboarding → Workspace → Twin → Memory → Operations → Governance
```

### Journey A — New User

| Step                              | Surface                                                               | What the user sees                                                                                         | What it creates                                                             | Status                                       |
| --------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------- |
| L0 Landing                        | `integratewise.ai` (external marketing repo)                          | "One Connected Workspace" — Start Trial / Book Demo / Login                                                | signup intent                                                               | ✅                                           |
| L0.1 Auth                         | `/login`, `/signup` — CF Access SSO (Google/GitHub) or email+password | login form / SSO redirect                                                                                  | Tenant + User + Workspace (D1 atomic batch, `services/gateway/src/auth.ts`) | ✅                                           |
| L0.2 Profile                      | OnboardingFlow steps 1–2                                              | Role, Department, Industry, Personal View                                                                  | default workspace, default signals, default Twin context                    | ✅                                           |
| L0.3 Connector Projection         | OnboardingFlow step 4                                                 | Connect Apps / Connect AI / Connect Both — catalog grouped by type (Nango managed, Native MCP, Custom API) | connector selection                                                         | ✅ catalog · 🟡 grouping by auth-type        |
| L0.4 Auth Flow                    | Nango Connect modal / API key prompt / MCP config                     | OAuth or key entry                                                                                         | encrypted tokens, integration registered                                    | ✅ Nango (`api-client.ts → nangoSession`)    |
| L0.5 Loader (onboarding sub-step) | `AILoader.tsx` / `LoaderPhase1`                                       | **"Building your Spine..."** — never "queue/normalizer/entity resolver"                                    | creamy load → normalize → entity resolution → Spine                         | ✅                                           |
| L0.6 First Brief                  | `/personal/hub-today` morning context                                 | "Good morning. We found: 3 customers requiring attention. 2 approvals pending. 1 renewal at risk."         | pre-filled workspace, never empty                                           | ✅ `GET /api/v1/projections/morning-context` |

### Journey B — Returning User

System already knows: Role · Department · Industry · Workspace · Memory · Spine.

```text
Login
  ↓  CF Access validates edge token (Cf-Access-Jwt-Assertion)
  ↓  Gateway bridges to profile (D1 tenant_users; Supabase Fortress for full profile)
Workspace Shell (instant)
  ↓  PROGRESSIVE HYDRATION — never everything at once
Signals  →  Twin context  →  Memory
```

**Hydration order (HydrationFabric, `apps/web/src/components/core/hydration/`):**
left pane + main dashboard load instantly from cached projection; signals strip,
twin context, and memory panes hydrate progressively behind them.

### Daily User Flow — Intent → Surface

| User intent  | Surface                                                                                  | Layer | Backend wire                                                         | Status |
| ------------ | ---------------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------------- | ------ |
| **Work**     | Login → Workspace                                                                        | L1    | `/api/v1/projections/*`, `/api/v1/workspace/*`                       | ✅     |
| **Notice**   | Awareness Drawer (⌘J): signals, insights, risk, predictions, evidence                    | L2    | `/api/v1/intelligence/signals`                                       | ✅     |
| **Think**    | Open Twin → OWUI + Agent Zero + Voice + Continuity Bridge                                | L3    | `twin.integratewise.ai` + MCP                                        | ✅     |
| **Remember** | Memory Hub: personal memory, org memory, Book of Projects, doctrine, decisions, research | L4    | `/api/v1/knowledge/memories`                                         | 🟡     |
| **Execute**  | Operations Workbench → Execution Workbench                                               | L5→L6 | `/api/v1/cognitive/act/execute` (approval-token gated)               | 🟡     |
| **Govern**   | Governance Workbench: approvals, proposals, promotions, evidence, audit trail            | L7    | `/api/v1/projections/governance/board`, `/api/v1/cognitive/govern/*` | 🟡     |

---

## 3. Returning User Connection Flow — Connecting a New LLM/Connector (e.g., Perplexity)

### A. Frontend Route & UI State

- **Path:** `/login` → `/workspace` → `/workspace/connectors`
- **User action:** returning user authenticates via Cloudflare Access, lands in the
  Workspace Shell (L1), opens Connectors, clicks **"Connect Perplexity"**.
- **UI experience:** left pane + dashboard load instantly; connector catalog
  hydrates progressively, grouped by connection type:
  **Nango Managed · Native MCP · Custom API Wrapper**.

### B. Backend Systems Path & Inter-Layer Wiring

```text
1. AUTH & ROUTING                                                        ✅
   CF Worker (Gateway) intercepts → validates edge token
   (Cf-Access-Jwt-Assertion via JWKS, or Bearer RS256 JWT)
   → secure bridge → profile/role/department/industry from
   Supabase Fortress (+ D1 tenant_users fast path)

2. CONNECTOR PROJECTION                                                  ✅
   Gateway → CONNECTOR worker → catalog ranked by domain
   D1 read: tenant's current spine hydration config
   → project available connection methods to the UI

3. AUTHENTICATION HANDSHAKE                                              ✅ Nango · 🟡 MCP-direct
   IF Nango:   POST /api/v1/connector/nango/session → short-lived
               session token → Nango Connect UI → Nango stores
               credentials → integration token lands in CF system
   IF MCP/API: MCP client connection initialized through the CF
               Worker stack; API keys / target endpoint verified

4. SPINE HYDRATION                                                       ✅
   New Perplexity connection wired into the Unified Spine as a
   valid execution tool node → signal emitted → active execution
   graph updated → creamy sync begins
```

---

## 4. SYSTEM JOURNEY (Backend Path)

The user never sees this.

**System entry points:** Connector · Webhook · API · MCP

| Stage | Name              | What happens                                                                                                                                      | Code today                                                                                                 | Status |
| ----- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------ |
| S1    | Connectivity      | Nango, OAuth, API wrappers, MCP connectors                                                                                                        | `services/connector`, `services/mcp-connector`, Gateway `/webhooks/:provider` (HMAC-verified per provider) | ✅     |
| S2    | Loader            | **Creamy Load** (first high-value records) · **Delta Load** (incremental) · **Synchronous Load** (on-demand)                                      | `services/loader` + Queues                                                                                 | ✅     |
| S3    | Normalizer        | Everything passes here. No exceptions. Source data → canonical entity (8-stage: analyze→classify→filter→refine→extract→validate→sanity→sectorize) | `services/pipeline`, `services/normalizer`                                                                 | ✅     |
| S4    | Entity Resolution | HubSpot Contact + Salesforce Contact + Google Contact → **Person**                                                                                | pipeline identity stage (`/api/v1/identity` → PIPELINE)                                                    | ✅     |
| S5    | Spine Write       | Operational truth stored; writes restricted to resolved tenant schema; observations grow `spine_schema_registry`                                  | Supabase via pipeline db-proxy only                                                                        | ✅     |
| S6    | Intelligence      | Signals, scores, predictions, insights                                                                                                            | `services/think` (+ fusion, twin-triggers, semantic-lookup)                                                | ✅     |
| S7    | Memory            | Conversational memory, candidate memory, org memory                                                                                               | `services/continuity` (session events, checkpoints, triage promote) + `services/knowledge`                 | ✅     |
| S8    | Governance        | Proposal → Review → Approval → Promotion                                                                                                          | `services/govern` (policies, proposal.ts, audit.ts) — HARD GATE: no `x-approval-token` = no execution      | ✅     |
| S9    | Continuity Bridge | Exposes Memory, Entities, Signals, Decisions, Briefings through MCP                                                                               | `services/continuity` + MCP tool server (18 tools: memory._, spine._, book._, kb._)                        | 🟡     |
| S10   | Twin Runtime      | Consumes Memory + Truth + Signals + Governance for reasoning                                                                                      | OWUI + Agent Zero (`twin.integratewise.ai`), inlet filter reads L1→L3 handoff                              | ✅     |
| S11   | Execution         | Agent Zero, workflows, operators (Cloudflare Workflows/Queues)                                                                                    | `services/act` + `services/workflow` (CF Workers/Queues) + playbook hand-off to local agent                | ✅     |
| S12   | Writeback         | Results return to the Spine — closing the loop; audit_log + decision_memory updated; system learns                                                | act → pipeline db-proxy → Spine                                                                            | ✅     |

---

## 5. High-Scale Data Flows & Cross-Ecosystem Pulls

### Scenario A — One User, 100 Systems, Connected to Claude via the Spine

```text
[Claude (User-Fronted)]
       │
       ▼ (MCP Protocol / JSON-RPC)
[Unified Spine Layer] ──(Parallel Streaming)──► [Cloudflare Durable Objects]  🎯
                                                       │
                     ┌─────────────────────────────────┼────────────────────────────────┐
                     ▼                                 ▼                                ▼
         [Nango Dev Connectors]             [Native MCP Servers]             [Custom API Wrappers]
             (Systems 1–40)                    (Systems 41–80)                  (Systems 81–100)
```

**Mechanics:**

1. Claude links to the Spine — it never navigates 100 siloed APIs. The Spine is a
   high-density aggregation layer exposing **one unified cognitive interface** via MCP.
2. Claude issues a broad, context-heavy request → hits the Spine.
3. Concurrent state across all 100 connections is managed in
   **Cloudflare Durable Objects** 🎯 _(today: KV + Queues; DOs are the target for
   per-tenant fan-out state and long-lived session coordination)_.
4. The Spine fans out **parallel async queries** to Nango APIs, native MCP
   endpoints, and custom wrappers.
5. Payloads return through the **AI Loader & Creamy Layer Normalizer** — schemas
   instantly normalized into standard structures. ✅
6. Filtered, compact context is fed into Claude's prompt window **without
   exceeding token limits or hitting rate-limit bottlenecks**.

### Scenario B — ChatGPT Requests Data from an Unconnected App

```text
1. INTERCEPT & MAP        Execution Workbench (L6) — Spine scans its registered
                          node directory → detects missing integration
2. ASSESS                 Intelligence Overlay (L2) — missing data is a critical
                          dependency for the current task
3. GOVERN                 Governance Workbench (L7) — instead of breaking the run,
                          PAUSE execution + emit HITL signal
4. DYNAMIC UI PROMPT      Inline alert in the Workspace Shell:
                          "ChatGPT requires access to [App Name].
                           Click here to authorize via Nango/MCP."
                          → user authorizes → execution resumes seamlessly
```

Status: 🟡 — Govern pause/HITL shipped (`services/govern`); the _missing-node
detect → inline connect prompt → auto-resume_ loop is the target wiring.

---

## 6. Organizational Execution, Governance & Cognition (L4–L7)

### L4 — Memory Hub (View Organizational Memory & Data)

- **Frontend:** Memory Hub Dashboard — visual vectors, semantic search bars,
  timeline logs, evidence-linked data trees. 🟡 (today: `knowledge-hub-view.tsx`)
- **Backend path:**
  - Queries hit CF Workers → **Cloudflare Vectorize** 🎯 _(today: Supabase
    pgVector)_ or search indexes for semantic surfacing
  - Core org metrics from **Supabase Fortress**; hot transaction caches from D1/R2 ✅
  - Results run through **Intelligence Overlay (L2)** to append active signals,
    operational overlays, and historical evidence links onto the UI ✅

### L5 + L6 — Operations & Execution Workbenches (Execute on Connected Environment)

- **Frontend:** Twin Workbench (L3) action panel + long-running execution
  terminal that supports multitasking without dropping session state. 🟡
- **Backend path:**
  - User triggers e.g. _"Run workflow across Perplexity and Claude"_
  - **L5 Operations** maps execution sequences and tracks performance metrics 🟡
  - **L6 Execution** dispatches the tool calls (`services/act`), monitors tool
    response delays, and sets automatic **24-hour reminder boundaries** for tasks
    needing material real-world processing time — rather than fast-failing 🎯
  - Long-running sessions managed in Durable Objects 🎯 _(today: continuity
    session containers in Supabase + D1 cache)_

### L7 — Governance Workbench (Govern the Connected Environment)

- **Frontend:** Approval queues + permission toggles inside the Workspace Shell ✅
  (GovernancePanel primitive; dedicated workbench surface 🟡)
- **Backend path:**
  - High-risk execution signals caught by **Govern guardrails** ✅
  - Orchestration agent **structurally blocked** until HITL approval signature
    verified (`x-approval-token` — no token, no execution) ✅
  - On handoff pickup, the Reception Agent reads complete system logs and state
    memories (Durable Objects 🎯 / continuity sessions ✅) before executing the
    approved process

### L2 — Intelligence Overlay (Think Over the Connected Environment)

- **Frontend:** contextual insight cards, trend highlights, anomaly alerts
  floating over core workspace views ✅ (⌘J drawer, live-signals-strip,
  ai-insight-popup)
- **Backend path:**
  - Background workers (Cloudflare AI SDK 🎯 / `services/think` ✅) read
    cross-system streams passing through the Spine
  - Extract meta-insights, link distinct events via **evidence linking**, project
    signals over the operational layout **without altering raw data structures** ✅

---

## 7. End-to-End Unified Flow Matrix

| Phase / Action                | Frontend Path (UI & Navigation)                                                                                         | Backend Path (Systems & Storage)                                                                                                   | Core Layers Wired                            |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| **User Returns & Logs In**    | Lands on `/login`, authenticates, redirects to `/workspace`. Progressive hydration of left pane based on role/industry. | CF Access checks token → bridge to Supabase for profile, role, industry spine config (D1 fast path).                               | L1 (Workspace Shell)                         |
| **Connect Perplexity**        | "Connect" in `/workspace/connectors`. Nango modal or native key/MCP prompt.                                             | Worker auth handshake → registers credentials → hydrates new node into the Unified Spine.                                          | L1 → Unified Spine                           |
| **Analyze Multi-System Data** | `/workspace/memory` — unified semantic search, cross-platform timelines.                                                | Vectorize/pgVector semantic match → cold relational data from Supabase, hot caches from D1/R2.                                     | L4 (Memory Hub) → L2 (Intelligence Overlay)  |
| **Execute Cross-App Task**    | Long-running task terminal inside the workspace.                                                                        | L5 plans steps → L6 dispatches via Spine to Nango/MCP nodes. Long-running sessions in Durable Objects 🎯 / continuity sessions ✅. | L3 (Twin) → L5 (Operations) → L6 (Execution) |
| **Approve Guarded Action**    | Explicit verification modal blocking the agent's step.                                                                  | L7 intercepts → halts execution loop → waits for secure user sign-off via UI (`x-approval-token`).                                 | L7 (Governance Workbench)                    |

---

## 8. USER FLOW ↔ SYSTEM FLOW MAP

```text
USER                           SYSTEM

Login          ↔      Identity/Auth          (Gateway: CF Access / JWT / D1)
Connect App    ↔      Connector + OAuth      (S1: Nango / MCP / wrappers)
Build Spine    ↔      Loader + Normalizer    (S2–S5: creamy → canonical → Spine)
Workspace      ↔      Spine Read             (projections + BFF organic views)
Signals        ↔      Intelligence Engine    (S6: think/signals/predictions)
Twin           ↔      Continuity Bridge+MCP  (S9–S10: memory/truth via MCP)
Memory         ↔      Memory Engine          (S7: continuity + knowledge)
Governance     ↔      Governance Engine      (S8: proposal→approval→promotion)
Execute        ↔      Execution Layer        (S11: act / Agent Zero / CF Workflows)
Results        ↔      Writeback → Spine      (S12: closes the loop, learns)
```

---

## 9. Build-Out Gaps (TARGET items, prioritized)

1. **Durable Objects for fan-out + long-running session state** — replace KV-only
   concurrency for 100-system parallel pulls and execution terminals.
2. **Missing-node HITL connect loop (Scenario B)** — detect unregistered tool in
   L6 → govern pause → inline Nango/MCP authorize prompt → auto-resume.
3. **Dedicated L4–L7 workbench shells** — promote knowledge-hub-view, ops panels,
   act surfaces, and GovernancePanel into first-class routed workbenches.
4. **Cloudflare Vectorize evaluation** — edge semantic index alongside (not
   replacing) Supabase pgVector SSOT.
5. **24-hour reminder boundaries in L6** — scheduled Worker (cron) tracking
   slow-material tasks instead of fast-failing.
6. **Connector catalog grouping by auth type** — surface Nango Managed / Native
   MCP / Custom API grouping in the L0.3 and `/workspace/connectors` projections.

---

_One app. Two journeys. Eight layers (L0–L7) over an always-on operating core (L0.5).
One Spine. The user sees surfaces; the system sees stages. They meet only at the
Gateway and the approval gate._
