# ADR-2026-09-06-03 — Spine is the context authority (context envelope law)

**Status:** ACCEPTED — 2026-09-06
**Extends:** ADR-2026-09-06-02 (SpineWorkspace Runtime: vendored OmniRoute fork). Additive — it
constrains how that runtime may operate. Does not supersede it.

## Context

ADR-02 settled _where capabilities run_ (an IW-owned runtime) and _what stays canonical_ (the
Spine). It did not state how execution is bound to business context. Without that, a vendored
runtime can still drift into treating runtime memory as organizational truth, or let any agent
holding a tool mutate external systems — the two failure modes already observed: direct
`iw_memory_write` / `iw_kb_write` paths bypassing propose→approve→execute, and a session/event store
being mistaken for business continuity.

Spine is not another integration. It is the **context authority** for every operation.

## Decision — the governing law

> **No agent, tool, workflow, model invocation, or external action operates without an explicit
> Spine context envelope. No material result becomes organizational memory until it is attributed,
> governed, and reconciled into Spine.**

Everything flows in two directions:

```
Spine → assemble relevant context → execute work → verify/reconcile → Spine
```

Not `Agent → ad hoc tools → undocumented result → lost context`.
Not `Runtime memory → treated as organizational truth`.

```
                     SPINE BUSINESS CONTEXTUAL MEMORY
     canonical truth · relationships · work · decisions · permissions
        governance · provenance · continuity · outcomes
                                  │
                    context assembly + policy evaluation
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        ▼                         ▼                         ▼
   MCP tools                  A2A agents              Orchestrator
   bounded actions            delegated work          plans + governs
        └─────────────────────────┼─────────────────────────┘
                                  ▼
                    SpineWorkspace Runtime (owned fork)
        model routing · providers · execution · compression
             ephemeral context · skills · workflows
                                  ▼
     GitHub / Drive / Box / Dropbox / Calendar / DB / Vercel /
              SaaS APIs / web / external MCP services
```

## Ownership split

| Concern             | Spine owns                                                                          | Runtime / tool layer does                                |
| ------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Identity            | tenant, workspace, organization, user, team, role                                   | receives scoped identity claims                          |
| Business entities   | accounts, people, projects, initiatives, objects, relationships                     | looks them up, returns observations                      |
| Work                | goals, commitments, tasks, owners, status, blockers, outcomes                       | executes bounded work, reports status                    |
| Decisions           | decision, rationale, alternatives, approver, effective date                         | proposes and records evidence                            |
| Continuity          | what happened, what changed, unresolved matters, pending actions, next best context | reads a context bundle, produces evidence                |
| Governance          | policies, constraints, classification, approvals, action permissions                | enforces policy decisions at invocation                  |
| Memory              | curated facts, evidence, documents, summaries, lineage, freshness                   | task-local / derived working memory                      |
| Provenance          | sources, timestamps, confidence, authorship, transformations                        | emits traces and source references                       |
| Reconciliation      | validation, conflict resolution, final outcome state                                | reports execution results for validation                 |
| Model/runtime state | references and telemetry only                                                       | owns transient routing, prompts, caches, retries, traces |

## The Spine context envelope

Every MCP call, A2A task, workflow run and model request carries a server-resolved (or signed)
envelope — not loose prompt text.

```json
{
  "context_id": "ctx_01...",
  "correlation_id": "corr_01...",
  "tenant_id": "iw-customer-zero",
  "workspace_id": "workspace_01...",
  "principal": { "type": "user", "id": "user_01", "roles": ["workspace_admin"] },
  "purpose": {
    "task": "prepare_release_decision",
    "risk_level": "medium",
    "allowed_operations": ["context:read", "entity:read", "work:read", "decision:propose"]
  },
  "business_scope": {
    "project_ids": ["project_spine_runtime"],
    "entity_refs": [
      { "type": "repository", "id": "repo_spineworkspace" },
      { "type": "initiative", "id": "initiative_migration" }
    ]
  },
  "context_bundle_ref": "bundle_01...",
  "authority_order": [
    "approved_decision",
    "canonical_record",
    "verified_source_state",
    "source_artifact",
    "derived_memory",
    "model_inference"
  ],
  "classification": "internal",
  "expires_at": "2026-09-06T10:00:00Z"
}
```

**The runtime must not mint this.** `iw_spine_tools_mcp` or the Spine context service resolves it,
validates access, attaches only relevant context, and sets a short expiry.

`authority_order` is normative: an item lower in the list may never override one above it.

## Operating lifecycle

1. **Resolve business scope.** Before choosing an agent, tool, workflow or model route, resolve:
   tenant/workspace; which initiative or project; which repositories, deployments, decisions and
   stakeholders are in scope; which prior decisions constrain the work; the principal's permission
   level; and whether the request is read-only, proposal-only, or change-capable.
