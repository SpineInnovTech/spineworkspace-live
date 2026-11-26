# ADR-2026-09-16-01 — `org_memory` (D1 edge) is the authoritative organizational-memory plane

**Status:** ACCEPTED — 2026-09-16
**Authority:** Founder decision (2026-09-16, gap G-40 resolution). Founder Canon §20 (governed memory lifecycle), §17 (state planes); ADR-2026-09-15-01 (physical storage authority is an ADR concern).
**Related:** [ADR-2026-09-15-01](./ADR-2026-09-15-01-physical-storage-authority.md) §2/§4, [ADR-2026-09-08-02](./ADR-2026-09-08-02-ai-continuity-grounding-and-store.md)
**Gap addressed:** G-40 — three organizational-memory stores competed for one governed lifecycle.

## Context

Three surfaces claimed fragments of the organizational-memory lifecycle:

1. **`spine.memory_items` / `spine.memory_candidates` / `spine.memory_promotions`** (Neon) —
   the family named by surface contracts (`memoryContinuitySurface`,
   `spine-table-map.ts`) but never provisioned by any live writer.
2. **`org_memory`** (D1 edge) — the live-proven lane: memory promoter,
   `/v1/memory/write`, `/v1/memory/search` (approved-only), the
   `/v1/memory/promotion/*` review endpoints, and `memory_promotion_audit`.
   Twin grounding and gateway spine-context read it.
3. **`consolidated_memories`** (D1, knowledge service) — a parallel lifecycle
   written by the memory consolidator via direct `env.DB.prepare`, bypassing
   promotion governance entirely.

A fourth, never-wired helper (`spine-fabric-integration.ts` `writeMemory` →
Neon `continuity.memories`) compounded the confusion.

The split produced concrete incoherence: `knowledge/index.ts` reads resolved
through `db-shim` onto `org_memory` while the consolidator wrote
`consolidated_memories` — consolidations were invisible to the very endpoints
meant to surface them, and the consolidator's output never passed through
candidate → staging → approval.

## Decision

**`org_memory` (D1 edge) is the single authoritative organizational-memory
plane.** All organizational-memory writes land there under the governed
lifecycle (candidate → staging → approved), and all organizational-memory
reads resolve against it.

Concretely:

- **Memory consolidator** (`services/knowledge/src/memory-consolidator.ts`)
  writes `org_memory` directly. `consolidation_type` maps to `category`;
  `session_count` is stored in `confidence` (the established read
  convention); all other consolidation fields round-trip through `metadata`.
  Governance state follows input provenance: consolidations of approved
  triage items land `approved`; consolidations of raw/unapproved sessions
  land `staging` and enter the review path (`/v1/memory/promotion/*`)
  instead of bypassing governance.
- **Knowledge service endpoints** (`services/knowledge/src/index.ts`) query
  `org_memory` literals directly — consolidation rows are identified by
  `json_extract(metadata, '$.consolidation_type')`. The `db-shim`
  `consolidated_memories → org_memory` rewrite remains only as a safety net
  for any unconverted reference.
- **Entity 360 memory reads** now scope to `governance_state = 'approved'`
  and additionally match `metadata.account_id`, so account-level
  consolidations and promoted memories surface together.
- **`continuity.memories` (Neon)** is not an organizational-memory store;
  the unwired `writeMemory` helper was removed.
- **`spine.memory_*` (Neon)** remains the _reserved_ family for a future
  prod-tier placement. It is dark, unwired, and not authoritative. If it is
  ever provisioned, a new ADR must revise this record and demonstrate the
  ADR-2026-09-15-01 §3 invariants.
- **`consolidated_memories`** is retired as a write target. Existing rows
  are not backfilled in this pass — the table held no production-critical
  data and may be dropped by a later cleanup migration. Legacy scripts
  (`scripts/maintenance/ingest_sessions.js`, `scripts/direct-spine-update.py`) that
  write it are non-runtime and superseded.

## Consequences

- One governed lifecycle covers every organizational-memory write:
  promoter candidates, consolidator output, `/v1/memory/write`, and
  outcome-derived memories all land in `org_memory` under `staging` or
  `approved`, auditable via `memory_promotion_audit`.
- Consolidations of unapproved inputs can no longer become organizational
  truth silently — they stage for review.
- `memory_entries` (context-fetch) is **not** covered by this ADR: it is a
  context-assembly plane (scoped entity/user/work/org entries for request
  enrichment), not organizational memory. `personal_memory` and AI
  continuity stores likewise remain separate planes per
  ADR-2026-08-31-02/-03.
- The Neon `spine.memory_*` surface contract names a future placement, not
  a live authority — callers must not infer readiness from its presence.

## Verification

- `services/knowledge`: `tsc --noEmit` clean; `vitest run` 8/8.
- Consolidator store/fetch/cleanup functions repointed to `org_memory`;
  governance provenance threaded from `source_approved` session flags.
- Pipeline `org_memory` lifecycle unchanged (19/19 promoter unit tests,
  real-SQL outbox/integration coverage from the G-39/41/42/43 pass).
