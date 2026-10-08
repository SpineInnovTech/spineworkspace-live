# Handoff — 2026-10-08T1350Z — migration 024 applied to TEST D1

**Agent:** Cursor Grok 4.7
**Branch:** `dev` at `82dd38539` (PRs #374, #375 merged). `main`/`staging` at `891254f75`.
**Profile:** Development Environment (TEST D1 operations performed read/write on `spineworkspace-spine-test` only)
**Deployed:** TEST Workers unchanged (pre-024 build). Cloudflare prod not deployed.

## Declaration

I have read the SpineInnovLabs constitutional documents.

## Done this pass

- TEST D1 schema audit (read-only): `tenant_users` on `spineworkspace-spine-test` is a **third shape** — `id` PK, globally-unique `email`, `name NOT NULL`, no `principal_id`/`avatar_url`/`department`/`plan`. 10 rows / 10 distinct emails / 8 tenants. Neither `023` nor tenants `0011` can run on it.
- Full pre-migration backup captured outside the repo (contains PII + password-hash material — never commit): `d1-test-tenant-users-2026-10-08T1332Z.json`.
- PR #375 merged into `dev`: migration `024` (live-shape rebuild) + its test (live DDL reconstructed verbatim) + updated decision matrix.
- **`024` applied to `spineworkspace-spine-test`** statement-by-statement via the Cloudflare API: create → copy → verify (10/10, zero null/mismatched principals, zero duplicates) → drop → rename → indexes → full post-verification.
- Post-verification passed: `principal_id` NOT NULL backfilled from `id` on every row (legacy CZ empty-email row confirmed), `UNIQUE(tenant_id, principal_id)` + `UNIQUE(tenant_id, email)` present, global `UNIQUE(email)` gone, 10/10 rows all `active`.
- Ledger finding: no `d1_migrations` table exists on TEST — manual schema path is established; never run `wrangler d1 migrations apply` there.

## Proof

- Pre-copy check: source 10 = rebuilt 10; null principal 0; principal≠id 0; dup (tenant,principal) 0; dup (tenant,email) 0.
- Post DDL matches 024 target exactly; post row count 10; legacy row `principal_id = id`.
- 024 test (live DDL verbatim): part of the 39/39 membership suite run on the PR.
- Evidence: `docs/evidence/2026-10-08/membership-migration-decision-matrix.md` (applied-state section).

## Not done

- TEST Gateway/Store/app redeploy onto the rebuilt shape (next gated step).
- Descope management health. T1–T3. Prod (its own PRAGMA audit is a hard precondition).
- Rollback artifact is the backup + the live-shape DDL (documented in the matrix).

## Next

1. Deploy TEST Gateway, Store, and app builds; verify SHAs/bindings/health.
2. Restore Descope management health → T1 → T2 → T3.
3. Prod: PRAGMA audit first; only after T1–T3 GO.

**Invariant:** one membership table per environment; `024` is the only applicable rebuild for the live shape; backup is the rollback.