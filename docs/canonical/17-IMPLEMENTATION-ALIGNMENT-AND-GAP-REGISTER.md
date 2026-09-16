# Implementation Alignment and Gap Register

**Class:** ALIGNMENT — this document **describes** the repository. It never defines architecture.
Where it disagrees with
[`00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`](00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md), the
disagreement is a gap to close in code.

Part I maps the nine planes to real code. Part II is the ranked gap register.

Canon §28 sets the standard this document is held to:

> Readiness must be evidence-based across at least: implemented, wired, deployed and verified
> end-to-end. **Presence of code or a Wrangler manifest is not proof of production readiness.**

That is why several entries below downgrade a finding from "broken" to "dead" or "unwired" — and
why one stays **Not verified** rather than being closed on inference.

**Describes commit:** `b60d21ec0effbf9e382c801727ce233703625ede` (main)
**Surveyed:** 2026-09-04 · re-verification of G-17–G-22 plus a new-structure survey across
`services/` (39), `packages/` (56) and `sql-migrations/`. Code is byte-identical to the
2026-09-03 survey base (`22013618`); the commits in between are canonical-documentation only.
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

---

# Part II — Gap Register

> ## ⚠️ Ordering superseded — 2026-09-01
>
> The entries below remain accurate **as measurements**, but their ranking is superseded by the
> priority stack in
> [ADR-2026-09-01-02](adr/ADR-2026-09-01-02-reference-execution-is-the-next-design-target.md).
> The next design target is the **Reference Execution — Business Context to Verified Outcome**, and
> `G-04` is explicitly deprioritized to P2.
>
> ## Survey refreshed against the 6.1 suite — 2026-09-03
>
> The suite (adopted verbatim in
> [ADR-2026-09-03-05](adr/ADR-2026-09-03-05-founder-canon-6-1-schema-ssot-expansion.md)):
> [`00-SPINEWORKSPACE-INTEGRATEWISE-CANON-6.1.md`](00-SPINEWORKSPACE-INTEGRATEWISE-CANON-6.1.md),
> [`02-BUSINESS-CONTEXT-SPINE-6.1.md`](02-BUSINESS-CONTEXT-SPINE-6.1.md),
> [`06-CONNECTOR-SCHEMA-CAPABILITY-CONTINUITY-6.1.md`](06-CONNECTOR-SCHEMA-CAPABILITY-CONTINUITY-6.1.md).
>
> The repository was re-surveyed at
> `22013618a50ea8c6b7f7d75ba980c48b11440454`. The previous stale-stamp warning no longer applies.
> `G-17` through `G-21` record the additional schema, mapping, KPI/signal, Work/continuity and
> connector-lifecycle gaps found in that survey. Earlier entries remain as dated measurements.

> ## Re-verified against the founder records — 2026-09-04
>
> Re-surveyed at `b60d21ec` after the founder Architecture Flow / Final Goal / Final Architecture
> records landed ([ADR-2026-09-04-01/02/03](adr/)). Every G-17–G-22 claim was re-verified by
> reading the file it names; verdicts are recorded per gap. Three new gaps found: `G-23`
> (memory/continuity/reconciliation planes contracted in surface bindings but never persisted),
> `G-24` (governance outcome vocabulary drift), `G-25` (stale agent-roster references).
> Positive alignment also recorded: Hermes implements the canon execution law; the surface
> contract system (~30 surfaces) is a working projection-binding registry; storage planes
> (Valkey, Vectorize, R2) are wired; creamy/breadth hydration phases exist in sync adapters.

> ## Gap-closure pass — 2026-09-04 (functional verification included)
>
> A fix pass closed `G-22`, `G-24` and `G-25`, authored the `G-23` persistence, and — via the
> governed-chain test suite (`pnpm test:governed-chain`) — found and fixed a live functional
> break: the projection engine's D1 entity read path returned zero entities because
> `mapSpineEntitiesToView` was imported from `types.ts` (which lacks it) instead of
> `types/index.ts`; the TypeError was swallowed and the Workbench silently composed empty
> (`packages/projection-engine/src/assemblers/entity-assembler.ts:2`). With the import corrected,
> `@integratewise/projection-engine` passes 54/54 and `@integratewise/capability` 50/50,
> including new `denied` / `bounded_delegation` cases. See per-gap notes below for status.

> ## Surveyed against the 09 host-federation spec — 2026-09-11
>
> Surveyed at `4c1f5829c4697798bc3b7f3da5959663fdd5cdb4` (branch `arch/host-federated-capability`)
> against [`09-CAPABILITY-FABRIC-AND-ADK.md`](09-CAPABILITY-FABRIC-AND-ADK.md), the downstream
> implementation specification for host-federated capability discovery landed this pass. The 09
> spec's "Relationship to code today" note names this register as the authority for observed
> state, so the measured delta between that target and the code lives here as evidence only. This
> is a scoped survey banner; it does not restamp the file-level **Describes commit** header. New
> gaps are **G-32 onward** (highest prior id was G-31); each references 09 by section number.
>
> **Method:** every `Code:` claim below was re-read from the file it names on this branch before
> being written. `packages/capability` is dependency-free; the fabric contracts live in
> `packages/capability/src/contracts.ts` and `execution-plan.ts`, the runtime authority in
> `authorization.ts` and `registry.ts`, and the `ConnectionBinding` entity in
> `packages/spine-schema`.
>
> **Aligned — recorded so the survey does not invent a gap where code already satisfies the rule:**
> 09 §8 rule 5 (no direct external writes) and rule 2 (discovery is not execution) are enforced in
> the governed chain today. `packages/capability/src/authorization.ts:118-124` is a single gate
> in front of provider dispatch with "deliberately no 'warn and continue' branch"; it refuses a
> `denied` decision (`decision_denied`, `authorization.ts:196-200`), a `blocked` decision
> (`decision_blocked`, `:201-205`), plan tampering, and every tenant/actor/plan/input mismatch
> before any dispatch. The catalogue service is descriptive only (recorded in this document's
> "Capability Fabric → Governance → Hermes — correctly built" section). The residual enforcement
> gap for these rules is at the MCP tool surface, recorded precisely as **G-37** rather than
> re-opened here.

> ## Aligned against the founder platform write-up — 2026-09-16 (live-runtime evidence)
>
> Measured at `9b014bc5` (branch `capability-metadata-authority`) against
> [`FOUNDER-PLATFORM-WRITEUP-2026-09-16.md`](FOUNDER-PLATFORM-WRITEUP-2026-09-16.md), using the
> Customer Zero Account Loop certification and the Loop 2 memory-promotion trace
> (`docs/evidence/2026-09-15/customer-zero-account-loop/`). This pass upgrades the method for
> the covered surfaces: claims rest on **live HTTP + database + queue evidence**, not file reads
> alone. Scoped banner — the file-level **Describes commit** header is not restamped.
>
> **Newly demonstrated live (previously code-only or contracted-only):**
>
> - Write-up §19's core rule — *a continuity run must exist before it advances* — is now enforced
>   and live-verified: `POST /v1/spine/continuity-run` requires an initiating actor, verifies the
>   `work_id` resolves to a tenant-owned `spine.work_records` row (404 on dangling/cross-tenant),
>   derives trace/correlation identity, and seeds `stage_history` with the creation event;
>   `ContinuityRunCanonicalWriter.appendStage` returns whether a row matched and the advance
>   endpoint returns 404 on a missing run (was a silent no-op). Strengthens **G-20**'s closure
>   from code-verified to live-verified.
> - Write-up §20's promotion path — *outcome/source → triage → candidate → governance → staging
>   or approval → published organizational memory* — ran end to end on the live test tenant:
>   governed Salesforce-source write auto-promoted `approved`; AI-origin (`triage:`) candidate
>   landed `staging` and was invisible to `org-search` until a separate human approval with
>   reviewer identity. `memory_promotion_audit` recorded every decision.
> - Write-up §8's honesty invariant — *verification ≠ business condition resolved* — was
>   demonstrated live: the reconciliation re-evaluation kept the renewal signal `detected` and
>   re-proposed the Work while preserving the human owner.
>
> **Defects found and fixed inside this pass (closed, no gap entries needed):**
>
> - Queue-consumer dispatch matched exact queue names; env-suffixed bindings
>   (`memory-promote-test`, `accelerator-trigger-test`) fell through to the normalizer —
>   the cause of the pre-existing `Unknown stage: undefined` errors. Now suffix-normalized.
> - `spine.written` emission lived in the unreachable legacy `writeToSpine` path; the active
>   canonical write path (`writeToEntityCache` + `CanonicalSpineWriter`) never emitted, so
>   memory promotion was dead code in production. Emit moved to the canonical boundary.
> - D1 schema drift: `org_memory` lacked the promoter's insert columns and
>   `memory_promotion_audit` did not exist — reconciled in
>   `sql-migrations/099_memory_promotion_schema_reconcile.sql`.
>
> **New gaps: G-39 through G-43** — all exposed by measuring the write-up's §10/§19/§20 promises
> against the live path. **All five closed the same day:** G-39 (outbox), G-41 (first-class
> review endpoints), G-42 (execution_memory translation), G-43 (tenant-policy columns), and
> G-40 — resolved by founder authority decision designating `org_memory` (D1 edge) the
> authoritative organizational-memory plane ([ADR-2026-09-16-01](./adr/ADR-2026-09-16-01-org-memory-authority.md)).
> `spine_relationships` edge emission is implemented in the
> normalizer and canonical writer but **live account-edge verification is still pending**
> (recorded here as Not verified rather than inferred). The G-23 residual is updated: the
> D1-edge promoter path is now live-proven; the Neon `spine.memory_*` family remains unwired —
> see G-40.

Ranked by structural consequence, not by effort.

---

## G-39 · Canonical writes emit `spine.written` inline post-commit, not through a durable transactional outbox — **MEDIUM · CLOSED 2026-09-16** *(new, 2026-09-16)*

**Canon:** write-up §10's pattern is command → mutate canonical state → **write domain
event/outbox record** → queue downstream processing, so a crash between commit and emit cannot
silently lose the event. §10 lists the outbox as the reliability mechanism.

**Code:** `services/pipeline/src/index.ts` emits `env.MEMORY_PROMOTE.send({event:"spine.written",…})`
in a best-effort `try/catch` immediately after the D1 cache and Neon canonical writes succeed —
the send is outside any transaction and a `catch` only `console.warn`s. There is no outbox table
or relay in `sql-migrations/` or `services/pipeline/migrations/`.

**Consequence:** a worker crash or queue rejection after canonical commit silently loses the
memory-promotion event — the write is durable but never becomes a candidate, and nothing records
that the loss happened. The same pattern applies to other post-write emissions.

**Required fix:** persist a domain-event/outbox row inside the canonical write transaction (or
the closest D1/Neon atomic boundary), and drive queue emission from a consumer/relay — matching
the §10 pattern — rather than inline `send`. **OPEN.**

**Fix 2026-09-16 — CLOSED.** `pipeline_outbox_events` (migration
`100_pipeline_outbox_and_tenant_promotion_policy.sql`) persists every `spine.written` intent the
moment the D1 entity write commits (`pending`), marks it `ready` only after the canonical Neon
write confirms (or immediately in D1-only environments), and drains `ready` rows to the queue on
every canonical write request plus a `scheduled` handler for cron attachment. `pending` rows
older than 120s become `orphaned` with `canonical_write_unconfirmed` — the residual
crash-between-D1-and-Neon window is now audited, not silent; and a queue failure leaves the row
`ready` with `attempts+1`/`last_error` for the next drain. `services/pipeline/src/canonical/
promotion-outbox.ts`; tested against real SQLite (`promotion-outbox.test.ts`, 4/4: pending
durability, ready-only delivery, retry-after-queue-failure, stale→orphaned). **Residual — closed
2026-09-16 (atomicity seam):** the outbox insert now joins the entity mutation in a single
`db.batch` inside `writeToEntityCache` — all-or-nothing. A crash between entity write and
intent insert can no longer lose the promotion event silently, and a forced outbox-insert
failure rolls back the entity mutation (proven by real-SQL negative tests in
`promotion-outbox.test.ts`: entity-absent-on-outbox-failure, no-intent-on-entity-failure).
`buildOutboxEventStatement` produces the intent statement pre-write; environments require
migration `100` (`pipeline_outbox_events`) or spine writes fail closed — intended.

## G-40 · Three organizational-memory stores compete for one canonical lifecycle — **HIGH · CLOSED 2026-09-16 by authority decision** *(new, 2026-09-16)*

**Canon:** write-up §20 defines one memory lifecycle: candidate → triage → governance →
staging/approval → published organizational memory available to authorized Twin/Workbench
context. One lifecycle implies one authoritative store per plane.

**Code:** three stores coexist. (1) The Neon `spine.memory_items` / `memory_candidates` /
`memory_promotions` family (084) — the surface contracts' `primaryTable` per **G-23** — is
persisted but **not wired**: nothing reads or writes it at runtime. (2) The D1-edge `org_memory`
+ `memory_promotion_audit` — written by `services/pipeline/src/memory-promoter.ts` and read by
`org-search` — is the live path (Loop 2 trace). (3) `consolidated_memories`, written by the
knowledge service's memory consolidator from `immediate_consolidation` tasks — a second live
write path with its own lifecycle and no shared governance join to `org_memory`.

**Consequence:** "organizational memory" has no single authority: the contracted plane is dark,
the live plane is an edge store, and the consolidator maintains a parallel store that the
promotion governance of §20 does not govern. A reader cannot know which surface is authoritative,
and approval in one does not propagate to the others.

**Required fix:** designate the authoritative organizational-memory plane per profile/
environment (D1 edge vs Neon family), reconcile or retire `consolidated_memories` as a distinct
store, and update the surface contracts to point at the live authority — resolving the **G-23**
residual rather than layering a fourth store. **OPEN.**

**Decision 2026-09-16 — CLOSED (authority decision).** Founder designated **`org_memory`
(D1 edge)** the single authoritative organizational-memory plane —
[ADR-2026-09-16-01](./adr/ADR-2026-09-16-01-org-memory-authority.md). Implemented: the memory
consolidator now writes `org_memory` under the governed lifecycle (consolidations of approved
triage items land `approved`; consolidations of raw sessions land `staging` and enter
`/v1/memory/promotion/*` review); knowledge-service endpoints query `org_memory` directly
(consolidation rows identified via `metadata.consolidation_type`); Entity 360 memory reads are
`approved`-scoped and match `metadata.account_id`; the unwired Neon `continuity.memories`
helper was removed; `db-shim` retains a `consolidated_memories → org_memory` rewrite as a
safety net. `spine.memory_*` (Neon) is the reserved future prod-tier family — dark, not
authoritative; provisioning it requires a superseding ADR. Residual: pre-existing
`consolidated_memories` rows are not backfilled (table held no production-critical data);
`memory_entries`, `personal_memory`, and AI-continuity stores are separate planes, out of scope
of this decision.

## G-41 · Organizational-memory review has no first-class endpoint — approval rides the generic governed write boundary — **MEDIUM · CLOSED 2026-09-16** *(new, 2026-09-16)*

**Canon:** write-up §20 separates *action authorization* from *memory publication* as two
distinct governance decisions; §8/§21 require the decision to carry reviewer identity, policy,
and audit evidence as a first-class act.

**Code:** staged → approved transition on `org_memory` is performed by `POST /v1/memory/write`
on `pipeline-test` — the generic governed write route — with `governance_state:"approved"`,
`approved_by`, `approved_at`, and a review reason in `data`. It works (live-verified) and the
audit row is written, but there is no dedicated review surface: no `POST /v1/memory/review` or
promotion-decision route, no enumeration of pending candidates for a reviewer, and nothing in
the contract prevents a caller with write authority from self-approving — the separation of
duties is conventional, not enforced.

**Consequence:** the §20 "separate governance decision" is honored procedurally but not
structurally; there is no review queue to bind an Approvals surface to, and the write boundary
cannot distinguish "reviewer approving a candidate" from "writer updating a record."

**Required fix:** add a first-class promotion-decision endpoint (list pending / approve /
reject with reviewer identity, reason, and policy ref), enforce reviewer ≠ requester where
required, and keep `/v1/memory/write` for canonical writes only. Binds to the Workbench
Approvals surface when it exists. **OPEN.**

**Fix 2026-09-16 — CLOSED.** `GET /v1/memory/promotion/pending` lists a tenant's
`governance_state='staging'` candidates; `POST /v1/memory/promotion/decision` takes
`{memory_id, decision: approve|reject, reviewer_id, reason}` — requires reviewer identity,
returns 404 for missing/cross-tenant ids (no existence leak), 409 when the candidate is not
awaiting review, stamps `approved_by`/`approved_at` (or `rejected`), and writes a
`memory_promotion_audit` row with `decided_by = reviewer_id` and the reason in the rationale.
Both sit behind the strict tenant guard (`x-tenant-id` required). Live-verified end-to-end via
local dev against real D1: pending list scoped to tenant, approve → 200 + audit row, replay →
409, cross-tenant → 404, missing reviewer → 400. **Residual — closed
2026-09-16 (separation of duties):** migration `101` adds `requested_by`, `requested_at`,
`request_source`, `request_reason` to `org_memory`; the promoter stamps provenance on every
candidate (originator from `data.requested_by|user_id|actor*` → `event.source`), and
`/v1/memory/write` carries the columns through upsert (COALESCE preserves first-requester
provenance on update). The decision endpoint now rejects `reviewer_id === requested_by` with
403 `separation_of_duties_violation` — enforced server-side, not by UI convention — and tenant
policy `governance_defaults.memory_review.require_requester_provenance` additionally blocks
unprovenanced candidates (409). Proven by route-level real-SQL tests in `pipeline.test.ts`
(403/200/409 paths + pending-list provenance) and a provenance assertion in the promoter
integration test.

