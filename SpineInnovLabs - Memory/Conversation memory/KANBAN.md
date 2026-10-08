# SpineInnovLabs continuity Kanban — 2026-10-08

## Now

- Feature `fix/many-to-many-tenant-membership` (from even lanes `891254f75`): D1 membership is `(tenant_id, principal_id)`. Sync fails closed. Tests use `UNIQUE(tenant_id, email)`.
- Lanes `main` / `dev` / `staging` remain even at `891254f75` until this branch merges.
- T1–T3 remain **NO-GO**. Cloudflare prod **not** deployed. Migration **not** applied to live D1.

## Next

- Commit/PR this branch to `dev` when asked.
- Apply `sql-migrations/d1/023_tenant_users_principal_membership.sql` on TEST only when asked, then prove two tenants for one principal.
- Close unsigned-JWT, platform-session fallback, and marketplace `x-tenant-id` trust.
- Certify Flow D and Work-scoped Context Assembly, then generic multi-tenant UAT.
- Do not deploy Cloudflare prod. Do not start Slice 6.

## Waiting

- Infisical MCP. Vault `DESCOPE_PROJECT_ID` still names retired TEST project.
- Infisical `test` folder empty — operator uses `prod` folder for all lanes.
- JFrog Artifactory routing NOT READY — no `pnpm install`.
- CI `startup_failure` on `main` is a known open defect.
