# Cursor handoff — AUTH-01 live tenant acceptance

**Branch:** `feat/auth-01-live-tenant-acceptance` → `dev`  
**Wave:** 0 (after SEC-01/CTX-01 #392, SEC-02 #393 merged)

## Done

- Extended gateway/intelligence tests for multi-tenant One Access stamping and governed execution negatives.
- Added `scripts/uat/auth-01-discovery-readonly-probe.ts`.
- Evidence: `docs/evidence/2026-10-09/auth-01-live-tenant-acceptance.md`.

## Proof

Vitest + architecture boundaries per evidence file. TEST-lane dry-run and discovery probe without bearer: BLOCKED/401 as documented.

## Next

- Merge AUTH-01 PR → `dev`.
- OPS-01 on `chore/ops-01-g14-rotation` (founder executes Class A/B rotation; agent landed checklist/smoke scripts).

## Deployment

None.
