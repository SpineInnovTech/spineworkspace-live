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
| Scope hint forwarded on the my-work canvas path (`loadMyWorkProjection` was dropping `input.scope` — Team/Org tabs silently stayed personal) | `1cbe05cf5` | Integrated |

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

## TEST runtime evidence — run at `2b7a984f8` (gateway `19091162`, web `bfedec83`)

Collected by the deploy session on `account-success.test.spineworkspace.com`
with minted session `uat-new-2026-10-09@spineworkspace.test` (admin role,
tenant `tenant-u3krzisr1y31benzlynth2zzejiy`).

| Check | Result |
| --- | --- |
| Login + gateway health | 200 / 200 |
| `op:"canvas"` per view | One composed RPC per resolved view — `sessionMs 884, authorityMs 543, profileMs 367, composeMs 4708, totalMs 6668` |
| `scope=organization` | **Authorized** (admin role → org visibility); fell back via unconfigured-profile early-return — not 403 (correct entitlement path) |
| Duplication verdict | **YES** — `MyWorkCanvas` grid + `ProjectionRouteRuntime` CS-Today cards both rendered → fixed at `75a4bbeed` (`readyContent` slot) → post-fix shot at `75a4bbeed` confirms **single dashboard, no dup** |
| Workspace selector | All 10 accessible domains listed |
| Bottom status bar | Assembled time / projection / tenant rendered |
| Identity | Real user `UN / uat-new-2026-10-09` (avatar + sidebar footer) |
| `navigationSummary` | Present in envelope; sidebar badges honestly hidden at 0 |
| Tenant/select | `dct` claim via one-pass otp→verify→select (`E061007` root cause = consumed refresh token) |

Screenshots captured on the deploy session: `ss_801593cb.png` (dashboard),
`ss_36285a04.png` (my-work, pre-fix), `ss_b7988f3d.png` (org scope) —
attach here once delivered.

Honest flag: `canvas_rpc` log only emits on the composed path — an
unconfigured-profile early return (`payload:null`) produces no line, so
"one RPC per view" holds only where the profile resolves.

## Outstanding ledger items (not started)

- Fresh-tenant path through real registration/onboarding (Gates 4–6 step 17)
- Full governed chain: proposal → approval → Hermes → provider → readback → reconciliation (Gates 4–6)
- Logout/login continuity; cross-tenant denial
- Responsive verification beyond single mobile shot


## Code-inspection verifications (no runtime re-proof required)

- **Item 27 (rail cannot bypass Governance/Hermes)**: Verified - the only
  approve path reachable from `WorkContextRail` is
  `approveWorkbenchCapabilityPlan` -> `/api/v1/workbench/capability-plans/:id/approve`
  which updates `action_proposals` pending->approved and routes into Govern->Hermes.
  `approveTwinProposal` (`/api/v1/twin/proposals/:id/approve`, status-only flip)
  exists in `gateway-client` + `use-gateway` but is invoked by **no component or
  route** - dead on the live render path.
- **Item 28 (identity failure handling)**: Verified by type + render -
  `useAuthenticatedUser` exposes `loading`/`unauthenticated`/`authenticated`/`unavailable`;
  shell renders "..." on loading, real identity on authenticated, "Identity lookup
  unavailable" on unavailable; unauthenticated is a page-level auth gate.
- **Item 29 (Canvas REST fallback)**: Verified - `x-canvas-transport: rest` is the
  documented measurement hatch; governed decisions identical on both transports;
  no parallel default projection path.
- **Item 30 (partial)**: `projection-canvas-scope.test.ts` - 13 vitest cases
  covering membershipTeamIds/scopeFilter/applyWorkScope/mergePendingProposals/
  navigationSummaryFromWorkbench. All pass (`fefb82573`).


- **Item 26 (nav count semantics)**: Verified by inspection -
  `navigationSummaryFromWorkbench` derives pendingApprovals (proposals
  status==pending), unreadNotifications (signals read!==true), openWork
  (non-closed work entities) from the actor's own governed `wb` payload -
  tenant/workspace-scoped by the canvas session, so actor filtering is by
  construction. Refresh: recomputed per `op:"canvas"` response and republished
  via `PublishNavSummary` on every view load - no stale-count path.



## Canvas read-path audit (transcript claim check, 2026-10-10)

Claim (Cursor session transcript): "the gateway op:canvas path still reads a
hand-built row" and "the canvas read still tries Neon because the fixture
leaves DATABASE_URL set."

Verified on dev HEAD: **no hand-built row exists in the live read path.**
`queryCanvas` composes via the governed path only — `profileGet("/profile")`
-> `projectionGet("/compose/{projectionId}?view=...")` -> signed
`POST /api/v1/context:fetch` (proxy with gateway assertion; no SQL in the
gateway). Entity rows are real `spine_entities` (edge D1 read model per
`host-execution.ts` EDGE_PROJECTION_WRITE) and `action_proposals` — proven
live on TEST where the seeded tenant's 16 entities rendered 3 accounts.

The "hand-built row" and DATABASE_URL leak were the **other session's own
test fixture** — on dev the live integration tests already gate on
`skipIf(!liveDatabaseUrl)` (`gateway-pipeline-spine-*-live*.test.ts`), which
is the correct isolation pattern. No production code changes warranted.

Residual (already flagged): Neon-side seed leg still needs a managed Neon
connector path — tracked in `e2e-gates-4-6.md`.
