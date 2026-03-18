# Agent Runs: The Governed Execution Loop (Think → Govern → HITL → Act → Adjust)

> Architecture v3.7 — March 16, 2026

Agent Runs are how IntegrateWise turns data into action. Once the three data flows (A, B, C) have populated the Spine and Knowledge layer, the cognitive loop reads that data, reasons over it, proposes actions, and — only after human approval and policy clearance — executes them. The loop then repeats as the Spine is updated with the results.

**Core principle:** No autonomous execution. Every AI-proposed action must pass through the governed execution loop. The Spine is the single source of truth that agents read from and write back to.

**End-to-end loop reference:** [FULL_DATA_FLOW_SPEC.md §14](FULL_DATA_FLOW_SPEC.md) (full loop sequence, steps 0–10).

---

## 1. What "Agent Runs" Means

An "agent run" is a single pass through the governed execution loop:

```
Entity 360 (read) → Think (reason) → Govern (policy gate) → HITL (human approval)
  → Act (execute) or Adjust (learn from denial) → Spine updated → loop continues
```

Agent runs are not autonomous background jobs. They are triggered events — on-demand from the workspace, on a schedule (cron), or event-driven when new data lands in the Spine. Every run produces auditable artifacts: proposals, evidence, decisions, and execution records.

**What agents operate on:** Agents never operate on raw connector data or unprocessed content. They operate exclusively on the **Entity 360** view — a real-time aggregation of Spine (truth from Flow A + B), Knowledge (content chunks from Flow B), and Signals. This ensures that agent reasoning is always grounded in the single source of truth.

---

## 2. The Execution Loop (Step by Step)

| Step   | Component            | What Happens                                                                                                                                                                                                                                                   | Output                                                                         |
| ------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **0**  | **Trigger**          | Something initiates a Think cycle: user requests insights (on-demand), cron fires (scheduled), new data lands in Spine after pipeline write (event-driven via THINK_QUEUE).                                                                                    | Think invocation                                                               |
| **1**  | **Entity 360**       | Think builds a fused view: Spine domain data + `context_extractions` + `files` (Flow B) + Knowledge chunks + Signals. Optionally includes Knowledge UI (Flow C) when `link_knowledge_ui_to_entity360 = true`. Join key: `(tenant_id, entity_type, entity_id)`. | Read-only entity view                                                          |
| **2**  | **Think**            | Reasoning engine consumes Entity 360 + No-Hallucination Library (grounding) + `decision_memory` (past rejections). Produces `action_proposals` (Spine-shaped), AI insights, and `evidence_refs` (citations to spine signals, context artifacts, AI sessions).  | `action_proposals` persisted to `actions` table with status `pending_approval` |
| **3**  | **Govern**           | Policy engine evaluates each proposal against tenant policies, RBAC, and compliance rules. Checks: action type allowed, user roles sufficient, priority thresholds met, sensitive data policies respected. Logs decision with `correlation_id`.                | Allow / Block decision; audit log entry                                        |
| **4**  | **HITL**             | Human review. Pending actions appear in the approval queue (frontend: `GET /api/v1/cognitive/hitl/queue`). User sees the proposal, evidence (via Evidence Drawer), reasoning chain, and policy state. User clicks Approve or Deny.                             | User decision: `approve` or `deny`                                             |
| **5a** | **Act** (on Approve) | Execution engine runs the approved action. Validates `x-approval-token` (issued at HITL Approve). Executes: connector write-back, pipeline re-ingest, Spine update, or external API call. Writes results back to Spine.                                        | Spine updated; audit trail recorded                                            |
| **5b** | **Adjust** (on Deny) | Learning engine records the denial. Writes to `decision_memory` table: why denied, context, user feedback. This feedback is read by Think in the next cycle to avoid similar proposals.                                                                        | `decision_memory` row; no execution                                            |
| **6**  | **Repeat**           | After Act writes to Spine, the next Think cycle occurs on the next trigger. Think reads the updated Entity 360 and produces new proposals informed by the latest state. The loop continues.                                                                    | Next Think invocation on trigger                                               |

**Evidence and audit** are logged at every step. Every proposal, decision, execution, and denial carries a `correlation_id`, `tenant_id`, `user_id`, and `action_id` for full traceability.

