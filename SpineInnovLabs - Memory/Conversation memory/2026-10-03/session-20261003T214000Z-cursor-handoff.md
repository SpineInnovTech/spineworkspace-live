# Cursor handoff — projection fail-closed + Work route tests

**Session:** 2026-10-03T21:40:00Z  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local)

## Done

- Gateway: missing `PROJECTION_AUTHORITY` / `PROJECTION_AUDIENCE` returns 503 (no silent inline resolver unless `PROJECTION_INLINE_RESOLVERS=true`).
- Web: ported `page.test.tsx` forbidden/ready cases; removed dead `INBOX_ITEMS` from inbox workbench.
- Ledger: Projection engine → **PROVEN** (in-process); updated WB-WORK / WB-INBOX notes.
- Tests: gateway 192/192; web Work page 3/3.

## Ledger snapshot (route-parity branch)

- P0 production surfaces: **0/15 PROVEN** (all BLOCKED pending live session/Spine rows)
- P0 architecture blocks PROVEN: **Context assembly**, **Projection engine**
- Verdict: **FULL-STACK WIRING NOT YET PROVEN**

## Next

1. Authorized browser session → prove WB-HOME, WB-MYWORK, WB-WORK against live Spine/Hyperdrive rows.
2. Governed execution loop (Workbench approve / Twin act → Hermes → reconcile → rehydrate).
3. Real provider outcome with credentials (Infisical MCP was unavailable in prior runs).
4. WB-COMMS / Personal live reads (non-fixture binding).

## Commits

- `ade9c90b` — gateway projection fail-closed
- (pending) — web + ledger + changelog

## Spine MCP audit

- No Spine MCP reads/writes this session.
