# Phase A partial evidence — first live runtime probes PASS

**Date:** 2026-09-13
**Requirement:** RCC-BASE-01 (E4 — Live Runtime Evidence)
**Environment:** local dev — OmniRoute gateway `omniroute v16.3.1` at `http://127.0.0.1:20128`, tenant `spineworkspace`
**Audited branch:** `spec/runtime-canon-conformance` @ `2ae75765`

## What ran

```bash
cd services/conformance
CONFORMANCE_LIVE=1 npx vitest run src/live.test.ts
# Test Files  1 passed (1)
# Tests       6 passed (6)
```

The six previously-`disabled` live probes now executed against the running gateway and **all PASS**:

| Probe | Invariant | Result |
|---|---|---|
| every family-named route contains only that family | INV-01 (MODEL_CONTRACT) | **PASS** |
| no route resolves through a provider with no active connection | INV-01 | **PASS** |
| no strict route carries a free-tier tail | INV-01 | **PASS** |
| observed traffic shows no silent substitution | INV-04 (RESOLUTION_DISCLOSED) | **PASS** |
| no request exceeds the tool-surface byte budget | INV-05 (TOOL_BUDGET) | **PASS** |
| credential redaction is enabled | INV-07 (CREDENTIAL_REDACTION) | **PASS** |

## What this means

- **GATE-04 (OmniRoute reuse)** now has live runtime evidence E4 alongside its static scan: the running OmniRoute honors family contracts, discloses resolved models, enforces the tool budget, and redacts credentials. RCC-OMNI-01's `runtime-live probe` verification method is partially satisfied (routing-policy fallback/outage/cost-latency behaviors remain to be exercised — task 8.6).
- The `live.test.ts` checks are the conformance program's OmniRoute-focused probes only. The broader runtime-verify tasks (4.6, 5.6, 7.5, 8.6, 9.8, 10.7, 11.5) and the verification-certification spec phases B–V still require the SpineWorkspace services (gateway, spine, loader, pipeline, hermes…) to be running — only the OmniRoute runtime was up in this environment (ports 3456 = mcp.spineworkspace.com endpoint service, 20128 = OmniRoute).

## Environment inventory at evidence time

| Port | Process | Role |
|---|---|---|
| 20128 | `omniroute (v16.3.1)` | AI ecosystem gateway — live probes target |
| 3456 | `node dist/index.js` | serves `/health` → tenant `spineworkspace`, endpoint `https://mcp.spineworkspace.com` |
| 20131/20132 | node (WebSocket) | auxiliary runtimes |

SpineWorkspace Workers (gateway/spine/pipeline/hermes) were **not** running; no evidence for those boundaries is claimed.

## Classification

- Live probes: **PASS** (E4)
- All other runtime-verify requirements: remain **UNVERIFIED** until the full service mesh is up.
