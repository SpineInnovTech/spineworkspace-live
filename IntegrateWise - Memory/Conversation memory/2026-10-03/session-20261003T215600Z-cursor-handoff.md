# Cursor handoff — Work sidebar compose bridge

**Session:** 2026-10-03T21:56:00Z  
**Branch:** `cursor/workbench-route-parity-a59a`

## Done

- Client Work sidebar sync: `work-route-path`, `department-profile-bridge` (`globalThis` store), `WorkRegionSlots` layout-effect publish, `DepartmentProvider` merge + localhost preview retention.
- Vitest: `work-route-path.test.ts`, `department-provider-localhost.test.tsx` (incl. bridge publish case) — 5/5 pass.
- Playwright on production `pnpm start :3001` + mock gateway: `bridgeProjection=support`, `bridgeLabels=["Tickets"]`, no Founder preview in sidebar, not resolving.
- Evidence: `docs/evidence/2026-10-03/work-sidebar-bridge.md`; ledger WB-WORK note updated; CHANGELOG entry added.

## Boundary

- Turbopack dev `:3000` HMR WebSocket failed in Cloud Agent VM — client effects unreliable there; use production start for browser proof.
- WB-WORK still BLOCKED (no live Spine rows / signed session).

## Next

1. Live Hyperdrive compose + authorized session for WB-WORK PROVEN row.
2. Reconcile `services/conformance` execution-chain failures on branch baseline.
3. Governed provider loop (Workbench approve → Hermes → reconcile → rehydrate).

## Spine MCP audit

- None this session.
