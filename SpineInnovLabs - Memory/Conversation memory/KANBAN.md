# SpineInnovLabs continuity Kanban — 2026-10-08 (post-merge)

## Now

- **PR #374 merged into `dev` at `4b99c59bc`.** Feature branch deleted. `main`/`staging` remain at `891254f75`.
- Identity trust is code-closed on `dev`: many-to-many membership (`tenant_id`, `principal_id`), fail-closed membership sync, Store signature + audience verification + `x-store-assertion`, platform credential via Gateway with role-derived profile, Marketplace session-derived tenant.
- Local CI-gate substitution is **green** (CircleCI out of credits): build 44/44, fabric:check, architecture, policy gates — `docs/evidence/2026-10-08/local-gate-repairs.md`. Three regressions from `3ac820b9c` repaired on the way.
- T1–T3 remain **NO-GO**. Cloudflare prod **not** deployed. Migrations 023/0011 **not** applied to live D1.

## Next

- TEST rollout per `docs/evidence/2026-10-08/membership-migration-decision-matrix.md`: backup TEST D1 → `PRAGMA table_info(tenant_users)` → apply exactly one rebuild (no `avatar_url` → `023`; `avatar_url` present → tenants `0011` only) → verify backfill + uniqueness → deploy TEST Gateway/Store/apps.
- Restore Descope management health on TEST (vault `DESCOPE_PROJECT_ID`/`OAUTH_ISSUER`/`OAUTH_RESOURCE` still name retired strings), then T1 mint → multi-tenant T1–T3 UAT.
- Remaining known debts (all pre-existing, empty branch diffs): workbench-edge typecheck, gateway loopback test, capability/mcp-connector anchors, web suite, portfolio `next lint`, governed-chain set.
- Do not deploy Cloudflare prod. Do not start Slice 6.

## Waiting

- CircleCI credits — gate cannot run remotely; local gate evidence is the substitute.
- Descope management reachability on TEST.
- Infisical MCP (CLI used; vault drift on identity strings unresolved).
- D1 access for the TEST schema audit — operator step, not agent-executed.