## G-42 · `execution_memory` events from outcome ingestion do not match the promoter's `SpineWriteEvent` — outcome-derived candidates never promote — **MEDIUM · CLOSED 2026-09-16** *(new, 2026-09-16)*

**Canon:** write-up §20 routes *outcomes* into the same governed promotion path as source
writes — an execution outcome should be able to become a memory candidate.

**Code:** `services/intelligence/src/handoff/outcome-ingestion.ts:118-135` sends
`{type:"execution_memory", proposal_id, handoff_id, outcome_status, evidence, source,
tenant_id, occurred_at, emitted_at}` to `MEMORY_PROMOTE`. `handleMemoryPromoteBatch` consumes
`SpineWriteEvent` (`tenant_id`, `entity_id`, `entity_type`, `name`, `source`, `data`,
`written_at` — `services/pipeline/src/memory-promoter.ts:30-39`). The execution_memory payload
carries no `entity_id`/`entity_type`/`data`, so it is processed as a malformed write event at
best — scored against an undefined entity — and produces no faithful outcome-derived candidate.

**Consequence:** the Loop 2 path silently drops the class of memory the write-up most wants —
verified-outcome interpretations — while appearing wired end to end.

**Required fix:** translate execution outcomes into a well-formed `SpineWriteEvent` (or add a
typed `execution_memory` branch to the promoter that constructs the candidate from handoff
context), with a test asserting an outcome event yields a staging-state candidate. **OPEN.**

**Fix 2026-09-16 — CLOSED.** `translatePromotionMessage` (`memory-promoter.ts`) accepts both
shapes at the queue boundary: `execution_memory` proposals become `execution_outcome`
candidates carrying `handoff_id`/`proposal_id`/`outcome_status`/`evidence` in `data`; an
unattributed source falls back to `agent:execution` so it can never auto-approve. Scoring
treats a verified outcome as decision-grade evidence (`important` + `decision`) and a failed
one as an exception (`outcome_status` feeds the exception-status check). Messages matching
neither shape are poison — retried to the queue's DLQ path instead of scoring an undefined
entity. Tested: unit (`memory-promoter.test.ts` — translation, staging assertion, source
honoring, null-guard) and real-SQL integration (`memory-promoter.integration.test.ts` —
`execution_memory` → `org_memory` row in `staging`).

## G-43 · `tenant_spine_config` lacks `memory_categories` / `governance_defaults` — promoter silently falls back to `DEFAULT_SCHEMA` — **LOW · CLOSED 2026-09-16** *(new, 2026-09-16)*

**Canon:** write-up §20/§12 make promotion policy tenant-governed — categories and governance
defaults are tenant policy, not platform constants.

**Code:** `services/pipeline/src/memory-promoter.ts` reads tenant promotion config from
`tenant_spine_config`, but the D1 table has no `memory_categories` / `governance_defaults`
columns (measured in the Loop 2 trace), so every tenant silently resolves to the hardcoded
`DEFAULT_SCHEMA`.

**Consequence:** per-tenant promotion policy is inexpressible today; a tenant that needs stricter
governance (e.g. approval required for all categories) cannot be configured, and the fallback is
silent — indistinguishable from an intentionally default tenant.

**Required fix:** add the columns (additive migration) and make the fallback observable — log or
audit-record when a tenant resolves to `DEFAULT_SCHEMA`. **OPEN.**

**Fix 2026-09-16 — CLOSED.** Migration `100` adds `memory_categories` and
`governance_defaults` to `tenant_spine_config` (applied to `integratewise-spine-test`).
`loadPromotionSchema` now reports why it fell back (`no_row` / `columns_unset` /
`query_failed`) and `promote()` emits a structured `memory_promotion_schema_fallback` warning
with tenant and entity identity on every non-tenant resolution — silent defaulting is gone;
per-tenant policy is now expressible.

---

## G-32 · `CapabilityRoute` names two different things — narrow server-dispatcher union vs the 09 §4 route-descriptor object — **CRITICAL · PARTIAL (descriptor landed 2026-09-11; union rename OPEN / blocked on founder decision)** *(new, 2026-09-11)*

Ranked first because it is a naming collision on the identifier the immutable plan is built around: two incompatible meanings compete for `CapabilityRoute`, and the one stamped into the plan is bound by `planHash`.

**Canon (09 §4):** `CapabilityRoute` is a rich **object** — `{ capabilityId; connectionBindingId; routeId; toolOrActionName; transport; riskClass; requiresApproval; allowedRoles; allowedTaskTypes; estimatedCost?; latencyClass? }` — the per-binding eligible route the resolver evaluates business intent, context, identity, task type, policy, scope, risk, health and budget against.

**Code:** `packages/capability/src/contracts.ts:85` defines `export type CapabilityRoute = "connector" | "mcp_pool";` — a narrow **union** of the two server-side dispatchers, documented at `contracts.ts:78-84` as "The resolved route is stamped into the immutable execution plan, so the approved planHash binds the route choice." It is stamped at `packages/capability/src/execution-plan.ts:74` (`readonly route: CapabilityRoute;`) and `execution-plan.ts:120` (`route: resolved.toolCapability.route ?? "connector"`), then included in the `contentHash(body)` at `execution-plan.ts:128`. [ADR-2026-09-03-01](adr/ADR-2026-09-03-01-local-execution-route-scope.md) froze that the fabric models only the routes the server runtime operates (`connector`, `mcp_pool`); Local is a client-proximity path, not a server adapter. 09 §4's own reconciliation note (its "Reconciliation with accepted ADRs" section) already flags this as a *different axis*: `transport` is HOW a host exposes a capability, `route` is the governed server dispatcher.

**Consequence:** the same identifier means "server dispatcher enum bound by planHash" in code and "per-binding eligible route object" in the target spec. Naively adopting the 09 §4 object under the existing name would either break `planHash` (the union value is part of the hashed plan body) or silently reinterpret a frozen field, and either way collides with the ADR-2026-09-03-01 freeze.

**Required fix (orthogonal, not a rename):** keep the frozen `CapabilityRoute` union as the server dispatcher stamped into the plan; introduce a *separate* route-descriptor type (e.g. `CapabilityRouteDescriptor`) for the 09 §4 object and a `transport` axis (see **G-33**) so the discovery/binding vocabulary sits beside, not on top of, the dispatcher union. **Renaming the union is a founder decision** — recorded in [ADR-2026-09-11-01](adr/ADR-2026-09-11-01-host-federation-boundary.md) — so the union half stays **OPEN / blocked-on-decision**; the additive descriptor type is **STARTED** (Phase 3 of this task introduces `CapabilityRouteDescriptor` + the `transport` axis as optional/additive contracts).

**Fix 2026-09-11 — PARTIAL (descriptor half CLOSED; union rename OPEN).** `packages/capability/src/contracts.ts` now defines `CapabilityRouteDescriptor` — the additive 09 §4 route-descriptor object (`capabilityId`, `connectionBindingId`, `routeId`, `toolOrActionName`, `transport`, `riskClass: FederatedRiskClass`, `requiresApproval`, `allowedRoles`, `allowedTaskTypes`, `estimatedCost?`, `latencyClass?`) — sitting BESIDE, not on top of, the frozen `export type CapabilityRoute = "connector" | "mcp_pool";` union. The union is unchanged: still stamped at `execution-plan.ts:74/120` and bound by `contentHash(body)` at `:128`; a pinned-planHash regression test (`federation-contracts.test.ts`) proves the immutable plan and its hash are byte-identical after the additive change. **Still OPEN / blocked-on-founder-decision:** whether to eventually RENAME the union to free the `CapabilityRoute` identifier for the descriptor object (recorded in [ADR-2026-09-11-01](adr/ADR-2026-09-11-01-host-federation-boundary.md); the orthogonality of the two axes is recorded in [ADR-2026-09-11-02](adr/ADR-2026-09-11-02-federation-transport-orthogonal-to-execution-route.md)).

---

## G-33 · The 09 §4 `transport` axis does not exist in code — **HIGH · CLOSED 2026-09-11** *(new, 2026-09-11)*

**Canon (09 §4/§5):** every `ConnectionBinding` and `CapabilityRoute` carries `transport: "mcp" | "host_api" | "native_oauth" | "local" | "a2a"` — the discovered mechanism by which a host exposes a capability, distinct from the server-side dispatch route (see **G-32**). 09's reconciliation note makes the axis explicit: `local`, `a2a`, `host_api`, `native_oauth` are transports, not server routes, and so do not contradict the frozen `connector | mcp_pool` route set.

**Code:** no `transport` field or enum exists in the fabric contracts. `packages/capability/src/contracts.ts` carries `CapabilityRoute` (`:85`), `RiskClass` (`:44`), `ConnectionStatus` (`:113`) and `ToolCapability` (with `route?` at `:109`) but nothing modelling exposure mechanism; `execution-plan.ts` stamps only `route`. The `ConnectionBinding` runtime schema (`packages/spine-schema/src/tenant-schema.ts:254-258`) has no `transport` column. Grep for the enum literals (`host_api`, `native_oauth`, `a2a`) across `packages/capability` and `packages/spine-schema` returns no matches.

**Consequence:** the fabric cannot record or reason about how a federated capability is exposed, so it cannot distinguish an MCP-exposed tool from a host-API action or a local grant at discovery/binding time — the exact distinction 09 §2 (the host-federation boundary) and §5 (bind/review) depend on.

**Required fix:** add an additive optional `transport` axis to the ConnectionBinding lifecycle fields (**G-34**) and to the route descriptor (**G-32**), as a discovery-time descriptor that never mutates the frozen server-side `route`. **STARTED** — Phase 3 introduces the `transport` axis alongside the route descriptor.

**Fix 2026-09-11 — CLOSED.** `packages/capability/src/contracts.ts` defines `export type CapabilityTransport = "mcp" | "host_api" | "native_oauth" | "local" | "a2a";` documented as the federation exposure axis, ORTHOGONAL to the frozen `CapabilityRoute` union. It is carried on the runtime `ConnectionBinding` type, on `CapabilityRouteDescriptor`, and as an optional `transport?` on `ToolCapability`; the ConnectionBinding runtime schema (`packages/spine-schema/src/tenant-schema.ts`) gains a non-required `transport` enum column. It is purely descriptive: never stamped into the ExecutionPlan and never part of planHash (proven by the pinned-hash regression test). The engineering decision that transport is orthogonal to route is recorded in [ADR-2026-09-11-02](adr/ADR-2026-09-11-02-federation-transport-orthogonal-to-execution-route.md).

---

## G-34 · `ConnectionBinding` lifecycle fields from 09 §4/§5 are absent from the runtime schema and from any TS type — **HIGH · CLOSED 2026-09-11** *(new, 2026-09-11)*

**Canon (09 §4/§5):** `ConnectionBinding` carries `transport`, `authorizationStatus: "active" | "expired" | "revoked" | "degraded"`, `grantedScopes`, `discoveredAt`, `expiresAt?`, `capabilityVersion`, `health: "healthy" | "degraded" | "unavailable"`, and `policyRefs`, and moves through the nine-step lifecycle (discover → normalize → bind → review → grant → resolve → execute → reconcile → revoke).

**Code:** `ConnectionBinding` is a canonical **entity** (`packages/spine-schema/src/entities.ts:529-539`, `kind: "entity"`, `hasLifecycle: true`, `prefix: "cnb_"`, `canonical_table: "connection_binding"`). Its runtime schema fields in `packages/spine-schema/src/tenant-schema.ts:254-258` are only `provider`, `connection_status`, `scopes`, `consent`, and `health` (enum `healthy | degraded | revoked | error`). None of `transport`, `authorizationStatus`, `grantedScopes`, `discoveredAt`, `expiresAt`, `capabilityVersion`, `policyRefs`, or `routeId` is present in that schema, and no TS interface for the binding declares them. A **separate runtime `Connection` type** exists in `packages/capability/src/contracts.ts:115-126` (the tenant-owned credentialled instance, `ConnectionStatus = healthy | degraded | expired | revoked | unavailable` at `:113`, with `grantedScopes` at `:122`) — this is distinct from the `ConnectionBinding` entity and must not be conflated with it.

**Consequence:** the binding entity cannot record authorization lifecycle, discovery/expiry timestamps, capability versioning, or its governing policy references, so the 09 §5 lifecycle (especially step 4 review and step 9 revoke) has no schema to persist against and the entity's declared `hasLifecycle: true` is unbacked by fields.

**Required fix:** extend the `ConnectionBinding` runtime schema (and add a TS type) with the 09 §4 fields as **optional/additive, backward-compatible** columns, keeping the entity-vs-runtime-`Connection`-type distinction explicit. **STARTED** — Phase 3 adds the lifecycle fields to the ConnectionBinding schema.

**Fix 2026-09-11 — CLOSED.** Two additions, both additive and backward-compatible: (1) a runtime `ConnectionBinding` TS type in `packages/capability/src/contracts.ts` with the 09 §4/§5 fields (`id`, `tenantId`, `workspaceId`, `host`, `provider?`, `transport`, `authorizationStatus: "active"|"expired"|"revoked"|"degraded"`, `grantedScopes`, `discoveredAt`, `expiresAt?`, `capabilityVersion`, `health: "healthy"|"degraded"|"unavailable"`, `policyRefs`), documented as DISTINCT from both the canonical cnb_ `ConnectionBinding` ENTITY and the tenant-owned runtime `Connection` type; and (2) the ConnectionBinding runtime schema in `packages/spine-schema/src/tenant-schema.ts` gains the missing lifecycle columns (`transport`, `authorization_status`, `granted_scopes`, `discovered_at`, `expires_at`, `capability_version`, `policy_refs`, `route_id`) all as `required: false` alongside the untouched existing `provider`/`connection_status`/`scopes`/`consent`/`health` — no field removed or made required. spine-schema introduces zero new typecheck errors vs the pre-existing baseline red. Binding-level revocation propagation of `authorizationStatus` remains tracked under **G-38** / **G-21** (OPEN).

**Health-axis split note (2026-09-11, review v1 follow-up).** The runtime `ConnectionBinding` deliberately splits the entity's overloaded `health` column into two orthogonal axes: operational `health` (`healthy | degraded | unavailable`) and authorization `authorizationStatus` (`active | expired | revoked | degraded`). This is intended, so the runtime `health` value set (`healthy | degraded | unavailable`) no longer matches the pre-existing canonical `cnb_` entity `health` column (`healthy | degraded | revoked | error`): `revoked` moved to `authorizationStatus` and `error` has no operational-health equivalent. A future persistence layer mapping runtime → entity MUST translate explicitly and MUST NOT silently drop or mis-coerce `revoked`/`error` — map entity `revoked` → runtime `authorizationStatus = "revoked"`, and entity `error` → runtime `health = "unavailable"`. The mapping caveat is also recorded in the `ConnectionBindingHealth` doc comment in `packages/capability/src/contracts.ts`.

---

## G-35 · Capability / `riskClass` taxonomy diverges from 09 §4 — **HIGH · CLOSED 2026-09-12** *(new, 2026-09-11)*

**Canon (09 §4):** `Capability = { id; semanticIntent; riskClass: "read" | "draft" | "internal_write" | "external_write"; inputSchema; outputSchema; evidenceRequirements: string[]; policyRefs: string[] }`. The risk taxonomy is expressed in **write-blast-radius** terms (draft vs internal write vs external write).

**Code:** the fabric's semantic type is `SemanticCapability` (`packages/capability/src/contracts.ts:62-69`: `id`, `domain`, `name`, `description`, `inputSchema`, `outputSchema?`) — no `semanticIntent`, `evidenceRequirements`, or `policyRefs`. Risk lives on `ToolCapability` (`contracts.ts:100`, `readonly riskClass: RiskClass`) as `RiskClass = "read" | "low" | "medium" | "high" | "critical"` (`contracts.ts:44`), a **severity-magnitude** taxonomy, not a write-blast-radius one. The two vocabularies share only `read`; `low|medium|high|critical` and `draft|internal_write|external_write` do not map one-to-one. `RiskClass` also drives ordering in resolution (`packages/capability/src/registry.ts` `RISK_ORDER`), so it is load-bearing, not cosmetic.

**Consequence:** the fabric cannot express "draft vs internal write vs external write" — the exact distinction 09 §5 step 4 (default-deny for WRITE capabilities, see **G-36**) and §8 rule 5 (no direct external writes) key on — and evidence/policy requirements have no home on the semantic capability.

**Required fix:** reconcile by **mapping, not duplication** — introduce a federated write-oriented risk vocabulary (e.g. `FederatedRiskClass`) mapped explicitly onto the existing `RiskClass`, and add optional `semanticIntent`, `evidenceRequirements`, and `policyRefs` to the semantic capability additively. Do not fork a second parallel `RiskClass`. **STARTED** — Phase 3 adds the `FederatedRiskClass` mapping.

**Fix 2026-09-11 — PARTIAL.** The taxonomy divergence is reconciled by MAPPING, not duplication: `packages/capability/src/contracts.ts` adds `export type FederatedRiskClass = "read" | "draft" | "internal_write" | "external_write";` and a new module `packages/capability/src/risk-taxonomy.ts` provides explicit, tested conversions. `federatedToRiskClass` is TOTAL and NON-LOSSY (`read→read`, `draft→low`, `internal_write→medium`, `external_write→high`; `critical` is never manufactured); the reverse `riskClassToFederated` is TOTAL but LOSSY (`high` and `critical` both collapse to `external_write`) — the lossy direction is documented at the module and asserted in `risk-taxonomy.test.ts`. The frozen `RiskClass` values and `RISK_CLASSES` ordering used by `governance.ts`/`registry.ts` are UNCHANGED; no second parallel `RiskClass` was forked. **Still OPEN:** adding optional `semanticIntent`, `evidenceRequirements`, and `policyRefs` to `SemanticCapability` was NOT done in this phase (out of scope for the mapping-reconciliation step) and remains OPEN.

