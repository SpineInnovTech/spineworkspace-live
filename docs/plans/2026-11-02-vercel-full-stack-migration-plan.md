# Full Vercel backend migration: unselected future alternative

Date: 2026-11-02. Status: **not selected or approved for implementation**.

The user selected [Vercel frontends and private transport with retained Cloudflare backends](../operations/vercel-services.md), and retained **Neon Auth**. This document preserves an alternative proposed by v0; merging it does not authorize a substrate ADR, service migration, database move, new infrastructure or decommissioning. No backend migration described here has been implemented or verified. Existing Vercel deployments do not establish that the current candidate or public-domain cutover is live.

Hypothetical scope: moving additional backend runtimes to Vercel. The proposed service groups below need a fresh runtime and state inventory before they could become an executable plan.

## Precedence and required decision

This plan conflicts with the current substrate canon
([`docs/canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md`](../canon/CLOUDFLARE_SUBSTRATE_AND_SPINE_RUNTIME.md))
and with the [Cloudflare platform integration plan](2026-10-27-cloudflare-platform-integration-plan.md).
Only if the founder later chooses this alternative should a separately reviewed ADR be proposed. No superseding ADR is established by this plan. The current hybrid release keeps credential verification, membership, tenant selection and policy in the Cloudflare Gateway. Any future proposal must preserve every product boundary:

- Spine/Fabric owns business context and connection state. Hosting does not change this.
- Govern, Hermes, the Capability Plane and One Access keep their responsibilities.
- Every query keeps tenant scoping (R20). Moving to Postgres does not loosen it.
- Code status and deployment status are reported separately. A merged migration is
  not a live release until it passes binding readback and an authenticated journey.
- The current release directives still apply: production only, no new remote fleet,
  one combined batch and one CI run for each phase, and publication as a separate
  approved action with recorded rollback.

## Source inventory and assumptions in the proposal

These descriptions are not a live deployment inventory. Directory names and configured bindings do not establish active services, working connections or successful data delivery. See the current operations notes for the verified project identity and remaining acceptance work.

| Layer     | Today                                                                                                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontends | `apps/web` and `apps/marketing` are Vercel services (`vercel.json`).                                                                                                            |
| API edge  | `apps/vercel-gateway` is a Hono bridge. It forwards `/api/*` to `CLOUDFLARE_GATEWAY_URL` and does not verify identity.                                                          |
| Backend   | Cloudflare Workers use D1, KV, R2, Queues, Durable Objects and service bindings. The original proposal's 42/34/36 counts are unverified and must not determine migration scope. |
| Database  | Neon and Hyperdrive are configured for existing responsibilities. Environment-variable presence does not prove a working connection or authorize moving D1 data.                |
| Email     | Provider configuration requires independent delivery verification; this proposal does not establish working email.                                                              |

## Candidate primitive mappings, not implemented replacements

| Cloudflare                          | Vercel stack target                                                                 | Notes                                                                                                                             |
| ----------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Worker (Hono)                       | Vercel Function (Fluid compute, Node), exposed as a `vercel.json` service           | HTTP handlers may be reusable; bindings, named RPC, streaming and lifecycle semantics require explicit adapters and validation.   |
| Service binding                     | `vercel.json` `bindings: [{ type: "service" }]` internal URL                        | The pattern already exists (`GATEWAY_INTERNAL_URL`). Keep calls internal-only.                                                    |
| D1                                  | **Neon Postgres** (one schema for each service, `tenant_id` on every table)         | Port the SQLite DDL to Postgres. Use parameterized queries only.                                                                  |
| KV (cache, rate limits, sessions)   | **Upstash Redis** (Marketplace)                                                     | Evaluate only if this alternative is selected; no integration is requested by this plan.                                          |
| KV (read-mostly config, flags)      | **Edge Config** / Vercel Flags                                                      | Covers gateway route tables and feature switches.                                                                                 |
| R2                                  | **Vercel Blob** (private)                                                           | Covers artifacts, session logs and store objects.                                                                                 |
| Queues                              | **Vercel Queues**, with **Workflow SDK** for multi-step jobs                        | Delivery, retry and ordering guarantees need per-consumer parity checks. Reference counts do not prove queue equivalence.         |
| Durable Objects                     | **Workflow SDK** (durable state, retries, waits) + Postgres row locks / Redis locks | DOs used as live sockets need a separate decision (see Risks).                                                                    |
| Cron triggers                       | **Vercel Cron Jobs** calling protected function routes                              | Ten services. Verify `CRON_SECRET` on each route.                                                                                 |
| Workers AI / AI Gateway / Vectorize | **Vercel AI Gateway** + AI SDK; **pgvector** on Neon                                | Verify explicit model authority and credentials; hosting does not grant inference access. Authorized host models retain priority. |
| Wrangler secrets / Infisical        | Vercel project env vars (Infisical stays the source vault)                          | Do not rotate credentials as part of this work, per the E2E doctrine.                                                             |

