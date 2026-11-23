# Spine Network MCP: governed capability listing and `get_history` (2026-11-17)

Class: evidence. Redaction: counts, timings and Worker versions only. No tenant, user or business data.

## Defect 1 — `get_available_actions` returns 500

Live call from an authenticated Spine Network MCP session (2026-11-17, ~08:40 UTC): `Governance returned 500`.

Workers Observability, two failing Govern requests (`GET /v1/capabilities`, Govern version `4efea572`, code from 2026-10-23; Integration Management version `79687a82`, 2026-10-25):

| Measure | Request A (08:26 UTC) | Request B (08:39 UTC) |
|---|---|---|
| Govern wall time | 15,861 ms | 13,238 ms |
| Integration Management calls in the trace | 150 | 150 |
| Integration Management responses | all 200 | all 200 |
| Govern result | 500, unhandled error in `IntegrationManagementRegistryClient.fetch` | same |

Integration Management over 3 hours: 100 requests, all 200, p50 250 ms, p99 1,343 ms, max 1,631 ms. Its logs and traces are enabled and persisted.

Cause: the five capability source providers (host, Spine canonical, managed, IW-native, Spine cache) each call `getSemantic(capabilityId)` for every capability. The registry client cached tools, routes and bindings per request (since 2026-09-29) but not semantic reads, so a listing of about 30 capabilities issued 150 sequential service-binding calls. Govern failed immediately after the 150th successful call; the next call never reached Integration Management. The failure is deterministic by call count (identical in both traces despite different wall times), not a slow dependency.

Fix: memoize `getSemantic` per capability id on the request-scoped client (`fabricFor` builds a new client per request). The per-id route stays authoritative (404 → no capability, 5xx → registry unavailable). A failed read is evicted, so it is never reused as an answer. Calls per listing drop from ~5× to 1× per distinct capability.

## Defect 2 — `get_history` rejected by MCP hosts

Live call (same session): `Invalid structured content returned by tool get_history: None is not of type 'object'` at `continuity`. `get_history` returned `continuity: null` when the memory assembly was unavailable, although its output schema declares an object. The same defect in `get_my_continuity` was fixed in `aff3a51b4`; the boundary of that commit recorded this one as open.

Fix: `continuity` is `{}` when the assembly is absent, matching `get_my_continuity`.

## Verification (local, this change)

| Check | Result |
|---|---|
| Govern new fan-out test against the unfixed client | **fails** (8 calls instead of 2) |
| Govern `test/integration-management-client.test.ts` | 12/12 |
| Govern full suite | 198/198 (12 files) |
| Govern `tsc --noEmit` | clean |
| MCP Connector new `get_history` test against the unfixed source | **fails** (`null` instead of `{}`) |
| MCP Connector `src/continuity-bridge.test.ts` | 36/36 |
| MCP Connector full suite | 493/493 (33 files) |
| MCP Connector `tsc --noEmit` | clean |

## Live tool health at the time of this change (same session, statuses only)

| Tool | Result |
|---|---|
| `get_my_continuity`, `get_business_context`, `get_work` | schema-valid |
| `get_history` | schema error (Defect 2) |
| `get_available_actions` | 500 (Defect 1) |
| `get_signals` | Intelligence 500 — no production signal store (see `intelligence-live-signals-rca.md`) |
| `get_relevant_knowledge` | Knowledge 500 `SEARCH_ERROR` "Knowledge chunk schema is unavailable" — schema prerequisite, not repaired here |

## Boundary

Nothing is deployed. Govern and MCP Connector each need a separately approved release before the live calls change. After the Govern release, `get_available_actions` must return a listing and Integration Management calls per listing must not exceed the number of distinct capabilities; that readback is not yet done. The exact Workers limit that stopped call 151 was not identified; the fix does not depend on it. A failure of one capability's lookup still fails the whole listing (fail-soft per capability is a separate change in `packages/capability`).
