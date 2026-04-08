# BFF Wiring (integratewise-bff)

> Single reference for **BFF** (Backend-for-Frontend) routes and service bindings. The BFF is the **workflow** worker (`services/workflow`).  
> **Gateway route table:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §2 | **Intelligence Layer:** [INTELLIGENCE_LAYER_SERVICES.md](INTELLIGENCE_LAYER_SERVICES.md)

---

## Gateway → BFF paths

All requests with the following path prefixes are routed by the Gateway to **BFF** (`integratewise-bff`):

| Path prefix                    | BFF handler               | Notes                                                                                                                                                                                  |
| ------------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v1/workspace`            | index.ts + stream-gateway | initialize, tenant-config, dashboard, projection, readiness, entities, completeness, ai-context, python/analyze, **navigation**, **space/:type**, **view/:id**, **hydration/manifest** |
| `/api/v1/cognitive/hitl`       | index.ts                  | queue (GET/POST), create, resolve, status, count (Supabase `actions` + HITL DO)                                                                                                        |
| `/api/v1/cognitive/evidence`   | index.ts                  | getEvidence (Supabase `audit_log`)                                                                                                                                                     |
| `/api/v1/cognitive/audit`      | index.ts                  | getAuditLog (Supabase `audit_log`)                                                                                                                                                     |
| `/api/v1/analytics`            | analytics sub-app         | conversion, performance, dashboard, funnels, tests, stream                                                                                                                             |
| `/stream/*`, `/ws/*`, `/sse/*` | stream-gateway            | WebSocket/SSE, Durable Objects (SignalStreamDO, PresenceDO, RoomDO)                                                                                                                    |

---

## BFF service bindings (wrangler.toml)

| Binding       | Service                    | Purpose                                                                                     |
| ------------- | -------------------------- | ------------------------------------------------------------------------------------------- |
| **SPINE**     | integratewise-pipeline     | Entities, dashboard entities, completeness, projection (Spine read)                         |
| **KNOWLEDGE** | integratewise-knowledge    | View aggregation, Entity 360 (when used)                                                    |
| **THINK**     | integratewise-intelligence | Signals feed, dashboard signals, ADJUST rejection feedback (`/v1/signals`, `/v1/decisions`) |
| **ACT**       | integratewise-intelligence | HITL DO synchronous execute (`/act/execute`); approved actions also sent via ACT_QUEUE      |
| **ACT_QUEUE** | Queue (intelligence-act)   | Approved actions sent here; intelligence worker consumes and runs Act                       |

Both **THINK** and **ACT** point to the **consolidated intelligence worker** so that signals, decisions, and execute all hit the same Worker (think/act/govern/agents/cognitive-brain).

---

## BFF → downstream request shapes

- **Dashboard:** `getDashboard()` uses `env.SPINE` (`/api/entities`) and `env.THINK` (`/v1/signals`).
- **HITL approve:** `handleApproval()` updates Supabase `actions`, sends to `env.ACT_QUEUE`; on deny, writes `decision_memory` and calls `env.THINK` (`POST /v1/decisions`).
- **HITL DO resolve:** `HITLGate` calls `env.ACT.fetch('http://act/execute', …)` (path `/act/execute` → intelligence worker → act).
- **Workspace L1:** `GET /api/v1/workspace/navigation`, `.../space/:spaceType`, `.../view/:viewId`, `.../hydration/manifest` are rewritten to `/v1/workspace/...` and handled by **stream-gateway** Hono app (same env).

---

## Verification

- **Wrangler:** `services/workflow/wrangler.toml` — SPINE, KNOWLEDGE, THINK, ACT, ACT_QUEUE, ANALYTICS_DB, HITL_GATE, SIGNAL_STREAM, etc.
- **Entry:** `services/workflow/src/index.ts` — path branches; workspace L1 forwarding to `streamGatewayApp` for navigation, space, view, hydration manifest.
- **Stream-gateway:** `services/workflow/src/stream-gateway.ts` — routes `/v1/workspace/navigation`, `/v1/workspace/space/:spaceType`, `/v1/workspace/view/:viewId`, `/v1/workspace/hydration/manifest`.

When adding a new BFF route: (1) add handler in index.ts (or analytics / stream-gateway); (2) if it needs Spine/Think/Act/Knowledge, ensure the binding is set in wrangler.toml; (3) update this doc.