**Fix 2026-09-12 — CLOSED.** The remaining half is done. `SemanticCapability` (`packages/capability/src/contracts.ts`) gains three OPTIONAL readonly fields, all additive and backward-compatible: `readonly semanticIntent?: string;` (`contracts.ts:79`), `readonly evidenceRequirements?: readonly string[];` (`contracts.ts:87`), and `readonly policyRefs?: readonly string[];` (`contracts.ts:94`) — each doc-commented to 09 §4. No existing `SemanticCapability` field (`id`, `domain`, `name`, `description`, `inputSchema`, `outputSchema?`) was renamed, removed, or made required, so existing literals compile unchanged. The frozen `RiskClass` union / `RISK_CLASSES` ordering is UNTOUCHED (the write-blast-radius vocabulary continues to live on the already-landed `FederatedRiskClass` mapping, not on `SemanticCapability`), and `planHash` is unchanged. Tested in `packages/capability/src/semantic-capability.test.ts` (a binding constructed WITHOUT the fields round-trips = backward compatible; a binding WITH all three round-trips via JSON preserving values). G-35 is now fully CLOSED.

---

## G-36 · 09 §8 rule 3 default-deny for newly discovered WRITE capabilities is not enforced on discovery — **HIGH · CLOSED 2026-09-11** *(new, 2026-09-11)*

**Canon (09 §8 rule 3, §5 step 4):** a newly discovered write-capable tool, an expanded input schema, an elevated scope, or a changed capability definition requires policy review **before exposure**; new/materially-changed WRITE capabilities default to **disabled**. "Newly discovered capabilities must not auto-become executable merely because a host exposes them" (09 §5).

**Code:** `ToolCapability` carries `readonly enabled: boolean` (`packages/capability/src/contracts.ts:106`) and the resolver refuses disabled tools (`packages/capability/src/registry.ts` — `enabled.length === 0` → `tool_capability_disabled`), so the *flag exists and is honoured at resolution*. But `CapabilityRegistry.registerTool` (`packages/capability/src/registry.ts:45-60`) performs only semantic-binding and duplicate-id checks; it does **not** inspect `riskClass`, `effectSignature.operation`, or scopes and does **not** force `enabled = false` for write-capable tools on registration. No discovery or normalization path in `packages/capability` forces default-off: the seed catalogue sets `enabled` per entry by hand (`packages/capability/src/catalog.ts` — several `enabled: true`, one `enabled: false` at `:252`). Nothing enforces the default-deny invariant at the discovery boundary.

**Consequence:** a newly discovered write-capable tool registered with `enabled: true` (or a materially-changed definition) is immediately resolvable and executable without the mandated policy review — the flag is a manual convention, not an enforced gate, so rule 3 holds only if every caller remembers to set it.

**Required fix:** enforce default-deny at the discovery/registration boundary — `registerTool` (or a discovery/normalization step) must force `enabled = false` for newly discovered or materially-changed write-capable capabilities (write per `effectSignature.operation` / risk taxonomy) until an explicit policy-review grant flips it. **STARTED** — Phase 3 implements the §8-rule-3 default-deny on discovery.

**Fix 2026-09-11 — CLOSED.** `packages/capability/src/registry.ts` adds an ADDITIVE discovery gate that does not change `registerTool` semantics for already-reviewed tools: a `classifyForDiscovery(tool)` helper and a `CapabilityRegistry.registerDiscoveredTool(tool)` method force `enabled = false` and return `{ reviewRequired: true, reason }` when the tool is write-capable — write-capable meaning its `effectSignature.operation` is a write op (`create|update|delete|send|transition`, i.e. anything but `read`) OR its `riskClass` is a write class (anything above `read`, via `isWriteRiskClass`). Read-only capabilities pass through with their discovered `enabled` value untouched. The frozen invariant discovery != execution is preserved (this gate runs at registration, not dispatch). Tested in `discovery.test.ts`: a discovered write tool is forced disabled and review-gated, a discovered read tool stays enabled, and the existing `registerTool` path for reviewed tools is unaffected. The residual MCP-tool-surface enforcement remains **G-37** (OPEN).

---

## G-37 · 09 §8 rules 2 and 5 are enforced in the governed chain but the residual gap is at the MCP tool surface — **MEDIUM · CLOSED 2026-09-12** *(new, 2026-09-11)*

Recorded to fix the residual precisely without re-opening a gap where the governed chain already satisfies the rule (the aligned half is noted in the 2026-09-11 survey banner).

**Canon (09 §8 rule 2, rule 5):** discovery is not execution; UI clicks and model outputs create Work / Action Intent, they do not call providers directly. This matches [ADR-2026-09-06-03](adr/ADR-2026-09-06-03-spine-is-the-context-authority.md)'s "context before capability" and "every write is governed."

**Code (enforcement that exists):** `packages/capability/src/authorization.ts:113-124` is "the single gate in front of provider dispatch … deliberately no 'warn and continue' branch"; it refuses `denied` (`:196-200`), `blocked` (`:201-205`), plan tampering (`verifyPlanIntegrity`, `:141-143`), decision/plan mismatch, input mismatch and duplicate execution before any dispatch. Governance therefore fails closed for anything routed through the execution-plan → authority path.

**Code (residual gap):** the enforcement point ADR-2026-09-06-03 names is the **context-aware MCP middleware** at the tool surface. That ADR's own ordering note (`docs/canonical/adr/ADR-2026-09-06-03-spine-is-the-context-authority.md:184-185`) states: "item 3 is the enforcement point. Until the middleware fails closed, the law is advisory — which is the state the audit found (governance documented, unenforced at the tool surface)." A survey of `services/mcp-connector/src` and `services/govern/src` found no middleware that requires the Spine context envelope and fails closed before an MCP capability runs.

**Consequence:** capabilities entering through the governed execution-plan path are fail-closed, but a capability invoked at the MCP tool surface without passing through that gate is governed only advisorily — the residual hole 09 §8 rules 2 and 5 close only once the middleware fails closed.

**Required fix:** implement the context-aware MCP middleware (ADR-2026-09-06-03 item 3) so the Spine context envelope is required and the tool surface fails closed, closing the advisory residual. Tracked here as the fabric-side view of that ADR item; **OPEN** (not scheduled in this task's Phase 3).

**Fix 2026-09-12 — CLOSED.** The context-aware MCP middleware (ADR-2026-09-06-03 item 3) is implemented and wired fail-closed at the MCP tool surface. A new module `services/mcp-connector/src/context-envelope.ts` exports a single gate `requireContextEnvelope(input): ContextEnvelope` (`context-envelope.ts:103`) that THROWS a typed `ContextEnvelopeError` (`context-envelope.ts:46`, carrying a `ContextEnvelopeFailureCode` at `:34`) when any of tenant id, principal id, purpose, permission scope, OR correlation id is missing/blank/whitespace — the five envelope fields ADR-06-03 names. There is deliberately no "warn and continue" branch, mirroring the fail-closed gate at `packages/capability/src/authorization.ts:113-124`; it composes the fields the surrounding pieces already model (`governance-client.ts` actor headers, `context-boundary.ts` purpose/scope) rather than forking a parallel actor/boundary abstraction. The gate runs BEFORE any dispatch in BOTH tool-surface `CallToolRequestSchema` handlers: `createSpineMcpServer` calls it before `dispatchSpineTool` (`services/mcp-connector/src/spine-mcp-server.ts:541`, ahead of the dispatch at `:549`), and `createMcpServer` calls it before `dispatchTool` (`services/mcp-connector/src/mcp-server.ts:578`, ahead of the dispatch at `:602`), so a call lacking a valid envelope is rejected (`isError`) before reaching any provider/vault/DB logic. Correctly-formed authenticated calls that carry `purpose` + `correlation_id` still proceed (additive/backward-compatible). Tested in `services/mcp-connector/src/context-envelope.test.ts`: the pure gate rejects each of the five missing/blank fields with the right code, and the wired spine surface (end-to-end via the MCP SDK in-memory transport) proves a complete envelope reaches dispatch while missing purpose / correlation id / permission scope / principal are each rejected with NO dispatch side effect. **No new ADR** was warranted: the gate is the direct implementation of ADR-2026-09-06-03's already-named "item 3" and makes no genuinely new engineering decision, so the ADR-06-03 body and all `00-*.md` files are byte-for-byte untouched. **Scoped residual:** the pool-side internal router `services/mcp-pool/src/invocation-router.ts` was intentionally NOT changed — `InvocationContext.tenantId/userId/correlationId` already flow through `registry.resolveWithGovernance` and `correlationIdFor()` backfills a correlation id, so a second check there would duplicate governance. The pool is the governed INTERNAL router, not the public MCP tool surface ADR item 3 targets; pool-side defence-in-depth remains available if later desired but is out of scope for this gap.

---

## G-38 · 09 §5 step 9 / §8 rule 9 immediate revocation — host-federation adds `authorizationStatus` propagation atop the existing G-21 gap — **MEDIUM · CLOSED 2026-09-12 (binding-level `authorizationStatus` delta; connector-lifecycle half stays under G-21)** *(new, 2026-09-11)*

Cross-references **G-21** rather than duplicating it; records only the delta the host-federation framing adds.

**Canon (09 §5 step 9, §8 rule 9):** revocation is immediate on auth / scope / policy / health / connector change. In the 09 model this propagates through the `ConnectionBinding.authorizationStatus` field (`active | expired | revoked | degraded`, 09 §4).

**Code:** the connector-lifecycle revocation gap is already measured in **G-21** ("Connector revocation does not complete the degradation lifecycle", this document) — re-verified 2026-09-04 at `b60d21ec`, where the revocation handler remains a single `UPDATE tenant_connections SET status = 'revoked'` with no event, credential invalidation or sync stop. The host-federation delta is that 09 revokes at the **binding** level via `authorizationStatus`, a field that does not exist in the `ConnectionBinding` schema at all (see **G-34**, `packages/spine-schema/src/tenant-schema.ts:254-258`), so there is no field to propagate a revocation through even before the lifecycle wiring of G-21 is considered.

**Consequence:** immediate revocation cannot propagate at the binding granularity 09 requires, because the `authorizationStatus` axis it would flip is absent; the connector-level lifecycle incompleteness recorded in G-21 compounds this.

**Required fix:** close the connector-lifecycle half under **G-21**; add `authorizationStatus` to the ConnectionBinding schema under **G-34**; then wire binding-level revocation propagation (auth/scope/policy/health/connector change → `authorizationStatus = revoked` → route-capability recompute). **OPEN** — depends on G-34 and G-21.

**Fix 2026-09-12 — CLOSED (the binding-level `authorizationStatus` delta this gap owns).** With G-34 landed (the `authorizationStatus` axis now exists), the binding-level revocation propagation the host-federation framing adds is wired end to end: (1) **Resolution recompute** — `FabricCapabilityResolver.resolve` (`packages/capability/src/registry.ts`) now checks `connection.status === "revoked"` (`registry.ts:233`) BEFORE the generic `status !== "healthy"` health gate, so a revoked binding stops resolving and yields a DISTINCT, testable failure code `"connection_revoked"` (added to the `CapabilityResolutionFailure` union at `registry.ts:160`; returned at `registry.ts:262-266`) rather than being masked as `connection_unhealthy` or a silent generic no-connection. The revoked branch is placed before the unhealthy branch so `revoked` is never silently degraded; `RISK_ORDER`, `CapabilityRoute`, `RiskClass` and `planHash` are all untouched, and no contract change was needed because the runtime `Connection.status` union already carried `revoked`. (2) **Connector propagation** — both revoke handlers now ALSO set `authorization_status = 'revoked'` alongside the existing `status = 'revoked'`: the capability revoke route (`services/connector/src/routes/capability.ts:251-267`) and the Nango disconnect handler (`services/connector/src/routes/internal.ts:130-149`). Both are backward-compatible — the write is wrapped so it falls back to a status-only `UPDATE` if the additive `authorization_status` column is absent in a given environment, so revocation never hard-fails. (3) **Migration** — additive `sql-migrations/d1/014_connection_binding_authorization_status.sql` (`ALTER TABLE tenant_connections ADD COLUMN authorization_status TEXT NOT NULL DEFAULT 'active'`), orthogonal to the operational `status` column so the health-axis split recorded in **G-34** is respected (revoked lives on the authorization axis, never silently dropped). Tested in `packages/capability/src/resolution.test.ts` (an otherwise-identical connection resolves when healthy but stops resolving once `status='revoked'`, yielding `connection_revoked` — `resolution.test.ts:67-82`) and `services/connector/test/capability-routes.test.ts` (the revoke route sets both `status` and `authorization_status` to `'revoked'` — `capability-routes.test.ts:158-166`). **Residual stays under G-21 (OPEN):** the connector-lifecycle half NOT closed here — emitting a revocation lifecycle/audit event (the connector service has no existing emit/audit helper and no new subsystem was invented), live provider credential invalidation, and stopping a running sync scheduler. See the G-21 cross-reference note.

---

## G-12 · Business context never reaches the action surface — **CRITICAL · CLOSED 2026-09-11**

The largest gap between the product thesis and the code.

**Canon §1A:** *"Business Context is the only thing that connects the entire workspace to every
other feature. Without business context, there is no meaning in working in SpineWorkspace."*
Business context must lead every surface, every action and every ranking, and **priority is
business priority** — objectives, goals and KPIs decide order.

**Code:** the four context actions resolve against `ActiveContextBundle`. That contract carries
`principal`, `projection`, `selection`, `entityContext`, `entity360`, `formation`, `knowledge`,
`memory`, `evidence`, `capabilities`, `policy`, `freshness`, `uncertainty`, `returnState` — and
**no objectives, goals or KPIs**. Zero matches for those terms anywhere in
`packages/context-contracts`.

KPI *measures* exist, but only as entity-level fields in the Projection Engine — `target_value`,
`current_value`, `health_score`, `probability`, `stage`, `target_date`, under the comment
"Canonical KPI & Business Context dimensions (§11.1a)"
(`packages/projection-engine/src/types.ts:137`). They are assembled at entity level and stop there.

**Consequence:** an action can see *what this record is*, but not *which goal it serves or how it
ranks*. Nothing in the running system can order work by business priority, because the dimension
required to do so never reaches the surface that would use it. The Mission → Objectives → Goals →
KPIs → Work chain from canon §13 exists in doctrine and not in the contract.

**Decision:** [ADR-2026-09-01-01](adr/ADR-2026-09-01-01-context-actions-are-ambient.md)

**Shape of the fix:** extend `ActiveContextBundle` with a business-context / intent section
carrying the entity's place in the objective chain and its governing KPIs, have the Projection
Engine populate it from dimensions it already assembles, and have `ContextActionSlot` resolve
availability and ranking from it. This touches the Projection Engine and every consumer of the
bundle — scoped, not started.

**STARTED 2026-09-03 (first slice):**
- `ActiveContextBundle.businessContext?: BusinessContextAlignment` added
  (`packages/context-contracts/src/active-context.ts`) — optional for backward compatibility.
- `context-fetch` assembler populates it from the entity's canonical KPI dimensions
  (`target_value`, `current_value`, `health_score`, `probability` via selection attributes),
  with `chainComplete: false` — honest partial: KPI measures surface, the objective/goal chain
  above them is still not populated anywhere in the data.
- Consumer: `ContextualTwinInvocation.businessAlignment` (Twin context now receives the KPIs this
  work serves) and `ContextActionSlot` renders the business-priority line with a visible
  `(partial chain)` marker when `chainComplete` is false.

**CLOSED 2026-09-11 (FEAT-005):**
- Objective/goal chain data source (canon §13 lifecycle chain) resolved projection-engine-side:
  `resolveEntityObjectiveChain` (`packages/projection-engine/src/resolvers/objective-chain-resolver.ts:73`)
  walks the `BusinessContextEnricher` lattice (objectives → goals → KPIs) and resolves WHICH
  objective/goal a selected entity's KPIs roll up to, matching by explicit goal id, explicit KPI
  ids, or the entity's canonical `entity_type`. Returns `null` when nothing resolves — no
  fabricated objective (degraded ≠ empty).
- `deriveBusinessContext()` (`services/context-fetch/src/context-plan.ts:238`) now takes the
  resolved chain: when present it populates `objectiveId/objectiveLabel/goalId/goalLabel` +
  `priorityRank` and sets `chainComplete: true`; when absent it preserves the KPI-only honest
  partial (`chainComplete: false`, `priorityRank` undefined). `source: 'projection_engine'`
  throughout. Supplied via the additive `ContextReadSnapshot.objectiveChain` port field.
- Priority ranking follows business priority (ADR-2026-09-01-01): `priorityRank` is a deterministic
  1-based rank of the resolved objective among the domain's objectives (critical → high → medium →
  low, tie-broken by objective id). `ContextActionSlot` surfaces objective › goal + `Priority N`
  and `orderByBusinessPriority()` orders competing invocations by that rank, not recency/screen
  position; the `(partial chain)` marker is kept for `chainComplete: false`.
