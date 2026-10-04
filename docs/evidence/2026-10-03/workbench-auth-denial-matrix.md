# Workbench capability auth denial matrix (in-process HTTP JWT)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (vitest + harness D1)

## Matrix

| Actor | Action | Expected | Test |
| --- | --- | --- | --- |
| JWT tenant-b | Approve tenant-a SF plan | 404 `plan_not_found` | `workbench-capability-governed-tenant-denial.integration.test.ts` |
| JWT member (not preparer) | Approve SF plan | 403 `approval_not_authorized` | `workbench-capability-governed-role-denial.integration.test.ts` |
| JWT viewer | Approve any plan | 403 `forbidden` | same |

## Proof

```bash
pnpm --filter ./services/gateway exec vitest run \
  src/workbench-capability-governed-tenant-denial.integration.test.ts \
  src/workbench-capability-governed-role-denial.integration.test.ts
# 3/3 pass (2026-10-03)
```

## Boundary

Browser Playwright spine read denials (Tasks/Work L1) are separate evidence. Deployed gateway + live session not exercised here.
