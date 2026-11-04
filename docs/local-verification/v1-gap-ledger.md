# SpineWorkspace V1 — End-to-End Gap Ledger

Branch: `v0/local-green` · Base SHA: `7437211` · Date: 2026-03-11

Scope: the **total end-to-end flow** (not individual packages). A gate is only
`Verified` when observed against the running local mesh in this or a cited
report on a SHA whose relevant source has not changed since.

Legend — **Impl** code exists · **Wired** UI→BFF→Gateway→Service→DB connected
· **Verified** runtime behaviour observed · **Ready** release prerequisites met.

## 1. Gate matrix

| # | Flow segment | Impl | Wired | Verified | Ready | Evidence / gap |
|---|---|---|---|---|---|---|
| 1 | Build / typecheck / tests (23 components) | Y | — | Y | Y | `local:verify` 14/14 green (prior report) |
| 2 | Contract parity (no prod fallback, no missing routes) | Y | Y | Y | Y | `parity-check.mjs` 0 failures @ `7437211` |
| 3 | Local mesh boot (12 services) | Y | Y | Partial | **N** | 12/12 healthy earlier; after restart secrets were missing (G-01) |
| 4 | Gateway auth — missing token → 401 | Y | Y | Y | — | runtime-green-report |
| 5 | Login → verified session → tenant membership | Y | Y | **N** | N | Not exercised end-to-end (G-03) |
| 6 | Cross-tenant / cross-workspace / spoofed headers | Y | ? | **N** | N | Negative suite not run (G-04) |
| 7 | Role escalation / admin permissions | Y | ? | **N** | N | G-04 |
| 8 | Schema AI register → version → readback (0004) | Y | Y | **N** | N | Migration applied; API readback not run (G-05) |
| 9 | Workspace activation persistence (0012) | Y | Y | Partial | N | Table + seed read back in D1; API write/readback and readiness gate not run (G-05) |
| 10 | Two-domain Workbench (App + Canvas modes) | Y | ? | **N** | N | G-06 |
| 11 | Canvas persistence across refresh / reauth | Y | ? | **N** | N | G-06 |
| 12 | Twin proposal → approval → execution → readback | Y | Y | **N** | N | G-07; provider readback needs real/sandbox provider |
| 13 | Model inference via approved provider | Y | ? | **N** | N | G-08 |
| 14 | Memory 8-stage pipeline, retention, promotion | Y | ? | **N** | N | G-09 |
| 15 | MCP scopes (explicit, no-scope reject, read-only) | Y | Y | **N** | N | Source-hardened only (G-10) |
| 16 | Admin persistence + Paywall entitlements/quotas | Y | ? | **N** | N | Checkout cannot be marked complete without a real billing test (G-11) |
| 17 | Hyperdrive / Postgres-backed paths | Y | Y | **BLOCKED** | N | No Postgres/Docker in sandbox (G-02) |
| 18 | Browser onboarding + Workbench journey | Y | ? | **N** | N | G-12 |
| 19 | Release marker + handoff manifest @ certified SHA | N | — | N | N | Depends on all above |

## 2. Gap register

| ID | Sev | Gap | Status |
|---|---|---|---|
| G-01 | P0 | `.dev.vars` is gitignored; fresh clone/restart boots services without `SERVICE_SECRET`/`APPROVAL_SIGNING_SECRET` → hermes degraded, internal-service auth unverifiable | **FIXED** — `local-dev-mesh.sh` now provisions local-only secrets when absent (never overwrites, does not alter `ENVIRONMENT`) |
| G-02 | P0 | Hyperdrive/Postgres paths cannot run locally (no Postgres/Docker) | **BLOCKED** — needs an isolated dev Neon branch wired as the local Hyperdrive connection string |
| G-03 | P0 | Authenticated session chain (login → session → membership → workspace → role) not exercised at runtime | OPEN |
| G-04 | P0 | Authorization negative suite (expired/invalid tokens, cross-tenant, spoofed `X-Tenant-*`, role escalation, internal-identity without Gateway authority) not run | OPEN |
| G-05 | P0 | Schema/activation API write→readback, idempotency and server-side readiness gate not exercised | OPEN |
| G-06 | P1 | Two-domain Workbench + Canvas persistence not exercised | OPEN |
| G-07 | P0 | Governed execution chain never run end-to-end; no provider readback receipt | OPEN |
| G-08 | P1 | Real model inference via approved provider not verified | OPEN |
| G-09 | P0 | Memory isolation, retention (1/7/30d), promotion authority not verified at runtime | OPEN |
| G-10 | P0 | MCP scope enforcement not verified at runtime | OPEN |
| G-11 | P1 | Admin persistence/audit and entitlement enforcement not verified; no billing-provider test | OPEN |
| G-12 | P1 | Browser journey (desktop + mobile, error/empty/unauthorized states) not run | OPEN |
| G-13 | P0 (env) | Verification sandbox restarted twice during this session, wiping `/tmp` mesh state, uncommitted edits and background tasks; shell calls stall after completing | **BLOCKER for runtime gates** |
| G-14 | P1 (release freeze) | Stale TEST-fleet config: `env.test` blocks in `services/gateway/wrangler.toml` and `apps/web/wrangler.jsonc` (`*.test.spineworkspace.com` routes, issuer/audience, origins; `gateway-test` bindings), plus `scripts/gateway/deployment-guard.mjs`, `scripts/cloudflare-workers-build.sh`, `config/deployments/cloudflare-workers-builds.json`, `config/deployments/cloudflare-test.yaml`, `apps/web` `build:cf:test`/`deploy:cf:test`. `env.prod` blocks are correct. Removal touches CI/CD and is deferred to release freeze; CI must not run `--env test` deploys. Script defaults that targeted `gateway.test` now fail closed and require an explicit gateway URL. | OPEN (deferred) |

## 3. Decision

**NO-GO.** Build and contract parity are certified at `7437211`; the runtime
gates that define Local Green (rows 5–18) have not been observed. No PASS is
claimed for any unexercised gate. Next action: in a stable environment run
`scripts/local-dev-mesh.sh migrate && scripts/local-dev-mesh.sh up`, then
execute G-03 → G-04 → G-05 → G-07 → G-09 → G-10 in that order, recording
command, exit code and response bodies per gate.
