# Vision gate — desktop smoke

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-UI · SPINE-VERIFY

## What ran

```bash
npx playwright install chromium
BASE_URL=http://127.0.0.1:3000 \
  npx playwright test --config=tests/visual/playwright.config.ts --project=desktop
```

Mock gateway `:8786` + Next `:3000` reused.

## Result (initial smoke)

| Outcome | Count |
| --- | --- |
| Passed | 21 |
| Failed | 5 |

### Failures closed in follow-up (Account360 QA hydrate)

Root cause: `/workspace/accounts/:id` only read `__WORKBENCH_PROJECTION__` inside
`useEffect`, so Playwright fixtures could leave the page on "Loading account…".
Fix: `useLayoutEffect` sync-read + QA-mode refresh listener; register
`account-360` in domain runtime registry; bare-path `qaViewFor` resolves via
injected department.

Retest (targeted):

```bash
npx playwright test --config=tests/visual/playwright.config.ts --project=desktop \
  -g "KPI strip|freshness indicator|action lifecycle|canonical context update|route-equivalence|same projection"
```

**8/8 passed** (includes the prior five failures + related route-equivalence cases).

Log: `/opt/cursor/artifacts/vision-five-retest.log`

## Boundary

`--project=desktop` only. No vision API review (`VISION_API_KEY`). No human
walkthrough. Laptop/tablet/mobile projects not re-run in the close-out.
Formal `release-gate.mjs` still needs multi-breakpoint + vision review for
**release-ready**.