## Migration pattern: strangler routing through the Vercel gateway

1. A future approved migration would need to transfer Gateway authority explicitly, preserving Neon Auth and One Access membership checks. Today `apps/vercel-gateway` remains a private transport, not an identity authority. The proposed routing experiment would read a table such as:
   `{ "/api/v1/tenants": "vercel:tenants", "/api/v1/pipeline": "cloudflare" }`.
2. A service moves when its prefix flips from `cloudflare` to `vercel:<service>`.
   A route-table change alone is not sufficient rollback after state migration or new writes; data preservation and reconciliation must be proved.
3. Each service gets a parity harness before cutover. The same requests go to both
   upstreams, and the harness compares their responses in a fixture run. Production
   traffic is never mirrored when the requests have side effects.
4. D1 data moves once for each service during a short read-only window:
   export, transform, load into Neon, row-count and checksum readback, then flip.
   This avoids long dual-writes.

## Phases

All phases are hypothetical and outside the selected release. If separately approved, each phase would require a bounded batch, combined validation and explicit publication review.

### Phase 0: decision and harness

- Propose and review a new ADR before changing `ECOSYSTEM_MAP.md` or `SERVICE_AND_CAPABILITY_CATALOG.md`; do not treat this imported plan as that decision.
- Add `packages/vercel-ports` with typed adapters for db (Neon), cache (Upstash),
  blob, queue, workflow, ai and internal-call. Services import ports, not bindings.
- Build the parity harness and the D1 to Neon export/transform/checksum tooling.

### Phase 1: Gateway on Vercel

- Move auth verification, tenant resolution, rate limiting and the route table into
  a deliberately reviewed authority implementation. Forwarding unchanged routes would not by itself prove unchanged authorization behavior.
- Exit check: the authenticated Neon Auth journey preserves verified membership and scope end to end. The retained Cloudflare Gateway must not trust unverified identity headers.

### Phase 2: proposed simpler service candidates (state inventory pending)

`admin`, `ai-provider-mcp`, `integration-management-mcp`, `provider-management-mcp`,
`huggingface-inference`, `workbench`, `agent-registry`, `mcp-pool`, `store`.
This is not a stateless group: `agent-registry` declares production D1, while `store` has a commented-out R2 binding. Confirm active ownership and real storage before classifying or migrating any candidate.

### Phase 3: D1/KV services with no queues (13)

`spine`, `tenants`, `one-access`, `capability`, `context`, `core-engine`, `normalizer`,
`projection`, `telemetry`, `marketplace-installation`, `deployment-mcp`, `govern`, plus
`billing`. These original categories require verification. Evaluate persistence and dependency order before proposing an integration or data move.

### Phase 4: queues and cron (7)

`signals`, `continuity`, `loader`, `webhook-ingress`, `connector`, `mcp-connector`,
`pipeline`. Queues become Vercel Queues or Workflows, and cron triggers become Vercel
Cron. `pipeline` moves last in this phase because it has the largest queue fan-out.

### Phase 5: Durable Objects and AI-heavy services (12)

`task-management`, `session-logs`, `connector-sync`, `context-fetch`, `folder-watcher`,
`hermes`, `workflow`, `knowledge`, `schema-ai`, `intelligence`, `twin-orchestrator`,
`iw-agent-runtime`. These lists do not establish whole-fleet coverage. Each Durable Object needs a reviewed lifecycle and concurrency replacement; a Workflow or Postgres row is not automatically equivalent. Rebuilding derivative vector indexes also requires source completeness and retrieval-parity evidence.

### Phase 6: decommission

**Not authorized under the current hybrid decision.** The following original proposals could apply only after a separate migration decision, successful cutovers, verified data preservation and explicit decommissioning review.

- Flip the last route, then keep the Cloudflare Workers idle as rollback for one
  agreed window. After that, delete Workers, D1, KV, R2 and Queues, with an inventory
  readback for each step.
- Remove `CLOUDFLARE_GATEWAY_URL`, Hyperdrive config and `wrangler.toml` files.
- DNS: separately inventory and review exact host ownership. The current frontend scope is apex, `www`, 16 solution hosts and six app entry hosts; retained backend hosts are excluded from that cutover.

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
4. The authenticated live journey (Neon Auth, host, approved action, readback, return) passes
   after the route flip.
