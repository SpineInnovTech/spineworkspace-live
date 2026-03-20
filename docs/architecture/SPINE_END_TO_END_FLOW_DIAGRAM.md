# Spine-Based End-to-End Flow — Landing to Every Feature

> Single reference for **inputs feeding truth**, **Python Intelligence** placement, and the **cognitive loop**.  
> **Canonical architecture:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) | **Layers:** [ARCHITECTURE.md](ARCHITECTURE.md) | **Wiring:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)

---

## Canonical diagram: inputs → truth → cognitive loop

### INPUTS (feeding Truth)

```
Flow A  →  TRUTH (Spine)
Flow B  →  CONTEXT  →  Spine linking  →  Truth
Flow C  →  KNOWLEDGE UI only  (never Truth, never Entity 360)
```

### Python Intelligence (before Entity 360)

```
                    ↓
         ┌──────────────────────┐
         │  PYTHON INTELLIGENCE  │  ← `apps/dev-portal` optional ops surface
         │  Normalizer calls     │     Normalizer sends Spine-shaped payload
         │  /analyze endpoint    │     → recommendations flow into pipeline
         └──────────┬────────────┘     (this runs BEFORE Entity 360 — in the
                    ↓                  normalization step, not in the loop itself)
                    ↓
```

Python Intelligence runs in the **normalization step**, not in the cognitive loop. Normalizer sends a Spine-shaped payload to the `/analyze` endpoint; recommendations flow into the pipeline and thus into Spine/Govern/Act — but **before** Entity 360 is built.

**Wiring:** Python libraries are wired **only** in the **Normalizer**, **engine services** (Think, Act, Intelligence), and **sometimes workflows** (e.g. n8n, MCP `analyze_with_python`). No other callers; Python is not a standalone product surface. Full wiring rule and env: [INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md](INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md) §3.

### COGNITIVE LOOP

```
1. Spine (Truth) + Context + Knowledge UI
              ↓
2. ENTITY 360   ← read-only; Flow A + B only; never writes
              ↓
3. NO-HALLUCINATION LIBRARY   ← AI reads for grounding during Think
   (llm.txt, ai-context.json, .well-known — Spine meta, read-only)
              ↓
4. THINK ENGINE   ← AI Insights + action_proposals + Python recommendations
              ↓
5. GOVERNANCE   ← hard gate (policy, audit log, correlation_id) — BEFORE HITL
              ↓
6. HITL   ← human review
      ↙              ↘
7. ACT                ADJUST
   (Cognitive Twin     (decision_memory,
   + connected tools   rejection_feedback
   via integrations)   → signals back to Think)
      ↓
8. Pipeline re-ingest  →  Spine updated  →  REPEAT
```

### AVAILABLE THROUGHOUT

- **Evidence / Audit** — logged at every step (not a single loop step).
- **Knowledge UI** — AI session persistence (Flow C), read by Think.

---

## Truth boundary rule

**Flows A and B directly update the Spine. Flow C does not directly create Spine truth rows.**

| Flow       | Feeds                           | Role                                                                                             |
| ---------- | ------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Flow A** | Spine (Truth)                   | Structured truth                                                                                 |
| **Flow B** | Context → Spine linking → Truth | Evidence linking                                                                                 |
| **Flow C** | Knowledge UI first              | AI knowledge path; no direct truth writes; truth updates require approved Act + pipeline routing |

---

## Three-flow summary

| Flow       | Name             | Where it goes                                                                    |
| ---------- | ---------------- | -------------------------------------------------------------------------------- |
| **Flow A** | Structured Truth | Connector → Loader → Normalizer → **Spine** → Entity 360                         |
| **Flow B** | Evidence Linking | Loader → **Context** → Spine linking → **Spine** → Entity 360                    |
| **Flow C** | AI Knowledge     | AI Chat → Session Memory → **Knowledge UI** only (never Spine, never Entity 360) |

**Entity 360** = read-only aggregate of Spine + Context + Signals (Flow A + B only). **REPEAT** is driven by structured data (Pipeline → Spine); no agents in the repeat loop. Twin Agent and connected tools are in **ACT** only.

---

## Verification: Flows A, B, C are logically consistent

| Flow       | Logic                                                                                                                                                                                                                                                          | Boundary                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Flow A** | Structured data (connectors) → Loader → Normalizer → **Spine**. Entity 360 and tools read from Spine (via Cloudflare APIs only).                                                                                                                               | Only A and B update Spine.                                                    |
| **Flow B** | Unstructured (Doc, Mail, PDF, etc.) → **Context** (Knowledge ingest with entity_type/entity_id) → **Spine linking** (content is linked to Spine entities). Entity 360 = Spine + Knowledge + Signals; Flow B content lives in Knowledge and is linked to Spine. | Only A and B update Spine; B adds linked context.                             |
| **Flow C** | AI chat/sessions → Session Memory → **Knowledge UI only**. Never writes to Spine or Context (no truth/evidence update). AI has read-only access to Library + Knowledge UI (e.g. via MCP).                                                                      | Flow C **never** updates Spine or Entity 360; it only writes to Knowledge UI. |

So: **Flow A** = truth (Spine); **Flow B** = truth + linked context (Spine + Knowledge linked); **Flow C** = Knowledge UI only, never truth. All three are logically right and consistent across docs (SPINE_AS_FOUNDATION_ARCHITECTURE, ARCHITECTURE, HARDENING_AND_WIRING, this diagram).

---

## One complete sequence: Loop → Agents (Twin) → Governance

One full cycle from data in to data back into Spine, then how agents (Twin Agent) run, then governance stages.

