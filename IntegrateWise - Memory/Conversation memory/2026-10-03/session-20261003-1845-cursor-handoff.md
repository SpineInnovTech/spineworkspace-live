# Continuity Bridge Checkpoint — Workbench Read-Surface Wiring

**Date:** 2026-10-03 · **Branch:** `cursor/workbench-hotpath-wiring-a59a`
**HEAD:** `c19dbbe2` — clean; all changes committed and pushed.
**PR:** https://github.com/SpineInnovLabs/spineworkspace-live/pull/288 (draft)

## Milestone state

- **CAP-WORKBENCH** — `PROVEN`. Workbench queue Accept routes through the governed BFF capability chain.
- **TWIN-ACT** — `PROVEN`. Twin approve routes through the same BFF capability chain.
- **WB-TASKS** — `PROVEN`. Task-shaped canonical work read path proven by tests.
- **WB-QUEUE** — `PROVEN`. Queue work read + Accept capability chain proven.
- **WB-MYWORK** — `PROVEN` after this session. `MyWorkWorkbench` now reads owner-scoped canonical work, maps rows to task/approval/queue/deadline kinds, surfaces 403 denials distinctly, and renders honest empty states.
- **WB-NOTIFY** — `PROVEN` after this session. `NotificationsWorkbench` component tests prove live Spine signal rendering, 403 denial surfacing, and honest empty states.

Ledger counts: **7 P0 production surfaces proven, 9 blocked, 0 removed**.

## Commit record

| Commit     | Content                                                                 | Deployed |
| ---------- | ----------------------------------------------------------------------- | -------- |
| `1a6b70bd` | Wire Workbench queue Accept and Twin approve through governed BFF chain | —        |
| `c19dbbe2` | Prove My Work and Notifications read surfaces with tenant/role denial handling | —        |

## What is proven

- `apps/web/components/workbenches/my-work-workbench.test.tsx` — live Spine work rows map to task/approval/queue/deadline kinds, fixture customer names are absent, 403 returns a permission message, degraded reads return unavailable, and empty reads return an honest empty state.
- `apps/web/components/workbenches/notifications-workbench.test.tsx` — live Spine signals render, 403 returns a permission message, and empty reads return an honest empty state.
- `apps/web/app/api/spine/business-context/route.test.ts` — unknown domain fail-closed, 403 propagation, canonical row normalization, and degraded handling.
- Existing capability route/twin tests remain green.

## Test/validation state

- `pnpm --filter ./apps/web test` — 1244/1244 pass.
- `pnpm --filter ./apps/web exec tsc --noEmit` — clean.
- `pnpm --filter ./apps/web exec eslint` on changed files — clean.
- `pnpm --filter ./apps/web build` — success (verified in prior commit).
- `pnpm --filter ./services/gateway test` — 365/365 pass.
- `pnpm --filter ./services/conformance exec vitest run src/execution-chain.test.ts` — 14/14 pass.
- Runtime smoke test through Next.js dev server with mock Govern/Hermes remains available in `/opt/cursor/artifacts/capability-bff-runtime-smoke.log`.

## Known blockers / remaining work

- **Live provider outcome** — No authorized browser session has executed an actual provider call end-to-end. External Govern/Hermes fetches are mocked in unit tests.
- **Remaining read surfaces** — `WB-HOME`, `WB-APPROVALS`, `WB-INBOX`, `WB-WORK`, `WB-ACCOUNT`, `WB-COMMS`, `WB-PERSONAL` still need live Spine rows or dedicated end-to-end tests.
- **Integration Manager / Platform / Admin** — `PLAT-SECTION` and `ADMIN-SECTION` remain blocked on live connector/admin API binding.

## Working-tree state

Clean. No uncommitted changes.

## Next work

1. Close `WB-HOME`, `WB-WORK`, and `WB-ACCOUNT` by exercising the Gateway projection path with an authorized session and capturing live Spine rows in the browser.
2. Run a live authorized browser/API session to exercise `CAP-WORKBENCH` and `TWIN-ACT` against deployed Govern/Hermes endpoints and capture real provider outcome + reconciliation.
3. Close `WB-INBOX`, `WB-COMMS`, `WB-PERSONAL`, `PLAT-SECTION`, and `ADMIN-SECTION` by binding authorized reads and removing any remaining hardcoded rows.
