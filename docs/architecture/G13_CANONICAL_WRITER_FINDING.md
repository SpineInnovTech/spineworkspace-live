# G-13 — Canonical writer state, recorded

**Status:** Recorded, not remediated
**Date:** 2026-08-21
**Commit read:** `dbd2a21ab56ec593b13db7bc7585378d51a3d79e`
**Gap:** G-13 (High), `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md` §24
**Authority:** §29 storage authority freeze; [ADR 009](../adr/009-canonical-storage-authority.md)

G-13 asks for a reading at a named commit recording four things — target substrate,
completeness, binding, and whether promotion has executed against a deployed tenant
runtime — and instructs explicitly: **do not implement the Neon-writer remediation.**
Nothing here changes the writer. It is a reading.

## The headline

**The Neon-writer remediation G-13 warns against has already been implemented.**

§29 describes the writer as targeting per-tenant D1 and says the 2026-08-20 audit was
wrong to call that a defect. At this commit that is no longer the state of the code.
`services/pipeline/src/canonical/canonical-writer.ts` requires Neon, treats it as the
authoritative store, and writes D1 as a best-effort cache. Its own header states the
retired rule verbatim:

> "The Pipeline writes canonical entities to NEON PostgreSQL, not D1. D1
> (integratewise-canonical-spine) is the edge cache, NOT the canonical store. Neon
> PostgreSQL is the single source of truth for spine_entities, spine_relationships,
> and spine_timeline."

So §29 and the code disagree in the opposite direction to the one §29 anticipated.
The freeze is not merely un-implemented here; it is actively contradicted and
enforced against, by a guard and a test suite.

## The four questions

### 1. Target substrate — Neon primary, D1 secondary

`CanonicalSpineWriter.write()` writes Neon first and unconditionally: it selects the
live row by `canonical_id`, closes the previous version with `valid_until`, inserts
the new `spine_entities` row, then appends to `spine_timeline`. Only after
`neon_written = true` does it attempt D1, inside a `try` whose failure is explicitly
non-fatal, and which the caller can skip with `options.skipD1`.

Under §29 this is inverted. D1 is the operational Spine substrate; the store that may
fail without failing the write is the cache, and here that is D1.

### 2. Completeness — complete, and not a placeholder

One source's remediation ledger called this a skipped placeholder. It is not. The
Neon path implements entity versioning with temporal validity, timeline append with
actor and correlation attribution, and relationship creation. The D1 path mirrors the
entity write. Roughly 17 KB of implemented logic, no `TODO`, no stub.

The ledger and the status table that disagreed about this were both describing a
writer that has since been changed. The status table was right about the past.

### 3. Binding — bound, and environment-isolated

| Environment | `CANONICAL_SPINE_DB`                 | `CACHE_DB`                  | `DATABASE_URL` |
| ----------- | ------------------------------------ | --------------------------- | -------------- |
| top-level   | `integratewise-canonical-spine`      | `integratewise-spine-cache` | Secrets Store  |
| `env.test`  | `integratewise-canonical-spine-test` | `integratewise-spine-test`  | Secrets Store  |
| `env.prod`  | `integratewise-canonical-spine`      | `integratewise-spine-cache` | Secrets Store  |

Both stores are bound in both environments and test and prod resolve to distinct
databases, so the deployment isolation rule holds here.

But the binding shape is wrong for the frozen model in a way that no rename fixes.
`CANONICAL_SPINE_DB` is **one shared database**, not a per-tenant database bound to a
dispatched tenant runtime Worker. §5 and §29 require the latter: _"A dispatched
tenant runtime Worker operates the tenant. Its bound D1 database holds the V0
operational Spine."_ A single fleet-wide D1 that every tenant's rows share is neither
the Neon-canonical model nor the frozen one.

### 4. Promotion against a deployed tenant runtime — no

No tenant runtime is dispatched anywhere on this path. Both production callers
(`services/pipeline/src/index.ts:1968`, `services/pipeline/src/normalizer/index.ts:1094`)
construct the writer against the shared `env.CANONICAL_SPINE_DB` binding. There is no
per-tenant dispatch, so promotion cannot have executed against a deployed tenant
runtime, because that runtime does not exist in this code path.

## Two further findings

**The boundary guard enforces the retired rule.** `validateBoundaryGuard()` throws
when Neon is absent, with the message _"Canonical entities MUST be written to Neon
PostgreSQL, not D1."_ `canonical-writer.test.ts` locks that behaviour in with four
assertions under the heading "R8 BOUNDARY ENFORCEMENT TESTS". Any move toward the
frozen model fails this suite first — which is what the suite is for; it is simply
guarding the wrong invariant now.

**The rule it cites does not exist in active canon.** Both files reference
`INTEGRATEWISE_ARCHITECTURE.md §7.4 (R8)`. In the restored document §7.4 is "Twin's
authority boundary" and says nothing about storage. R8 as cited is a dangling
reference to a superseded document.

**Unrelated defect, noticed while reading callers.**
`services/intelligence/src/chatgpt-brainstorm.vertical.integration.test.ts:401`
constructs `new CanonicalSpineWriter(d1 as any)` — a D1 database passed as the
`neonSql` parameter. The guard accepts it because it only checks truthiness, and the
writer then invokes it as a tagged template. Whatever this test proves, it is not
exercising the production write path.

## What this does not decide

Correcting the writer is a substantial implementation change: per-tenant D1
provisioning, tenant runtime dispatch, a rewritten boundary guard, a replaced test
suite, and a decision about what happens to rows already in the shared canonical
database. §29 consequence 6 requires the correction before this writer is used as an
implementation reference, and G-13 forbids the reverse remediation. Both point the
same way; neither is done here.

The naming is worth settling first. `CANONICAL_SPINE_DB` pointing at a database
called `integratewise-canonical-spine` will keep re-teaching the retired rule to
everyone who reads it, whatever the code does.