---

## 3. Think — The Reasoning Engine

Think is the cognitive core. It reads data, reasons over it, and produces proposals that humans approve.

**Service:** `services/think/` — Cloudflare Worker (bundled into INTELLIGENCE Worker).

**What Think reads:**

- **Entity 360** — Spine + Knowledge + Signals (built at read time via `fuseSources`; not materialized)
- **No-Hallucination Library** — Static grounding (llm.txt, context.json) + dynamic compounding space (when linked)
- **Decision Memory** — Past rejections from Adjust; informs future proposal scoring
- **Accelerators** — Health Score, Churn Prediction, Revenue Forecast, Pipeline Velocity, NPS Analysis, Data Quality (computed from Spine data, not raw connector API calls)

**What Think produces:**

- **`action_proposals`** — Spine-shaped proposed actions (e.g., "Update deal stage to Negotiation", "Send renewal reminder", "Flag account as at-risk"). Each proposal has: `action_type`, `target_tool`, `entity_type`, `entity_id`, `parameters`, `confidence`, `reasoning`, `requires_approval`.
- **AI Insights** — Proactive suggestions, daily insights, workflow ideas. Surface in the workspace without requiring approval.
- **`evidence_refs`** — References to the data that informed the proposal: spine signals, context artifacts (Flow B), AI sessions (when entity-linked). Displayed in the Evidence Drawer so users can verify reasoning.

**Triggers:**

- **On-demand:** `POST /v1/think/analyze` — workspace requests analysis for a specific entity
- **Scheduled:** Cron-based periodic analysis across entities
- **Event-driven:** THINK_QUEUE consumer — fires when pipeline writes new data to Spine

**Proposal persistence:** Think persists each `action_proposal` as a row in the `actions` table (Supabase) with `status: pending_approval`. This row is what Govern evaluates and HITL displays.

**Routes:**
| Route | Purpose |
| ----- | ------- |
| `GET /v1/signals` | Signals feed (from Spine) |
| `GET /v1/situations` | Discovered situations (brainstorm layer) |
| `POST /v1/think/analyze` | Manual trigger for entity analysis |
| `POST /v1/decide` | Record a decision (governance + act layer) |
| `GET /v1/accelerator/{type}` | Computed intelligence from Spine data |
| `POST /v1/summarize` | Memory Consolidator session summaries |
| `POST /v1/extract-patterns` | Find recurring patterns across memories |

---

## 4. Govern — The Hard Gate

Govern is the policy enforcement layer. No execution happens without passing Govern. It is a hard gate — not advisory.

**Service:** `services/govern/` — Cloudflare Worker (bundled into INTELLIGENCE Worker).

**What Govern does:**

1. **Policy check** — Evaluates the proposal against tenant-scoped policies: action type allowed, role requirements met, priority thresholds, evidence requirements, sensitive data policies.
2. **Approval token** — `x-approval-token` is required when invoking Act. The token is issued at HITL Approve and validated by Govern/Act before execution.
3. **Audit logging** — Every policy check (allow or block) is logged with `correlation_id`, `tenant_id`, `user_id`, `action_type`, `decision`, `reason`.
4. **Auto-approval** — Some low-risk, policy-compliant actions can be auto-approved (e.g., read-only suggestions, draft-only outputs). The policy engine determines this; it is not a bypass.

**Routes:**
| Route | Purpose |
| ----- | ------- |
| `GET /v1/policies` | List tenant policies |
| `GET /v1/policies/:id` | Get a specific policy |
| `POST /v1/policies` | Create a new policy |
| `PUT /v1/policies/:id` | Update a policy |
| `DELETE /v1/policies/:id` | Deactivate (soft delete) a policy |
| `POST /v1/check` | Check if an action can execute (policy evaluation) |
| `POST /v1/approve` | Approve an action (issues approval token) |
| `POST /v1/reject` | Reject an action (records denial) |
| `GET /v1/pending` | List pending actions for a tenant |
| `GET /v1/audit` | Audit log entries (filterable) |
| `GET /v1/audit/summary` | Audit summary statistics |

**Policy schema:**

```
tenant_id, action_type, required_roles[], max_priority,
min_evidence_refs, auto_approve_below_priority, conditions{},
is_active, created_at, updated_at
```

