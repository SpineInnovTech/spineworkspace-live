# Platform Home — Govern queue and overview wiring (2026-11-25)

## Journey exercised (local / L-level)

1. **Overview** (`/`) — `ConsoleHome` renders `PlatformHomeScreen` with live `OverviewCenter` (`/api/v1/board/overview`).
2. **Inspector rail** — `PlatformHomeRightRail` calls `/api/v1/govern/approvals` and Board overview summaries (connections, capabilities, readiness).
3. **Govern** — approval cards link to `/govern/approvals/{planId}`; queue list remains at `/govern/approvals`.
4. **Integration** — quick-start link to `/integrate` (Integration Manager).

## What was removed from the product surface

- Fixture **Approve / Deny** buttons on Platform Home (misleading; decisions stay on Govern review pages).

## Checks run

- `pnpm exec vitest run app/api/v1/govern/approvals/route.test.ts components/platform-home/platform-home-greeting.test.ts` — 5/5 pass.
- `pnpm exec tsc --noEmit` — clean in `apps/platform`.

## Related

- Universal local demo path: `platform-console-local-demo-path.md` (same date).

## Not proven here

- Authenticated browser session against a live Gateway with real pending plans.
- Govern approval detail (S233): capability id as page title, at-a-glance plan/risk/prepared row, two-column layout + sticky decision rail; read-only **Authority chain** panel (Verified human → Hermes); Playwright proof in `15-platform-console-local-proofs.ui.ts` (L-level).
- Workbench UX Pilot screens (`apps/web`) — out of scope for Platform console PR.