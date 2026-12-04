# Wiring Spine Fabric

What is already built and what each piece needs before it can show live data. Read this before wiring a
session or a screen: the seams exist, but nothing here is authenticated yet.

## The three seams

| Seam | File | Today | Wiring step |
| --- | --- | --- | --- |
| Identity | `src/lib/fabric-session.ts` | Accepts `Authorization: Bearer …` and verifies it with the Gateway (`GET /api/v1/workbench/actor`). No cookie, no fallback identity, no demo tenant. | One Auth sets an httpOnly session cookie; read it here and delete the header-only path once the cookie name is fixed (plan step 11). |
| Data | `src/lib/fabric-overview.ts` | One loader maps `GET /api/v1/context-graph` into the overview ids. Everything else is absent. | Add one loader per screen, or extend this one; each capability below is a named Gateway route. |
| Presentation | `src/components/store-overview.tsx` | Pure: takes `FabricOverviewResult`, renders "Not connected" for any id the loader did not fill. | None — a new figure appears by adding an id to the loader's view model. |

The page (`src/app/page.tsx`) calls the loader with the request headers and nothing else. There is no
client-side fetch, no local storage of organization data and no fixture in the app.

## Capabilities each panel needs

Only the first exists. The rest are the reason those panels read "Not connected".

| Panel | Capability | Gateway route | State |
| --- | --- | --- | --- |
| Canonical entities, Relationships, their freshness | PL22 context graph (`context-graph.v1`) | `GET /api/v1/context-graph` | Exists; mapped today |
| Structured data, JSONB documents | PL22 storage summary by store | none | Not built |
| Adaptive schemas | PL23 schema registry (`/configure/schemas`) | none | Not built |
| Published projections | PL22 projection coverage | none | Not built |
| Object storage, logical buckets, files and media | PL25/R2 storage inventory | none | Not built |
| Vector indexes, semantic search | PL26 retrieval inventory | none | Not built |
| Memory stores | PL27 memory inventory | none | Not built |
| Event storage, processing health | PL29/PL31 event backbone counts | none | Not built |
| Data quality | PL25 quality report | none | Not built |
| Consumption (tenant quota) | PL36 metering | none | Not built |

Add a capability to the loader only when the Gateway route exists; a panel with no route stays
"Not connected" and that is the intended state, not a bug.

## Environment

- `IW_GATEWAY_URL`, then `GATEWAY_URL`, then `NEXT_PUBLIC_IW_API_URL`, then `https://gateway.spineworkspace.com`
  (`src/lib/fabric-runtime.ts`). Same order as `apps/agentic-home`.
- Cross-app links use `SPINE_WORKSPACE_DOMAIN` and the existing bindings (`src/lib/app-origins.ts`).
  Spine Fabric has no binding of its own until step 12.

## What a wired session must satisfy

1. The Gateway answers `/api/v1/workbench/actor` with `actor_id`, `tenant_id`, `workspace_id` and `roles`.
   Anything missing returns `unavailable` with `actor_incomplete` — never a partial identity.
2. `GET /api/v1/context-graph` receives `x-expected-workspace-id`; a `409` is reported as
   `workspace_scope_changed` rather than retried against another workspace.
3. `401` renders signed out, `403` renders the One Access refusal. Neither falls back to cached or
   sample data.
4. A figure is always shown with the instant the Gateway observed it; `truncated` answers become lower
   bounds (`100+`) and say so.

## Still blocked

- No sign-in, so `/` renders the signed-out state for every request (dynamic, never statically cached).
- No deployment: step 6c's redirects from the Console's context pages stay blocked until Spine Fabric has
  a live host (plan step 12).
- The remaining 14 `PLT-SFS-*` screens have designs but no data contract; each needs its capability above.

## Verification

```bash
cd apps/spine-fabric && ../../node_modules/.bin/vitest run   # 24 tests
cd apps/spine-fabric && ./node_modules/.bin/tsc --noEmit
cd apps/spine-fabric && ./node_modules/.bin/next build --webpack
```

The loader tests cover signed out, denied, Gateway outage and invalid evidence; the component tests prove
that a fixture overview renders figures and that a store without one still renders "Not connected".
