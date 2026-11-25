# Platform Console — Customer Zero demonstration path (local L-level)

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Trace: SPINE-UI, SPINE-GOV, SPINE-ECO

## Intended journey (Console operator, admin profile)

| Step | Surface | Route | Wiring class (matrix) |
| --- | --- | --- | --- |
| 1 | Platform Home (S026) | `/` | Board overview BFF; KPI strip overrides pending approvals + connections when readable |
| 2 | Live workspace signals | `/` (footer) | `GET /api/v1/board/overview` |
| 3 | Approval queue | Home rail + `/govern/approvals` | `GET /api/v1/govern/approvals` → Gateway Govern |
| 4 | Approval review | `/govern/approvals/[planId]` | Existing BFF + `ApprovalDecision` |
| 5 | Integration Manager | `/integrate` | Connection registry (L) |
| 6 | Screen catalog | `/screens` | Static registry (progressive porting) |

## Local proof commands

```bash
cd apps/platform
pnpm exec vitest run \
  components/platform-home/platform-home-greeting.test.ts \
  components/platform-home/platform-home-metrics.test.ts \
  app/api/v1/govern/approvals/route.test.ts \
  lib/server/board/overview.test.ts
pnpm exec tsc --noEmit
```

## Browser proof (not captured in this artifact)

Requires verified One Auth session + `IW_GATEWAY_URL` (or deployed Gateway). Cloud Agent mock on `:8786` serves Workbench projections only; extend mock before expecting Console Govern reads locally.

## Matrix alignment

- Rows 1–2, 12–14 remain **Connected (L)** — no change to D/V posture.
- Fixture columns on S026 main canvas stay labeled; KPI `(live)` suffix distinguishes Board-backed values.

## Open for D/V

- Govern production bindings (matrix PL-08).
- Vercel preview deploy (account block on 2026-11-25).
- Authenticated readback with real pending plans in Customer Zero tenant.