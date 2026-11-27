# Spine Schema Manifest — reconciled current state of every schema source

> **Status:** Aligned-evidence artifact (cycle 2, 2026-08-25). Not an apply instruction.
> **Rule:** documentation saying DONE is not evidence. Every claim: classification + source.
> **Head:** main `ede4b44de` (cycle-2 commit, local-only; cycle-1 commits `fa37cd4b9`, `b273919d0` also local-only, not pushed).

## 1. The trees

There are **three\* live SQL trees plus a data snapshot** — not one. Diff-verified (`diff -rq`, `ls -ld`; docs mirror is a byte-identical copy of most of the root tree, not a symlink).

| Tree                                            | Contents                                                                                                                                                                                                                       | Target           | Verdict                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `migrations/`                                   | 032→044 curated (2026-07-27/28), incl. duplicate numbers 041×2, 042×2, 043×2                                                                                                                                                   | Neon public + D1 | PARTIAL — `044_canonical_spine_neon_port.sql` matches the live pipeline writer; 035-era siblings are historical/broken-standalone       |
| `sql-migrations/` (root)                        | 001–083+, mixed dialect (001 Supabase-PG; 080 D1; 081 Neon-PG `CREATE EXTENSION vector`); duplicates 007/008/020/025-027/060/061/081×3                                                                                         | Mixed            | PARTIAL — 080 (D1 canonical entity core) + 081 (Neon workbench spine) are the runtime-matching pair; 050–055 adaptive family SUPERSEDED |
| `apps/web/public/docs/internal/sql-migrations/` | Byte-identical copy of 001–079 + `d1/0001-011` + flow-a/; **missing 080–083, d1/012, d1/013**; has 2 files absent elsewhere (028_entity_360_view, 050_rls_policies)                                                            | Mixed            | DUPLICATE (stale mirror — never treat as authoritative)                                                                                 |
| `supabase/migrations/`                          | 2 files (spine_core, marketplace_seed)                                                                                                                                                                                         | Supabase PG      | SEPARATE legacy target                                                                                                                  |
| `migrations/supabase-export/`                   | pg_dump v18, DATA only (4201 lines)                                                                                                                                                                                            | Supabase PG      | HISTORICAL snapshot                                                                                                                     |
| `migrations/v0-core/` (29 files)                | early v0 lineage — md5-verified: **27/29 match the docs-mirror `flow-a/` corpus** (`v0-core/001` == `flow-a/001` byte-identical); **NOT** a copy of `sql-migrations/001…028` (0/29 hash intersection) — corrected by review F1 | Supabase PG      | DUPLICATED (of flow-a/ lineage)                                                                                                         |

Service-local: `govern/d1_proposals.sql` duplicates `migrations/032` proposals; `tenants/0003` defines its **own** `spine_entities` (4th shape); `context-fetch` defines its own `spine_relationships`; `pipeline/0010` claims D1 canonical, self-contradicts R8; `knowledge|signals|intelligence|workflow|normalizer|mcp-connector|schema-ai` define per-service D1 caches with no sync migration.

## 2. The five `spine_entities` definitions (the real conflict, resolved)

| Shape                        | Source                                                      | PK / identity                                                                                                           | Payload                 | Versioning                                                    |
| ---------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------- |
| Fortress                     | `migrations/035` (L360)                                     | UUID + `entity_id` UNIQUE, `canonical_key`                                                                              | `data_jsonb`            | `version` + `spine_entity_versions`                           |
| D1 canonical                 | `sql-migrations/080` (upstream of `migrations/044`)         | TEXT `canonical_id`                                                                                                     | `payload TEXT`          | `version` + `valid_from/valid_until` append-only              |
| Neon workbench               | `sql-migrations/081` `spine.entities`                       | UUID                                                                                                                    | `data JSONB` + tsvector | `version` + `valid_until`, UNIQUE(tenant, canonical, version) |
| Tenants                      | `services/tenants/migrations/0003`                          | `id` only; `source/source_id/health_score/arr` — **no canonical_id at all**                                             | —                       | none                                                          |
| Workbench-runtime (d1 chain) | `sql-migrations/d1/012_workbench_runtime_wiring.sql` L59-75 | `id` + UNIQUE(tenant_id, source, source_id); 15 cols incl. metadata/created_at/updated_at — **no canonical_id/version** | —                       | none — the shape the d1/ chain actually creates               |

