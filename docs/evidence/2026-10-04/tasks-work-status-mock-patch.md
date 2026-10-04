# Tasks work status PATCH — mock gateway proof

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment / Customer Zero local

## What was proven

- Web BFF `PATCH /api/spine/work/:workId` forwards `{ status }` to gateway `PATCH /api/v1/spine/work/:workId`.
- Mock gateway mutates in-memory `MOCK_SPINE.work` so subsequent GET `/api/v1/spine/work?mine=true` returns updated status.
- Playwright: toggle task to Done on `/workspace/tasks`, reload, row still shows Done.

## What was not proven

- Pipeline `POST /v1/spine/work`, governance prepare, or Neon Hyperdrive persistence.
- Production spine service PATCH (not implemented on real spine worker in this branch).

## Commands

```bash
pnpm --filter ./apps/web exec vitest run app/api/spine/work/[workId]/route.integration.test.ts lib/spine-work-status.test.ts
pnpm exec playwright test tests/playwright/suites/09-spine-business-context.ui.ts --project=chromium --workers=1
```

Restart mock gateway after changing `.cursor/mock-gateway.mjs`:

```bash
bash .cursor/cloud-agent-start.sh
```
