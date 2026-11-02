# Full Vercel stack migration: phased plan

Date: 2026-11-02. Status: **proposed**. No code, data or deployment has changed yet.
Scope: move the SpineWorkspace backend (42 Cloudflare Workers) onto the Vercel stack
end to end, alongside the frontends that already run on Vercel.

## Precedence and required decision

This plan conflicts with the current substrate canon
([`docs/canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md`](../canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md))
and with the [Cloudflare platform integration plan](2026-10-27-cloudflare-platform-integration-plan.md).
Under the source-of-truth order, a founder decision outranks both. Before Phase 1
starts, record **ADR-2026-11-02-01 "Vercel is the runtime substrate"**. That ADR
supersedes the Cloudflare substrate canon and keeps every product boundary:

- Spine/Fabric owns business context and connection state. Hosting does not change this.
- Govern, Hermes, the Capability Plane and One Access keep their responsibilities.
- Every query keeps tenant scoping (R20). Moving to Postgres does not loosen it.
- Code status and deployment status are reported separately. A merged migration is
  not a live release until it passes binding readback and an authenticated journey.
- The current release directives still apply: production only, no new remote fleet,
  one combined batch and one CI run for each phase, and publication as a separate
  approved action with recorded rollback.

## Current state (verified 2026-11-02)

| Layer | Today |
| --- | --- |
| Frontends | `apps/web` and `apps/marketing` are Vercel services (`vercel.json`). |
| API edge | `apps/vercel-gateway` is a Hono bridge. It forwards `/api/*` to `CLOUDFLARE_GATEWAY_URL` and does not verify identity. |
| Backend | 42 Workers. 34 use D1, KV, R2, Queues or Durable Objects. `gateway` alone has 36 service bindings. |
| Database | Neon is already connected (`DATABASE_URL`, `SPINE_DATABASE_URL`, `Store_*`). Some Workers already reach Neon through Hyperdrive. |
| Email | Resend is connected. |

## Primitive mapping

| Cloudflare | Vercel stack target | Notes |
| --- | --- | --- |
| Worker (Hono) | Vercel Function (Fluid compute, Node), exposed as a `vercel.json` service | Hono runs unchanged. Replace the `env` bindings with a typed ports module. |
| Service binding | `vercel.json` `bindings: [{ type: "service" }]` internal URL | The pattern already exists (`GATEWAY_INTERNAL_URL`). Keep calls internal-only. |
| D1 | **Neon Postgres** (one schema for each service, `tenant_id` on every table) | Port the SQLite DDL to Postgres. Use parameterized queries only. |
| KV (cache, rate limits, sessions) | **Upstash Redis** (Marketplace) | Request the integration in Phase 3. |
| KV (read-mostly config, flags) | **Edge Config** / Vercel Flags | Covers gateway route tables and feature switches. |
| R2 | **Vercel Blob** (private) | Covers artifacts, session logs and store objects. |
| Queues | **Vercel Queues**, with **Workflow SDK** for multi-step jobs | `pipeline` (30 queue refs) and `intelligence` (22) become workflows. |
| Durable Objects | **Workflow SDK** (durable state, retries, waits) + Postgres row locks / Redis locks | DOs used as live sockets need a separate decision (see Risks). |
| Cron triggers | **Vercel Cron Jobs** calling protected function routes | Ten services. Verify `CRON_SECRET` on each route. |
| Workers AI / AI Gateway / Vectorize | **Vercel AI Gateway** + AI SDK; **pgvector** on Neon | Zero-config auth on Vercel. Host-connected models keep priority according to canon. |
| Wrangler secrets / Infisical | Vercel project env vars (Infisical stays the source vault) | Do not rotate credentials as part of this work, per the E2E doctrine. |

## Migration pattern: strangler routing through the Vercel gateway

1. `apps/vercel-gateway` becomes the real Gateway. It verifies Descope/One Access
   identity, membership and the requested action. It then routes each path prefix by
   reading a route table in Edge Config:
   `{ "/api/v1/tenants": "vercel:tenants", "/api/v1/pipeline": "cloudflare" }`.
2. A service moves when its prefix flips from `cloudflare` to `vercel:<service>`.
   Rollback is a single Edge Config write with no redeploy.