### 1. One full loop / repeat sequence

A single sequence from load to repeat:

| #   | Step                  | What happens                                                                                                                                                           |
| --- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **LOAD**              | Connectors (Flow A/B) or webhooks send data → **Loader** (or ingest path).                                                                                             |
| 2   | **8 stages**          | Loader / pipeline: 8-stage processing (Analyze → Classify → Filter → Refine → Extract → Validate → Sanity → Sectorize); or Normalizer queue runs same 8 stages.        |
| 3   | **NORMALIZE**         | Normalizer: tenant entity-type filter, canonical mapping, sectorize.                                                                                                   |
| 4   | **STORE**             | **Spine** (and optionally Context/Knowledge for Flow B). Domain tables + tenant_id; Entity 360 reads from here.                                                        |
| 5   | **Entity 360**        | Read-only view: Spine + Knowledge + Signals (Flow A + B only). Single input to THINK.                                                                                  |
| 6   | **THINK**             | Consumes Entity 360 + No-Hallucination Library (grounding). Produces **AI insights**, **action_proposals** (Spine-shaped), evidence_refs.                              |
| 7   | **GOVERNANCE**        | See §3 below — policy check, audit, GOVERN gate, HITL.                                                                                                                 |
| 8   | **HITL**              | Pending actions in queue (actions table + DO). User **Approve** or **Deny**.                                                                                           |
| 9   | **ACT** or **ADJUST** | **Approve** → ACT (execute, write-back via CONNECTOR, re-ingest to pipeline). **Deny** → ADJUST (decision_memory, feedback to Think).                                  |
| 10  | **REPEAT**            | ACT → pipeline re-ingest → Spine updated → Entity 360 picks up new data → loop continues. Driven by structured inputs (Flow A/B); no agents in the repeat loop itself. |

That is **one sequence**. The next cycle starts again at LOAD (new or delta data).

### 2. Agents run — Twin Agent activation

When **agents run**, the **Twin Agent** (cognitive / digital twin) is activated and takes care of:

| Responsibility      | What the Twin Agent does                                                                                                                                                                       |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ACT**             | Executes approved actions: connector write-back, pipeline re-ingest so Spine is updated.                                                                                                       |
| **REPEAT / ADJUST** | **REPEAT**: loop closure (Spine updated → next cycle). **ADJUST**: on deny, records decision_memory and feeds rejection back to Think.                                                         |
| **HITL approval**   | Surfaces the approval queue (getApprovalQueue); on user Approve/Deny, calls hitlAction(action_id, decision) so ACT or ADJUST runs.                                                             |
| **AI insights**     | Proactive suggestions (twin/proactive), daily insights, workflow ideas, draft summaries and next steps (twin/act with draft_only). Uses Entity 360 + Library + decision_memory + drift_events. |

**Wiring:** Twin is under INTELLIGENCE (cognitive-brain). Routes: `GET /api/v1/cognitive/twin/proactive`, `GET /api/v1/cognitive/twin/memories`, `POST /api/v1/cognitive/twin/act` (draft_only: true | false; false runs GOVERN then ACT). So: **one sequence** is the loop above; **agents run** is when the Twin Agent is activated to handle ACT, REPEAT/ADJUST, HITL, and AI insights within that loop.

### 3. Governance stages (full list)

Governance runs **before and around** HITL and ACT so nothing executes without checks:

| Stage                        | What it does                                                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Policy check**             | GOVERN (INTELLIGENCE): hard gate; no execution without approval token. Policy rules evaluated against tenant/role and proposal.                                                  |
| **Audit log**                | Every material step (proposals, approvals, denials, ACT execution) logged with correlation_id, tenant_id, user_id, action_id, decision. Evidence and audit trail for compliance. |
| **Correlation ID**           | Request tracing end-to-end (x-correlation-id). Logs and audit entries carry it.                                                                                                  |
| **Approval token**           | x-approval-token required for ACT. No token = no execution. GOVERN validates before HITL/ACT.                                                                                    |
| **Tenant / role resolution** | tenant_id (and user_id for approvals) resolved from auth and headers; all reads/writes scoped to tenant Spine config and RBAC.                                                   |
| **HITL (human review)**      | Pending items in `actions` table + DO. UI shows queue; user Approve or Deny. Approve → ACT; Deny → ADJUST.                                                                       |
| **Idempotency**              | x-idempotency-key on writes where applicable to prevent duplicate execution.                                                                                                     |
| **Evidence and citations**   | evidence_refs and proposal metadata linked so every recommendation is traceable to Spine/context (no hallucination without citation).                                            |

So the **full sequence** is: **Loop (LOAD → … → REPEAT)** + **Agents run (Twin Agent: ACT, REPEAT/ADJUST, HITL, AI insights)** + **Governance stages (policy, audit, correlation, approval token, tenant/role, HITL, idempotency, evidence)**. Nothing is missed: one sequence runs the loop; when agents run, the Twin handles execution and insights; governance stages ensure every execution is gated, auditable, and tenant-scoped.

---

## References

- **No-Hallucination Library:** `public/NO_HALLUCINATION_LIBRARY.md`; `apps/web/public/llm.txt`, `context.json`, `.well-known/ai-context.json`
- **Python Intelligence:** `apps/dev-portal/python-intelligence`; Normalizer → `/analyze` with Spine-shaped payload. **Wiring:** only Normalizer, engine services (Think, Act, Intelligence), and selected workflow surfaces — [INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md](INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md) §3.
- **Wiring (MCP, Accelerators, Library):** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §3
