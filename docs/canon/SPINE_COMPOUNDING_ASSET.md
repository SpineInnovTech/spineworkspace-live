# Spine as a compounding asset — truth, context, AI, HITL, OODA, workflows

**Status:** OPERATIONAL MAP — downstream of `docs/canonical/`  
**Answers:** _"How does the Spine grow with the user, and what must every suggestion, action, and workflow be grounded in?"_  
**Companion:** `CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md`, `RUNTIME_FLOWS.md`, `01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md` (L1–L8), `09-CAPABILITY-FABRIC-AND-ADK.md`, layer detail in `apps/web/public/docs/OODA-ARCHITECTURE.md`.

---

## Principle

> **The Spine is a continuously growing operational asset** — canonical truth plus linked context, evidence, decisions, proposals, actions, approvals, workflows, and **verified** outcomes. It learns from how the user and organization work while preserving the distinction between **authoritative state**, **contextual evidence**, **AI-derived suggestions**, **governed actions**, and **auditable results**.

Learning means the system becomes more useful because it retains **verified relationships** between state, context, decisions, actions, outcomes, and preferences — not because the model silently rewrites truth.

Host AI (ChatGPT, Perplexity, Cloud) **reasons**; Spine **owns** shared business context, Work, evidence, and reconciled outcomes.

---

## Core product model

```text
Operational ecosystem
        ↓
Structured truth (normalize, verify, reconcile)
        ↓
Spine (entities, Work, signals, timeline, governance)
        ↑
Context, evidence, decisions, outcomes, workflows
        ↑
Human work + AI assistance (inside Work — not a second authority)
```

The Spine accumulates: canonical operational truth; linked unstructured context; evidence and provenance; user decisions; AI suggestions and proposals; human approvals and rejections; executed actions and outcomes; reconciliation results; reusable workflows and playbooks; learned relationships and patterns; organizational and personal continuity.

Canonical architecture loop:

```text
Connected ecosystem → Spine → Context assembly → Human + AI work
→ Governance → Continuity → Spine
```

---

## What “learning” is not

| Wrong | Right |
| ----- | ----- |
| AI changes truth when it forms a new belief | Verified outcomes and **governed memory promotion** change **future orientation** |
| Every suggestion becomes durable memory | Only **approved** promotion after HITL/policy becomes continuity input |
| Memory Fabric copy = business record | L7–L8 written only by governed pipeline writers |

---

## SSOT truth shape (not a tool dump)

**Truth** in Spine is **meaningful entities, relationships, work state, timeline events, and governed outcomes** — normalized to what the user’s work actually needs at the core. It is **not** a full extract, page mirror, or bulk sync of a connected tool.

| Layer | Role |
| ----- | ---- |
| Provider / MCP read | **Evidence** or cache — may inform normalization |
| Normalizer | Produces **entity + relationship** (and lineage), prunes non-canonical fields |
| Spine writers | Promote **verified** canonical records only |
| Orient / Twin | Reason over truth + approved memory + evidence — never treat raw tool JSON as SSOT |

Contracts: `@spineworkspace/contracts` `spine/truth-shape.ts` (`CanonicalTruthShape`, `assertNotRawToolExtract`).

---

## MCP continuity — fade, never die

Tenant **connector and MCP pool bindings stay registered** until explicitly revoked. They do **not** disappear because of idle time or a short-lived OAuth KV TTL.

What changes with disuse is **context rank** (affinity fades when the user has not invoked that tool); the next successful invoke restores prominence. OAuth **transaction** keys may expire; the **ecosystem binding** does not.

Contracts: `spine/mcp-continuity-affinity.ts` (`computeMcpFadeWeight`, `mcpBindingAlive`). Bridge tool calls record affinity in MCP KV **without** binding TTL.

---

## Suggestion → verified learning ladder

```text
AI observation        → signal / hypothesis (non-authoritative)
Suggestion            → ranked insight tied to anchor + evidence
Proposal              → CapabilityIntent / Twin proposal (governed)
Human decision        → HITL record (approve | deny | defer + rationale)
Action                → Govern → Hermes → source system
Observed outcome      → re-ingest, webhook, execution receipt
Verified learning     → playbook / approved_memory / continuity (scoped, evidenced)
```

Only the last stage should influence future behavior as a **durable pattern**, with confidence, scope, source evidence, and evaluation history.

---

## Unified Spine loop (14 steps)

```text
 1. Observe     — connectors, user activity, documents, conversations, workflow results
 2. Normalize   — entities, relationships, identity, timestamps, lineage
 3. Record      — canonical truth, context refs, evidence, timeline (candidate → verified)
 4. Understand  — assemble truth + memory + policy for current Work
 5. Suggest     — Twin / agents: insights, recommendations, drafts (anchored)
 6. Govern      — policy, risk, permissions, HITL requirements
 7. Act         — capabilities, connectors, MCP, workflows (approved only)
 8. Verify      — provider acks, webhooks, execution results, failures
 9. Reconcile   — intended vs actual state; drift resolution
10. Learn       — evaluate truth record for durable memory (not automatic)
11. Propose memory — source truth ref, scope, type, confidence, retention
12. Govern memory — HITL / policy on promotion queue
13. Activate memory — approved continuity enters next **Orient** context
14. Repeat      — Truth Record N+1; memory feeds next cycle
```

---

## Recursive truth → memory → truth