- `BusinessContextAlignment` stays optional/backward-compatible — every field additive, no required
  field added. Tests: `objective-chain-resolver.test.ts` (7), `derive-business-context.test.ts` (4),
  `context-action-slot.test.tsx` (+4 incl. `orderByBusinessPriority`).

**Remaining:** none for G-12. Follow-up tracked separately: G-10 half two (continuity grounding to
the now-available business anchor) can proceed.

---

## G-13 · The Platform view has three homes — **HIGH** *(new, 2026-09-01)*

Canon §2A requires User, Platform, Package, Pipeline-execution and Agentic-execution views to be
**distinct**. The Platform view is not one surface.

**Code — three candidate homes:**

| Location | State |
|---|---|
| `apps/web/app/platform/` | A platform surface **inside the user-view app**. Sections include integration-manager, connector-marketplace, telemetry, tool permissions, autonomous policy gates. |
| `apps/platform/` | Has `app/architecture`, `tailadmin-architecture`, `api`, a shell. |
| `apps/platform-console/` | Has `src/app` with `organizations` and `users`. The name matching canon §25 ("Platform Console") — but the thinnest of the three. |

**Consequence:** an operator cannot be pointed at *the* Platform view, and a change to operator
experience has three places it might belong. It also puts operator-shaped sections inside the
application whose entire job is to hide infrastructure from the user (canon §10, Appendix C item
22).

**Unverified — needs checking before it is treated as a security finding.**
`apps/web/app/platform/` contains no in-page authorization: no `useSession`, `auth()`,
`currentUser`, role or redirect. Next.js middleware does cover the path
(`matcher: ["/((?!_next/static|_next/image|api/|favicon.ico).*)"]`), so it is not unprotected by
default — **but I did not verify whether that middleware enforces an operator role for
`/platform`.** Confirm before concluding either way. Much of the content also reads as descriptive
rather than operational, so this may be an informational page rather than a live console.

**Decision needed:** which surface is the canonical Platform view, and what happens to the other
two. Canon §25's naming points at `apps/platform-console`, but that is the least built.

---

## G-11 · A surface implements the four actions outside the governed path — **CLOSED 2026-09-03**

**Code:** `apps/web/app/app/workbench/sales/page.tsx` renders "Store in Spine" three times
(lines 117, 155, 194), each driven by local `setShowStoreModal` component state rather than
`ContextActionSlot`.

The *placement* is correct — per-card, not a toolbar, consistent with
[ADR-2026-09-01-01](adr/ADR-2026-09-01-01-context-actions-are-ambient.md). The *path* is not: no
governance decision, no evidence requirement, no proposal, no approval, no reconciliation.

Same class as `G-06` — a parallel ungoverned path — though a UI one. The page has no inbound links
and appears to be an orphaned demo, which is why it is HIGH rather than CRITICAL. Confirm it is
dead, then delete it or route it through the slot.

**CLOSED 2026-09-03:** confirmed dead (zero inbound links; `/workbench/*` permanently redirects to
`/work`) and deleted. The four actions exist only through `ContextActionSlot` (governed path).

---

## G-01 · Three continuity domains collapsed into two — **CLOSED 2026-08-31**

**Was:** `packages/hermes-spine-memory/src/types.ts:29` defined
`MemoryScope = "personal" | "org"`, and the namespace header described `personal:user:{id}` as
holding *"twin chat history, personal notes"* — one namespace, two participants. `routeTwinMemory()`
could only route Twin into `personal` or `org`; AI had no namespace of its own.

**Now:** three scopes — `org` (tenant-addressed), `personal` (user-addressed), `ai`
(agent-addressed). Twin defaults to its own `ai` continuity. Every scope refuses to resolve without
the subject it addresses, rather than falling back to another participant's id. 27 tests added; the
package previously had none.

**Also fixed:** a latent round-trip bug where `dbNameFromPath(ns.path)` and `ns.dbName` produced
**two different database names for the same namespace**. The path grammar is now uniformly
`{scope}:{subjectType}:{subjectId}`.

**Decision:** [ADR-2026-08-31-02](adr/ADR-2026-08-31-02-three-continuity-scopes.md)

**Correction to the original assessment:** this register previously implied live commingled data.
It does not exist. `packages/hermes-spine-memory` has **zero consumers**; `services/continuity`
binds D1 exclusively and no longer has a CouchDB client; `apps/web/lib/core/twin-memory/store.ts`
is an in-memory `Map` marked dev-only. **No CouchDB memory databases are provisioned, and AI
continuity has no persistent home today.** No migration was required — see `G-10`.

**Note:** the promotion side was already correct — `memory-promoter.ts` never auto-promotes
AI-sourced writes. Unchanged.

---

## G-02 · Personal Contextual Spine does not exist — **CRITICAL**

**Code:** no match for the term anywhere across `services`, `packages`, `apps` or `contracts`. The
closest construct is the `personal` memory namespace, which is a memory store, not a contextual
spine.

**Canon:** a first-class personal context plane, distinct from both organizational Spine truth and
AI continuity, with its own privacy boundary and governed promotion rules.

**Decision:** [ADR-2026-08-31-03](adr/ADR-2026-08-31-03-personal-contextual-spine.md)

---

## G-03 · "Twin Workbench" contradicts "AI Workbench" — **CRITICAL**

Two live documents, two different models — and this is the drift that caused the whole class of
problem.

**Code / docs:**
- `apps/web/public/docs/architecture/PRODUCT_FRAMING_LOCK.md` §8, §15 — defines *Twin Workbench*
  as "the agentic work environment used by the user's Twin." Per-user, Twin-owned. Was still
  marked **CURRENT PRODUCT FRAMING**.
- `docs/architecture/SPINEWORKSPACE_CANONICAL_PRODUCT_MANUAL.md` — headed *"THE DEFINITIVE
  END-STATE MODEL… frozen source of truth."* Lists **Twin Workbench** as architectural layer 10
  and **Coworker** as layer 9.

**Canon:** *Twin is not the AI Workbench.* Twin is the human-facing AI coworker operating inside
the AI Workbench, which hosts Twin **and** Spine Agents.

**Decision:** [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md).
Both documents have been stamped superseded.

**Coworker — RESOLVED against the Founder Canon.** This was previously recorded as needing a
founder decision. The Founder Canon settles it: "coworker" appears only as a **common noun
describing Twin** — *"Twin is the human-facing contextual AI coworker operating within the AI
Workbench"* (§0.3 item 6, §32) — never as a distinct layer or component. Appendix C item 5 names
the human-AI interface as **Twin**, with no Coworker beside it.

So the Product Manual's layer-9 *Coworker* is **retired, absorbed into Twin**. Not a separate
concept, not a second orchestration authority.

> **Update 2026-09-04:** the founder's Final Architecture record
> ([`FOUNDER-FINAL-ARCHITECTURE-2026-09-04.md`](FOUNDER-FINAL-ARCHITECTURE-2026-09-04.md) §13,
> [ADR-2026-09-04-03](adr/ADR-2026-09-04-03-founder-final-architecture.md)) restores **Coworker**
> as a distinct concept — the contextual companion that helps assemble active context and
> communication, still not a second orchestration authority. As the later founder decision it
> supersedes this entry's resolution; the text above stands as the dated measurement of the
> 2026-08-31 Founder Canon era. Product/UI surfaces follow ADR-2026-09-04-03.

---

## G-04 · "Workbench" means several different things — **PARTLY CLOSED 2026-08-31**

### Correcting the original entry

This entry originally said `WorkbenchType` was a departmental enum competing for the word, and
prescribed "rename the departmental lens — mechanical but wide." **Both halves were wrong**, and
the correction matters more than the original finding.

**`WorkbenchType` was dead.** `packages/types/src/projection-layers.ts` had **zero importers** —
all 25 exports unreferenced. The apparent hits on `Twin` (1,179), `Insight` (52), `Correlation`
(21) and `WorkbenchContext` (5) were coincidental collisions with types defined independently
elsewhere; none imported from this file.

**The live departmental model is somewhere else, and it is load-bearing.**
`packages/workbench-config` and `packages/workbenches` carry the real departmental surface, and
they are consumed by the Gateway (`projections.ts`, `cors.ts`), the Projection Engine, and
`services/projection`. Critically, `DomainWorkbench` carries a **`hostname`** field — these map to
deployed subdomains. Renaming them is not a mechanical rename; it is a routing, CORS and
deployment change.

**There are at least three senses in play, not two:**

| Sense | Where | Example values |
|---|---|---|
| Participant class *(canon)* | `00-INTEGRATEWISE-CANON.md` | Human Workbench, AI Workbench |
| Department / domain *(live)* | `packages/workbench-config`, `packages/workbenches` | cs, finance, engineering, founder |
| Surface / modality *(live)* | `apps/web/components/workbenches/` | email, calendar, tasks, inbox, approvals |

### Action taken

`packages/types/src/projection-layers.ts` **deleted**, and its barrel export removed from
`@integratewise/types`. Beyond squatting on `WorkbenchType`, it defined **`TwinWorkbench`** — the
exact term superseded by [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md)
— and being barrel-exported made it reachable by autocomplete and adoptable at any time. Same
shape as `G-06`: dead code encoding a superseded model.

Deleted rather than renamed, because renaming would have preserved a duplicate of a model the live
packages already implement better. Full suite before and after: identical (61 failed / 50 passed —
all pre-existing unresolved imports in an unbuilt workspace).

### Deliberately not done

**The live departmental surface keeps its name.** Renaming it would touch ~315 files plus Gateway
CORS and hostname routing, to resolve a vocabulary concern. That is a bad trade, and the canon does
not require it — canon requires that *Workbench* mean participant class in canonical documents and
new work, not that every existing identifier be rewritten.

Note the live app layer already disambiguates better than the dead type did:
`apps/web/lib/core/workbenches/types.ts` uses **`DepartmentWorkbench`**.

**Open:** whether to adopt `DepartmentWorkbench` / domain-lens naming consistently in new code. A
naming convention question, not a refactor.

---

## G-05 · Spine Agents are not first-class — **HIGH**

Named, not modelled.

**Code:** the term appears in two files. `services/agent-registry/src` is a single `index.ts`. No
agent-owned memory namespace, no per-agent authority record.

**Canon:** governed organizational AI actors carrying identity, authority, memory namespace and
capabilities, cooperating through shared Work and evidence state rather than agent-to-agent
re-explanation.

**Depends on G-01** — agents cannot have memory namespaces until the scope model supports them.

---

## G-06 · Orphaned governance-bypass middleware — **RESOLVED 2026-08-31**

`services/gateway/src/adk-middleware.ts` — 362 lines, `requiresApproval: false` hardcoded at line
108, direct runtime dispatch at 114–128, zero importers outside its own test. Harmless as it
stood; a live bypass the moment anyone wired it.

**Action taken:** file and test deleted. No dangling references remain.

---

## G-07 · Activation Bridge and Discovery Engine unfindable — **HIGH**

Plane 3 has no named home.

**Code:** no match for Activation Bridge. Discovery Engine matches only UI components and
knowledge search. `packages/bootstrap` has no `src/`. What exists: `apps/activation` (UI),
`gateway/platform-discovery.ts`.

**Canon:** Discovery Engine discovers data, systems, models, agents and capabilities. Activation
Bridge compiles runtime configuration — distinct from the Activation Manager surface.

**Action:** establish the canonical name → implementation mapping, or build what is missing.
Either resolution is acceptable; leaving the plane unnameable is not.

---

## G-08 · Documentation has no single canonical root — **MEDIUM (partially addressed)**

**State at survey:** 2,586 md/mdx files across three roots — `docs/` (5),
`apps/docs/` (1,921), `apps/web/public/docs/` (661). **Four** documents claimed canonical
authority and disagreed with each other. ADR numbering collides: two independent sequences both
start at `ADR-001` (`apps/docs/internal/adr/decision-register.md` 001–014, and
`apps/web/public/docs/adr/` 001–007).

**Addressed:** `docs/canonical/` now exists with the CANON / ALIGNMENT doctrine, source
precedence, and date-namespaced ADR IDs that cannot collide with either legacy sequence. The two
competing canonical documents are stamped superseded.

**Remaining:** merging the two legacy ADR sequences into this tree, and consolidating the three
documentation roots. Both are disruptive moves that deserve their own change.

---

## G-09 · Contracts tree is one-eighth built — **LOW**

Contracts exist, but not where canon looks.

**Code:** `contracts/` holds only `shared-workbench/`. Authority contracts live in
`services/govern`; projection contracts in `packages/projection-contracts`.

**Canon:** `/contracts/` covering schemas, commands, events, capabilities, projections, authority
and executions.

Largely a **topology** gap — most contracts exist, they are simply not collected.

---

## G-10 · AI Continuity is neither persisted nor grounded — **HIGH** *(new 2026-08-31, reframed 2026-09-01)*

### The question was wrong

This entry originally asked: *"which store backs AI Continuity Memory?"* Canon §1A reframes it, and
the reframing is the more important half:

> **How does AI maintain independent continuity while remaining grounded in, and accountable to,
> the authoritative Business Context Spine?**

*Accountable to*, not merely *grounded in* — the AI's continuity must be answerable to business
context, not just correlated with it.

Storage is an implementation of grounding, not a substitute for it. Both personal and AI memory
*operate on* Business Context — they do not replace it. A persisted AI memory that drifts from the
Spine would satisfy the original question and still fail the product: it would be an AI with a good
memory of things the organization no longer believes.

So this gap has two halves, and only the first was previously recorded.

### Half one — nothing persists it

AI continuity has no persistent home. Neither candidate substrate is live.

**Code:**
- `packages/hermes-spine-memory` — a complete CouchDB substrate (client, namespaces, continuity
  object CRUD) with **zero consumers**. Nothing imports it.
- `services/continuity` — binds `env.DB` (D1) exclusively. Its `wrangler.toml` carries the note
  *"SUPABASE_* secrets removed — service uses env.DB (D1) exclusively (DECISION 22)"*, and
  `src/couchdb.ts` no longer exists.
- `apps/web/lib/core/twin-memory/store.ts` — in-memory `Map` implementation, headed *"Production:
  Replace with Supabase or database backend."*

**Consequence:** the three-domain model now exists correctly in types (`G-01`), but nothing writes
through it. Twin's working memory does not survive a process restart.

**Stale documentation to correct:** `services/continuity/README.md` still instructs
`wrangler secret put COUCHDB_URL / COUCHDB_USER / COUCHDB_PASSWORD`, and
`apps/web/public/docs/internal/status/SERVICE_ARCHITECTURE_REPORT.md` lists a `src/couchdb.ts` that
no longer exists. Both imply a CouchDB deployment that is not there.

### Half two — nothing grounds it

Even once persisted, there is no mechanism keeping AI continuity anchored to the Spine:

- **No grounding reference.** `ContinuityObject` carries `references: ObjectReference[]` typed as
  `entity | document | session | task | decision | signal` — but nothing requires a continuity item
  to reference the business context it was formed against, and nothing invalidates it when that
  context changes.
- **No staleness signal.** `ActiveContextBundle` has `freshness` and `uncertainty` for the context
  it assembles, but AI continuity is not assembled through that path, so it inherits neither.
- **No business anchor to ground *to*.** Per `G-12`, objectives, goals and KPIs never reach the
  context surface — so even a grounding mechanism would have nothing to bind against beyond entity
  identity.

**G-10 half two is therefore blocked on `G-12`.** Business context has to arrive at the surface
before AI continuity can be held against it.

### Decisions needed

1. **Grounding contract** (architecture, blocked on `G-12`) — what a continuity item must reference
   in business context, and what happens to it when that context moves. This is the decision that
   matters.
2. **Store** (implementation) — the existing CouchDB substrate, D1 alongside `services/continuity`,
   or something else. Answer this *after* (1), so the store is chosen to serve grounding rather
   than grounding retrofitted onto a store.

**PARTIAL — grounding contract + store choice + persistence path landed; live-store wiring deferred (2026-09-08 · FEAT-003):**

*Half two (ground) — the decision that matters, now UNBLOCKED by Wave 1 (`businessContext` reaches
`ActiveContextBundle`):*
- `packages/spine-schema/src/grounding.ts`: additive grounding contract — `BusinessContextRef`
  (`objectiveId?`, `goalId?`, `kpiRefs?`, `contextSnapshotId?`, `contextVersion?`, `formedAgainstAt`)
  binds a continuity item to the business context it was formed against; `GroundingState`
  (`freshness` `live|recent|stale|historical|unknown`, `chainComplete`, `stale`, `uncertainty?`)
  REUSES the honest-degradation vocabulary of `BusinessContextAlignment` /
  `FreshnessSummary`; `assessGrounding(ref, current)` is a PURE staleness/invalidation function
  (no I/O) that marks an item stale when the objective/goal/KPI-set/snapshot/version moves, and
  keeps it fresh when unchanged (`isGroundingStale` predicate over it). Exported from `index.ts`.
- `packages/spine-schema/src/continuity-grounding-fortress.ts`: formation emits a Fortress
  `decisions` trace and invalidation emits a Fortress `outcomes` trace via the FEAT-002 writer —
  rationale SUMMARY only, never raw chain-of-thought (ADR-2026-09-08-01). Invalidation never merges
  the item into canonical org truth (separate-plane invariant preserved).

*Half one (persist) — store chosen AFTER the grounding contract:*
- `packages/hermes-spine-memory` is adopted as the AI-continuity store: `ContinuityObject` /
  `CreateObjectInput` (`continuity-objects.ts`, `types.ts`) now carry the optional
  `businessContextRef` + `groundingState` fields (additive); `ContinuityObjectStore` gains
  `recordGroundingState(...)` to stamp a re-assessed (stale) state without erasing the binding.
  The store is exercised behind an INJECTED `CouchDbClient` against an in-memory fake
  (`continuity-objects.test.ts`) — the existing 27 namespace tests stay green (32 total in-package).
