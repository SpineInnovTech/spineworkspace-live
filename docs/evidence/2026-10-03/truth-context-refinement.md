# Truth vs Context Refinement

**Date:** 2026-10-03
**Status:** Proven locally
**Trace:** SPINE-CTX · SPINE-PROJ · SPINE-MEM · SPINE-VERIFY
**Branch:** `cursor/spine-context-query-6413`

## Core model

Truth answers what is authoritative, verified, and governed. Context answers
what is relevant now for this actor to complete this Work safely. Format does
not decide authority: a structured KV entry can be non-truth cache while an
unstructured email can be evidence truth with provenance. Context never
overwrites truth; execution outcomes reconcile before updating shared state.

## What changed

**Contracts (`label-authority-roles`)**

- `packages/context-contracts/src/active-context.ts`: shared `ContextAuthority`
  and `ContextItemRole` vocabulary (canonical_fact through
  reconciliation_result), `MemoryGovernanceState`, optional authority/role/
  governance labels on knowledge, memory, and evidence items,
  `CanonicalSpineContext.role: "canonical_fact"`.
- `packages/spine-schema/src/signal.ts`: `SignalAuthorityLevel`
  (derived/verified/reconciled) plus optional role.
- `packages/spine-schema/src/work.ts`: `WorkAuthorityLevel`
  (proposal/governed/executed/verified/reconciled) alongside the free-text
  boundary.
- `apps/web/lib/projection-runtime-contract.ts`: parser accepts contract and
  legacy knowledge/memory shapes, preserves authority labels, validates the
  optional Neon truth anchor.
- `services/context-fetch/src/index.ts`: knowledge items labeled derived/
  context_item, memory items derived/memory_candidate/staging, evidence items
  carry evidence_artifact.

**Neon truth anchor (`wire-neon-truth-anchor`)**

- `services/context-fetch/src/index.ts`: `loadCanonicalSpine` queries Neon
  `v_entity360` through the `SPINE` service binding with `x-tenant-id` and
  `x-user-id`, rejects tenant mismatches, sets `canonicalSpine` only from the
  tenant-checked row, and emits `canonical_spine_unavailable` /
  `canonical_spine_tenant_mismatch` uncertainties instead of presenting D1 as
  canonical. Unbound SPINE omits the anchor so existing assertions hold.
- `services/context-fetch/wrangler.toml`: `SPINE` service binding top-level
  and `env.prod`; D1 comment corrected to edge operational cache.
- `scripts/p0-6-deploy-context-fetch.mjs`,
  `scripts/p0-6-mcp-deploy-context-fetch.mjs`: deploy metadata gains the
  SPINE service binding. `scripts/p0-6-deploy-readiness.mjs` requires it.
- 4 new integration tests: tenant-checked present, wrong-tenant rejected,
  failure marks unavailable, unbound omits.

**Pipeline gates (`harden-pipeline-gates`)**

- `services/pipeline/src/canonical/canonical-writer.ts`: mapping
  `source_conflict` returns `MAPPING_CONFLICT` without writing; legacy
  fallback quarantines unmapped raw fields under `_unmapped`; D1 edge rows
  carry real `evidence_refs`.
- `services/pipeline/src/normalizer/index.ts`: sectorize quarantines
  unconfirmed canonical writes (`sectorize_write_failed`) instead of only
  logging.
- `services/pipeline/src/index.ts`: `/v1/spine` reports `canonical_pending`
  for D1-persisted records whose Work promotion failed; derived accelerator
  KPIs carry derivation lineage in metadata.
- `services/pipeline/src/normalizer/normalize.ts`: trust score marked
  `advisory_only` — never a write gate.
- 2 new writer tests: conflict gate, `_unmapped` quarantine.

**Memory governance (`unify-memory-governance`)**

- `services/pipeline/src/memory-promoter.ts`: tenants without an explicit
  config row force staging (defaults never auto-approve); repeat observations
  against approved rows strengthen confidence without rewriting approved
  content; audit records preservation. Continuity assembler already reads
  approved-only — unchanged.
- 2 new integration tests: unconfigured-tenant staging, approved preservation.

**Retrieval governance (`govern-retrieval`)**

- `services/knowledge/src/search/service.ts`: chunk/session results carry
  `role` (context_item, or approved_memory on the approvedOnly path) and
  governance passthrough.
- `services/mcp-connector/src/handlers/spine-tools.ts`: `search.semantic`
  accepts `approved_only` (default true) and tags responses as context.
- `services/mcp-connector/src/spine-mcp-server.ts`: `memory.search` accepts
  `approved_only` (default true), filters on Vectorize governance metadata,
  and labels each hit approved_memory/memory_candidate.

**Verified closure (`enforce-verified-closure`)**

- `services/pipeline/src/normalizer/index.ts`: dedicated
  `handleExecutionOutcome` intercepts `source_type: execution_outcome` /
  `stage: normalize` before generic classification. Previously these messages
  threw `Unknown stage` and died in DLQ. The handler requires chain keys,
  tenant match, plan hash, linkage, and non-empty observed effects;
  violations quarantine as `promotion_envelope_invalid`. Valid outcomes
  advance the Work continuity run to reconciliation (verification pending)
  via `ContinuityRunCanonicalWriter`; Neon failures quarantine as
  unconfirmed.
- `packages/types/src/pipeline-contracts.ts`: `promotion_envelope_invalid`
  reason code.
- 3 new tests: no-effects quarantine, tenant-mismatch quarantine,
  Neon-unavailable hold.

## Proof

```text
pnpm --filter @spineworkspace/context-fetch test
Test Files  5 passed (5)
Tests  60 passed (60)

pnpm --filter @spineworkspace/pipeline test
Test Files  24 passed, 1 skipped (25)
Tests  232 passed, 136 skipped (368)

pnpm --filter @spineworkspace/context-contracts test
Test Files  4 passed (4)
Tests  24 passed (24)

pnpm --filter @spineworkspace/spine-schema test
Test Files  16 passed (16)
Tests  172 passed (172)

pnpm --filter @spineworkspace/knowledge test
Test Files  1 passed (1)
Tests  8 passed (8)

node scripts/p0-6-deploy-readiness.mjs
[PASS] context-fetch-prod-env
ready_for_deploy_attempt: true

wrangler deploy --env prod --dry-run (services/context-fetch)
Total Upload: 402.58 KiB / gzip: 67.12 KiB
bindings: MEMORY + DB + VECTORIZE + SPINE (no KV)
```

`tsc --noEmit` for context-fetch reports only the 4 pre-existing
`packages/projection-engine` unused-import errors. No new type errors.

## Pre-existing failures (unchanged by this slice)

- `mcp-connector`: 112 pass, 3 fail in `discovery-tools.test.ts` —
  `capability-registry.json` has no `capabilities` key (registry drift, G46
  territory). Failing file imports neither changed module at runtime.
- `apps/web`: 1177 pass, 8 fail across hosts/proxy/department/transport
  tests. Re-ran with this slice's parser change stashed: identical 8
  failures — all pre-existing.

## Boundary

No production deploy. `runtime.context_fetch_revision` still unset (worker
`spineworkspace-context-fetch` not yet deployed; deploy scripts now carry
the SPINE binding for the first deploy). C00–C14 are not PRODUCTION PROVEN.
Preflight freeze vendor fields still null. G21/G42 Unknown and G46
Conflicting rows remain open. No vendor names invented.
