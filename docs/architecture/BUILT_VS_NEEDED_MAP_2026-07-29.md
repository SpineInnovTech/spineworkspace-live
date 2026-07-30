# Built vs Needed — Full Repository Map (2026-07-29)

> **Status:** Excavation map. Inventories what is **built inside** the repo —
> including code not reachable by routing or declared in a top-level manifest —
> and maps it to what the frozen architecture **needs**. Companion to
> [`ALIGNMENT_DECISIONS_2026-07-29.md`](ALIGNMENT_DECISIONS_2026-07-29.md) and
> [`CAPABILITY_RESOLVER_AND_AGENT_MESH.md`](CAPABILITY_RESOLVER_AND_AGENT_MESH.md).

Legend: **Deployed-core** = in the canonical `CORE_SERVICES` release array
(`scripts/release/deploy-platform.sh`). **Gateway-bound** = a `service` binding
in `services/gateway/wrangler.toml`. **Unwired** = has a wrangler but is in
neither lane.

## 1. Services — 30 built, 9 in core, ~15 gateway-bound, ~10 unwired

### 1a. Deployed-core (9) — the canonical release lineup

`pipeline → connector → mcp-connector → connector-sync → knowledge → continuity → intelligence → workflow → gateway` (gateway last, per the frozen order).

| Service        | Runtime-sequence role                               |
| -------------- | --------------------------------------------------- |
| pipeline       | LOAD → NORMALIZE → STORE (canonical writer)         |
| connector      | Integration / provider connections                  |
| mcp-connector  | Public 19-tool MCP surface (`mcp.integratewise.ai`) |
| connector-sync | Sync jobs                                           |
| knowledge      | Knowledge / KB                                      |
| continuity     | Continuity Bridge / active context                  |
| intelligence   | THINK (reasoning)                                   |
| workflow       | Workflow engine                                     |
| gateway        | Single front door; forwards trusted identity        |

### 1b. Gateway-bound but NOT in core (deployed on another lane)

`spine`, `mcp-pool`, `iw-agent-runtime`, `webhook-ingress`, `admin`, `billing`, `tenants`, `hub-controller-api`, `folder-watcher` (prod).

- **`spine`** — the canonical Spine service (Neon Workbench routes). Gateway binds `integratewise-spine`; **not in the core release array** — release/verify discipline should cover it explicitly.
- **`mcp-pool`** — the Capability Fabric. Gateway-bound; hosts the 55 internal capabilities via its own service bindings.
- **`iw-agent-runtime`** — agent + Twin runtime (`twin-agent.ts`, `tenant-brain-do.ts`). Gateway-bound.

### 1c. Unwired — built, wrangler-ready, in NEITHER lane ⚠️

These are the "built inside but invisible by routing/manifest" services:

| Service                                                             | What it is                                                             | Needed for                                      |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------- |
| **twin-orchestrator**                                               | reasoning, proposals, proactive-monitor, coordination, workflow-engine | Twin surfacing + **agent-to-agent** (mesh spec) |
| **hermes**                                                          | orchestration / memory                                                 | **operational→canonical memory promotion** (D2) |
| **agent-registry**                                                  | agent capability registry + coordination                               | Agent mesh registry                             |
| **signals**                                                         | signal event bus (observe/replay)                                      | Signal / attention contract                     |
| **marketplace-installation**                                        | install state machine                                                  | Marketplace 3-profile activation (D3)           |
| **provider-management-mcp**                                         | 15 caps (`provider.*`,`oauth.*`)                                       | Bound _inside_ mcp-pool, not core/gateway       |
| **integration-management-mcp**                                      | 28 caps (`connectors.*`,`sync.*`)                                      | Bound _inside_ mcp-pool                         |
| **task-management**                                                 | 12 caps (`tasks.*`)                                                    | Bound _inside_ mcp-pool                         |
| **schema-ai**, **store**, **telemetry**, **loader**, **vercel-mcp** | schema inference, storage, telemetry, loader, Vercel MCP               | Support roles; confirm intended lane            |

> **Action:** decide for each unwired service — promote to a deploy lane, mark
> embedded, or retire. `twin-orchestrator` + `hermes` are the load-bearing gaps
> for the Twin/memory-promotion vision and should be wired first.

