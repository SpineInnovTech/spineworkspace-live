# Continuity handoff — close Work route, Account, Approvals, Inbox, Notes surfaces; verdict recorded

**UTC:** 2026-10-03T19:30:00Z
**Branch:** `cursor/workbench-hotpath-wiring-a59a`
**Base:** `main` (PR #288)
**Agent:** Cursor Cloud

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What changed

Closed four more P0 production surfaces and narrowed a fifth, driving the
ledger from 8 to 12 proven surfaces:

1. **WB-WORK / WB-ACCOUNT (PROVEN)** — Landed the route-parity tests
   (`app/workspace/work/[...view]/page.test.tsx` not_found/forbidden/ready;
   new `app/workspace/accounts/[accountId]/page.test.tsx`), then upgraded
   both to runtime evidence through the real Next.js dev server + gateway
   HTTP transport. Found the mock gateway emitting envelopes that violate
   the frozen runtime contract (entities missing `metadata`/`tenant_id`/
   `created_at`/`updated_at`; memory records using legacy
   `summary`/`observedAt`) and a stale process predating the fixed source —
   the runtime parser and authority-match check had correctly rejected
   fail-closed; the mock was the defect. Fixed `.cursor/mock-gateway.mjs`,
   restarted by PID, and captured ready renders for
   `/workspace/work/tickets` and `/workspace/accounts/acme-corp` plus the
   authority-mismatch "Access denied" render.
   Evidence: `docs/evidence/2026-10-03/wb-work-route-runtime-smoke.md`.
2. **WB-APPROVALS (PROVEN)** — Closed a real R20 violation: both
   memory-promotion BFF routes accepted `x-tenant-id` from the browser.
   Both now resolve the actor server-side from the signed onboarding cookie
   via `resolveCapabilityActor` (the capability-route identity boundary),
   return 401 without identity, and forward only the server-derived tenant.
   Component tests (5) + route tests (7) cover live staged candidates,
   denial, honest empty, governed approve, and denied-decision keeps
   candidate pending.
3. **WB-INBOX (PROVEN)** — `SpineNetworkClient` now throws a typed
   `SpineNetworkError` carrying the HTTP status; the inbox workbench
   surfaces 401/403 as "Access denied" and transport failures as
   "Inbox unavailable" instead of a fake empty state, and the `any` row
   mapping was replaced with a narrowing mapper. Tests (4) cover live MCP
   pool rows, denial, outage, empty.
4. **WB-PERSONAL (narrowed, still BLOCKED)** — Notes now binds the governed
   personal-memory plane: `memory.read` (scope user) for reads with a
   narrowing mapper, `memory.propose` for saves (proposal status surfaced),
   distinct denial/outage states. Tests (5). Knowledge/activity/favorites/
   recent-work remain unbound, so the row stays BLOCKED with narrowed scope.
5. **Verdict recorded** — the ledger now carries a standing verdict section:
   FULL-STACK WIRING NOT YET PROVEN with layer percentages (surfaces 12/16
   = 75%, architecture blocks 7/22 = 32%, combined 19/38 = 50%) and the
   remaining blockers in closure order. Corrected the architecture block
   count (15 blocked, not 14).

Files changed:
- `apps/web/app/workspace/work/[...view]/page.test.tsx`
- `apps/web/app/workspace/accounts/[accountId]/page.test.tsx`
- `.cursor/mock-gateway.mjs`
- `apps/web/app/api/memory-promotion/pending/route.ts` (+ test)
- `apps/web/app/api/memory-promotion/decision/route.ts` (+ test)
- `apps/web/components/workbenches/approvals-workbench.test.tsx`
- `apps/web/components/workbenches/inbox-workbench.tsx` (+ test)
- `apps/web/lib/spine-network/client.ts`
- `apps/web/components/workbenches/notes-workbench.tsx` (+ test)
- `docs/engineering/FULL-STACK-WIRING-LEDGER.md`
- `docs/CHANGELOG.md`
- `docs/evidence/2026-10-03/wb-work-route-runtime-smoke.md`

## Proof

- `pnpm --filter @spineworkspace/web test` — 70 files / 1273 tests pass
- `pnpm --filter ./apps/web exec tsc --noEmit` — clean
- `npx eslint` on changed files — clean (4 pre-existing type-declaration
  errors in `lib/spine-network/client.ts` left for focused cleanup)
- Runtime route smoke through dev server + mock gateway — ready and
  forbidden states captured (artifacts under `/opt/cursor/artifacts/`)
- `node scripts/check-commit-proof.mjs HEAD` — valid on every commit

## State of the ledger

- P0 production surfaces proven: 12 / 16 (75%) — CAP-CANON, CAP-WORKBENCH,
  TWIN-ACT, WB-HOME, WB-TASKS, WB-QUEUE, WB-MYWORK, WB-NOTIFY, WB-WORK,
  WB-ACCOUNT, WB-APPROVALS, WB-INBOX
- P0 production surfaces blocked: 4 — WB-COMMS, WB-PERSONAL (notes bound,
  rest unbound), PLAT-SECTION, ADMIN-SECTION
- P0 architecture blocks proven: 7 / 22 (32%)
- Verdict: FULL-STACK WIRING NOT YET PROVEN (combined 19/38 = 50%)

## Next agent

1. Real provider execution through CAP-WORKBENCH/TWIN-ACT — blocked here:
   no provider credentials in this environment (Infisical MCP unreachable;
   no provider-shaped env keys). The chain itself is proven by
   `services/conformance/src/execution-chain.test.ts` (14/14) and the BFF
   runtime smoke.
2. Bind WB-COMMS surfaces and the remaining WB-PERSONAL surfaces
   (knowledge/activity/favorites/recent-work) to authorized reads; PLAT/ADMIN
   sections need gateway-backed reads.
3. Live Spine reader (Hyperdrive) behind the Gateway projection path so
   WB-WORK/WB-ACCOUNT ready renders carry live rows.
4. Live Pipeline/MCP-pool rows for WB-APPROVALS/WB-INBOX.
5. Mock gateway note: `/workspace/work/sales/tickets` renders "Degraded
   projection" because the mock echoes the projection hint and cannot model
   cross-projection authority — a mock fidelity limitation, not a product
   defect.
6. tmux sessions `mock-gateway` and `web-dev` are running; the restarted
   mock gateway (fixed envelopes) is PID-managed outside the tmux session.