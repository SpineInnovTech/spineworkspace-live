# Canonical entity linkage + tenant scope — 2026-09-15

## Change

- `CanonicalEntityLink` contract
  (`packages/spine-schema/src/entity-link.ts`): tenant-scoped relationship
  record with `relation`, `source`, `confidence`, `verificationStatus`
  (verified / inferred / pending / invalidated), and temporal bounds.
- Verification semantics: only `verified` links supply decisive context;
  `verified`/`inferred` may hint; `pending`/`invalidated` contribute nothing.
- `isRecordLinkedToAnchor` — the canonical linkage predicate: a record is an
  account's only when a tenant-scoped link names it or its own payload
  references the account. Type alone is never association.
- `GET /api/v1/pipeline/relationships` — tenant-scoped read of
  `spine_relationships` (the canonical relation store, written by
  `CanonicalSpineWriter` during normalization with `create_relationships`).
- Migration `services/pipeline/migrations/0015_link_data_tenant_scope.sql` —
  `tenant_id`, `source`, `confidence`, `verification_status`, `observed_at`,
  `valid_from`/`valid_to` on `link_data`; tenant-scoped indexes. Legacy rows
  backfill as `pending` hints.
- `/api/v1/pipeline/links` routes now require `x-tenant-id` and scope reads
  and writes by tenant. POST accepts the verification fields.
- Signals assembler: `readAccountLinkHints` reads the verified
  `spine_relationships` lane first, then `link_data` hints (skipping
  `invalidated`); every candidate still resolves through the tenant-scoped
  entity read.

## Proof

- `npx vitest run` — 172/172 (packages/spine-schema; incl. 8 entity-link
  tests: verification semantics + linkage predicate cases)
- `npx tsc --noEmit` — clean (services/signals)
- `npx tsc --noEmit` — 21 pre-existing errors, 0 new (services/pipeline)

## Boundary — what this does NOT prove

- Whether normalizers actually emit `spine_relationships` rows for the
  account-relevant types is unverified — `create_relationships: true` is
  passed, but which edges get written depends on payload bridge keys.
- Cross-tenant probe not executed against a live store — tenant isolation is
  enforced by SQL scope and tested at the predicate level only.
- `link_data` rows written before migration 0015 carry `tenant_id = ''` and
  `verification_status = 'pending'` — they no longer appear in tenant-scoped
  reads (by design); any legitimate legacy links must be re-emitted.
- The `verification_status` write path is exposed but no producer upgrades a
  link to `verified` yet — everything normalizer-written is implicitly
  source-asserted.

## Trace

SPINE-CTX → SPINE-KPI → SPINE-SIG (account linkage); SPINE-AUTH (tenant scope)