## 2. Packages — 37 built; two describe retired infrastructure ⚠️

Most packages map cleanly (types, contracts, sdk, spine-schema, spine-entities,
projection-engine, rbac, tenancy, workbench-config, design-system, ui,
handoff-adapters, connectors, connector-\*, adk, core = Capability Fabric).

**Drift to reconcile (descriptions contradict the frozen model):**

- `@integratewise/db` — _"Shared **Supabase** database connector."_ The frozen
  truth store is **Neon** (canonical) + D1/KV (operational). Supabase is a
  retired term (AGENTS.md §13). Reword/retire or confirm it is dev-only.
- `@integratewise/hermes-spine-memory` — _"**CouchDB** memory substrate."_ Memory
  scopes should sit on the operational (D1/KV) / canonical (Neon) split with
  Hermes promotion (D2), not CouchDB. Reconcile the substrate claim.

Also: `@integratewise/db` naming vs `packages/db` and the `hub-controller-api`
package (deployed as a Worker binding) blur the package/service boundary — note
which packages are actually deployment units.

## 3. Frontend (`apps/web/src/components`) — built vs routed

Only three trees are imported directly by App Router routes; the rest is shared
primitives, duplication, or orphaned layer trees.

| Tree                                                                                                                                       | tsx         | Status                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ----------- | ---------------------------------------------------------------- |
| `l1`                                                                                                                                       | 215         | **Routed** (via `domain-view-registry` / `[domain]/[view]`)      |
| `core`, `connectivity`                                                                                                                     | 17, 4       | **Routed**                                                       |
| `ui`, `common`, `shells`                                                                                                                   | 58, 10, 6   | Shared primitives (transitive — not dead)                        |
| `workbench`                                                                                                                                | 23          | **Duplicates** `l1/workbench` — reconcile                        |
| `l2`, `l4`, `l7`, `layers`                                                                                                                 | 23, 5, 5, 5 | Orphaned engineering-layer trees → remove per **D4**             |
| `_deprecated`                                                                                                                              | 90          | Explicitly deprecated → delete                                   |
| `activation`, `billing`, `bi`, `entity-detail`, `marketplace`, `platform`, `proactive-capabilities`, `capability-shell`, `inline-executor` | ~26         | Built, not route-imported — triage: promote, colocate, or retire |

Net: **~150+ component files** are built but not reachable through routing.
This is the "you don't see it by routing" surface. D4's reorg (by domain, drop
L-layers, one sidebar, remove `TwinSidebar`) is what turns this into a coherent
single surface.

## 4. Needed but missing / unwired (from the frozen sequence)

| Need                                                 | Where it should live                                | Status                                   |
| ---------------------------------------------------- | --------------------------------------------------- | ---------------------------------------- |
| Capability **Resolver** (intent→governed resolution) | `mcp-pool`                                          | Only routing resolver exists (mesh spec) |
| **Remote-upstream** MCP federation                   | `mcp-pool` registry/router                          | Not built (binding-only)                 |
| **Agent-to-agent** wiring                            | `handoff-adapters` ↔ resolver ↔ `twin-orchestrator` | Fragments exist, unwired                 |
| **Memory promotion** operational→canonical           | `hermes`                                            | Service unwired                          |
| Marketplace **3-profile** activation                 | `marketplace-installation`                          | Profile-agnostic, unwired                |
| Operational-vs-canonical **Spine** binding for views | `spine` + projection-engine                         | Terms blurred (D1)                       |

## 5. Recommended sequence

1. **Wire the load-bearing unwired services** — `twin-orchestrator`, `hermes` —
   into a deploy lane + gateway/pool graph (unblocks Twin + memory promotion).
2. **Resolver slice** — extend `mcp-pool` for `remote-upstream` + `agent` kinds.
3. **Frontend D4** — delete `_deprecated`, drop `l2/l4/l7/layers`, merge the
   `workbench` duplication, one sidebar, remove `TwinSidebar`.
4. **Package drift** — reconcile `db` (Supabase) and `hermes-spine-memory`
   (CouchDB) descriptors to the Neon/D1/KV model.
5. **Catalog + marketplace** — promote `[F]` connectors and add 3-profile branching.