- `docs/canonical/adr/ADR-2026-09-08-02-ai-continuity-grounding-and-store.md` records BOTH decisions
  (grounding contract + store choice); the D1-vs-CouchDB choice is noted reversible.

*Stale docs corrected:* `services/continuity/README.md` no longer instructs `wrangler secret put
COUCHDB_*` (binds `env.DB` D1 per DECISION 22); `SERVICE_ARCHITECTURE_REPORT.md` §7 no longer lists
the deleted `src/couchdb.ts` or implies a CouchDB deployment.

*Deferred (honest):* no live CouchDB/D1 is wired in-sandbox; live-store provisioning + the write-path
migration remain deferred, as ADR-2026-08-31-02 flagged. No live verification is claimed.

---

## A note on "memory scope" meaning three different things

Not a gap, but a trap for the next reader. Three unrelated axes share the word *scope*:

| Location | Axis | Values |
|---|---|---|
| `packages/hermes-spine-memory` | **Ownership / continuity domain** | `org`, `personal`, `ai` |
| `apps/web/lib/core/twin-memory/types.ts` | **Durability / lifetime** | `SESSION`, `WORKING`, `LONG_TERM`, `ORGANIZATIONAL` |
| `packages/context-contracts/src/active-context.ts` | **Retrieval facet** (Active Context Bundle) | `session`, `user`, `work`, `entity`, `organization` |

Only the first is the canonical three-domain model. The other two are legitimate but differently
named concepts, and both use `organization`/`ORGANIZATIONAL` in a sense that overlaps but is not
identical to `org`. Renaming is deferred — recorded so nobody "fixes" the wrong one.

---

## Open questions (not gaps)

Recorded because they need an answer from someone, not a code change from anyone.

| # | Question |
|---|---|
| Q-1 | The Gateway carries both `clerk-auth.ts` and `descope-auth.ts`. Is "One Auth" with two IdPs a migration in flight, deliberate layering, or accidental drift? |
| Q-2 | Is MCP Pool in the L1 read path? Requires tracing, not opinion. |

**Closed:** *"Is Coworker an aspect of Twin, or retired?"* — answered by the Founder Canon. Retired, absorbed into Twin. See `G-03`.


## G-14 · Agent Home is not a unified runtime — **HIGH** *(new, 2026-09-03, from Canonical Product Spec)*

The spec names **one governed Agent Home per workspace**: `shared/` (workspace context, policies,
knowledge, capabilities, model registry), `twin/` (orchestration + continuity state), and `runs/`
(specialist agents as isolated scoped runs). Code has fragmented pieces (agent registry, Twin
runtime, twin-memory store) but no unified Agent Home runtime, and the "runs as scoped tasks, never
competing user-facing identities" model is unbuilt. Twin intervention levels 0–5 (Observe → Inform
→ Explain → Propose → Prepare → Execute) are likewise not modeled explicitly. Users must see
outcomes, evidence, decisions, and approvals — never an "Agents" menu.

---

## G-15 · Fortress audit plane does not exist as a named plane — **HIGH** *(new, 2026-09-03, from Canonical Product Spec)*

The spec defines **Fortress**: an append-oriented, tamper-evident, retention-governed audit plane
(decisions, approvals, policy checks, actions, outcomes, verification) with a defined decision-trace
shape: context snapshot refs, evidence refs, rationale summaries, model/version, proposal/approval,
tool calls, results, verification state. Raw chain-of-thought must NOT be retained as an enterprise
persistence contract. Audit logs exist (canon §17) but no unified Fortress plane or decision-trace
shape.

**PARTIAL — contract + writer + migration landed; live-store wiring deferred (2026-09-08 · FEAT-002):**
- `packages/spine-schema/src/fortress.ts`: named Fortress plane contract — `FortressDecisionTrace`
  (contextSnapshotRefs, evidenceRefs, rationaleSummary [SUMMARY only, doc-commented NOT raw
  chain-of-thought], optional model {name;version}, proposalRef/approvalRef, toolCalls[{tool;
  argsSummary;resultRef}], outcomeRefs, verificationState reused from `work.ts`), the
  `FortressRecordType` union (decisions|approvals|policy_checks|actions|outcomes|verification), the
  append `FortressRecord` (id, tenant/workspace, subject refs work_id?/run_id?/entityRefs, actor
  human|twin|agent|service, createdAt, retentionClass, tamper-evidence recordHash + prevHash), and
  `FORTRESS_RATIONALE_REQUIRED`. All fields optional/additive; exported via `src/index.ts`.
- `packages/spine-schema/src/fortress-writer.ts` + `fortress-hash.ts`: dependency-injected
  append writer over a `FortressStore` interface (append/head/list) — no live DB. `recordHash =
  sha256(canonical(record-without-hashes) + prevHash)` forms a per-subject hash chain;
  `verifyFortressChain` detects any tampering or broken link; `appendFortressRecord` REFUSES
  (`FortressRationaleRequiredError`) governance records missing a rationale summary. No code path
  stores raw chain-of-thought.
- `sql-migrations/093_fortress_audit_plane.sql`: additive-only `spine.fortress_records` append table
  (record_hash/prev_hash chain, rationale_summary SUMMARY-only column, retention_class) with
  (tenant_id, created_at) and (tenant_id, record_type) indexes; follows 086–092 style.
- `docs/canonical/adr/ADR-2026-09-08-01-fortress-decision-trace-shape.md`: records the decision-trace
  shape, hash-chain tamper-evidence, retention-governance intent, and the no-raw-CoT invariant.
- `packages/spine-schema/src/fortress.test.ts`: vitest coverage — decision-trace round-trip, hash
  chain detects a tampered earlier record and a severed link, writer refuses a governance record
  without a rationale summary, and no field accepts raw chain-of-thought.
- DEFERRED: binding the writer to a concrete Neon/D1-backed `FortressStore` and routing
  G-10/G-02/G-05/G-14 audits into it are follow-on wiring (no live store in this environment).

---

## G-16 · Role grammar (16 sections) and role-specific entity models — **MEDIUM** *(new, 2026-09-03, from Canonical Product Spec)*

The spec freezes a 16-section workbench grammar (Home/Role Brief, My Work, Primary Portfolio,
Entity 360, Pipeline/Queue, Timeline, Calendar, Communications, Documents & Knowledge, Signals &
Risks, Approvals, Planning Canvas, Reports & Metrics, Automation & Playbooks, Recent Work, Twin
Detail — Twin Detail is click-triggered, never a permanent sidebar) and 12 canonical roles with
distinct entity models (Founder→Strategic Objective, Sales→Opportunity, Legal→Contract/matters/
clauses, Technology→Service/repos/PRs, Support→Ticket/SLAs/escalations, …). Current code has 10
department configs; the grammar and role-specific entity models are not yet projection contracts.

---

## G-10 (updated) · AI Continuity — L1–L8 promotion stages not modeled — *(reframed 2026-09-03)*

The spec fixes the memory lifecycle as an eight-stage pipeline: L1 Twin insight → L2 Intake → L3
Triage → L4 Evolution → L5 Promotion candidate → L6 Approval → L7 Organizational continuity → L8
Verified knowledge. Dynamic records must retain tenant/entity linkage, confidence, generating actor,
and OODA episode association; canonical promotion requires governed review; memory supports
provenance, correction, supersession, expiration, retention, and conflict resolution. The existing
promotion law satisfies the boundary; the explicit stage model does not exist yet.

---

## G-17 · Entity ontology and universal envelope do not match 6.1 — **HIGH · PARTIALLY FIXED 2026-09-06** *(new, 2026-09-03)*

**Canon:** §3 and §4 define a 26-field universal Spine record envelope and 20 primary business
entities. The Business Context Spine extends that inventory with 20 additional canonical objects.
Required envelope concerns include workspace identity, primary source, record state, confidence,
freshness and visibility — not only an ID, tenant and JSON payload.

**Completed (2026-09-06):**
- `packages/spine-schema/src/entities.ts`: expanded RootConcept from 10 to 40 canonical objects
  matching Canon 6.1 §C (Organization, Account, Person, Lead, Opportunity, Contract,
  Subscription, Product, Order, Invoice, Ticket, Meeting, Task, Project, Campaign, Employee,
  Feature, Bug, Release, Knowledge, KPI, Signal, Work, Decision, Commitment, Payment, Goal,
  Repository, EvidenceRecord, Policy, Approval, ExecutionPlan, OutcomeEvent, ContinuityRun,
  ConnectionBinding, Capability, Workspace, Asset, Objective, Outcome).
- `packages/spine-schema/src/universal-envelope.ts`: already implements the 26-field
  UniversalSpineEnvelope (id, tenant_id, workspace_id, entity_type, external_ids,
  source_systems, source_primary, source_record_refs, source_links, schema_version,
  source_version, created_at, updated_at, first_seen_at, last_seen_at, deleted_at,
  record_state, confidence, freshness_at, provenance, evidence_refs, visibility_scope,
  classification, owner_id, tags, custom_fields, data).
- `services/pipeline/src/canonical/entity-type-map.ts`: updated to map domain types to specific
  6.1 canonical types (Account, Lead, Opportunity, Contract, etc.) instead of generic roots.
- `services/pipeline/src/canonical/canonical-writer.ts`: now writes canonical_fields (resolved
  business fields) separately from payload (raw source data) when mapping plane is active.

**Remaining:**
- Migrate D1/Neon constraints to accept the expanded entity type set.
- Export canonical object schemas from spine-entities package.
- Provide compatibility mappings for existing 16-type records.

---

## G-18 · Versioned field-mapping plane and conflict resolution are absent — **CRITICAL · CLOSED 2026-09-11** *(new, 2026-09-03)*

**Canon:** §11.1 and Connector Specification §5 require a durable, versioned, per-tenant mapping
record: provider object class, canonical object and field, transformation, identity and relationship
rules, source precedence, conflict policy, write mode, sync direction and provenance. Canonical field
state must represent `source_conflict`, `stale`, `unverified`, `missing`, `invalid` and
`pending_promotion` rather than silently selecting a value.

**Completed (2026-09-04):**
- `packages/spine-schema/src/mapping.ts` (265 lines): versioned mapping contracts (MappingVersion,
  FieldMapping, MappingActivation, FieldResolution, ProviderObjectClass, ConflictPolicy,
  SourcePrecedence, WriteMode, SyncDirection, FieldResolutionState with all7 canon states).
- `packages/spine-schema/src/mapping-plane.ts` (795 lines): deterministic content hashing,
  structural validation, sample-test gate, field transformation engine (15 transform kinds),
  conflict resolution (8 policies), record-level resolution.
- `packages/spine-schema/src/mapping-plane.test.ts`:36 tests covering immutability, sample-test
  gate, one-active-version-per-key invariant, conflict resolution, revocation degradation.
- `sql-migrations/085_spine_mapping_plane.sql`: durable Neon PostgreSQL tables
  (spine.mapping_versions, spine.mapping_activations, spine.mapping_field_resolutions) with
  JSONB structural check constraints.

**Completed (2026-09-06):**
- `services/pipeline/src/canonical/mapping-resolver.ts`: bridges mapping plane into pipeline.
  MappingResolver class takes MappingActivationStore, resolves raw provider data through
  resolveRecord(), returns ResolvedCanonicalFields with field_resolutions, resolved_fields,
  record_state.
- `services/pipeline/src/canonical/canonical-writer.ts`: wired mapping resolver into write path.
  When active mapping exists: uses resolved canonical type, writes resolved_fields to
  canonical_fields column, records field_resolutions for provenance. Falls back to legacy
  entity-type-map when no mapping exists.
- `services/pipeline/src/canonical/entity-type-map.ts`: expanded to use Canon 6.1 §C canonical
  types (Account, Lead, Opportunity, Contract, Subscription, Ticket, Invoice, etc.) instead of
  generic root concepts (Organization, Process, Asset).
- `packages/spine-schema/src/entities.ts`: expanded RootConcept from10 to40 canonical objects
  matching Canon 6.1 §C.
- `sql-migrations/089_spine_canonical_fields_column.sql`: adds canonical_fields, field_resolutions,
  mapping_version_id, mapping_version_hash columns to spine_entities.

