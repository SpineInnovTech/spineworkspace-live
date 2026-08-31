# Implementation Alignment — Nine Planes → Code

**Class:** ALIGNMENT — this document **describes** the repository. It never defines architecture.
Where it disagrees with [`00-INTEGRATEWISE-CANON.md`](00-INTEGRATEWISE-CANON.md), the disagreement
is a gap to close in code.

**Describes commit:** `0ebc224c` (main, with uncommitted changes across 38 files)
**Surveyed:** 2026-08-31 · 40 services · 58 packages · 15 apps
**Method:** every claim below was checked by reading the file it names. Claims that could not be
closed by reading code are marked **Not verified** rather than inferred.

---

## Verdicts on the drifts named in the Founder Canon

The canon's drift list was written against the Aug 1 freeze. The tree has since moved past one of
its four items, so each was re-checked rather than carried forward.

### ADK middleware is a governance bypass — confirmed, but it was orphaned

**Status: RESOLVED (deleted 2026-08-31).**

The canon's description was accurate: `services/gateway/src/adk-middleware.ts` fabricated a
`Capability` with `requiresApproval: false` hardcoded (line 108) and dispatched straight to a
runtime (lines 114–128) with no Governance call, no Hermes and no authority check in 362 lines.

But it was **dead code** — nothing imported it outside its own test, and it was absent from the
Gateway's `index.ts` and `runtime-wiring.ts`. It was a *latent* bypass waiting to be wired by
someone who assumed it worked, not an active hole.

The correct action was therefore deletion, not redesign. The file and its test were removed; no
dangling references remain.

### Hermes n8n-first orchestration and `spine.write` — already fixed

`services/hermes/src/orchestrator.ts:130–139` rejects both `spine.write` and `http.request` with
`ungovernedNodeError`, and states the canon's own reasoning in the comment: a Spine write from an
orchestration node bypasses Pipeline promotion; an arbitrary HTTP node bypasses capability
resolution and Governance. The n8n-first path is gone from the orchestrator.

*Loose end:* the string `n8n` still appears in `services/hermes/src/types.ts` and `index.ts`.
Probably inert handoff-adapter typing, but unread — it should be removed or explicitly scoped so
the next audit does not re-flag it.

### Capability Fabric → Governance → Hermes — correctly built

Not a drift. This is the strongest part of the codebase and matches the canon's authority boundary
precisely.

- `services/capability/src/index.ts:51` — *"Descriptive catalogue only. Resolution, governance and
  approval happen in the Governance service."*
- `services/govern/src/index.ts` — owns `/v1/capability/prepare`, `/v1/approvals`,
  `/v1/authority/{decisions, approvals/consume, idempotency/claim, reconciliations}`
- `services/hermes/src/authority.ts:2` — *"Hermes reads its authority from Governance, never from
  itself."* Line 115 **fails closed**: a Governance outage is refused rather than read as
  "not replayed."
- `services/gateway/src/workbench-capabilities.ts:928,462` — plans are prepared and signed before
  reaching an approval surface; status `pending_approval`.

**Per canon §5, this separation should not be redesigned.**

### MCP Pool staying out of the core data path — NOT VERIFIED

The *shape* is right: `services/mcp-pool/src/` is built as a registry and router
(`registry.ts`, `pool.ts`, `invocation-router.ts`, `manifest-loader.ts`, `health-monitor.ts`),
and the Workbench data plane runs through Projection and context-fetch on separate Gateway routes.
`services/gateway/src/index.ts:1687` confirms `/api/v1/capabilities/resolve` is introspection, not
execution.

**The L1 read path was not traced end to end.** This is deliberately left open. The canon's own
warning was that MCP Pool had previously been accepted "without actual routing evidence," and
converting an architectural intention into an implementation claim is the exact failure mode this
document exists to prevent.

---

## Nine planes → code