---

## 5. HITL — Human-in-the-Loop

HITL is the human review step. Pending actions live in the `actions` table (Supabase) and/or a Durable Object for real-time state.

**What the user sees:** An approval queue in the workspace UI with:

- Proposal title and description
- Entity context (which account, deal, contact)
- Confidence score and reasoning
- Evidence (via Evidence Drawer — clickable references to source signals, documents, emails)
- Policy state (why Govern allowed this to reach the user)

**User actions:**
| Action | Result |
| ------ | ------ |
| **Approve** | Action proceeds to Act. System issues/attaches `x-approval-token`. Frontend calls `hitlAction(action_id, decision='approve')`. BFF invokes Act with the token. |
| **Deny** | Action goes to Adjust. Frontend calls `hitlAction(action_id, decision='deny', reason)`. No execution occurs. |

**Frontend integration:**

- Queue: `GET /api/v1/cognitive/hitl/queue` (via BFF/Gateway)
- Decision: `POST /api/v1/cognitive/hitl/queue` with `{ action_id, decision, reason }`
- BFF code: `getApprovalQueue`, `handleApproval` in `services/workflow/`

---

## 6. Act — The Execution Engine

Act runs approved actions. It is the only component that writes back to external systems or triggers pipeline re-ingestion.

**Service:** `services/act/` — Cloudflare Worker (bundled into INTELLIGENCE Worker).

**Preconditions (both required):**

1. Govern has allowed the action (policy passed)
2. HITL has approved (valid `x-approval-token` present)

**What Act does:**

- **Connector write-back** — Updates the source system (e.g., update a deal stage in Salesforce, send an email, create a task in Jira) via the connector's write API
- **Pipeline re-ingest** — Triggers the 8-stage pipeline to re-process the updated data so the Spine reflects the change
- **Spine direct update** — For internal updates (e.g., status changes, metadata updates) that don't require external system writes

**Execution paths:**
| Path | Source | How It Works |
| ---- | ------ | ------------ |
| **HITL path** | `actions` table | `action_id` + `approval_token` from the HITL queue. Act loads the action row, validates the token matches, confirms status is `approved`, then executes. |
| **Think path** | `action_proposals` table | `action_proposal_id` from Think. Used for proposals that were auto-approved by policy. |

**After execution:** Act marks the action as `executed` in the `actions` table, logs the execution with `correlation_id`, and the Spine is updated. The next Think trigger reads the updated Entity 360, completing the loop.

**Route:** `POST /execute` — accepts `{ action_id, approval_token, tenant_id }` or `{ action_proposal_id, tenant_id }`.

---

## 7. Adjust — Learning from Denials

Adjust runs when a user denies an action. It does not execute anything — it learns.

**What Adjust records:**

