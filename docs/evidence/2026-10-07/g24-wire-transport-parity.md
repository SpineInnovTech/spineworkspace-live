# G-24 wire transport parity (Neon HTTP vs Postgres wire)

**Date:** 2026-10-07  
**Branch:** `feat/g24-wire-transport-parity-proof`

## Purpose

Prove the same canonical workbench query (`canonicalTenantRegisteredQuery` on
`platform.tenants`) returns the same boolean when executed through:

1. **Neon serverless HTTP** — `workbenchRelationalStore` → `bindNeonRelationalStore`
2. **Postgres wire** — `bindPgRelationalStore` + `pg` `Client`

Both URLs must target the **same Neon branch** (Customer Zero dev).

## Required environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon HTTP / serverless URL used by Workers (`relational-store-binding`) |
| `G24_WIRE_DATABASE_URL` | `postgres://` pooled or direct connection string for the same branch |
| `G24_PROOF_TENANT_ID` or `FULL_STACK_WIRING_TENANT_ID` | Tenant row in `platform.tenants` (default `tenant-a`) |

Set via Cursor Cloud Agent secrets or local env — never commit values.

## Commands

```bash
pnpm --filter @spineworkspace/spine exec vitest run src/relational-store-wire-parity.integration.test.ts
# or
pnpm run check:g24-wire-parity
```

Without both URLs, the integration test and script **skip** (CI-safe).

## What passing proves

- `RelationalStoreAdapter` + parameterized SQL behave consistently across HTTP and wire transports on the same data plane.

## What it does not prove

- Supabase or other non-Neon hosts (follow-up slice)
- Full workbench migration off `workbenchPostgresSql`
- G-24 gap closure (still **PARTIAL** until non-Neon second-host proof)