Corollary (review F4): the only chain with a complete LOCAL corpus (**d1/**) **cannot structurally produce the 080 shape** — `080_canonical_spine_entities.sql` lives at `sql-migrations/` root, not in `d1/` — so the D1 invariant is unattainable in that chain by construction.

**No reconciliation migration exists between any pair.** 035→044/081 row-mapping is a required-but-missing artifact.

## 3. Runtime split (code-verified)

- **Writes:** pipeline `CanonicalSpineWriter` → Neon public-schema tables in **044 shape** (`canonical-writer.ts`; R8-guarded).
- **Reads:** spine worker (only mounted routes = `neon-workbench.ts`) → **081 shape** schema-qualified (`spine.entities/activities`, `knowledge.documents`, `continuity.memories`, `product.workbench_overview`, functions `spine.record_event/update_activity/write_entity`) **plus** 035-era `spine_connector_catalog`, `spine_connector_installations`, `marketplace_*`.
- Consequently the mesh **writes 044-shape but reads 081-shape** — two entity stores unless both are applied to one DB in order (IF NOT EXISTS makes it order-dependent).
- **Load-bearing orphans (live SELECTs with no satisfying DDL):**
  - `spine_connector_catalog` — spine `index.ts` SELECTs 17 columns incl. `name, provider, logo_url, documentation_url, sync_config_jsonb, fields_jsonb`; **no migration in any tree defines them** (035 catalog has `id/key/connector_id/category/auth_type/jsonb/status` only). The live endpoint provably errors unless a live DB carries a newer shape.
  - `governance_proposals` — queried by `neon-workbench.ts` L477; DDL exists only in `packages/api/schema.sql` L270 and the test mirror. Single-source orphan.
- Dead code confirmed: `services/spine/src/schema.sql.ts`, `canonical-store.ts`, `entity-store.ts` are not imported by the worker (`index.ts` → neon-workbench only). `neon-workbench.test.ts` 3/3 green is a **hand-mirrored** DDL, not derived from any migration file.
- "080" from cycle 1 = `sql-migrations/080_canonical_spine_entities.sql`, real 16KB D1 file (commit 85a152663), absent from the docs mirror; `migrations/044` L3-6 states it is literally "the Neon PostgreSQL port of the D1 schema (080)".

## 4. Canonical recommendation (decision needed — see §6)

The only chain with a complete LOCAL corpus is `sql-migrations/d1/` (**12** pure-SQLite files). Verified now: it **does not apply from zero** — 10/12 OK, `001_initial_spine.sql` (index `idx_signals_entity` already exists) and `002_seed_demo.sql` (`evidence_refs` has no `trust_level`) fail; 109 tables created. The Neon 081 proof is blocked locally only by missing `pgvector` (081's first stmt is `CREATE EXTENSION vector`).

Recommended target order (deferring to a founder decision): **081 as canonical Neon schema** (matches every mounted read route) → 044 public tables as compatibility layer only while pipeline `canonical-writer` is migrated to `spine.` schema → 080-derived tables as D1 edge cache → per-service D1 caches only for their own cache tables. Add the missing reconciliation migration (035 rows → 044/081 `canonical_id`) and one authoritative `spine_connector_catalog` DDL containing the 17 live columns.

## 5. Where each invariant stands (evidence: `scripts/smoke/verify-spine-schema.mjs`)

| Invariant                                 | Status                                                                                                                                                                                             | Evidence                                    |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| d1/ chain applies from zero               | **BROKEN** — 2/12 fail                                                                                                                                                                             | verify:spine-schema run 2026-08-25 (exit 1) |
| R1 connector_catalog 17 columns           | **BROKEN** — no DDL satisfies                                                                                                                                                                      | index.ts L28-52 vs all trees                |
| R2 governance_proposals(tenant_id,status) | **BROKEN** in d1 chain; DDL only in packages/api/schema.sql (L270, no `updated_at`); gate requires 5 cols incl. `updated_at` (test-mirror-derived) — a schema.sql-shaped table would still fail R2 | neon-workbench.ts L477; review F3           |
| D1 spine_entities 080 shape               | per d1/ chain (dynamic)                                                                                                                                                                            | verify:spine-schema                         |
| D3 provenance columns                     | per d1/ chain (dynamic)                                                                                                                                                                            | verify:spine-schema                         |
| Neon 081 apply-from-zero                  | **UNVERIFIED** — pgvector missing locally                                                                                                                                                          | subagent_02 R3 BLOCKED                      |

D4 idempotency is additionally gated on full object-set stability (tables+views+indexes), not just table count (review F5); D2 asserts `tenant_id` **presence** on `spine_entities`, not NOT NULL (review F6).

## 6. G4 ledger update

- **G4 → closed-as-measured** (was: "schema conflict, zero apply evidence"): the conflict is now precisely inventoried (3 trees, **5 spine_entities definitions**, runtime split, 2 orphans), and the first honest apply-from-zero gate exists (`verify:spine-schema`, currently RED with exact diagnostics). What remains is **capability work, not measurement**: D11 (chosen entity shape 044-public vs 081-schema), D12 (tenancy model — logical today), the catalog DDL fix, governance_proposals single-sourcing, the 035→044/081 reconciliation migration, and Neon prod apply evidence (env-blocked: pgvector + credentials).
- Owner of decisions: founder (repo owner). Next-cycle order after this: G3 gateway env bindings → G5 intelligence→govern → G9 spine auth → G6 workbench interactions (these do not depend on the shape decision).
