# P0.6 operator tooling bundle — env check + live harness aggregate

**Date:** 2026-10-03  
**Branch:** `cursor/p0-6-context-fetch-v2-6413`  
**Status:** Tooling complete — live certification still blocked on operator credentials

## Added scripts

| Script | Purpose |
| --- | --- |
| `p0-6-operator-certification-run.mjs` | Phased gates: env → local cert → deploy → preflight → D1 → harness → release audit |
| `p0-6-operator-env-check.mjs` | Presence checks for `CLOUDFLARE_API_TOKEN`, `INFISICAL_TOKEN`; optional Cloudflare token verify |
| `p0-6-live-harness-bundle.mjs` | Runs C01/C10/C14 harnesses in one pass; aggregates shared blockers |
| `p0-6-d1-freeze-candidates.mjs --stdin-json` | Refresh D1 evidence from Cloudflare MCP query output (no shell token) |

## Extended

- `p0-6-release-readiness-audit.mjs` — `operator_readiness` section (G45 static scan + env credentials)
- `p0-6-operator-runbook.mjs` — env check step + bundle in next commands
- `g45-rotation-ledger-template.json` — static scan PASS recorded (rotation sign-off still pending)

## Validation (2026-10-03)

```text
node --test scripts/p0-6-operator-env-check.test.mjs — 1/1 pass
node --test scripts/p0-6-live-harness-bundle.test.mjs — 1/1 pass
node --test scripts/p0-6-release-readiness-audit.test.mjs — 1/1 pass
node --test scripts/p0-6-operator-certification-run.test.mjs — 2/2 pass
node --test scripts/lib/parse-gap-register.test.mjs — 1/1 pass
node scripts/p0-6-g45-credential-audit.mjs — PASS (0 findings)
node scripts/p0-6-release-readiness-audit.mjs — exit 2 (release_ready: false)
```

## Operator next (unchanged blockers)

1. Set `CLOUDFLARE_API_TOKEN` + `INFISICAL_TOKEN` in operator environment
2. Connect CRM/support/communication to Customer Zero D1
3. One Access confirm freeze template → `p0-6-preflight-apply.mjs --confirm-one-access`
4. Run live harnesses with operator JWT; record C01/C10/C14 traces
5. Complete G45 rotation ledger operator sign-off

Boundary: Cloud agent cannot complete steps 1–4 without human OAuth and vault access.
