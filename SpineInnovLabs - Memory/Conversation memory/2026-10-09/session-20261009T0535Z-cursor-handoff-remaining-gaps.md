# Cursor handoff — remaining gaps after `dev`

**Branch:** `dev` @ `575c4c579` (uncommitted evidence)  
**Profile:** development · test lane probes only

## Done

- Class A dry-run `--verify --host-tenant=iw-customer-zero`. Eight host keys, including `devin`, already have `host_adapter`. No `--apply`, no `--remint`.
- TEST-lane matrix: demo tenant `owner@demo-uat-acme.example` and `uat-new-2026-10-09@spineworkspace.test`. Both sessions mint. `auth/me` and discovery return 401 `Invalid audience` for the vault project. Unauthenticated discovery stays 401. `/health` is 200.
- G-26, MCP-01, and T1–T3 left NO-GO in the ledger, Wave 1 register, and KANBAN.

## Not done

- Class B dashboard rotations.
- History purge (§5–§6). Not approved.
- TEST/prod Descope project cutover. `services/gateway/wrangler.toml` still names the retired project. No deploy.
- Live tenant stamping. Sessions never got past audience rejection.

## Evidence

- `docs/evidence/2026-10-09/ops-01-g14-rotation.md`
- `docs/evidence/2026-10-09/auth-01-live-tenant-acceptance.md`
- `docs/evidence/2026-10-09/architecture-gap-closure-ledger.md`
- `docs/evidence/2026-10-09/wave1-deferred-register.md`
