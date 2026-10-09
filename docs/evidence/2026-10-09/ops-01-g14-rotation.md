# OPS-01 — G-14 secret rotation prep and verification hooks

**Status:** Class A claims verified on the vault Descope project · **Class B not rotated** · history purge not approved
**Date:** 2026-10-09  
**Trace:** SPINE-OPS · SPINE-SEC · SPINE-AUTH

## Agent deliverables

| Artifact | Purpose |
|----------|---------|
| `scripts/ops/g14-pre-rotation-checklist.mjs` | Class A key *presence* in env (no values logged) |
| `scripts/ops/g14-post-rotation-smoke.mjs` | `/health`, optional `auth/me`, optional MCP `tools/list` |
| `docs/ops/G14-SECRET-ROTATION-PREP.md` | Reconciliation pointer (2026-10-09) |

## Local proof

```text
node scripts/ops/g14-pre-rotation-checklist.mjs
# exit 2 expected in CI/agent shell — Class A keys not injected locally

GATEWAY_URL=https://gateway.test.spineworkspace.com node scripts/ops/g14-post-rotation-smoke.mjs
# health PASS; auth/me BLOCKED without UAT_BEARER
```

## Class A proof (2026-10-09)

Dry-run plus `--verify` against the vault project, with explicit `--host-tenant=iw-customer-zero`
(the Descope host-key binding already recorded in `docs/operations/descope-project-p3kim-setup.md`).
Customer Zero was passed on the command line. It is not a product-tenant default.

All eight `iw-host-*` keys are active and already carry `customClaims.host_adapter` equal to the
adapter id, bound `iw-customer-zero:host`, including host `devin`. A re-mint was not performed:
`sync-host-keys --remint` deactivates those keys before creating replacements, and the prep
keeps old keys active until a replacement is verified. Test-user OTP session mint succeeded
(claim summary only; no cleartext). JWKS returned 200.

```text
infisical run --silent --env=prod --path=/ --projectId=6b21acb7-79c9-48bf-82e7-bf1a4dc9c031 -- \
  pnpm exec tsx scripts/descope/bootstrap-project.ts --host-tenant=iw-customer-zero --verify \
  --e2e-user=owner@demo-uat-acme.example
```

## Class B and history purge

Not executed. OmniRoute, Neon `DATABASE_URL` / `NEON_CZ_TEST_DATABASE_URL`, ZAI, Perplexity,
SuperhumanDocs, and AWS/Kiro stay on provider dashboards. History purge (§5–§6) stays behind
an explicit approval gate. No Infisical write-back. No key deactivation.

## Post-rotation smoke

```text
GATEWAY_URL=https://gateway.test.spineworkspace.com node scripts/ops/g14-post-rotation-smoke.mjs
```

`/health` **PASS** (200). `auth/me` in that script stays **BLOCKED** when `UAT_BEARER` is unset
in the shell. With a minted test-user session (value never printed), `auth/me` is **401**
`Invalid audience` for the vault project. The TEST gateway worker does not accept that project's
sessions. See `docs/evidence/2026-10-09/auth-01-live-tenant-acceptance.md`.

## Gap register

**G-14** stays **In progress**. Class A claim repair on the vault project is already present.
Live data-plane acceptance is still blocked on Class B dashboard rotation and on the TEST
gateway accepting the vault project's sessions. Not Release-ready.

## Boundary

No secrets rotated. No prod deploy. No git history rewrite. Secret values are not in this file.
