# Tasks create + Queue accept — mock Pipeline work writes

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development / Customer Zero local (mock gateway `:8786`)

## What changed

- `POST /api/spine/work` creates task-shaped work via Pipeline `POST /api/v1/pipeline/v1/spine/work` (canonical mode).
- Tasks workbench: title field + **New task** triggers BFF create and refetches business context.
- Queue workbench: **Accept** PATCHes work to `in_progress` through existing BFF canonical upsert; clears selection after success.

## Proof

```bash
pnpm --filter ./apps/web exec vitest run app/api/spine/work/route.integration.test.ts app/api/spine/work/\[workId\]/route.integration.test.ts
# 4/4 pass

node scripts/check-full-stack-wiring-proofs.mjs
# OK (includes route.integration.test.ts)

pnpm exec playwright test -c tests/playwright/playwright.config.ts tests/playwright/suites/09-spine-business-context.ui.ts --project=ui --workers=1
# 14/14 pass (task create POST+reload; queue accept PATCH + business-context reload)
```

## Boundary

- Mock in-memory gateway only; no live Neon readback, governance token, or Hermes dispatch for queue accept (status promote only, not governed playbook execution).
- Queue accept removes waiting items from the queue projection when status becomes `in_progress` (by design).

## Trace

SPINE-WORK → SPINE-UI (Workbench mutations on mock Pipeline contract)
