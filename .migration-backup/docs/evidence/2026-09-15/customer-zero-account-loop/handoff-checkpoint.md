# Continuity Bridge Checkpoint — Customer Zero Account Loop + Loop 2

**Date:** 2026-09-17 · **Branch:** `capability-metadata-authority`
**HEAD:** `a4e47815` — clean per this checkpoint's commit set; see
"Working-tree state" for unrelated uncommitted edits.

## Milestone state

- **Customer Zero Account Loop** — demonstrated and closed.
- **Loop 2 (organizational-memory promotion)** — governed end to end,
  atomically durable, live-proven at V0.
- **V0 organizational-memory authority** — D1 `org_memory`
  (ADR-2026-09-16-01). Neon `spine.memory_*` is a reserved future family;
  activating it requires a superseding ADR.
- **Gap register** — G-39, G-40, G-41, G-42, G-43 all closed. No
  actionable repository-code gaps remain in the memory/promotion area.

## Commit and deployment record

| Commit     | Content                                                                                                                                                                | Deployed                      |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `c1997803` | 2026-09-16 alignment pass                                                                                                                                              | —                             |
| `a77a7e97` | G-39 outbox, G-41 review endpoints, G-42 `execution_memory` translation, G-43 tenant policy                                                                            | `pipeline-test` `27987b41`    |
| `8a3fd13a` | G-40 `org_memory` authority + consolidator repoint                                                                                                                     | knowledge deploy blocked (R2) |
| `ac027489` | knowledge `env.test` secrets_store_secrets fix                                                                                                                         | —                             |
| `c1623eab` | G-39 atomicity: entity write + outbox intent in one `db.batch`                                                                                                         | `pipeline-test` `c3673fde`    |
| `a33238f0` | G-41 requester provenance + server-side SoD                                                                                                                            | `pipeline-test` `d496684f`    |
| `a4e47815` | `CanonicalOperationalView` widening — real readiness, signal badges on all kinds, freshness strip, provenance column, derived table columns, data-derived board stages | web — not deployed            |

## What is proven (Loop 2)

Canonical write / execution outcome
→ entity mutation + `pipeline_outbox_events` intent in **one D1 batch**
→ `ready` only after canonical confirmation → queue drain
→ `translatePromotionMessage` (`execution_memory` → `execution_outcome`)
→ promotion scoring → `approved` or `staging` `org_memory` with
requester provenance (`requested_by/at/source/reason`, migration `101`)
→ staging review via `GET /v1/memory/promotion/pending` +
`POST /v1/memory/promotion/decision` (reviewer identity, 404 cross-tenant,
409 non-staging, **403 self-approval**, 409 provenance-required policy,
audit row per decision)
→ approved rows only reach Twin / Entity 360 / org-search.

Consolidator writes `org_memory` under the same lifecycle: approved triage
inputs → `approved`; raw sessions → `staging`.

## Migrations applied

- `spineworkspace-spine-test` (D1): `099` reconcile, `100`
  (`pipeline_outbox_events` + `tenant_spine_config` policy columns), `101`
  (`org_memory` requester provenance).
- **Other D1 environments need `100` + `101` before spine writes** — the
  atomic outbox fails closed without `pipeline_outbox_events`; the
  provenance insert needs the new `org_memory` columns.

## Test/validation state

- Pipeline: 188 passed / 136 skipped; real-SQL outbox + promotion suites.
- Web: 241/241 unit (`canonical-operational-view.test.tsx` added, 8/8).
- Knowledge: tsc clean, 8/8.
- Pre-existing (not from this work): pipeline `index.ts` tsc errors
  (~line 1833, 2855+); web `@spineworkspace/contracts` unbuilt-package
  resolution errors.

## Known blockers (infrastructure — not code)

- **`knowledge-test` deploy** — R2 not enabled on the Cloudflare account;
  `spineworkspace-files-staging` binding fails (code 10136). Enable R2 or
  bind an approved existing bucket; do NOT remove the binding to force
  green.
- **`VISION_API_KEY`** unset — real model-backed vision review blocked.
- **IW MCP / MCP Pool / Continuity Bridge** — servers unreachable.
- **Remote D1/API inspection** — `CLOUDFLARE_API_TOKEN` lacks D1-read and
  some deploy scopes; wrangler OAuth fallback works for deploys.
- **`workers.dev` parity** disabled — tokens lack subdomain permission;
  custom domain `pipeline.test.spineworkspace.com` covers verification.
- Deployed-worker exercise of `/v1/memory/promotion/*` pending the real
  `SERVICE_SECRET` (repo values are placeholders; callers use service
  bindings). Local dev + real-SQL tests exercised identical paths.

## Working-tree state (uncommitted, NOT from this session)

- `packages/context-contracts/src/gateway-assertion.ts` (+3/−1)
- `services/context-fetch/src/d1-context-fetch.integration.test.ts`
- `services/integration-management-mcp/src/index.ts`
- `services/intelligence/src/chatgpt-brainstorm.vertical.integration.test.ts`
- `MEMORY.md` (untracked — another agent's memory file; says to read
  `notes/channels.md` + `notes/work-log.md`)

Verify ownership before committing or discarding.

## Next work

**UI (`apps/web`) is the active thread.** First slice shipped
(`a4e47815`): `CanonicalOperationalView` widening. Candidate next slices:

- Extend `ResolvedWorkView` to carry `fields`/`metrics`/`signals` manifest
  definitions (workbench-config + gateway contract change — bigger blast
  radius; enables per-view columns/KPIs).
- Review-and-bind next donor tranche (`cs`/`account-success`: `at-risk`,
  `renewals` — matches Customer Zero seeded data).
- Wire `/approvals` (currently mock `ApprovalsWorkbench`) to the real
  `memory/promotion/pending` + `decision` endpoints — the UI half of the
  G-41 review chain.
- Browser/visual proof of the widened renderer (needs dev server on 3123
  - gateway profile; cert JWT via `page.addInitScript` fetch-patch).

Then infrastructure: R2 enablement → knowledge-test deploy + verify
consolidator writes `org_memory`; `VISION_API_KEY`; MCP/Continuity
restoration; scoped remote D1 read token.

## Runtime state to know

- `spineworkspace-spine-test` hosts spine + one-access named entrypoints
  (worker-limit workaround); gateway-test binds to them.
- `spine.continuity_runs` reconciled 084 → 091 shape via migration 098.
- Local dev on port **3123** (not 3000) with cert JWT injected via
  `page.addInitScript` fetch-patch.
- `wrangler dev --remote` does NOT inject `cf-worker`; local `.dev.vars`
  `SERVICE_SECRET` satisfies the gate against local D1.
- Evidence dir: `docs/evidence/2026-09-15/customer-zero-account-loop/` —
  `gap-fixes-2026-09-16.md` (G-39..43 detail),
  `canonical-view-widening-2026-09-16.md` (UI slice),
  `loop2-memory-promotion-trace.md`, `run-report.md`.
- iw-mcp / iw-mcppool MCP servers down — this file is the continuity
  record.
