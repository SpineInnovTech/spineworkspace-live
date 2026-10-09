# OPS-01 — G-14 secret rotation prep and verification hooks

**Status:** Prepared · **Blocked on founder execution** (Class A/B rotation not performed)  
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

## Infisical inventory reconcile

Not run from agent shell (vault access requires Infisical MCP / founder session).
Prep doc §1 Class A (`DESCOPE_HOST_KEY_*` ×8 + `DESCOPE_MANAGEMENT_KEY`) and Class B
table remain the authoritative name list until a founder-attested vault diff is attached.

## Founder execution (not done)

Per `G14-SECRET-ROTATION-PREP.md` §2–§3:

1. Re-mint Descope host keys with `customClaims.host_adapter`.
2. Write-back to Infisical `iw-providers/prod/`.
3. Verify host-estate self-report matrix.
4. Class B provider dashboard rotations (OmniRoute, Neon, etc.) — manual.
5. History purge (§5) — **explicit approval only**.

## Gap register

**G-14** remains **In progress / Blocked on founder action**. Update to **Release-ready**
only after post-rotation smoke passes with live bearer + register sign-off.

## Boundary

No secrets rotated. No prod deploy. No git history rewrite.