| # | Plane | Status | Implementation |
|---|---|---|---|
| 1 | **Identity & Authority** | Question | `packages/auth`, `packages/rbac`, `packages/tenancy`, `services/tenants`, `apps/one-access`, `apps/one-access-console`, `apps/auth` |
| 2 | **Ecosystem & Integration** | Aligned | `services/connector`, `connector-sync`, `mcp-connector`, `webhook-ingress`, `marketplace-installation`, `packages/connectors`, `packages/connector-contracts` |
| 3 | **Discovery & Activation** | **Gap** | `apps/activation` (UI), `gateway/platform-discovery.ts`, `gateway/platform-catalog.ts` |
| 4 | **Ingestion & Normalization** | Aligned | `services/gateway`, `loader`, `normalizer`, `pipeline`, `store`, `folder-watcher`, `packages/loader`, `packages/normalizer` |
| 5 | **Spine & Continuity** | **Gap** | `services/spine`, `knowledge`, `continuity`, `context`, `signals`, `packages/spine-schema`, `spine-entities`, `hermes-spine-memory` |
| 6 | **Projection & Experience** | Naming | `packages/projection-engine`, `projection-contracts`, `services/projection`, `context-fetch`, `packages/workbenches`, `apps/web`, `apps/workspace` |
| 7 | **Cognitive & Agent Runtime** | Partial | `services/twin-orchestrator`, `iw-agent-runtime`, `agent-registry`, `intelligence`, `packages/adk`, `packages/model-gateway` |
| 8 | **Capability & Governance** | Strongest | `services/capability`, `govern`, `mcp-pool`, `packages/lib/capability-fabric`, `packages/spine-network` |
| 9 | **Execution & Closure** | Aligned | `services/hermes`, `services/pipeline/promotion`, `packages/core/execution-orchestrator`, `services/workflow` |

### Plane notes

**1 — Identity & Authority.** Well covered, with one open question: the Gateway carries **both**
`clerk-auth.ts` and `descope-auth.ts`. "One Auth" with two identity providers wired needs a stated
reason — mid-migration, or deliberate IdP layering — or it becomes a drift by accident. *Needs a
founder or engineering answer, not a code change.*

**3 — Discovery & Activation.** The weakest plane. **Activation Bridge** — the canon's runtime
configuration compiler, distinct from the human-facing Activation Manager — has zero presence by
name. **Discovery Engine** matches only UI components and knowledge search, not a discovery
service. `packages/bootstrap` has no `src/`. The capability may exist under other names; the
naming does not survive a canon reader's grep, which is the test that matters for a freeze.

**4 — Ingestion.** Gateway → Loader → Normalizer → governed writers all present. Flows A/B/C/D are
not labelled as such in code — a vocabulary gap, not a capability one.

**5 — Spine & Continuity.** The Business Spine is real and well built. The continuity model is
not: only **two** memory scopes exist where canon mandates three. See `G-01`, `G-02`.

**6 — Projection.** Projection Engine and Active Context Bundle both exist and are wired.
"Workbench Contract" does not exist under that name. The word *Workbench* is overloaded — see
`G-04`.

**7 — Cognitive & Agent Runtime.** Twin, ADK and model routing are present. **Spine Agents** as
canon defines them are not first-class; `services/agent-registry/src` is a single file. Blocked
behind the memory-scope work.

**9 — Execution & Closure.** Outcome → reconciliation → governed promotion → projection
invalidation is implemented end to end. `services/pipeline/src/memory-promoter.ts` enforces the
canon invariant directly: Twin-sourced writes can **never** auto-promote into organizational
memory, landing in `staging` pending approval. This is the invariant already working in code.

---

## What is already canonical and should not be touched

Recorded explicitly, because an alignment document that only lists problems invites unnecessary
redesign:

- Capability / Governance / Hermes separation, including fail-closed behaviour on Governance
  outage.
- Hermes' refusal to perform canonical Spine writes.
- Governed memory promotion, including the rule that AI-sourced observations never auto-promote.
- Projection Engine as the sole composition layer, and the Active Context Bundle.
- Outcome → sync → verify → reconcile → projection invalidation.
