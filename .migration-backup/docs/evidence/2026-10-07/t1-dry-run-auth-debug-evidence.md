# T1 dry-run auth debug — runtime evidence (session 2b7267)

**Date:** 2026-10-07  
**Gateway:** `https://gateway.test.spineworkspace.com` (revision `5d8509f1-…`)

## Hypotheses tested

| ID | Hypothesis | Result | Evidence |
| --- | --- | --- | --- |
| H1 | Local demo token malformed / secret too short | **REJECTED** | Debug log: `localHarnessVerify: ok`, `demoSecretLen: 32` |
| H2 | Gateway `DEMO_AUTH_SECRET` ≠ local signing secret | **CONFIRMED** | Entry `401` + `Invalid Descope session token` while local harness verifies |
| H3 | Descope mgmt + test-user OTP mint | **CONFIRMED** | Infisical `DESCOPE_MANAGEMENT_KEY` + `P3KIm…` → mgmt probe 200; OTP verify needed `Authorization: Bearer <projectId>` (fixed in `run-dry-run-with-descope-otp.ts`) |
| H5 | Projection 503 (PA loopback) | **CONFIRMED (auth unblocked)** | With live `UAT_BEARER`, `/api/v1/projections/*` → **503** `PROJECTION_AUTHORITY_UNAVAILABLE` (not 401) |

## Interpretation

When the gateway returns **`Invalid Descope session token`** for a **demo-harness** run, it usually means:

1. `verifyDemoHarnessToken` on **gateway-test** returned **null** (worker secret missing, too short, or **does not match** the secret used to sign the token), then
2. Descope validation rejected `iss: demo-dev-only`.

Updating **`DESCOPE_SIGNING_KEY_ID`** affects **Descope session JWTs** (`UAT_BEARER`), not the **demo harness** HMAC path.

## Debug log excerpts (NDJSON)

```json
{"hypothesisId":"H1","data":{"authMode":"demo-harness","localHarnessVerify":"ok","demoSecretLen":32}}
{"hypothesisId":"H2","data":{"http":401,"error":"Invalid Descope session token"}}
```

Full log: `.cursor/debug-2b7267.log` (local debug session; not for commit).

## Re-test (2026-10-07 post-fix)

- **Root cause of false “invalid mgmt key”:** UAT was reading **stale** `DESCOPE_MANAGEMENT_KEY` from `.envrc.local` (P3HJ-era). **Infisical** `iw-providers/prod` → `DESCOPE_MANAGEMENT_KEY` is authoritative for P3KIm (already configured in vault).
- **Command:** `pnpm exec tsx scripts/uat/run-dry-run-with-descope-otp.ts --gateway-url https://gateway.test.spineworkspace.com` (script loads vault key when `INFISICAL_TOKEN` is set).
- **Result:** auth/me **200**, entry **200** (`decision: resume`), context:fetch **200**; projection steps **503** `PROJECTION_AUTHORITY_UNAVAILABLE` — separate PA/runtime blocker.

## Next operator action

1. Fix projection authority on `gateway-test` (loopback / `projection-test` deploy) and re-run dry-run.
2. Optional: drop legacy Descope exports from `.envrc.local`; UAT scripts load mgmt key from Infisical when `INFISICAL_TOKEN` is set.

Boundary: No secret values in this artifact.
