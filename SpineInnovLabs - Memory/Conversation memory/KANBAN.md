# SpineInnovLabs continuity Kanban — 2026-10-08 (post-024)

## Now

- **`dev` at `82dd38539`** — PRs #374 (identity trust + membership) and #375 (migration 024) merged. `main`/`staging` at `891254f75`.
- **Migration `024` applied to `spineworkspace-spine-test`** (2026-10-08 ~19:20 UTC): `tenant_users` rebuilt to the many-to-many membership — `principal_id` backfilled from `id`, `UNIQUE(tenant_id, principal_id)` + `UNIQUE(tenant_id, email)`, global `UNIQUE(email)` gone, 10/10 rows preserved. Backup-first; verification between the copy and the destructive swap. Evidence: `docs/evidence/2026-10-08/membership-migration-decision-matrix.md`.
- Live TEST audit found a third shape — `023` and tenants `0011` are both inapplicable there. No `d1_migrations` ledger exists on TEST (manual path is established); never run `wrangler d1 migrations apply` against this database.
- Local CI-gate substitution green (build 44/44, fabric:check, architecture, policy). CircleCI out of credits.
- T1–T3 remain **NO-GO**. Cloudflare prod **not** deployed.

## Next

- Deploy TEST Gateway (embeds tenants), Store, and app builds onto the rebuilt shape; verify SHAs, bindings, health.
- Restore Descope management health on TEST (vault identity strings still name retired values), then T1 mint → T2 → T3 (independent tenants, roles, revoked membership, cross-tenant denial).
- Before any prod migration: run the same `PRAGMA` audit on `spineworkspace-spine-cache`.
- Do not deploy Cloudflare prod. Do not start Slice 6.

## Waiting

- CircleCI credits — local gate evidence is the substitute.
- Descope management reachability on TEST; project selection in the connected session.
- TEST Worker deploys require the deploy gate (manual, parameterized).