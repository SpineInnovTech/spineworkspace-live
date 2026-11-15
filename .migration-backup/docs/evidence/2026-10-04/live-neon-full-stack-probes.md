# Live Neon probes for full-stack wiring

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`

## Purpose

When Customer Zero dev Neon is available, these tests prove **Core Spine write + readback** through the same ingress shapes the Workbench BFF uses (JWT + prefixed pipeline paths), including TCP HTTP hop.

## Required environment (Cloud Agent / local)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string (dev Customer Zero branch) |
| `FULL_STACK_WIRING_TENANT_ID` | Optional; defaults to `tenant-a` (must exist in `platform.tenants`) |

Set both as **Cursor Cloud Agent environment secrets** (not committed). `INFISICAL_TOKEN` enables vault MCP for team-managed URLs.

## Commands

```bash
pnpm run check:customer-zero-local-proofs
```

When `DATABASE_URL` is set, the bundle additionally runs:

- Pipeline: `work-write-live`, `signal-write-live`, `continuity-write-live`
- Gateway: `gateway-pipeline-spine-work-live`, `gateway-pipeline-spine-signal-live`
- Gateway HTTP hop + Neon: `gateway-pipeline-spine-work-live-http-hop`, `gateway-pipeline-spine-signal-live-http-hop`

## What passing live probes proves

- Work/Signal rows land on `spine.work_records` / `spine.signal_records` with tenant scope.
- Gateway JWT ingress and BFF-shaped HTTP hop reach Pipeline with real SQL.

## What it does not prove

- Deployed Cloudflare Workers bindings in prod.
- Browser Playwright reload against live Hyperdrive (surface row still needs signed session + non-mock gateway).

## Ledger impact

Live probes alone do **not** flip Workbench surface rows to `PROVEN`. They support promoting **Core Spine** and **Gateway ingress** evidence when combined with browser readback on the same tenant.
