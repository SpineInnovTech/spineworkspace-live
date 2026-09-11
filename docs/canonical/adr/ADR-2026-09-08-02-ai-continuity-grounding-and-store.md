# ADR-2026-09-08-02 — AI-continuity grounding contract and store

**Status:** Accepted
**Date:** 2026-09-08
**Gap:** [`G-10`](../17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md)
**Related:** [ADR-2026-08-31-02](ADR-2026-08-31-02-three-continuity-scopes.md), [ADR-2026-08-31-03](ADR-2026-08-31-03-personal-contextual-spine.md), [ADR-2026-09-08-01](ADR-2026-09-08-01-fortress-decision-trace-shape.md)

## Context

`G-10` has two halves. Half one: AI continuity has no persistent home —
`packages/hermes-spine-memory` is a complete CouchDB substrate with **zero
consumers**, `services/continuity` binds `env.DB` (D1) exclusively, and
`apps/web/lib/core/twin-memory/store.ts` is a dev-only in-memory `Map`. Half two,
which the gap register calls **"the decision that matters"**: even once
persisted, nothing keeps AI continuity anchored to the authoritative Business
Context Spine. Canon §1A frames the real question as *how AI maintains
independent continuity while remaining grounded in, and accountable to, business
context* — a persisted memory that has drifted from the Spine is "an AI with a
good memory of things the organization no longer believes."

Half two was previously **blocked on `G-12`**, because objectives, goals and
KPIs never reached the context surface. Wave 1 unblocked it: `ActiveContextBundle`
now carries `businessContext?: BusinessContextAlignment | null`
(`packages/context-contracts/src/active-context.ts`), so the objective/goal chain
and KPIs are available to bind against.

The register's *Decisions needed* is explicit: decide the **grounding contract
first**, then choose the **store** to serve grounding — not the other way round.

## Decision 1 — the grounding contract (half two)

A continuity item MAY bind itself to the business context it was formed against,
and that binding is re-assessable so the item can be marked **stale** when the
context moves.

Landed in `packages/spine-schema/src/grounding.ts` (exported from `index.ts`):

- **`BusinessContextRef`** — what an item was formed against:
  `{ objectiveId?, goalId?, kpiRefs?: string[], contextSnapshotId?,
  contextVersion?, formedAgainstAt }`. The identity fields mirror
  `BusinessContextAlignment`; `contextSnapshotId` / `contextVersion` are the
  movement markers.
- **`GroundingState`** — honest-degradation state that **reuses the existing
  vocabulary** rather than inventing a parallel one:
  `{ freshness: 'live'|'recent'|'stale'|'historical'|'unknown', chainComplete:
  boolean, stale: boolean, uncertainty?: string[] }`. `freshness` mirrors
  `FreshnessSource.status`; `chainComplete` mirrors
  `BusinessContextAlignment.chainComplete`; `uncertainty` mirrors the bundle's
  uncertainty markers (degraded ≠ empty — never silence).
- **`assessGrounding(ref, current)`** — a **pure function, no I/O**: given what
  an item was formed against and the CURRENT business-context identity, it
  detects movement (objective / goal / KPI-set / snapshot / version) and returns
  an honest `GroundingState`. Only fields present on both sides are compared, so
  a partially-known ref never spuriously invalidates. A stale item is at best
  `historical`; a fresh item inherits the current freshness, defaulting to
  `unknown` (never silently `live`). `isGroundingStale` is a thin predicate over it.

**What happens when context moves:** the item is marked stale
(`groundingState.stale = true`, `freshness = 'historical'`, with an
`uncertainty` marker naming the reason). It is NOT deleted and NOT merged into
canonical org truth — invalidation preserves the original binding for audit.

**Auditability (× G-15).** `packages/spine-schema/src/continuity-grounding-fortress.ts`
emits a Fortress decision-trace via the FEAT-002 writer
(`appendFortressRecord`) on **formation** (a `decisions` record) and on
**invalidation** (an `outcomes` record, emitted only when the item actually goes
stale). Both carry a **rationale SUMMARY only** — never raw model
chain-of-thought (matches ADR-2026-09-08-01).

## Decision 2 — the store (half one), chosen after grounding

**Adopt `packages/hermes-spine-memory` as the AI-continuity store**, rather than
inventing a new one or repurposing `services/continuity`'s D1 session store.

Why this serves grounding:

- It already models the **three continuity scopes** (`org` / `personal` / `ai`),
  is **subject-addressed** (a Twin and each Spine Agent get distinct namespaces),
  and provides continuity-object CRUD (`ContinuityObjectStore`). Per
  ADR-2026-08-31-02 this is the canonical three-domain substrate.
- The grounding fields (`businessContextRef`, `groundingState`) are added
  **additively** onto its `ContinuityObject` / `CreateObjectInput`, so the
  binding lives on the same document as the continuity content it grounds.
- `services/continuity`'s D1 store is an **ephemeral session buffer** (DECISION
  22), a different concern from durable, grounded continuity objects. Keeping
  them separate avoids conflating a session log with grounded memory.

**Made testable behind an injected client.** `ContinuityObjectStore` already
takes a `CouchDbClient` by constructor injection; this feature exercises it
against an in-memory **fake** client (`continuity-objects.test.ts`). **No live
CouchDB is wired** in this change and none exists in the sandbox — live-store
wiring (provisioning + a migration the moment anything writes through it) is
deferred, as ADR-2026-08-31-02 already flagged.

**Reversibility / founder note.** The D1-vs-CouchDB store choice is reversible:
the grounding contract (`grounding.ts`) and the Fortress bridge are
store-agnostic and depend on no CouchDB type. If founders later prefer D1 for AI
continuity, the same grounding fields and invalidation logic apply to a D1-backed
store without contract changes. This ADR records the current choice
(hermes-spine-memory) as the substrate that already fits the three-scope,
subject-addressed model; it does not foreclose a later move.

## Consequences

- AI continuity can now be **held accountable** to business context: an item
  formed against an objective/goal/KPI set is markable stale the moment that
  context moves, with an honest freshness/uncertainty signal instead of silent
  drift.
- The **separate-plane invariant is preserved**: grounding binds a continuity
  item TO business context; it never merges the item INTO canonical org truth.
  Governed promotion remains the only cross-scope path
  (`services/pipeline/src/memory-promoter.ts`).
- Formation and invalidation are **auditable** through the Fortress plane
  (ADR-2026-09-08-01) with rationale summaries only.
- All new fields are **optional / additive**; the existing three-scope model and
  its 27 namespace tests are unchanged.

## Not decided here

- Live-store provisioning and the write-path migration (deferred; no in-sandbox
  CouchDB).
- The cadence/trigger for re-assessing grounding (who calls `assessGrounding`,
  and when) — a runtime concern for the continuity/agent runtime, not a contract.
- Scope-to-scope promotion rules (still owned by the promotion decision noted in
  ADR-2026-08-31-02).
