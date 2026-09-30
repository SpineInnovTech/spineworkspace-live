# Phase D/E/O/R evidence — ingestion, Spine, promotion gate, idempotency (live, local)

**Date:** 2026-09-13
**Environment:** local dev mesh — gateway `:8786`, pipeline `:8794`, normalizer `:8793`, shared wrangler state `--persist-to /tmp/iw-local-state` (single D1 `spineworkspace-spine-cache`), OmniRoute `:20128`
**Audited branch:** `spec/runtime-canon-conformance` @ working tree of 2026-09-13
**Evidence classes:** E4 (live), E5 (end-to-end trace), E6 (governance), E7 (failure), E8 (persistence/rehydration)

## Live trace — operational ingestion (Phase D, INV-04)

```text
External Source (simulated Salesforce record)
  → Normalizer :8793 POST /v1/normalize
      → 200 {success:true, canonical_id:"salesforce:client:b8fd…", lineage:[{source:"salesforce",…}]}
  → Pipeline :8794 POST /api/write (SERVICE_SECRET-gated)
      → 200 {success:true, written:1, via:"d1-primary"}
  → D1 grow_data row: ent-acme-001 | tenant-iw-customer-zero | Acme Corporation | arr=120000 | source_id=client-001
  → Gateway :8786 GET /api/v1/pipeline/entities (JWT-gated projection read)
      → 200 {entities:[{id:"ent-acme-001", type:"account", name:"Acme Corporation", metadata:{…arr:120000}}], total:1}
```

Provenance preserved end-to-end (`source_tool`, `source_id`, normalizer `lineage[]`). Tenant scoping held at every hop.

## Live evidence — promotion gate (Phase O, INV-11/INV-14)

| # | Check | Request | Result | Class |
|---|---|---|---|---|
| O-1 | Unreconciled outcome refused | `POST /v1/promotion/execution-outcome` with `promotable:false`, state `provider_acknowledged` | **`409 {"reason":"not_reconciled"}`** — ACK is not completion, live | E6+E7 |
| O-2 | Broken evidence chain refused | envelope with only `correlationId` in chain | **`409 {"reason":"incomplete_evidence_chain","missing":[…10 keys]}`** | E6+E7 |
| O-3 | Reconciled outcome accepted | full 11-key chain + `promotable:true` + invalidation keys | **`202 {queued:true, promotion_id:"prm-test-003", projections_invalidated:[…]}`** | E4+E5 |
| O-4 | Promotion gate is the only canonical path | source: `execution-outcome.ts:40-91` — refuses missing chain, missing planHash, non-reconciled state, missing queue | E1+E6 |

## Live evidence — idempotency (Phase R, INV-12, CS-010)

| # | Check | Result | Class |
|---|---|---|---|
| R-1 | Entity write replayed (`corr-phase-d-001` × 2, same id) | `grow_data` still contains **exactly 1** row for `ent-acme-001` (`ON CONFLICT(id) DO UPDATE`) | E4+E8 |

## Live evidence — Spine projection read (Phase E/P partial, INV-01)

- Gateway projection read (`/api/v1/pipeline/entities`) maps to Spine-owned rows — after the canonical `spine_entities` row was present, the read returned it with metadata payload; empty state returns honest `{"entities":[],"total":0}` rather than fabricating data.

## Findings surfaced and repaired during this run

| ID | Severity | Finding | Status |
|---|---|---|---|
| **F-V04** | **P1** | **Local dev D1 split-brain**: each service kept its own `.wrangler/state` D1, physically splitting the "one Spine" across gateway/pipeline state dirs — gateway and pipeline saw different databases for the same database id | FIXED for this run via `--persist-to /tmp/iw-local-state` on both workers; **repo-level fix needed** (shared local dev state script / wrangler config) |
| **F-V05** | P1 | `writeToEntityCache` **swallows D1 write failures** (catch → console.error → return), so `/api/write` returned `200 written:1` while the row was never persisted (`no such table: grow_data` logged, success reported). Transport success ≠ truth, inside the pipeline itself | **OPEN** — needs minimum repair: surface write failure in the response |
| F-V06 | P2 | `*_data` tables lacked `tenant_id` though the writer binds it (schema drift writer↔DDL) | FIXED — `services/pipeline/migrations/0013_domain_data_tenant_id.sql` |
| F-V07 | P2 | `services/normalizer/wrangler.toml` had no `main` entry point — service unstartable | FIXED |
| F-V08 | P3 | `spine_entities` partial index `WHERE valid_until IS NULL` rejected by D1 batch executor | Worked around (index clause stripped); canonical-store unaffected at runtime |
| F-V09 | P3 | `env.DATABASE_URL` is a `secrets_store_secrets` Fetcher stub in local dev → `neon()` crash; and the URL points at Supabase pooler, not Neon, unreachable from workerd | Worked around locally (`--var DATABASE_URL:`); canonical Neon write path remains **UNVERIFIED** live |
| F-V10 | P3 | `080_canonical_spine_entities.sql` applied to pipeline/gateway state separately caused duplicate-index conflicts on partial re-apply | Noted; migration ordering hygiene |

## Honest status after this run

- **Phase D (ingestion)**: live trace complete through Normalizer → Pipeline → D1 → Gateway read. **PASS with F-V05 caveat** (write-failure swallowing).
- **Phase O (promotion gate)**: positive + 2 negatives live. **PASS** (queue-consumer canonical write completion not yet observed — the 202 queues; consumer processing is the next trace).
- **Phase R (idempotency)**: replay collapse proven live. **PASS**.
- **Phase E (Spine)**: partial — typed cache + spine_entities read live; Neon canonical SSOT path UNVERIFIED (F-V09).
- Canonical Neon write (`CanonicalSpineWriter`) remains the open architectural residual from F-001; locally the D1-primary path is what runs.
