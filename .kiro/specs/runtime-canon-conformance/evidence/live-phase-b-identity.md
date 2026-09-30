# Phase B evidence — Identity and Trust (live, local gateway)

**Date:** 2026-09-13
**Environment:** local dev — gateway worker `gateway` on `http://127.0.0.1:8786` (wrangler dev --local, explicit `--config ./wrangler.toml`), D1 `spineworkspace-spine-cache` local with `sql-migrations/d1/{0001,016}` applied + Customer Zero seed
**Audited branch:** `spec/runtime-canon-conformance` @ working tree of 2026-09-13
**Evidence classes:** E4 (live runtime), E6 (governance/authorization), E7 (failure)

## Environment repairs required to reach this evidence (recorded, not hidden)

1. **Root `wrangler.jsonc` hijacked config discovery** — wrangler 4.76 resolved the repo-root `wrangler.jsonc` (an assets-only stub) instead of `services/gateway/wrangler.toml`, so every route 404'd. Fix: explicit `--config ./wrangler.toml`. *Finding F-V01 (P3 evidence gap: config ambiguity), fixed by invocation, no code change.*
2. **spine-schema barrel ambiguity (10 × TS2308)** — `packages/spine-schema/src/index.ts` wildcard-re-exported two generations of overlapping schema modules, breaking `pnpm build` for the whole gateway dependency chain. Fix: namespace-scoped the older generation + explicit type re-exports; `TS2308` count 10 → 0; spine-schema `tsup` DTS build succeeds. *Finding F-V02 (P2), repaired.*
3. **Gateway auth tables missing in D1** — gateway login reads `tenants(plan,status,settings,metadata)` + `tenant_users`; only the minimal 001 `tenants` existed and the Postgres-flavored 042 is not D1-executable. Fix: new `sql-migrations/d1/016_gateway_auth_tables.sql` (D1 realization of the 042 contract) + Customer Zero seed. *Finding F-V03 (P2), repaired.*

## Live evidence — RCC-AUTH-01 (Phase B / Gate 3)

| # | Check | Request | Result | Class |
|---|---|---|---|---|
| B-1 | Identity resolves deterministically | `POST /api/v1/auth/login` (test+c0@spineworkspace.com) | `200` + JWT (381 chars, iss `auth.spineworkspace.com`, aud `app.spineworkspace.com`, sub `user-cz-test-c0`, tenant `tenant-iw-customer-zero`, role `admin`) | E4 |
| B-2 | Tenant/role/grants available | `GET /api/v1/auth/me` + Bearer | `200` → `{user:{id,email,role:admin}, tenant:{id:tenant-iw-customer-zero, plan:enterprise}}` — derived from JWT sub+tenant_id, DB-confirmed | E4 |
| B-3 | **Header override fails closed (AC3)** | `GET /api/v1/spine/entities` + valid Bearer + `x-tenant-id: tenant-EVIL` | **`403 {"error":"Tenant mismatch"}`** — gateway compares header tenant to JWT tenant and rejects mismatch (index.ts:2141-2148) | E6+E7 |
| B-4 | Unauthenticated request rejected | `GET /api/v1/connectors/list`, no token | `401 {"error":"Unauthorized: Missing JWT…"}` | E7 |
| B-5 | Spoofed header ignored on identity read | `GET /api/v1/auth/me` + valid Bearer + `x-tenant-id: tenant-EVIL` | `200` with the **JWT's** tenant (`tenant-iw-customer-zero`) — header never overrides identity (auth.ts:309-330 binds `userId, tenant_id` from the verified payload) | E6 |
| B-6 | Downstream identity is Gateway-asserted | source inspection + B-3 | forward path deletes client `x-tenant-id`/`x-user-id`/`x-user-role` and re-sets them from the verified JWT payload (index.ts:1849-1857: *"Never pass caller-controlled identity through"*) | E1+E6 |

## Canonical law satisfied

- *"Inbound headers may not override JWT-derived scope"* — proven positively (B-5) and negatively (B-3).
- *"A browser can never assert its own tenant"* — B-3/B-6.

## What remains open in Phase B

- Zero-Trust `Cf-Access-Jwt-Assertion` production path (B-1..B-6 exercise the local JWT issuer path).
- Multi-tenant isolation with a second real tenant (needs a second seeded tenant/user — the current D1 has one tenant, so cross-tenant *data* isolation is structurally proven at the gate, not yet demonstrated with two tenants' data).
- Provider authorization boundary (Nango/OAuth binding checks) — Phase C/D territory.

## Findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| F-V01 | P3 | Wrangler config ambiguity (root jsonc vs service toml) silently 404s the whole gateway in local dev | FIXED by explicit `--config`; recommend repo-level guard (wrangler.jsonc at root should be renamed or scoped) |
| F-V02 | P2 | spine-schema barrel exported conflicting duplicate type names across schema generations | FIXED (namespace-scoped older generation) |
| F-V03 | P2 | Gateway auth tables absent from D1 migrations; 042 is Postgres-only | FIXED (016_gateway_auth_tables.sql) |