- `decision_memory` row: `tenant_id`, `action_id`, `entity_type`, `entity_id`, `decision: denied`, `reason` (user's feedback), `context` (proposal details), `created_at`
- Audit log entry with `correlation_id`

**How Think uses it:** In the next cycle, Think reads `decision_memory` when building proposals. If a similar proposal was previously denied (same entity type, similar action type, similar context), Think adjusts its scoring — lowering confidence or suppressing the proposal entirely. This creates a learning loop: the system improves its recommendations based on human feedback.

**Rule:** Adjust never modifies the Spine. It only writes to `decision_memory` and audit. The feedback loop is indirect — it influences future Think output, not current data.

---

## 8. Agent Colony — Multi-Agent Orchestration

Beyond the core execution loop, IntegrateWise runs a multi-agent colony for complex tasks that require decomposition.

**Service:** `services/agents/` — Cloudflare Worker with Workflows SDK (bundled into INTELLIGENCE Worker).

**Architecture:**

- **One Orchestrator Agent** — the single entry point. Analyzes the incoming task, produces a plan with assignments to specialized agents.
- **Five Specialized Agents:**

| Agent        | Role                                                      | System Prompt Focus                                         |
| ------------ | --------------------------------------------------------- | ----------------------------------------------------------- |
| **Research** | Gathers information from Knowledge base, APIs, Spine data | Information retrieval, source verification                  |
| **Analyst**  | Analyzes data, identifies patterns, generates insights    | Statistical analysis, trend detection, risk assessment      |
| **Writer**   | Creates content: reports, emails, summaries, proposals    | Clear communication, audience-appropriate tone              |
| **Planner**  | Creates action plans, roadmaps, project schedules         | Task decomposition, dependency mapping, timeline estimation |
| **Executor** | Executes approved actions via connectors/APIs             | Tool execution, error handling, result verification         |

**Colony workflow (Cloudflare Workflows SDK):**

1. Colony run triggered via `POST /api/v1/agents/colony/run` with task objective, context, priority
2. Step 1: Orchestrator analyzes task → produces plan with `assignments[]` (which agent, what subtask, priority, dependencies)
3. Step 2: Specialized agents execute assignments in priority/dependency order
4. Step 3: Results stored in D1 `agent_colony_runs` table
5. Colony output feeds the HITL queue if actions require approval

**Single-agent routes:** `GET /api/v1/agents/{research|analyst|writer|planner|executor}` bypass the orchestrator for direct calls.

**All colony outputs are governed:** If a specialized agent produces an action (Executor plans a write-back, Planner proposes a workflow change), that action enters the Think → Govern → HITL → Act loop. The colony does not execute autonomously.

**Model:** Colony agents use `@cf/meta/llama-3.1-70b-instruct` via Cloudflare Workers AI.

---

## 9. AI Twin — The Digital Twin

The AI Twin is the persistent, context-aware agent that operates within the execution loop and provides proactive intelligence.

**What the Twin does:**

- **Proactive suggestions** — Surfaces "what needs attention" based on Entity 360 + decision_memory + drift events
- **Memory browser** — Retrieves and organizes past decisions, patterns, and learnings
- **Draft actions** — Produces draft summaries and next steps (`twin/act` with `draft_only: true`; no execution)
- **Full actions** — When `draft_only: false`, routes through Govern → HITL → Act

**What the Twin reads:**

- Entity 360 (Spine + Knowledge + Signals)
- No-Hallucination Library (grounding)
- Decision Memory (past rejections and learnings)
- Compounding Space (Knowledge UI, only when `link_knowledge_ui_to_entity360 = true`)

**What the Twin does NOT do:**

- Does not write to Spine or Entity 360 directly
- Does not bypass Govern or HITL
- Does not read triage space (only compounding space when linked)

**Routes:**
| Route | Purpose |
| ----- | ------- |
| `GET /api/v1/cognitive/twin/proactive` | Proactive suggestions and alerts |
| `GET /api/v1/cognitive/twin/memories` | Memory browser (past decisions, patterns) |
| `POST /api/v1/cognitive/twin/act` | Execute or draft an action (`draft_only: true/false`) |

---

## 10. Evidence and Audit Trail

Every step of an agent run produces auditable artifacts. This is not optional — it is a core architectural requirement.

**Evidence chain:**
| Artifact | Created At | Purpose |
| -------- | ---------- | ------- |
| `evidence_refs` | Think (fusion) | Links proposals to source data: spine signals, context artifacts (Flow B docs/emails), AI sessions (when entity-linked). Persisted and shown in Evidence Drawer. |
| Policy decision | Govern (check) | Record of which policies were evaluated, what the result was, and why. Includes `correlation_id`. |
| HITL decision | HITL (user action) | `approved` or `denied` with user reason, timestamp, `user_id`, `action_id`. |
| Execution record | Act (execute) | What was executed, result, Spine rows affected, external system response. |
| Decision memory | Adjust (on deny) | Why the user denied, context, feedback for future Think cycles. |
| Audit log | All steps | Unified log: `correlation_id`, `tenant_id`, `user_id`, `action_id`, `decision`, `action_type`, `timestamp`. |

**Evidence Drawer (UI):** Shows the complete evidence snapshot behind any decision — signals, reasoning chain, source documents, policy state. Supports "Decision Replay" for compliance review.

---

## 11. Triggers and Scheduling

Agent runs are not always-on background processes. They fire in response to specific triggers.

| Trigger Type     | When It Fires                                | Example                                                                                |
| ---------------- | -------------------------------------------- | -------------------------------------------------------------------------------------- |
| **On-demand**    | User requests analysis from workspace UI     | User clicks "Analyze" on an account detail page → `POST /v1/think/analyze`             |
| **Event-driven** | New data lands in Spine after pipeline write | Normalizer sectorize completes → emits to THINK_QUEUE → Think consumer fires           |
| **Scheduled**    | Cron job at configured interval              | Daily analysis cron → Think runs for all entities with new data since last run         |
| **Colony**       | User or system triggers a complex task       | User submits "Research competitor landscape" → Colony run → Orchestrator + specialists |
| **Twin**         | User opens proactive suggestions panel       | Frontend calls `GET /api/v1/cognitive/twin/proactive` → Twin reads Entity 360          |

**There is no separate "REPEAT" trigger.** After Act updates the Spine, the next Think run occurs on the next applicable trigger (on-demand, cron, or event). The loop is continuous but not unbounded — it advances one cycle per trigger.

---

## 12. How Agent Runs Interact with the Three Flows

| Flow                                | Relationship to Agent Runs                                                                                                                                                                                                                                                         |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Flow A (Structured Truth)**       | Flow A populates the Spine with structured records. Agent runs read this data via Entity 360. Act can write back to source systems (connector write-back) which triggers Flow A pipeline re-ingest → Spine updated.                                                                |
| **Flow B (Unstructured Context)**   | Flow B enriches the Spine with `context_extractions`, `files`, and Knowledge chunks. Agent runs read this context via Entity 360 (Spine refs) and Knowledge (searchable chunks). Think cites Flow B artifacts as `evidence_refs`.                                                  |
| **Flow C (AI Chat + Knowledge UI)** | Flow C content lives in the Compounding Space (separate from Spine). Agent runs read it only when `link_knowledge_ui_to_entity360 = true`. Flow C never writes to Spine directly; approved actions from Flow C sessions enter the execution loop and route through Act → pipeline. |

**Data flow summary:**

```
Flow A (structured) ──┐
Flow B (unstructured) ─┤──→ Spine + Knowledge ──→ Entity 360 ──→ Think
Flow C (AI chat) ──────┘    (optional read)
                                                        │
                                    action_proposals ←───┘
                                            │
                                        Govern (policy gate)
                                            │
                                        HITL (human approval)
                                           / \
                                    Approve   Deny
                                       │        │
                                     Act      Adjust
                                       │        │
                              Spine updated   decision_memory
                                       │        │
                               next trigger   next Think reads it
                                       └──→ loop continues
```

---

## 13. Service Bindings and Deployment

All agent run services are bundled into the **INTELLIGENCE** consolidated Worker in production. They communicate via Cloudflare Service Bindings, not HTTP over the internet.

| Service         | Code Location      | Bundled Into | Service Bindings                                      |
| --------------- | ------------------ | ------------ | ----------------------------------------------------- |
| Think           | `services/think/`  | INTELLIGENCE | KNOWLEDGE, GOVERN, ACT, WORKFLOW                      |
| Govern          | `services/govern/` | INTELLIGENCE | (standalone policy engine)                            |
| Act             | `services/act/`    | INTELLIGENCE | GOVERN, THINK, STORE, CONNECTOR, PIPELINE             |
| Agents (Colony) | `services/agents/` | INTELLIGENCE | THINK, GOVERN, KNOWLEDGE, AI, AGENT_COLONY (Workflow) |

**Gateway routing:**
| Route Pattern | Destination |
| ------------- | ----------- |
| `/api/v1/intelligence/*` | INTELLIGENCE Worker (Think + Govern + Act + Agents) |
| `/api/v1/cognitive/*` | Split across INTELLIGENCE and BFF |
| `/api/v1/agents/*` | INTELLIGENCE Worker (Agent Colony) |

---

## 14. Summary

Agent runs are the governed mechanism by which IntegrateWise turns unified data into approved actions. The execution loop — Think → Govern → HITL → Act → Adjust → Repeat — ensures that AI reasoning is always grounded in Spine truth, constrained by tenant policies, approved by humans, and fully auditable.

The system is designed so that intelligence compounds over time: each denial teaches Think to make better proposals; each execution updates the Spine with fresh data that the next cycle reasons over; each cycle adds to the evidence chain and audit log that builds organizational trust in the platform.

No agent runs autonomously. No action executes without approval. No proposal exists without evidence. This is the governed execution loop.
