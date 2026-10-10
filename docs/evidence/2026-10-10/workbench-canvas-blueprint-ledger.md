# Workbench blueprint + canvas ledger — 2026-10-10

Status vocabulary per `docs/TRACEABILITY.md`. Nothing here is runtime
certification: code-level states are **Integrated** (layers wired in a
testable path) until the TEST evidence pack lands; items with deployed proof
will be promoted to **Demonstrated** only against the pack.

Dev head at time of writing: `aa2100eff` (`dev`).

## Blueprint shell (P1 visual)

| Item | Revision | Status |
| --- | --- | --- |
| Navy sidebar / identity card / top-bar cluster | `e2ad7d7a0` | Integrated |
| My Work six-card grid | `b0d49190e` | Integrated |
| Official SpineLogo on all workbench surfaces | `f3baaab79` | Integrated (vendored `components/brand/spine-logo.tsx` — documented as aligned with `spinemarketing`; marketing repo outside git credential scope, 403 via proxy — no byte-diff possible) |
| Open Work KPI counts full governed list | `4b0384592` | Integrated |
| Real authenticated actor identity (top bar + sidebar, `/api/auth/me`) | `0d9a2dc02` | Integrated |
| Shared `AuthenticatedUserProvider` (single fetch; loading/authenticated/unauthenticated/unavailable distinct) | `af01a7ec8` | Integrated |
| `/api/auth/me` decoded-JWT fallback gated to non-deployed envs | `51f2c6f3b` | Integrated |

## Governed canvas contract (op:"canvas")

| Item | Revision | Status |
| --- | --- | --- |
| `WorkbenchNavigationSummary` `{pendingApprovals, unreadNotifications, openWork, asOf}` composed inside `op:"canvas"` — no new public endpoint, no extra queries | `02a1d9626` | Integrated |
| Sidebar badges (Approvals/Notifications/Queue) render governed counts when > 0 | `02a1d9626` | Integrated |
| Functional workspace selector (top bar, `/api/auth/me` `accessibleDomains`, server re-authorizes each target) | `f7b095a97` | Integrated |
| Bottom status bar (canvas `asOf`, resolved projection, session tenant, honest identity-unavailable) | `f7b095a97` | Integrated |
| `RequestedWorkScope {scope, teamId?}` as hint; server-verified team membership + org entitlement; `403 WORK_SCOPE_DENIED` fail-closed; `activeScope`/`activeTeamId`/`scopeAccess` echoed; `authorityKey` scope-scoped | `2b7a984f8` | Integrated |

## Governed loop (P0.3 trace-delta)

| Item | Revision | Status |
| --- | --- | --- |
| `op:"canvas"` merges pending `action_proposals` into `twinContext.recent_proposals` | `b4332ff84` | Integrated |
| `WorkContextRail` mounted on live `ProjectionRouteRuntime` path (corrects earlier claim — `DomainViewShell` was dead code; `WorkRegionSlots` renders L1 views directly) | `b4332ff84` | Integrated |
| `onApproveProposal` → `POST /api/v1/workbench/capability-plans/:id/approve` (governed pending→approved → Govern→Hermes; NOT the status-only `/twin/proposals/:id/approve` flip) | `b4332ff84` | Integrated |

## Entry alignment (P0.1 trace-delta)

| Item | Revision | Status |
| --- | --- | --- |
| `resolvePostAuthReturnTo` no longer forces `/onboarding/welcome` on tenant-less sessions — workspace entry is unconditional; activation stays optional | `aa2100eff` | Integrated |
| Legacy `components/iw/layouts/workspace-shell.tsx` `OnboardingFlow` gate is unrouted dead code (only referenced by `components/iw/config`) — canonical `/workspace/*` path has no onboarding wall | `aa2100eff` (verified by inspection) | Historical |

## Pending TEST runtime evidence

- Authenticated workbench screenshot (logo, navy rail, top bar, identity, KPI strip, six-card grid, Twin rail)
- One `canvas_rpc` per view load showing `activeScope`/`scopeAccess`/`navigationSummary`/`twinContext.recent_proposals`
- `scope=organization` verdict (authorized or 403 as server resolves)
- `MyWorkCanvas` vs `ProjectionRouteRuntime` duplication verdict
- Second domain-view screenshot (shared-shell consistency) + mobile viewport
- Post-auth landing path (workspace, not onboarding wall)
- Deployed gateway-test + web-test revisions recorded per evidence piece

These attach to this folder once the TEST run reports at `aa2100eff`+`b4332ff84`.

## Outstanding ledger items (not started)

- Fresh-tenant path through real registration/onboarding (Gates 4–6 step 17)
- Full governed chain: proposal → approval → Hermes → provider → readback → reconciliation (Gates 4–6)
- Logout/login continuity; cross-tenant denial
- Responsive verification beyond single mobile shot
