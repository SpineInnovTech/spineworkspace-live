# Continuity handoff — close WB-PERSONAL, bind comms email, surface platform denials

**UTC:** 2026-10-03T19:45:00Z
**Branch:** `cursor/workbench-hotpath-wiring-a59a`
**Base:** `main` (PR #288)
**Agent:** Cursor Cloud

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What changed

1. **WB-PERSONAL (PROVEN — 13/16 surfaces)** — Bound knowledge (org-scope
   `memory.read`, category `knowledge`), favorites (`favorite`), recent work
   (`recent_entity`), and personal activity (`personal_activity`, all
   user scope) through a new shared `useMemorySurface` hook
   (`apps/web/lib/spine-network/memory-surface.tsx`) over the MCP pool
   `memory.read` tool, with narrowing mappers (malformed entries skipped,
   never cast), "Access denied" for 401/403 (via `SpineNetworkError`
   status), and honest empty states. `memory-surface-reads.test.tsx` (7
   tests). With the notes binding from the previous session, all five
   WB-PERSONAL surfaces are bound and proven.
2. **WB-COMMS (narrowed, still BLOCKED)** — Email now reads through the
   proven `inbox.list` tool with the `source: ["email"]` filter and a
   narrowing mapper (thread/Twin/attachment fields stay honestly absent);
   403 → "Access denied", transport failure → "Email unavailable".
   `email-workbench.test.tsx` (4 tests). Chat/calendar/calls/meetings/
   documents/activity remain unbound with a precise blocker recorded in
   the ledger: **no read capability exists in the MCP pool contract for
   those channels** (no conversation/thread read; no calendar/call/meeting/
   document provider reads; no Spine timeline read for the activity feed).
3. **PLAT-SECTION (narrowed)** — `usePlatformConnectors` previously
   swallowed 401/403 into an empty catalog; the platform client now throws
   a typed `PlatformClientError` carrying the status, the hook rethrows
   denials, and the Integration Manager page surfaces the refusal.
   `connectors-denial.test.tsx` (3 tests). Other platform sections render
   honest "not loaded from a live source" states; their APIs are unbound.
4. **ADMIN-SECTION (blocker sharpened)** — No admin read API exists in the
   platform at all; the ledger now states this precisely. Sections render
   honest "not loaded" copy with gateway health only.

Files changed: `apps/web/lib/spine-network/memory-surface.tsx` (new),
`knowledge/favorites/recent-work/personal-activity` workbenches,
`email-workbench.tsx` (+test), `apps/web/lib/platform/client.ts`,
`apps/web/lib/platform/hooks.ts`, `apps/web/app/platform/[section]/page.tsx`,
`apps/web/lib/platform/__tests__/connectors-denial.test.tsx` (new),
ledger + CHANGELOG.

## Proof

- `pnpm --filter @spineworkspace/web test` — 73 files / 1287 tests pass
- `pnpm --filter ./apps/web exec tsc --noEmit` — clean
- `npx eslint` on changed files — 0 new errors (5 pre-existing `any`s
  elsewhere in `platform/hooks.ts`, 4 in `spine-network/client.ts` type
  declarations — left for focused cleanup)
- `node scripts/check-commit-proof.mjs HEAD` — valid on every commit

## State of the ledger

- P0 production surfaces proven: **13 / 16 (81%)** — CAP-CANON,
  CAP-WORKBENCH, TWIN-ACT, WB-HOME, WB-TASKS, WB-QUEUE, WB-MYWORK,
  WB-NOTIFY, WB-WORK, WB-ACCOUNT, WB-APPROVALS, WB-INBOX, WB-PERSONAL
- P0 production surfaces blocked: 3 — WB-COMMS (email bound, other
  channels await pool read capabilities), PLAT-SECTION (integration
  manager proven, other sections await platform APIs), ADMIN-SECTION
  (awaits an admin read API that does not exist yet)
- P0 architecture blocks proven: 7 / 22 (32%)
- Verdict: **FULL-STACK WIRING NOT YET PROVEN** (combined 20/38 = 53%)

## Next agent

1. Real provider execution — still blocked: no provider credentials in this
   environment (Infisical MCP unreachable, no provider-shaped env keys).
2. Architecture blocks are now the long pole (7/22): Integration Manager
   live connector rows, Flows A–D live executions, ingestion retry/replay,
   normalization, canonical writers, Core Spine read-back, context
   assembly, projection engine live compose, Workbench mutations, Twin act
   through Govern→Hermes, execution providers. These need live service
   bindings (Neon/D1/Queue) that this environment does not have.
3. Capability-plane gaps recorded precisely in the ledger: MCP pool needs
   conversation/calendar/call/meeting/document/timeline read tools; the
   platform needs activation/capability-grant/MCP-pool-session/model-routing/
   org-memory/governance/observability reads; an admin read API must be
   designed and registered.
4. Task mutations (status controls, task creation) still do not write —
   they need the governed Spine write path wired.
5. Pre-existing lint debts in `platform/hooks.ts` and `spine-network/client.ts`
   (`any` type declarations) — focused cleanup candidate.