3. Each service gets a parity harness before cutover. The same requests go to both
   upstreams, and the harness compares their responses in a fixture run. Production
   traffic is never mirrored when the requests have side effects.
4. D1 data moves once for each service during a short read-only window:
   export, transform, load into Neon, row-count and checksum readback, then flip.
   This avoids long dual-writes.

## Phases

Each phase is one local batch with combined validation and one push.

### Phase 0: decision and harness
- Record the ADR above, and update `ECOSYSTEM_MAP.md` and `SERVICE_AND_CAPABILITY_CATALOG.md`.
- Add `packages/vercel-ports` with typed adapters for db (Neon), cache (Upstash),
  blob, queue, workflow, ai and internal-call. Services import ports, not bindings.
- Build the parity harness and the D1 to Neon export/transform/checksum tooling.

### Phase 1: Gateway on Vercel
- Move auth verification, tenant resolution, rate limiting and the route table into
  `apps/vercel-gateway`. Every route starts as `cloudflare`, so behavior is unchanged.
- Exit check: the authenticated Descope journey works through the Vercel Gateway, and
  the Cloudflare gateway receives only already-verified, forwarded calls.

### Phase 2: services with no Cloudflare state (9)
`admin`, `ai-provider-mcp`, `integration-management-mcp`, `provider-management-mcp`,
`huggingface-inference`, `workbench`, `agent-registry`, `mcp-pool`, `store` (R2 to Blob).
These services mostly change their runtime wiring and keep their data in place.

### Phase 3: D1/KV services with no queues (13)
`spine`, `tenants`, `one-access`, `capability`, `context`, `core-engine`, `normalizer`,
`projection`, `telemetry`, `marketplace-installation`, `deployment-mcp`, `govern`, plus
`billing` (KV only). Request **Upstash Redis** here. Move `spine` and `tenants` first,
because every later service reads from them.

### Phase 4: queues and cron (7)
`signals`, `continuity`, `loader`, `webhook-ingress`, `connector`, `mcp-connector`,
`pipeline`. Queues become Vercel Queues or Workflows, and cron triggers become Vercel
Cron. `pipeline` moves last in this phase because it has the largest queue fan-out.

### Phase 5: Durable Objects and AI-heavy services (12)
`task-management`, `session-logs`, `connector-sync`, `context-fetch`, `folder-watcher`,
`hermes`, `workflow`, `knowledge`, `schema-ai`, `intelligence`, `twin-orchestrator`,
`iw-agent-runtime` (24 DO refs). Together with `gateway` (Phase 1), Phases 1–5 cover
all 42 Workers. Each DO class moves to a Workflow or to
Postgres-backed state. Vectorize indexes are rebuilt in pgvector from source records,
because embeddings are derivative stores.

### Phase 6: decommission
- Flip the last route, then keep the Cloudflare Workers idle as rollback for one
  agreed window. After that, delete Workers, D1, KV, R2 and Queues, with an inventory
  readback for each step.
- Remove `CLOUDFLARE_GATEWAY_URL`, Hyperdrive config and `wrangler.toml` files.
- DNS: move the 13 domains and aliases to Vercel Domains as a separate step that
  needs approval.

## Risks and open decisions

- **Durable Objects used for WebSockets or live coordination** (`hermes`,
  `iw-agent-runtime`, `session-logs`) have no direct Vercel equivalent. Phase 5 needs a
  choice between SSE from Functions, polling, or a realtime provider. That choice
  must be confirmed before Phase 5.
- **Latency:** Workers run at the edge, and Functions run in a region. Pin the
  Functions to the Neon region and keep the Gateway thin.
- **Function limits:** long sync jobs must run as Workflows, not single invocations.
- **Cost model:** queue fan-out in `pipeline` and `intelligence` should be priced
  before Phase 4.
- **Canon drift:** every doc that names Cloudflare as substrate needs an update in
  the same batch as the ADR.

## Evidence required for each service cutover

1. Parity harness passes against fixtures.
2. Neon row-count and checksum match the D1 export.
3. Production env/binding readback is recorded, and the rollback route is captured.
4. The authenticated live journey (Descope, host, action, readback, return) passes
   after the route flip.