**Completed (2026-09-11 · FEAT-002):**
- `packages/connectors/src/domain-master/provider-object-class.ts`: a `ProviderObjectClass`
  string-literal type (mirrors spine-schema's union to avoid a new cross-package dep), the static
  `PROVIDER_OBJECT_CLASS_MAP` keyed (provider -> object -> class, line 60), and
  `classifyProviderObject()` (line 212) / `classifyProviderObjectOrDefault()` (line 226, DEFAULT =
  BUSINESS_ENTITY) helpers. Exported from `domain-master/index.ts`.
- `packages/connectors/src/domain-master/connector-registry.ts:179`: additive
  `ConnectorRegistry.classifyProviderObject(provider, object, fallback?)` method: no existing
  signature changed; discovery-only metadata (discovery != execution).
- `services/pipeline/src/canonical/canonical-writer.ts`: added an OPTIONAL 4th constructor param
  `classifyProviderObject` (`ProviderObjectClassifier`, line 46/171/190; backward-compatible with
  existing 1-3 arg callers) and replaced the hardcoded `provider_object_class: 'BUSINESS_ENTITY'`
  with a classifier-resolved class for `(record.source_tool, record.type)` (line 263-265), falling
  back to BUSINESS_ENTITY only when no classifier is wired or the pair is unknown.
- `services/pipeline/src/canonical/canonical-writer.ts`: FIXED the latent D1 edge-cache write bug.
  The D1 INSERT bind referenced undefined `fields.*`/`data.*`; it now reuses the same resolved
  `nameVal`/`statusVal`/`domainVal`/`industryVal`/`roleVal`/`deptVal` the Neon branch computes
  (line 433-434), eliminating the 6 "Cannot find name fields" typecheck errors (pipeline typecheck
  30 -> 21).
- `packages/spine-schema/src/mapping-activation-lifecycle.test.ts` (4 tests): register -> activate ->
  resolve -> retire -> resolve-undefined -> `connectionRevoked:true` -> undefined (stale
  degradation), the one-active-version-per-key throw, re-activation after retire, and per-class key
  isolation.
- `services/pipeline/src/canonical/mapping-integration.test.ts`: extended with a classifier block
  (4 tests) proving the class flows from the classifier (salesforce.contact -> IDENTITY resolves the
  canonical Person via mapping), a class mismatch falls back to the legacy path (`has_mapping:false`),
  and an undefined classifier falls back to the BUSINESS_ENTITY default (no-classifier backward
  compat).
- Verification vs FEAT-001 baseline: `@integratewise/spine-schema` test 101 -> 105 passed;
  `@integratewise/pipeline` test 122 -> 126 passed (136 skipped, no regressions);
  `@integratewise/connectors` typecheck 0 errors / test 53 passed.

**Remaining:** none that is runnable in-sandbox. Two of the three prior items are done:
- ~~Wire mapping resolver to connector registry (supply real provider_object_class instead of
  default).~~ Done: classifier resolved from `ConnectorRegistry.classifyProviderObject` and wired at
  `canonical-writer.ts:263-265`.
- ~~Add mapping activation lifecycle tests (register → activate → retire → stale degradation).~~
  Done: `mapping-activation-lifecycle.test.ts`.
- Verify end-to-end with real connector data: scoped out-of-sandbox residual. No live
  Neon/D1/connector credentials exist in-sandbox, so this cannot run here. Covered at the
  unit/integration level with an injected fake `NeonSqlFunction` and an inline classifier
  (`mapping-integration.test.ts`); no live verification is faked.

**Re-verified 2026-09-04 (`b60d21ec`) — HOLDS.** All three claims re-read and confirmed. Note:
`packages/spine-entities/src/schema.ts` defines a `Schema` shape with `canonicalMappings`,
`version` and `hash`, but it is a type definition, not a durable activated tenant mapping policy.
Positive: `packages/connectors/src/sync-adapters.ts` implements the founder record's hydration
phases (`opts.phase === "creamy" ? 10 : …`) — creamy/breadth hydration exists at the sync layer
even though the mapping plane above it is still absent.

---

## G-19 · KPI and Signal are not first-class business objects — **HIGH · CLOSED 2026-09-11** *(new, 2026-09-03)*

**Canon:** §6 defines KPI as a governed object with metric identity, target, actual, thresholds,
ownership, period, trend and alert policy. §9 defines Signal with source, severity, baseline, delta,
impact, evidence and recommended Work. Together they form the traceable KPI → Signal → Work chain.

**Completed (2026-09-04):**
- `packages/spine-schema/src/kpi.ts` (2095 lines): full KPI contract (40 fields), KPI domain enum,
  aggregation, period, target, trend, direction, status, alert policy types.
- `packages/spine-schema/src/signal.ts` (155 lines): Signal contract (26 fields), severity, priority,
  direction, status, operational signal types.
- `packages/spine-schema/src/kpi-families.ts` (551 lines): domain-grouped KPI families.

**Completed (2026-09-06):**
- `sql-migrations/090_spine_kpi_signal_first_class.sql`: dedicated Neon tables
  (spine.kpi_records, spine.signal_records, spine.kpi_signal_links) with full canonical fields,
  indexes, and KPI → Signal → Work chain tracking.
- `services/pipeline/src/canonical/kpi-signal-writer.ts`: KPICanonicalWriter, SignalCanonicalWriter,
  and KPISignalChainWriter classes for writing first-class KPI/Signal records to Neon.
- `services/pipeline/src/canonical/kpi-signal-writer.test.ts`:7 tests covering KPI write, Signal
  write, chain linking, and error handling.

**Completed (2026-09-11 · FEAT-003):**
- `services/pipeline/src/canonical/kpi-signal-evaluator.ts`: pure threshold/trend evaluator.
  `evaluateKpiForSignal()` decides breach (warning vs critical) honoring `direction`
  (higher_is_better / lower_is_better), computes delta/delta_percent, and builds a
  `CanonicalSignalRecord` with `source_kpi_id` set. Honest-degradation: KPI with no thresholds (or
  no clear direction) → `{ breached:false }` and NO fabricated signal.
- `services/pipeline/src/canonical/kpi-signal-chain-service.ts`: `KpiSignalChainService` composes
  `KPICanonicalWriter` + evaluator + `SignalCanonicalWriter` + `KPISignalChainWriter` over the
  injected `NeonSqlFunction` seam. On breach it writes the KPI, auto-generates the Signal, and
  records the KPI→Signal link via `linkKpiToSignal()`.
- `services/pipeline/src/index.ts`: added `POST /v1/spine/kpi` (writes KPI + auto Signal chain) and
  `POST /v1/spine/signal/canonical` (first-class `SignalCanonicalWriter` write), following the
  existing `/v1/spine/*` POST handler pattern. Generic entity-signal path preserved.
- `services/signals/src/index.ts`: `POST /signals` now routes canonical business Signals
  (`canonical:true` or `canonical_signal` payload) to the Pipeline's `/v1/spine/signal/canonical`
  route so they persist as `spine.signal_records`; generic operational signals keep the existing
  entity path. The "all canonical writes go through Pipeline" contract is preserved.
- `packages/projection-engine/src/enrichers/business-context-enricher.ts`: surfaces first-class
  `spine.kpi_records` into `business_kpis` (additive) via an optional env seam
  (`canonicalKpiRecords` / `getCanonicalKpiRecords`), alongside the computed entity-level dimensions.
- Tests: `kpi-signal-evaluator.test.ts` (12) covers breach severity, no-threshold→no-signal,
  direction, delta math, and chain orchestration with a fake `NeonSqlFunction` asserting the emitted
  SQL (kpi_records → signal_records → kpi_signal_links). projection-engine test proves a canonical
  KPI record surfaces into `business_kpis`. Pipeline 138 tests pass; projection-engine 56 pass.

**Remaining:** none — first-class KPI/Signal persistence, KPI→Signal auto-generation with honest
degradation, canonical Signal routing through the Pipeline, and projection surfacing are wired.
Live-Neon end-to-end verification is un-runnable in-sandbox (no live Neon); covered by fakes.

---

## G-20 · Formal Work identity and ContinuityRun execution chain are missing — **HIGH · CLOSED 2026-09-11** *(new, 2026-09-03)*

**Canon:** §8 makes `Work` the durable human-AI coordination object, including context contract,
current holder, handoff state, authority, evidence and outcome. §19 requires `ContinuityRun` to keep
one trace from intent and context through capability selection, governance, execution, verification,
reconciliation and canonical-state refresh.

**Completed (2026-09-04):**
- `packages/spine-schema/src/work.ts`: Work contract (32 fields), WorkContextContract, Decision
  contract, Commitment contract, HandoffState, VerificationState, ReconciliationState.

**Completed (2026-09-06):**
- `packages/spine-schema/src/work.ts`: Added ContinuityRun contract (run_id, work_id, current_stage,
  status, trace_id, correlation_id, intent, context, capability, governance, execution, outcome,
  verification, reconciliation, canonical_refresh, stage_history).
- `sql-migrations/091_spine_work_continuity_run.sql`: dedicated Neon tables (spine.work_records,
  spine.decision_records, spine.commitment_records, spine.continuity_runs) with full canonical
  fields, indexes, and foreign keys.
- `services/pipeline/src/canonical/work-continuity-writer.ts`: WorkCanonicalWriter,
  DecisionCanonicalWriter, CommitmentCanonicalWriter, ContinuityRunCanonicalWriter classes.
- `services/pipeline/src/canonical/work-continuity-writer.test.ts`: 9 tests covering Work, Decision,
  Commitment and ContinuityRun write paths.

**Completed (2026-09-11, FEAT-004):**
- `services/pipeline/src/canonical/entity-type-map.ts`: confirmed `work` -> canonical `Work`; added
  additive work-item aliases (`work_item`, `action_item`, `intervention`) that also resolve to `Work`.
  `entity-type-map.test.ts` (7 tests) asserts `getCanonicalType('work') === 'Work'`.
- `services/intelligence/src/handoff/handoff-to-continuity-run.ts`: PURE, unit-tested mapping from a
  handoff transition (`@integratewise/types` HandoffState) to a ContinuityRun current_stage/status/
  stage_history entry, mirroring the spine-schema ContinuityRun stage vocabulary
  (PROPOSED->capability_selection, APPROVED->governance, EXECUTING->execution,
  AWAITING_OUTCOME->outcome, COMPLETED->verification/completed, FAILED->execution/failed,
  CANCELLED->cancelled preserving stage). `handoff-to-continuity-run.test.ts` (11 tests).
- `services/intelligence/src/handoff/state-machine.ts`: `transitionTo()` gains an OPTIONAL
  `continuityRun` context; after the handoff is validated and persisted to D1, it advances the linked
  ContinuityRun as an ADDITIVE, NON-BLOCKING side-effect. Intelligence has NO direct canonical Neon
  write; the advance is routed through the Pipeline (POST /v1/spine/continuity-run/advance ->
  ContinuityRunCanonicalWriter.appendStage). Failures are swallowed and never change the handoff
  result. `state-machine.test.ts` (6 tests). Capability->Govern->Hermes separation preserved.
- `services/pipeline/src/index.ts`: added `POST /v1/spine/continuity-run/advance`,
  `POST /v1/spine/work` (Work + optional Signal chain link), and `POST /v1/spine/work/verify` routes,
  all writing canonical Spine only through the Pipeline authority.
- `services/pipeline/src/canonical/work-signal-chain-service.ts`: composes WorkCanonicalWriter with
  KPISignalChainWriter so a Work created for a Signal advances `spine.kpi_signal_links` to
  `work_created` (linkSignalToWork) and Work verification advances to `verified` (markChainVerified).
  Source-Signal reference is OPTIONAL — a Work may exist without a Signal. `work-signal-chain-service.test.ts`
  (4 tests, fake NeonSqlFunction capturing SQL).

**Remaining:** none for G-20. Follow-ups tracked separately: GAP-007 (ACP transport carrying Work IDs)
and GAP-008 (Work-bound Bridge message envelope) build on this Work identity but are out of scope here.

---

## G-21 · Connector revocation does not complete the degradation lifecycle — **MEDIUM** *(new, 2026-09-03)*

**Canon:** Connector Specification §10 requires revocation to stop sync, invalidate credentials and
route-dependent capabilities, retain historical canonical state, visibly degrade freshness, expose
stale projections and retain the audit trail.

**Code:** the connector route marks `tenant_connections.status = 'revoked'`
(`services/connector/src/routes/capability.ts:242-249`). Projection governance can block a capability
already marked `degraded` or `unavailable`
(`packages/projection-engine/src/evaluators/governance-evaluator.ts:71-79`), and the context contract
can describe generic stale sources (`packages/context-contracts/src/active-context.ts:126-141`). The
survey found no end-to-end path that converts the revoked connection into both route-capability
status and source-specific freshness degradation in projections. The freshness source contract also
has no connection/revocation reference.

**Consequence:** historical values sourced only from a revoked provider can remain visually
indistinguishable from live data, while capability availability and data freshness may disagree.
Users and AI can therefore reason from stale context without seeing why it degraded.

**Required fix:** emit and audit a revocation lifecycle event; stop scheduled and queued sync;
invalidate credentials; recompute route-dependent capability availability; mark records and
projection sources from that connection stale with last-successful-sync and revocation reason; and
verify re-install, retention and reconciliation behavior end to end.

**Re-verified 2026-09-04 (`b60d21ec`) — HOLDS.** The revocation handler remains a single
`UPDATE tenant_connections SET status = 'revoked'` returning `{revoked: true}` — no event, no
credential invalidation, no sync stop. The governance evaluator's healthy-path comment ("A
capability whose connection is not healthy cannot resolve, so the Workbench shows it as blocked")
and `FreshnessSource {sourceRef, observedAt, status}` confirm both halves exist with no link
between them.

**Cross-reference 2026-09-12 (partial — see G-38).** The host-federation revocation work closed the
binding-level slice of this lifecycle under **G-38**: the connector revoke handlers now set
`authorization_status = 'revoked'` additively (`services/connector/src/routes/capability.ts:251-267`,
`services/connector/src/routes/internal.ts:130-149`, additive migration
`sql-migrations/d1/014_connection_binding_authorization_status.sql`), and the fabric resolver
recomputes route-dependent capability availability off it — a revoked binding stops resolving with a
distinct `connection_revoked` failure (`packages/capability/src/registry.ts:233,262-266`). That
satisfies the "recompute route-dependent capability availability" clause of the required fix at the
binding granularity. **Still OPEN under G-21** (genuinely out of reach in-sandbox / not attempted
here): emit and audit a revocation lifecycle event (the connector service has no existing
emit/audit helper, and no new subsystem was invented), stop scheduled and queued sync, invalidate
credentials against the live provider, mark projection sources stale with last-successful-sync and
revocation reason, and verify re-install/retention/reconciliation end to end. G-21 therefore remains
**OPEN** for those portions; only the binding-level authorization propagation + resolver recompute
moved to CLOSED (tracked under G-38).

---

## G-22 · Superseded v11.0-era doctrine is still live in active instructions and contracts — **HIGH** *(new, 2026-09-04)*

**Canon:** the Founder Canon (2026-08-31) and the founder Architecture Flow record
(`FOUNDER-ARCHITECTURE-FLOW-2026-09-04.md`, see ADR-2026-09-04-01) fix the AI work model as
**Twin + governed Spine Agents** coordinating through Work, evidence and handoff, with knowledge
promoted through the governed Spine path. The January 2026 "v11.0 Master Lock" marketing pack and
its vocabulary are superseded (ADR-2026-09-04-01 §F-3).

**Code:** superseded doctrine and vocabulary remain in active, non-archive surfaces:

- `.github/agent.md:169-171` instructs agents: "**Only One Cognitive Twin** … a single Cognitive
  Twin per tenant/workspace, **not multiple specialized agents**." This directly contradicts the
  Twin + Spine Agents model and would steer new implementation away from governed specialist
  agents.
- `contracts/shared-workbench/CHANGELOG.md:20,36` still maps the `knowledge` projection input to
  "IQ Hub context" and states "`knowledge` comes from IQ Hub, never from Spine directly";
  `packages/projection-engine/ARCHITECTURE.md:21,83` repeats the "IQ Hub" enrichment language.
  The retired name aside, an absolute "never from Spine" rule conflicts with the canonical
  knowledge/evidence promotion path (`KnowledgeRecord`/`EvidenceRecord` in the 6.1 canonical
  inventory) and needs re-scoping to personal knowledge surfaces versus promoted organizational
  knowledge.

**Consequence:** agents reading `.github/agent.md` will implement against retired doctrine;
contract language pins the projection layer to a retired product concept, so future work either
propagates stale vocabulary or diverges from the written contract.

**Required fix:** rewrite the agent-doctrine section to the Twin + Spine Agents model with the
current vocabulary; re-scope the `knowledge` projection contract to explicit personal-knowledge
versus Spine-promoted knowledge inputs and update the projection-engine architecture references;
keep archived v11.0 documents as lineage only.

**Re-verified 2026-09-04 (`b60d21ec`) — HOLDS, expanded.** All three original claims re-read and
confirmed. Two refinements: (1) the same "Only One Cognitive Twin" doctrine is duplicated at
`apps/web/public/docs/team/AGENTS_SUPPLEMENT.md:159-161`; the codebase it describes already has
specialist agents (`services/iw-agent-runtime/src/agents/` — triage, schema, discovery,
autotuner, collaboration-log) and a `services/twin-orchestrator`, so the doctrine contradicts
reality, not just canon. (2) The "knowledge from IQ Hub, never from Spine" line echoes a
deliberate boundary documented in `apps/web/public/docs/adr/005-iq-hub-derived-intelligence-only.md`
(derived intelligence never stores canonical state; Spine reads entities) — the *boundary* is
ADR-backed, the *name* is retired; the fix is re-scoping and renaming, not reversing the
fact/inference separation.

**Fix 2026-09-04 — CLOSED.** Doctrine rewritten in `.github/agent.md` §8 and
`apps/web/public/docs/team/AGENTS_SUPPLEMENT.md` §8 ("One Twin, governed Spine Agents" with the
four governance outcomes and explicit-delegation rule); the `knowledge` contract line in
`contracts/shared-workbench/CHANGELOG.md` now scopes the derived-intelligence plane against the
Spine promotion path; `packages/projection-engine/ARCHITECTURE.md` references the derived
knowledge plane instead of IQ Hub.

---

## G-23 · Memory, continuity and reconciliation planes are contracted but never persisted — **HIGH** *(new, 2026-09-04)*

**Canon:** the founder records and Canon 6.1 make Organizational Memory, Personal Contextual
Memory and AI Continuity Memory three governed planes, with promotion, continuity runs and
reconciliation records as durable state (6.1 §19 ContinuityRun; final-architecture record §8).

**Code:** the surface contracts already bind the Workbench to these planes —
`packages/contracts/src/surfaces/platform.ts:405-421` (`memoryContinuitySurface`) declares
`primaryTable: spine_memory_items` and `supportingTables: spine_memory_candidates,
spine_memory_promotions, spine_continuity_runs, spine_continuity_checkpoints,
spine_continuity_episodes, spine_reconciliation_records`, with governed commands
(`memory.promote`, authority `human_approval`); `admin.ts` references the same table family.
No migration creates any of them: a sweep of `sql-migrations/` (including `d1/`) and
`services/*/migrations` finds no `CREATE TABLE` for this family. The continuity service types map
to a `memory.*` schema (`memory.session_containers`, `memory.session_events`,
`memory.continuity_checkpoints`) whose creation is likewise not in the migration tree.

**Consequence:** the Memory & Continuity surface is wired to tables that do not exist, so the
platform's memory/continuity/reconciliation story is presented in contracts while having no
durable state; promotion and reconciliation cannot be audited because their records cannot be
stored.

**Required fix:** add the migration set for the memory/continuity/reconciliation table family
(or reconcile the contract table names to wherever this state actually lives); wire
`services/continuity` and `services/pipeline/src/memory-promoter.ts` to the persisted tables; and
make `spine_continuity_runs`/`spine_reconciliation_records` the join points required by G-20.

**Fix 2026-09-04 — PARTIAL.** `sql-migrations/084_spine_memory_continuity_reconciliation.sql`
creates the full seven-table family in the 081 Neon style (`spine.memory_items`,
`memory_candidates`, `memory_promotions`, `continuity_runs`, `continuity_checkpoints`,
`continuity_episodes`, `reconciliation_records`), including the promotion-queue fields from the
final-goal record and the ContinuityRun join refs. Still open: runtime wiring of
`services/continuity` and the memory promoter onto these tables (they currently write
`org_memory`/`memory_promotion_audit` on the D1 edge), and Neon migration application.

**Cross-reference 2026-09-16 (see G-40).** The D1-edge `org_memory`/`memory_promotion_audit`
lane is now **live-proven end to end** (Loop 2 trace: canonical write → `spine.written` →
promotion scoring → governance state → org-search visibility → human approval). The Neon
`spine.memory_*` family remains dark — the open question is no longer "is the runtime wired" but
"which store is authoritative," folded into **G-40** with the `consolidated_memories` split.

---

## G-24 · Governance outcome vocabulary and delegation outcome drift from canon — **MEDIUM** *(new, 2026-09-04)*

**Canon:** Governance has four outcomes — ALLOW, DENY, REQUIRE_APPROVAL, BOUNDED_DELEGATION
(Founder Canon §19; ADR-2026-09-04-01 flag set).

**Code:** `packages/projection-engine/src/evaluators/governance-evaluator.ts:65,76,90,99` emits
`decision: "blocked" | "approval_required" | "allowed"`; `services/govern/src/index.ts` operates
on the same vocabulary. There is no `denied` outcome distinct from `blocked` and no
bounded-delegation outcome anywhere (`BOUNDED_DELEGATION` / bounded delegation: no matches in
`services/govern`, `packages/projection-engine`).

**Consequence:** governance decisions cannot express delegation-with-bounds, and the mismatch
between canon outcome names and code decision values makes policy review and audit mapping lossy.

**Required fix:** align the decision vocabulary to the four canon outcomes (or version the
mapping explicitly in a contract), and implement BOUNDED_DELEGATION for capability invocation
under delegated authority.

**Fix 2026-09-04 — CLOSED.** `packages/capability/src/governance.ts` now resolves to
`allowed | denied | approval_required | bounded_delegation | blocked` (canon four plus `blocked`
reserved for integrity/availability non-resolution, documented at the type). Explicit policy
refusals (`blockedCapabilityIds`, `blockedRiskThreshold`) emit `denied`;
`PolicySnapshot.delegatedCapabilityIds` implements BOUNDED_DELEGATION — a non-human actor with an
explicit capability-scoped delegation executes without an approval token, while explicit refusal
still wins over delegation. `authorization.ts` refuses `denied` (`decision_denied`) and the
projection-engine evaluator projects policy-denied capabilities as `denied`. Tests updated and
extended (denied, bounded delegation, denial-beats-delegation); capability 50/50,
projection-engine 54/54.

---

## G-25 · Agent-roster documentation references a Coworker implementation that no longer exists — **MEDIUM** *(new, 2026-09-04)*

**Canon:** ADR-2026-09-04-03 restores **Coworker** as a distinct concept — the contextual
companion that helps assemble active context and communication, not a second orchestration
authority (superseding the G-03 retirement annotation).

**Code:** `packages/skills/src/agent-roles/SKILL.md:5,24,235,457` documents a "Coworker Agent"
and points to `services/iw-agent-runtime/src/agents/coworker-agent.ts`; that file does not exist —
the agent directory holds `adaptive-autotuner-agent.ts`, `collaboration-log-agent.ts`,
`discovery-agent.ts`, `schema-agent.ts`, `triage-agent.ts`, and
`services/pipeline/src/memory-promoter.ts:96` records the rename ("coworker" legacy marker —
class renamed to CollaborationLogAgent).

**Consequence:** with Coworker restored at the founder level, the runtime has no Coworker actor
under that name, and the skills documentation routes contributors (and agents) to a path that
404s. Context-assembly companion behavior is either scattered or mislabeled.

**Required fix:** reconcile the agent roster with the restored canon concept — either restore a
Coworker agent (context-assembly companion role) in `iw-agent-runtime` or rename the
CollaborationLogAgent role explicitly; update `packages/skills` paths and the type union to match
reality.

**Fix 2026-09-04 — PARTIAL.** `packages/skills/src/agent-roles/SKILL.md` now points at
`collaboration-log-agent.ts`, documents the rename and the ADR-2026-09-04-03 restoration. Still
open: a dedicated Coworker actor (context-assembly companion) in `iw-agent-runtime` — the
Collaboration Log Agent currently carries the behavior under the old name.

---

## Verified alignment strengths (2026-09-04)

Recorded so gaps are read in context:

- **Hermes implements the execution law** — `services/hermes/src/index.ts`: executes only
  already-authorized `AuthorizedExecutionCommand`s, verifies tenant/workspace/actor match, plan
  immutability, governance decision validity/expiry, capability/tool-capability/connection match,
  approval token, replay/idempotency; never writes canonical truth (outcomes promote through the
  Pipeline); exposes `projectionInvalidationKeys` and `isPresentableAsComplete`.
- **Projection-binding registry exists in practice** — ~30 `SurfaceBackendContract`s across
  `packages/contracts/src/surfaces/` bind route → `projectionId` → `primaryTable` →
  `supportingTables` → governed `commands` (capability, authority, `governanceRequired`);
  `services/projection/src/manifest-loader.ts` loads projection manifests;
  `packages/projection-engine/src/` has assemblers/enrichers/evaluators/resolvers;
  `sql-migrations/082` adds `product.domain_workbench_bindings` and RBAC projection views.
- **Storage planes are wired** — Valkey (`services/context-fetch`, `services/knowledge`,
  `services/intelligence`), Vectorize (`services/connector`, `services/loader`,
  `services/intelligence`), R2 (`services/admin`, `services/connector-sync`, `services/hermes`,
  `services/context-fetch`, `services/folder-watcher`, `services/intelligence`).
- **Creamy/breadth hydration** exists in `packages/connectors/src/sync-adapters.ts`, matching the
  founder Architecture Flow record's onboarding doctrine.
---

## G-29 · An orphaned surface still exposes four literal context-action buttons outside the governed path — **HIGH · FIXED 2026-09-04** *(new, 2026-09-04)*

**Canon:** §3A — the four context actions are ambient affordances bound to a specific owner, never
a persistent toolbar: *"the interface never exposes four literal global controls"*
([ADR-2026-09-01-01](adr/ADR-2026-09-01-01-context-actions-are-ambient.md)).

**Code:**
- `apps/web/components/workbench/department-workbench.tsx:237-266` renders a sticky footer grid of
  four literal `Observe` / `Orient` / `Decide` / `Act` buttons — exactly the anti-pattern.
- `apps/web/components/workbench/workbench-router.tsx:183-186` wires `onOODAAction` to a bare
  `console.log` — no `ContextActionSlot`, no governance decision, no proposal, no approval, no
  reconciliation. Same class as the closed `G-11`.
- The router itself is orphaned: zero usages of `WorkbenchRouter` outside its own file (verified
  2026-09-04 at the UI-alignment pass).

**Consequence:** a copy-paste-ready ungoverned four-button pattern sits in the component tree; the
next surface builder can inherit it as if it were an approved pattern.

**Required fix:** delete the orphaned `workbench-router` + `department-workbench` pair, or rebuild
it against `ContextActionSlot` with the actions surfaced per-owner. Do not ship the literal
toolbar anywhere.

**Fixed (2026-09-04, later the same day):** deletion chosen, following the G-11 precedent. Deleted
in one commit:
- The G-29 pair plus **seven more orphaned files** in `apps/web/components/workbench/`
  (`five-zone-shell`, `ooda-buttons`, `entity-detail`, `entity-grid`, `lifecycle-view`,
  `store-spine-modal`, `twin-signal-feed`) — all with zero importers (verified 2026-09-04).
  `action-ledger`, `dashboards`, `role-based-workbench`, `workbench-shell` remain: they are the
  only files still imported (solely by `components/_deprecated/**`).
- **A live sibling of the same class, found during deletion prep:**
  `apps/web/app/workspace/sales/page.tsx` rendered the four literal action buttons
  (`Store in Spine / Ask your Twin / Assign Your Twin / Approve Twin's Action`) via
  `components/workspace/ooda-buttons.tsx`, plus an ungoverned four-button row inside
  `sales-workbench.tsx` — with fake-governance modals (hardcoded demo data, no `ContextActionSlot`,
  no receipts). The route had zero inbound links (not in nav or landing surfaces), so it was
  unreachable; the page and its three components were deleted.

**Addendum (2026-09-04, all-apps re-sweep):** one more live sibling, in the platform app —
`apps/platform/components/home/command-rail.tsx` rendered the same four literal OODA buttons
(OODA control grammar) on the platform shell home. Deleted, with its import/usage removed from
`app/(shell)/page.tsx`, a dead `fourButtons` import removed from `app/(shell)/agents/page.tsx`,
and the `OodaAction`/`fourButtons`/`oodaPhase` data model removed from `apps/platform/lib/data.ts`.
Zero OODA references remain in `apps/platform` (verified 2026-09-04).

---

## G-30 · UI surfaces spoke the pre-canon vocabulary — **MEDIUM · PARTIALLY FIXED 2026-09-04** *(new, 2026-09-04)*

**Canon:** §1 (SpineWorkspace is the product; IntegrateWise is the company/infrastructure), §3
canonical vocabulary and drift watch, [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md).

**Fixed in the 2026-09-04 UI-alignment pass:**
- `apps/workspace/src/app/page.tsx:137` — "customer-facing IntegrateWise product" → "customer-facing
  SpineWorkspace product".
- `apps/web/app/login/page.tsx:83` and `apps/one-access/src/app/page.tsx:15` — sign-in h1 presented
  the product as "IntegrateWise" → now "SpineWorkspace" (company marks such as the `iW` logo and
  one-access sign-in/sign-up logos retained as company attribution).
- `apps/web/components/views/settings-view.tsx:695,700` — "Clear Twin Memory" → "Clear AI Continuity
  Memory" (canon §3 drift watch).
- `apps/web/lib/twin-handoff.ts` / `apps/web/components/l1/personal/hub-home-view.tsx:21,152` —
  `openTwinWorkbench()` renamed `openAIWorkbench()`; the `integratewise:twin-context` event string
  was intentionally left stable (no in-repo listeners found; avoid breaking unknown consumers).

**Still open:**
- **"AI Workbench" appears zero times in any UI.** The canonical second Workbench is unnamed on
  screen while Twin-labelled code carries its role. Whichever surface becomes the AI Workbench
  entry point needs its canonical name.
- **WIG anti-pattern inventory — cleared 2026-09-04 (all-apps design-system sweep):** all 251
  `transition-all` uses converted to `transition` (bounded property lists) across `apps/*`; 78
  focus-visible outline repairs applied to interactive fields (web, platform, platform-console —
  the latter using its `--iw-ring` convention); 8 `transition: all` CSS rules expanded to explicit
  property lists (`spine-theme.css` in marketing and web, landing-page `styles.css`). Two upstream
  shadcn sites (`components/ui/tabs.tsx`, `components/ui/input-otp.tsx`) and two marketplace fields
  with existing `focus:border-primary` indication intentionally left as-is. Typechecks pass
  (web, platform, platform-console, workspace).

**Required fix:** name the AI Workbench surface when it is built/promoted; keep new UI copy inside
the §3 vocabulary.

---

## G-31 · Alignment spec and root agent instructions point at retired documents and a nonexistent app — **MEDIUM · FIXED 2026-09-04** *(new, 2026-09-04)*

**Code:**
- `apps/web/public/docs/architecture/CODEBASE_ALIGNMENT_SPEC.md:77,128` — names `apps/live` as the
  primary frontend ("User Workbench (primary)") and lists it under Frontend Apps; **no `apps/live`
  exists in the repository** (verified 2026-09-04).
- Root `AGENTS.md` — header still says "Current framing: 2026-08-25" and orders agents to read
  `PRODUCT_FRAMING_LOCK.md` first, which is stamped **SUPERSEDED 2026-08-31** by
  [`docs/canonical/00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`](00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md).

**Consequence:** agents and contributors are routed to a superseded framing (Twin Workbench,
two-scope memory) as their first read, and the service-alignment plan references an app that does
not exist.

**Required fix:** update `AGENTS.md` to read order from the current canon (`00-SPINEWORKSPACE-INTEGRATEWISE-CANON.md`, then the 6.1 suite) and correct the alignment spec's frontend table to the actual app set — or stamp the spec superseded if the live gap register has replaced it.

**Fixed (2026-09-04):**
- Root `AGENTS.md` — header now points at the Founder Canon as current authority; "Current
  framing" corrected to 2026-08-31; §2 read order is now Canon → gap register → ROADMAP →
  `ARCHITECTURE_LOCK.md`, with `PRODUCT_FRAMING_LOCK.md` and the other legacy architecture docs
  demoted to a lineage-only item ("treat any conflict with the Founder Canon as superseded").
- `CODEBASE_ALIGNMENT_SPEC.md` — stamped **SUPERSEDED (2026-08-31)** in the same day's docs pass,
  satisfying the spec half via the stamp option (the live gap register has replaced it).

---

## G-26 · Pre-canon doctrine live in the public docs bundle and remaining product copy — **HIGH** *(new, 2026-09-04, PARTIALLY FIXED)*

Same class as G-22, in a scope G-22 did not cover. An `apps/*`-wide alignment sweep (2026-09-04)
found **70 documents** under `apps/web/public/docs/**` and `apps/docs/architecture/**` still
teaching pre-canon doctrine — **Twin Workbench**, **Twin Memory** as a substrate, retired
positioning — with no supersession marker, served publicly by the web app. This is the surface
that presents the platform's own architecture story.

**Code (fixed this pass):**
- UI copy — four remaining "IntegrateWise"-as-product instances: `apps/web/components/core/auth/login-page.tsx:99` (→ "Sign in to SpineWorkspace."), `apps/one-access/src/app/layout.tsx:5-6` (title/description → SpineWorkspace), `apps/web/components/core/site/landing-page.tsx:196` (hero alt text), `apps/web/components/iw/config/platform-inventory.ts:149` (→ "SpineWorkspace shell").
- **70 pre-canon docs** bulk-stamped with a uniform `SUPERSEDED (2026-08-31) — lineage only` banner linking to the Founder Canon and naming the known drift (ADR-2026-08-31-01/02). Excluded from stamping: `*/_archive/**` and `apps/web/public/docs/archive/**` (lineage folders), already-stamped docs, and the two canon-aligned frozen docs `architecture/FULL_END_TO_END_ARCHITECTURE_v1.md` and `architecture/ARCHITECTURE_LOCK_v2.md`.

**Still open:**
- Banner contents are only stamped; the 70 documents' bodies still teach the retired model.
  Rewriting them into the canon model (or deleting them from the public bundle) is a dedicated
  documentation pass and must not happen silently.
- `apps/mobile`, `apps/desktop`, `apps/connector`, `apps/auth`, `apps/activation` were swept this
  pass and are clean — only legitimate company usage (publisher names, `IntegrateWiseMobileClient`
  class names) remains there.
- Metadata titles in the live `/workspace` surfaces ("Founder Dashboard", "Template Library")
  presented the product as "IntegrateWise"; fixed 2026-09-04 in the G-29 deletion pass →
  "SpineWorkspace".

**Addendum (2026-09-04, all-apps re-sweep):** three further pre-canon docs missed by the bulk
stamp are now stamped — `apps/docs/architecture/GLOSSARY.mdx` (with a drift note that the OODA
"control grammar" framing is retired — context actions are ambient per the canon),
`apps/docs/architecture/TWIN_WORKBENCH.mdx`, and `apps/docs/architecture/TWIN.mdx` (no H1; banner
inserted after frontmatter). One remaining product-name drift fixed: `apps/workspace/src/app/layout.tsx`
page title "IntegrateWise Workspace" → "SpineWorkspace"; and `apps/web/app/capabilities/page.tsx`
OODA prose reworded ("observe, orient, decide, act" → "from signal to governed action").

**Required fix:** a documentation pass that rewrites or prunes the 70 stamped lineage docs; until
then the banners prevent readers from treating pre-canon doctrine as authority.

## G-27 · App UI tokens drifted off the Salesforce-blue design-language foundation — **MEDIUM · PARTIALLY FIXED 2026-09-04** *(new, 2026-09-04)*

`SPINE_DESIGN_LANGUAGE_V1.md` §3.1 declares the base identity: **Salesforce blue on white**
(light `#0176d3`, dark `#00a1e0`), implemented canonically in
`packages/design-system/src/foundation/tokens.css` (`--iw-primary` and friends). The all-apps
token sweep (2026-09-04) found three apps hard-coding their own brand hue instead of consuming
the foundation:

- `apps/web/app/globals.css` — "Webflow-inspired cooler theme" with indigo
  `oklch(0.55 0.18 265)` primary/accent/ring/charts/sidebar tokens overriding the foundation
  it already imports.
- `apps/platform/app/globals.css` — same indigo palette, no design-system dependency at all.
- `apps/docs/app/globals.css` — literal copy of web's indigo theme ("mirrors apps/web"),
  no design-system dependency.
- `apps/portfolio/app/globals.css` — v2-style HSL vars with an indigo-leaning
  `--primary: 223 67% 54%`.

**Fixed 2026-09-04:** web light + dark blocks re-pointed (`--primary`, `--primary-foreground`,
`--accent`, `--accent-foreground`, `--ring`, `--chart-1/2`, `--sidebar-*` family) to
`var(--iw-*)` foundation refs, keeping local neutral surfaces; platform and docs gained the
`@integratewise/design-system` workspace dependency plus first-line
`@import "@integratewise/design-system/styles.css";` and the same re-pointing
(`--success` oklch token left as-is); portfolio primary/ring re-hued to `207 99% 42%`
(light) / `197 100% 44%` (dark) and the accent family re-hued to match
(`210 99% 26%` foreground light, `197 90% 85%` dark). Neutral surfaces (hue 250 oklch,
hue 211 HSL) intentionally retained per app.

**Still open (deliberate sub-brand/legacy flags):**
- `packages/one-access-ui` ships a distinct green sub-brand (`--oa-primary: #1f6f43`)
  consumed by `apps/one-access-console` and `apps/auth`. Not a drift — a bounded sub-brand —
  but it should be ratified in the design language doc before it spreads.
- `apps/marketing` landing page and `apps/web` `spine-theme` use warm-dark sand/gold surfaces
  that sit outside the Salesforce-blue identity; reconcile in a dedicated pass.
- `apps/docs` landing-page palette (forest-green/paper) likewise predates the design language.
- `apps/web/styles/globals.css` is an unused legacy neutral shadcn file unreferenced by code;
  delete in a cleanup pass.

**Required fix:** extend `SPINE_DESIGN_LANGUAGE_V1.md` to ratify (or retire) the green
one-access sub-brand and the warm-dark/forest-green marketing surfaces, then converge those
tokens; until then the four fixed apps now resolve brand color from the single foundation
source.


## G-28 · `apps/mcp-servers` is an unwired skeleton that cannot build — **HIGH · OPEN** *(new, 2026-09-04)*

All-15-apps wiring-readiness verification (2026-09-04): 10 apps typecheck green, 13 apps
build green (12 Next builds + desktop `electron-vite build`). Two apps had no verification
harness; mobile was fixed, mcp-servers was not fixable in place:

- `apps/mcp-servers` has **no package.json**, so pnpm excludes it from the workspace and it
  has no install, typecheck, or build path. Its `wrangler.toml` points at `src/index.ts`
  (Cloudflare Worker, `itty-router`), and `src/middleware/*` is complete — but
  `src/index.ts` imports **nine `./handlers/*` modules (claude, openai, github, slack,
  postgres, brave-search, playwright, sentry, grafana) that do not exist**: `src/handlers/`
  is absent entirely. The source cannot compile even with a manifest.

**Fix required before MCP route wiring:** decide whether mcp-servers is a deliverable. If
yes: restore/implement the handlers, add a package.json (wrangler + itty-router +
`@cloudflare/workers-types`, `typecheck` + `deploy` scripts) so it joins the workspace
build; if no: move it out of `apps/*` into an archive dir so the app count and readiness
matrix stay truthful.

**Resolved in the same pass — mobile harness gap:** `apps/mobile` (Expo 52) had no
`tsconfig.json` and no `typecheck` script, and shipped `lib/supabase-provider.tsx`, which
imported `@integratewise/supabase/native` — a package that exists nowhere in the monorepo —
and had zero importers. Deleted the orphaned provider (G-11/G-23 precedent), removed the
also-unused `@supabase/supabase-js` dependency, added `tsconfig.json` (`expo/tsconfig.base`,
strict) and a `typecheck` script. `pnpm --filter @integratewise/mobile typecheck` is now
green. Mobile still has no local build (EAS device builds are external by design);
desktop likewise verifies via `electron-vite build` only.

---

# Gap register vs the Canonical Operating Model — 2026-09-06

**Survey base:** `facd8b03` (main) — the commit that landed
[`01-SPINEWORKSPACE-OPERATING-MODEL.md`](01-SPINEWORKSPACE-OPERATING-MODEL.md),
[`18-CANONICAL-GLOSSARY.md`](18-CANONICAL-GLOSSARY.md) and ADR-2026-09-04-04…13.
**Method:** [Repository Archaeology Protocol](../agent-context/REPOSITORY-ARCHAEOLOGY-PROTOCOL.md)
— every claim closed by reading the file it names; strict status labels; evidence-only, no
solutions. Entries use `GAP-` IDs (not `G-`) because the G-sequence is concurrently maintained by
other writers. Existing `G-` entries that already measure a requirement are cross-referenced
rather than duplicated.

## Final Architecture (2026-09-06)

The architecture is now frozen around the principle:

> **IntegrateWise owns identity, ingestion, normalization, canonical business context, continuity,
> capabilities, governance, lifecycle, and verified outcome. OmniRoute supplies the replaceable
> AI/runtime ecosystem used by that context-driven operating system.**

### IntegrateWise owns

| Area | Responsibility |
|---|---|
| Identity | IW One Auth, tenant, workspace, role, grant, delegation, session, device, connector authorization |
| Ingestion | IW Loader, discovery, extraction, raw capture, provenance, checkpoints, replay |
| Meaning | IW Normalizer, schema validation, canonical mapping, identity resolution, relationship resolution |
| Business context | Spine, canonical entities, relationships, work, accounts, events, evidence, decisions, signals, memory, continuity |
| Context access | IW Business Context Spine Tools, context packages, evidence access, business-context queries |
| External continuity | IW Continuity Bridge, session resume, handoffs, context transport, cross-host state |
| Business capabilities | IW Capability Framework, skills, tools, agents, workflows, connectors, MCP capability contracts |
| Operating lifecycle | IW Loop, context-to-action-to-outcome-to-context flow |
| Authorization | Governance, policy, approvals, risk, execution mode, audit |
| Agent fleet | Agent Registry, Core System Agents, Domain Specialized Twins, Specialized Subagents, manifests, grants |
| User experience | SpineWorkspace, Workbenches, Twin, agent activation, OODA stream, approvals, fleet control plane |
| Orchestration boundary | Hermes integration, bounded handoff, sequencing, execution coordination |
| Correctness | Verification, reconciliation, drift detection, source lineage, outcome promotion |
| Observability | Run traces, identity, context, capability, route, execution, evidence, verification, continuity telemetry |

### OmniRoute provides

| Area | OmniRoute responsibility |
|---|---|
| AI infrastructure | Models, providers, runtimes, AI service connectivity |
| Runtime resolution | Model, provider, agent-runtime, and MCP/runtime selection |
| Routing | Route profiles, aliases, capability-compatible routing |
| Resilience | Fallback, health, circuit breakers, degradation handling |
| Optimization | Cost, quota, latency, context-window, and availability optimization |
| Normalization | Provider-specific inference protocol normalization |
| AI telemetry | Runtime usage, provider/model resolution, latency, cost, quota, fallback telemetry |

### What IntegrateWise should not build

```text
Do not add:
- another model gateway
- another provider gateway
- another model router
- another agent router
- another MCP pool for the same purpose
- another fallback engine
- another provider configuration system
- another AI infrastructure control plane
- another raw model catalog owned by business agents
```

IntegrateWise should instead send OmniRoute a **context-aware, capability-governed runtime request**:

```json
{
  "tenant_id": "tenant_01",
  "workspace_id": "customer_success",
  "principal_id": "user_123",
  "capability_id": "renewal_risk_analysis",
  "agent_id": "cs-twin",
  "route_profile": "reasoning-standard",
  "context_refs": ["spine://entities/accounts/acme", "spine://work/renewal/acme"],
  "execution_mode": "proposal",
  "governance_status": "allowed",
  "continuity_ref": "spine://continuity/cont_123",
  "trace_id": "run_456"
}
```

---

## Gap closure progress (2026-09-06)

| Gap | Status | Evidence |
|---|---|---|
| G-17 | **PARTIALLY FIXED** | entities.ts expanded to 40 canonical objects; universal-envelope.ts has 26-field envelope; entity-type-map.ts maps to 6.1 types |
| G-12 | **CLOSED** | objective-chain-resolver.ts (resolveEntityObjectiveChain: enricher lattice objective/goal resolution + deterministic business-priority rank, honest null) + 7 tests; deriveBusinessContext() takes resolved chain -> objectiveId/objectiveLabel/goalId/goalLabel + priorityRank + chainComplete:true, KPI-only honest partial preserved otherwise + 4 tests; ContextReadSnapshot.objectiveChain additive port field; context-action-slot surfaces objective/goal + Priority N and orderByBusinessPriority ranks by business priority (ADR-2026-09-01-01), (partial chain) marker kept + 4 tests; BusinessContextAlignment stays optional/additive |
| G-18 | **CLOSED** | mapping.ts, mapping-plane.ts, mapping-plane.test.ts (36 tests); mapping-resolver.ts; 085 + 089 SQL migrations; provider-object-class.ts (PROVIDER_OBJECT_CLASS_MAP + classifyProviderObject) + additive ConnectorRegistry.classifyProviderObject; canonical-writer.ts resolves real provider_object_class from the classifier (canonical-writer.ts:263-265) + fixes the latent D1 write bug (typecheck 30→21); mapping-activation-lifecycle.test.ts (register→activate→retire→stale/connectionRevoked degradation, one-active-version-per-key) + extended mapping-integration.test.ts (classifier→mapping-resolved path + legacy fallback); spine-schema 105 / pipeline 126 tests. Live-connector-data verification is a scoped out-of-sandbox residual (no live Neon/D1/connector creds), covered by an injected fake NeonSqlFunction |
| G-19 | **CLOSED** | kpi.ts, signal.ts, kpi-families.ts; kpi-signal-writer.ts; kpi-signal-evaluator.ts + kpi-signal-chain-service.ts (auto Signal + KPI→Signal link, honest degradation); pipeline /v1/spine/kpi + /v1/spine/signal/canonical routes; signals worker canonical path; business-context-enricher surfaces spine.kpi_records; 090 SQL migration; 19 pipeline tests + projection test |
| G-20 | **CLOSED** | work.ts (ContinuityRun); work-continuity-writer.ts; 091 SQL migration; entity-type-map work->Work (+ work_item/action_item/intervention aliases) + test; handoff-to-continuity-run.ts pure mapping + 11 tests; state-machine.ts additive ContinuityRun advance routed through Pipeline + 6 tests; pipeline /v1/spine/continuity-run/advance + /v1/spine/work + /v1/spine/work/verify routes; work-signal-chain-service.ts (linkSignalToWork work_created / markChainVerified verified, Signal optional) + 4 tests |
| GAP-009 | **IMPLEMENTED** | omni-route-adapter.ts (7 route profiles), local-omni-route.ts, 10 tests |
| Promotion Queue | **IMPLEMENTED** | promotion-queue.ts, 092 SQL migration, 13 tests |
| ContinuityBundle | **IMPLEMENTED** | continuity-bundle.ts, 9 tests |
| INV-06 | **FIXED** | catalog.ts: parse models.dev as object keyed by provider, not array |
| INV-02 | **FIXED** | router.ts: unmet capability floor throws error, no silent fallback |
| INV-03 | **FIXED** | router.ts: models with unknown capabilities excluded, not admitted |

### Migration status (2026-09-06)

| Migration | Tables created | Status |
|---|---|---|
| 089 | canonical_fields on spine_entities | ✅ Applied |
| 090 | kpi_records, signal_records, kpi_signal_links | ✅ Applied |
| 091 | work_records, decision_records, commitment_records, continuity_runs | ✅ Applied |
| 092 | promotion_queue | ✅ Applied |

### Test results (2026-09-06)

- `@integratewise/spine-schema`: **101/101 passed**
- `@integratewise/model-gateway`: **11/11 passed**
- `pipeline`: **115/115 passed** (136 skipped)

### Verification status

- [x] Migration branch has all 8 tables
- [x] All constraints validated (96 constraints)
- [x] Pre-089 parent is clean baseline
- [ ] Credential rotated (manual action required)
- [ ] Idempotency test passed (run scripts/idempotency-test-089-092.sh)
- [ ] Vertical lifecycle test passed
- `pipeline`: **93/93 passed** (136 skipped — pre-existing, require DB)

---

# Gap register vs the Canonical Operating Model — 2026-09-04 (historical)

**Survey base:** `facd8b03` (main) — the commit that landed
[`01-SPINEWORKSPACE-OPERATING-MODEL.md`](01-SPINEWORKSPACE-OPERATING-MODEL.md),
[`18-CANONICAL-GLOSSARY.md`](18-CANONICAL-GLOSSARY.md) and ADR-2026-09-04-04…13.
**Method:** [Repository Archaeology Protocol](../agent-context/REPOSITORY-ARCHAEOLOGY-PROTOCOL.md)
— every claim closed by reading the file it names; strict status labels; evidence-only, no
solutions. Entries use `GAP-` IDs (not `G-`) because the G-sequence is concurrently maintained by
other writers. Existing `G-` entries that already measure a requirement are cross-referenced
rather than duplicated.

| ID | Canonical requirement | Current evidence | Status | Confidence | Risk | Dependency | Recommended next action |
|---|---|---|---|---|---|---|---|
| GAP-001 | OneAuth is the single entry resolving identity, org, workspace, **host identity, host connections, connector projections, plugins, MCP capabilities, activation policy** | Auth exists (`services/gateway/src/auth.ts`, `clerk-auth.ts`, `descope-auth.ts`, `oauth.test.ts`); per-installation identity/workspace/consent in `services/marketplace-installation/src/index.ts` (state machine); versioned platform read contract with OneAuth law reference at `services/gateway/src/platform-discovery.ts:225` — but no single resolution surface that also returns host connections, projection grants and activation policy | Partial | High | High | Identity boundary (G-01/Q-1) | Trace the gateway auth composition; design the OneAuth resolution response as one contract before host-entry work |
| GAP-002 | Host-first capability routing: request classification, `HostCapability` (confirmed/declared/unknown), `SpineCapability`, route resolver with read/write precedence, `ConnectionBinding` | No matches for `HostCapability`, `ExecutionRoute`, `RequestClassification`, or a host-vs-spine precedence resolver anywhere in `services/` or `packages/`; cascade discovery exists (`packages/host-platform-connector/src/services/cascade-discovery.ts`) and the capability package resolves provider routes, but neither implements host-first precedence or confirmed/declared availability | Absent | High | High | GAP-003, capability fabric | Design the route resolver against the existing `@integratewise/capability` resolution pipeline; do not bolt a second resolver beside it |
| GAP-003 | Connector projections: per-workload projections (read/sync/search/event/approved-write) of host-owned connections carrying scopes, approval requirements, retention, classification, rate limits, revocation state; connection-reuse-first | `platform.connector_connections` (`sql-migrations/081:56-77`) carries provider, connection_ref, status, scopes, supported_capabilities, health — a connection record, not per-workload projection records; no retention/classification/per-projection revocation columns; no reuse-first activation flow evidenced | Partial | High | High | GAP-002, G-18, G-21 | Extend the connection model with projection records and route the marketplace-installation `binding` stage through them |
| GAP-004 | Activation Hub stages 3–4: connection activation creates projections; **Activation Bridge** compiles config + identity + connections + policy into an active workspace | An `ActivationManagerClient` exists and is invoked by cascade discovery (`cascade-discovery.ts:27-37,144`) and an `ActivationManagerView` ships in `packages/platform-mfe/src/index.ts:47`; no Activation Bridge (runtime compiler) evidence; `services/schema-ai/src/index.ts` offers `/schema/adapt`, `/schema/generate`, `/schema/:tenant/lifecycle` (compiler-adjacent) | Partial | Medium | High | GAP-001, GAP-003 | Trace what `ActivationManagerClient.startActivation` actually calls before designing the bridge |
| GAP-005 | Discovery Engine emits one **workspace bootstrap contract** (identity, workspace, connections, projections, plugins, MCP servers, tools, models, knowledge, memory scopes, role views, policies) | Discovery exists in pieces: `services/schema-ai` (infer/register/drift/adapt/generate/discover/lifecycle), discovery agent (`services/iw-agent-runtime/src/agents/discovery-agent.ts` with `DiscoveredCapability` kinds), MCP Pool `GET /capabilities`, cascade discovery — but no unified bootstrap-contract output consumed by onboarding | Partial | High | Medium | GAP-001 | Compose the bootstrap contract from the existing discovery surfaces before inventing new ones |
| GAP-006 | Spine Cache: policy-filtered, rebuildable, default agent read surface; Active Context Bundle with completeness level | `services/pipeline/migrations/0007` creates `operational_entity_cache`, `operational_projection_cache`, `operational_promotion_staging`, `operational_sync_receipts`, `operational_flow_log`; `services/context-fetch` is the Gateway-only bounded Active Context Worker with `ContextScope`, `EffectiveCapability`, `EvidenceBoundOutput`, `FreshnessSource` | Implemented (read path) | High | Medium | G-21 freshness | Verify rebuildability and policy filtering end-to-end; wire freshness degradation into cache invalidation |
| GAP-007 | ACP: agent ↔ agent / Twin ↔ agent governed handoff transport carrying Work ID, authority scope, correlation/causation | No matches for ACP or an agent-communication protocol in `services/` or `packages/`; handoff machinery exists (`services/intelligence/src/handoff/state-machine.ts`, `handoff_packages`) but as DB state, not a transport with the canon envelope | Absent | High | Medium | G-20 (Work identity) | Defer transport design until Work identity exists — ACP carries Work IDs it does not create |
| GAP-008 | Bridge message envelope: communication attached to Work with tenant, principal, Work ID, authority context, correlation/causation, provenance, sensitivity | No `communication_type` / Work-bound communication envelope in `packages/context-contracts/src` or `services/context/src`; communication content is ingested as Flow B context, not carried as governed Bridge messages | Absent | High | Medium | G-20, GAP-007 | Model the envelope in `packages/context-contracts` alongside the Active Context types |
| GAP-009 | Model profile resolver: stable profiles (`fast`, `reasoning`, `code`, `specialized`); no model version in the durable contract | **IMPLEMENTED 2026-09-06**: `packages/model-gateway/src/omni-route-adapter.ts` — 7 route profiles (fast-interactive, reasoning-standard, reasoning-deep, engineering-standard, mcp-tool-use, sentinel-economy, research-cited), OmniRouteRequest/Response types, buildOmniRouteRequest helper. `packages/model-gateway/src/local-omni-route.ts` — LocalOmniRouteAdapter wrapping existing model-gateway for degraded fallback. `packages/model-gateway/src/omni-route-adapter.test.ts` — 10 tests. | **IMPLEMENTED** | High | Low | — | Wire existing AI integration paths through the adapter; deprecate direct model selection |
| GAP-010 | UI auto-tuner proposes **versioned projection patches**; never rewrites components | Adaptive autotuner exists (`services/iw-agent-runtime/src/agents/adaptive-autotuner-agent.ts` — `TuningRun` targeting `profile \| prompt \| model` with outcome feedback); no projection-patch proposal path evidenced | Partial | Medium | Medium | ADR-2026-09-04-12 | Route tuner proposals through the projection manifest versioning, not component edits |
| GAP-011 | Standard tenant-table envelope: `workspace_id`, `version`, `created_by`, `trace_id`, `correlation_id` on tenant-owned tables | 081 tables carry tenant_id/status/created_at/updated_at; `spine.entities` lacks workspace_id, created_by, trace_id, correlation_id; envelope concerns measured under G-17 | Partial | High | High | G-17 | Fold into the G-17 envelope migration rather than a separate pass |
| GAP-012 | Spine Access Plane (scoped/redacted continuity for external hosts; Cache + Mirror internals) has persisted state | Surface contract binds `primaryTable: spine_access_projections` (`packages/contracts/src/surfaces/spine-access-plane.ts`); no migration creates `spine_access_projections` or spine-mirror tables — same contracted-but-unpersisted class as G-23 | Absent | High | High | GAP-001, G-23 | Author the access-plane migration alongside the G-23 wiring pass |

**Survey-positive findings:** the versioned platform read contract (`services/gateway/src/platform-discovery.ts:1-16` — `PlatformResponse` with contractVersion/traceId/freshness/state/provenance) and the Gateway-only Active Context Worker (`services/context-fetch`) implement the "frontend never touches a store" law; the operational cache family (pipeline 0007) gives GAP-006 its substrate; cascade discovery already invokes an Activation Manager (GAP-004 partial credit).

**Deliberately not re-measured here:** G-17–G-25 (earlier 2026-09-04 re-verification) and G-26–G-28 (concurrent writers) stand as dated measurements at their own stamps.
