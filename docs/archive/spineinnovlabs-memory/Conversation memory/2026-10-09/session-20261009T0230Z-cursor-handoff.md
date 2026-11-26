# Handoff — 2026-10-09T0230Z — 08.10 Context Invalidation Bus (stacked)

**Agent:** Cursor Grok 4.6
**Branch:** `feat/08-10-context-invalidation-bus` (from 08.6 / PR #389)
**Base:** `feat/08-6-work-context-ranker` — stacked, not `dev`
**PR #388:** https://github.com/SpineInnovLabs/spineworkspace-live/pull/388 — OPEN, unmerged
**PR #389:** https://github.com/SpineInnovLabs/spineworkspace-live/pull/389 — OPEN, unmerged
**Profile:** Development Environment
**Deployed:** unchanged. T1–T3 NO-GO. No merge. No publish. No deploy.

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What closed

08.10 Context Invalidation Bus:

1. `packages/context-contracts/src/context-invalidation.ts` — event parse, deterministic keys, tenant/workspace match.
2. `services/context-fetch` — `applyContextInvalidation` deletes derived snapshots only; D1 log table `context_invalidation_events`; signed `POST /v1/tenants/:id/context:invalidate`.
3. Gateway approval/Hermes closure hops invalidate internally. Browser has no invalidate surface.
4. Isolation: cross-tenant body 403; workspace-scoped events cannot hit another workspace; `work_items` untouched.

Proof: targeted vitest **51/51**; related fetch/gateway **36/36**; architecture gates pass.

## Boundary

- #388 and #389 not merged.
- No Configuration Fabric migration, MCP, G-26, publish, or deploy.
- Stash `wip-unrelated-29-tool-adr-envelope` stays off this branch.

## Next

08.12 Context Dashboard on a separate stacked branch from 08.10. Then local integration-certification evidence. Founder GO still required before any merge.
