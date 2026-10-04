# Continuity Bridge Checkpoint — Workbench Hot-Path Capability Wiring

**Date:** 2026-10-03 · **Branch:** `cursor/workbench-hotpath-wiring-a59a`
**HEAD:** `5d4f87e5` — clean; all changes committed and pushed.
**PR:** https://github.com/SpineInnovLabs/spineworkspace-live/pull/288 (draft)

## Milestone state

- **CAP-WORKBENCH** — Workbench queue Accept action now routes through the governed BFF capability chain (`/api/capability/prepare` → Govern → `/api/capability/execute` → Hermes). Marked `PROVEN` in `docs/engineering/FULL-STACK-WIRING-LEDGER.md` based on passing unit tests.
- **TWIN-ACT** — Twin approve action now builds a canonical `CapabilityIntent` from the proposal and routes through the same BFF capability pair instead of bypassing to Nango or the ACT worker. Marked `PROVEN` in the ledger.
- **BFF actor resolution** — Identity is resolved server-side from the signed `iw_onboarding` cookie (with Clerk fallback); the browser never asserts its own tenant or role.
- **Govern/Hermes boundary preserved** — The web BFF forwards actor headers and service secrets to Govern, reads immutable plans/decisions from Govern authority endpoints, mints single-use approval tokens, and posts `AuthorizedExecutionCommand` to Hermes.
- **Fail-closed posture** — Missing identity → 401; missing service secret → 503; invalid request body → 400; `denied`/`blocked` decisions → 403; approver lacking authority → 403.

## Commit record

| Commit     | Content                                                                 | Deployed |
| ---------- | ----------------------------------------------------------------------- | -------- |
| `5d4f87e5` | Wire Workbench queue Accept and Twin approve through governed BFF chain | —        |

## What is proven

- `apps/web/app/api/capability/prepare/route.test.ts` — 401/no-session, canonical prepare body proxy with actor headers, field validation, Member role denial surfacing.
- `apps/web/app/api/capability/execute/route.test.ts` — 401/no-session, allowed decision execution without approval token, approval-required path mints token before Hermes, approver-role denial fails closed, denied/blocked decisions fail closed.
- `apps/web/app/api/twin/route.test.ts` — Twin approve action builds intent and calls local prepare/execute routes.
- `apps/web/components/workbenches/queue-workbench.tsx` — Accept button enabled only when the Spine row carries a capability intent; on click calls `prepareCapability` → `executeCapability`.

## Test/validation state

- `pnpm --filter ./apps/web test` — 1231/1231 pass.
- `pnpm --filter ./apps/web exec tsc --noEmit` — clean.
- `npx eslint` on all changed files — clean.
- `pnpm --filter ./apps/web build` — success.
- `pnpm --filter ./services/gateway test` — 365/365 pass.
- `pnpm --filter ./services/conformance exec vitest run src/execution-chain.test.ts` — 14/14 pass.
- Runtime smoke test through the Next.js dev server with local mock Govern/Hermes:
  - Minted `iw_onboarding` cookie (Manager role).
  - `POST /api/capability/prepare` → 201 with `execution_plan` and `approval_required` decision.
  - `POST /api/capability/execute` → 200 with reconciled outcome.
  - Log saved to `/opt/cursor/artifacts/capability-bff-runtime-smoke.log`.

## Known blockers / remaining work

- **Live provider outcome** — No authorized browser session has executed an actual provider call end-to-end. The external Govern/Hermes fetches are mocked in unit tests.
- **Live reconciliation / projection rehydration** — Demonstrated at the conformance service boundary, not yet observed from a real browser session after clicking Accept or Twin approve.
- **Workbench read surfaces** — `WB-HOME`, `WB-MYWORK`, `WB-TASKS`, `WB-QUEUE`, `WB-NOTIFY`, `WB-INBOX`, `WB-WORK`, `WB-ACCOUNT`, `WB-COMMS`, `WB-PERSONAL` remain `BLOCKED` until an authorized session returns live Spine rows.
- **Integration Manager / Platform / Admin** — Still blocked on live connector/admin API binding.

## Working-tree state

Clean. No uncommitted changes.

## Next work

1. Run a live authorized browser/API session to exercise CAP-WORKBENCH and TWIN-ACT against the deployed Govern/Hermes endpoints and capture provider outcome + reconciliation.
2. Prove remaining Workbench read surfaces by returning live Spine rows through the Gateway projection path.
3. Close `PLAT-SECTION` and `ADMIN-SECTION` by binding live connector/admin APIs and removing remaining hardcoded rows.