```text
Truth Record N
      ↓
Memory evaluation (durable value beyond this transaction?)
      ↓
Memory proposal → HITL → Governed Memory N
      ↓
Context reassembly (Orient)
      ↓
AI suggestion / proposal / workflow candidate
      ↓
Human or policy decision → Action
      ↓
Evidence → Reconciliation
      ↓
Truth Record N+1
      ↺
```

**Rule:** Memory is not the end of the loop. **Approved memory becomes active context for producing the next verified truth record.**

---

## OODA as execution rhythm

OODA is the platform operating rhythm nested inside the compounding loop. Layer detail: `apps/web/public/docs/OODA-ARCHITECTURE.md`.

```text
OBSERVE   — ingest events, user input, connector updates, action results
ORIENT    — normalize, resolve entities, evidence + memory + business context
DECIDE    — proposals, policy, HITL (approve | reject | edit scope | defer)
ACT       — Spine writers (governed), capabilities, workflows, write-back
VERIFY    — re-ingest, reconcile intended vs actual
LEARN     — memory promotion evaluation; HITL on candidates
     ↓
NEXT TRUTH RECORD → OBSERVE (nested loops: agent act → pipeline observe)
```

| OODA phase | Spine activity |
| ---------- | -------------- |
| Observe | Ingress, webhooks, sync, signals, execution outcomes |
| Orient | Context compiler, business context BFF, Memory Fabric **copies**, approved memory |
| Decide | Twin proposal, governance, approvals workbench, queue Accept |
| Act | Govern → Hermes; canonical POST; connector publish |
| Verify | Webhook re-ingest, execution_outcome, provider read-back |
| Learn | `memory_promotion_audit`, continuity, playbook candidates |

HITL lives in **Decide** and **Learn** — it is a **learning signal** (accept/reject/edit/defer), not only a blocking screen. Record: proposal → confidence → evidence → policy → user decision → action → result → later outcome.

---

## Canonical state transitions (truth record)

```text
candidate → observed → normalized → verified → canonical_truth
  → memory_candidate → memory_proposed → memory_approved | memory_rejected
  → context_active (Orient)
  → proposal_created → human_or_policy_decision
  → action_executed → outcome_observed → reconciled_truth
  → next_cycle
```

Contract labels: `@spineworkspace/contracts` → `TruthRecordLifecycleState`, `OodaPhase`, `IntelligenceArtifactKind`, `SpineContextAnchor`, `HitlDecisionRecord`, `SpineReconciliationOutcome`.

Context bundle roles (runtime): `packages/context-contracts` → `ContextItemRole` (`memory_candidate`, `approved_memory`, `agent_proposal`, `execution_outcome`, `reconciliation_result`, …).

---

## Ownership boundaries

| Plane | Owns | Never owns |
| ----- | ---- | ----------- |
| **Spine** | Canonical truth, Work, timeline, signals, reconciliation outcomes | Raw credentials; silent AI writes |
| **Context / Knowledge** | Documents, citations, retrieval, evidence artifacts | Authoritative L7 without promotion |
| **Memory** | Durable continuity (scoped), recall copies (L1–L4) | Replacing source-system records |
| **Agent Home** | Runs, plans, checkpoints, working state | Canonical business records |
| **Governance** | Policy, HITL, risk, authority | Business truth |
| **Workflows** | Triggers, tasks, retries, patterns | Bypassing capability governance |
| **Fortress / audit** | Decisions, approvals, execution traces | Domain authority |

---

## Four ways the Spine becomes an asset

1. **More complete** — each connected source adds records, events, relationships.  
2. **More contextual** — unstructured material links to entities (email → account, decision → project).  
3. **More intelligent** — patterns from signals, HITL, outcomes, failures (ranking and orientation — not unverified truth).  
4. **More executable** — Work knows attention, owner, capability, approval requirement, prior success, provider confirmation.

---

## What must be Spine-anchored

AI suggestions, actions, proposals, evidence, and workflows **cite or carry** a `SpineContextAnchor` (tenant + work | entity | account | signal | objective). Twin BFF enforces anchors on ask/assign; approve uses Govern → Hermes only.

| Surface | Reads | Writes | HITL |
| -------- | ----- | ------ | ---- |
| Workbench | `spine_*` + projections | BFF canonical / capability | Queue, Approvals |
| Twin ask/assign/approve | Business context + anchor | Propose / governed execute | Approve path |
| Memory promotion | Staged candidates | Pipeline promotion decision | Approvals workbench |
| Workflows | Work + capabilities | Outbox → writers | Policy gates |

---

## Target acceptance loop (runtime proof)

Evidence should eventually demonstrate:

```text
connector event → pipeline → verified Spine truth
→ memory proposal → HITL decision → governed memory
→ context compilation → Twin proposal → approval
→ capability execution → source write-back → outcome event
→ reconciliation → next Spine truth → next memory evaluation
```

See `docs/engineering/SPINE_ACCEPTANCE_LOOP.md` for checklist mapping to services.

---

## Known gaps (do not extend)

- Intelligence Twin **direct MCP execute** bypass (gap register `17-`).
- Unanchored Twin / client `tenant_id`.
- Memory Fabric copies treated as L7 authority.
- Neon `spine.memory_candidates` / 084 wiring incomplete in some paths (promotion queue vs runtime).

---

## Agent rules

1. Read through Gateway/BFF; write through governed writers or capability execution with evidence.  
2. Proposals show Work/entity anchor; UI links reconciliation back to Spine.  
3. OODA **Orient** must include approved memory + truth — not model-only context.  
4. Operational → canonical sync follows promotion contracts across monorepo and platform repo.

Trace: SPINE-MEM · SPINE-WORK · SPINE-GOV · SPINE-CTX
