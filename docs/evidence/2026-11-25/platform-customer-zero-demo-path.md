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

Requires verified One Auth session + `IW_GATEWAY_URL` (or deployed Gateway).

### Local mock path (L-level, 2026-11-25)

The mock gateway now serves Platform Console upstream reads:

| Gateway path | Purpose |
| --- | --- | --- |
| `GET /api/v1/govern/approvals` | Workspace approval queue (fixture plans, scope-checked) |
| `GET /api/v1/marketplace/connections` | Integration Manager connection registry samples |

```bash
node --test .cursor/mock-platform-console.test.mjs
bash .cursor/cloud-agent-start.sh
# Terminal: bash .cursor/cloud-agent-platform-dev.sh  → http://localhost:3002
```

Sign in with a credential the mock accepts (for example `customer-zero-local` through the Console login flow when `IW_GATEWAY_URL=http://127.0.0.1:8786`). Home KPI `(live)` and the inspector rail should show **2** pending plans and **1 of 2** connections when Board overview resolves.

Production D/V still requires deployed Gateway + Govern bindings — not substituted by mock fixtures.

## Matrix alignment

- Rows 1–2, 12–14 remain **Connected (L)** — no change to D/V posture.
- Fixture columns on S026 main canvas stay labeled; KPI `(live)` suffix distinguishes Board-backed values.

## Open for D/V

- Govern production bindings (matrix PL-08).
- Vercel preview deploy (account block on 2026-11-25).
- Authenticated readback with real pending plans in Customer Zero tenant.