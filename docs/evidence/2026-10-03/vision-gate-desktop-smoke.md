# Vision gate — desktop smoke (not release-ready)

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-UI · SPINE-VERIFY

## What ran

```bash
npx playwright install chromium
BASE_URL=http://127.0.0.1:3000 \
  npx playwright test --config=tests/visual/playwright.config.ts --project=desktop
```

Mock gateway `:8786` + Next `:3000` reused. Chromium headless shell installed this session.

## Result

| Outcome | Count |
| --- | --- |
| Passed | 21 |
| Failed | 5 |

### Failures (honest — not fixed this tranche)

1. `spine-to-screen.ui.ts` — canonical context update refresh
2. `route-equivalence.ui.ts` — domain route vs degraded shell
3. `visual-contract.ui.ts` — account-360 KPI strip / work surface testids
4. `visual-contract.ui.ts` — `data-testid=freshness-indicator` missing
5. `visual-contract.ui.ts` — `data-testid=action-state-awaiting_approval` missing

Shell surfaces (home / my-work / queue / approvals) capture path is green on desktop.
Full release gate still **FAIL** until fixtures + vision review + remaining DOM contracts close.

## Boundary

`--project=desktop` only. No vision API review (`VISION_API_KEY`). No human walkthrough.
Laptop/tablet/mobile projects not run. Not release-ready.
