# Evidence — Vision multi-breakpoint smoke (laptop + tablet)

**Date:** 2026-10-03  
**Status:** Proven locally (partial) · not Release-ready

## Command

```bash
npx playwright test --config=tests/visual/playwright.config.ts \
  --project=laptop --project=tablet \
  -g "KPI strip|Account 360|route-equivalence"
```

## Result

- **8 passed / 2 failed** (15.5s)
- Failures: `route-equivalence` deep-link vs domain KPI state mismatch on
  `account-verified-outcome` (laptop) and `account-stale-context` (tablet) —
  empty KPI states on one side of the pair.
- Account 360 / KPI strip cases in the filter set passed on laptop+tablet.

## Boundary

Full desktop+laptop+tablet+mobile matrix + vision API review + human
walkthrough still required for Release-ready. No mobile project in this run.
Trace: SPINE-UI · SPINE-VERIFY