2. **Assemble a bounded continuity bundle.** Current state · what changed · approved decisions ·
   open questions · active work · blockers · pending actions · relevant entities and relationships ·
   policies and constraints · source artifacts and freshness · recommended next context. The
   existing `assembleContinuity()` in `services/continuity/src/continuity-assembler.ts` is the
   substrate: surface it as a tool and extend it with the business fields, rather than leaving it
   session/memory-scope oriented.
3. **Execute through the runtime fabric.** Model/provider selection, compression and transient
   working memory, approved MCP tool calls, A2A delegation, skills and workflows, retry/reroute,
   telemetry — all rooted in the envelope.
4. **Reconcile outputs into Spine.** No result is automatically durable truth. It first lands as an
   artifact/observation:

```json
{
  "artifact_type": "agent_output",
  "source": "iw-runtime",
  "context_id": "ctx_01...",
  "agent_id": "continuity-agent",
  "model_route": "omniroute:...",
  "confidence": 0.82,
  "authority": "derived",
  "status": "pending_reconciliation",
  "sources": ["github:pr:123", "drive:doc:456"]
}
```

Reconciliation then decides: store as transient evidence · promote to curated memory · attach to a
work item · record as a proposed decision · request human approval · mark superseded/invalid/stale ·
execute a permitted follow-on action.

## Non-negotiable rules

**Context before capability.** No MCP tool invocation without `tenant + principal + purpose +
permission scope + correlation ID`. A call lacking those **fails closed**.

**Context is selective.** Never send all business memory to every model call. Assembly is
task-scoped, permission-aware, budgeted, fresh and source-ranked. _Right context > more context._

**Derived memory is not canonical.** Compression output, summaries, session memory, routing metadata
and agent conclusions are derived. They may inform retrieval but may not override approved Spine
decisions, verified source-system state, canonical entity/work records, or human-approved policy.

**Every write is governed.** No agent mutates GitHub, Calendar, Drive, CRM, databases or canonical
Spine memory merely because it holds a tool. Required path:
`propose → policy evaluate → approve if required → execute → verify → reconcile`.

**Runtime stays replaceable.** Even after vendoring the fork, the product contract is
`Spine Context API + iw_spine_tools_mcp + A2A contracts` — never the runtime's internal memory
format. This preserves the ability to upgrade, replace, split or specialize the runtime without
losing customer business memory or breaking client integrations.

## Implementation priority

1. **Spine context envelope service** — resolve tenant, user, project, permissions, purpose, policy,
   freshness, context budget.
2. **`iw_get_continuity_bundle`** — surface and expand the existing continuity assembler.
3. **Context-aware MCP middleware** — require the envelope before any IW capability runs; fail closed.
4. **Runtime context adapter** — transform a bounded Spine bundle into model/agent/tool-specific
   context for the runtime.
5. **Reconciliation pipeline** — store runtime output as evidence; promote only validated,
   attributed, policy-compliant artifacts.
6. **Governed action lifecycle** — `iw_propose_action`, `iw_request_approval`,
   `iw_execute_approved_action`, `iw_verify_outcome`.
7. **A2A agent contracts** — every agent task declares context scope, allowed capabilities, produced
   artifacts and reconciliation behaviour.

Ordering note: item 3 is the enforcement point. Until the middleware fails closed, the law is
advisory — which is the state the audit found (governance documented, unenforced at the tool surface).

## The product model

```
Spine tells the system:      who is involved · what the org knows · what was decided
                             what work is active · what is permitted · what happens next
Runtime tells the system:    which model reasons · which tool/agent executes
                             how work runs efficiently · how transient context is managed
iw_spine_tools_mcp bridges:  retrieve the right business context · execute only governed
                             actions · bring verified outcomes back into organizational memory
```

## Consequences

- The envelope becomes a hard dependency for every IW capability. Tools that cannot receive one are
  not exposed on the customer catalog.
- ADR-02's acceptance table gains an envelope criterion: a call without tenant/principal/purpose/
  scope/correlation ID must be rejected, and that rejection must be tested.
- `iw_memory_write` / `iw_kb_write` direct paths are removed or demoted to
  `status: pending_reconciliation` evidence writes. Curated memory is reachable only via promotion.
- Runtime-derived artifacts carry `authority: derived` and never outrank verified facts —
  consistent with ADR-02's `authority: runtime-derived` labelling.
- This ADR is what keeps the vendored fork from becoming a lock-in: the customer-facing contract is
  Spine's, not the runtime's.
- Desk doctrine in `iw-spine-memory/STATUS.md` and `artifacts/architecture-canonical.md` predates
  ADR-02/03 and still records the earlier separation stance; it remains to be reconciled.
