# Infrastructure → application map

_Generated from `config/deployments/deployment-ownership.json` + each unit's own Wrangler config. Host column is the live attachment verified against Cloudflare's workers/domains API and live HTTP on 2026-12-02; everything else is source-of-truth configuration, not runtime proof._

## Applications

| App | Worker (prod) | Worker (test) | Host | State |
| --- | --- | --- | --- | --- |
| `apps/web` | `spineworkspace-web` | `spineworkspace-web-test` | app.spineworkspace.com | deployed |
| `apps/marketing` | `spineworkspace-marketing` | `spineworkspace-marketing-test` | spineworkspace.com (+www) | deployed |
| `apps/platform` | `spineworkspace-platform` | `spineworkspace-platform-test` | platform.spineworkspace.com | deployed |
| `apps/docs` | `—` | `—` | docs.* dns only, no worker | not serving |
| `None` | `—` | `—` | — | not serving |
| `None` | `—` | `—` | — | not serving |
| `apps/workbench` | `spineworkspace-workbench` | `spineworkspace-workbench-test` | — not attached | not serving |

## Services (platform tier)

| Service | Worker (prod) | Worker (test) | Bindings | Host |
| --- | --- | --- | --- | --- |
| `spine` | `spineworkspace-spine` | `spineworkspace-spine-test` | D1×1, Hyperdrive×1 | — |
| `govern` | `spineworkspace-govern` | `govern-test` | D1×2, Service×3 | — |
| `signals` | `spineworkspace-signals` | `spineworkspace-signals-test` | D1×1, Queue×1, Service×1 | — |
| `pipeline` | `spineworkspace-pipeline` | `pipeline-test` | D1×2, KV×4, Queue×1, Service×4, AI×1, Hyperdrive×1 | pipeline.dev.spineworkspace.com |
| `connector` | `spineworkspace-connector` | `connector-test` | D1×1, KV×2, Queue×1, Service×4 | — |
| `mcp-connector` | `spineworkspace-mcp-connector` | `mcp-connector-test` | D1×1, KV×1, Queue×1, Service×7 | mcp.spineworkspace.com |
| `loader` | `spineworkspace-loader` | `loader-test` | D1×1, KV×2, Queue×1, Service×2 | — |
| `connector-sync` | `spineworkspace-connector-sync` | `connector-sync-test` | D1×1, KV×1, Queue×1, Service×1 | — |
| `knowledge` | `spineworkspace-knowledge` | `knowledge-test` | D1×1, KV×1, Queue×1, Service×3, Vectorize×2, AI×1 | — |
| `continuity` | `spineworkspace-continuity` | `continuity-test` | D1×1, Queue×1, Service×2 | — |
| `intelligence` | `spineworkspace-intelligence` | `intelligence-test` | D1×1, Queue×1, Service×6, AI×1 | — |
| `iw-agent-runtime` | `spineworkspace-agent-runtime` | `iw-agent-runtime-test` | D1×1, KV×1, Service×5, AI×1 | — |
| `hermes` | `spineworkspace-hermes` | `spineworkspace-hermes-test` | KV×2, Queue×1, Service×8 | — |
| `workflow` | `spineworkspace-workflow` | `workflow-test` | D1×2, KV×2, Queue×1, Service×6 | — |
| `mcp-pool` | `spineworkspace-mcp-pool` | `spineworkspace-mcp-pool-test` | Service×7 | — |
| `context-fetch` | `spineworkspace-context-fetch` | `context-fetch-test` | D1×1, Service×2, Vectorize×1 | — |
| `projection` | `spineworkspace-projection-worker` | `spineworkspace-projection-worker-test` | D1×1 | — |
| `schema-ai` | `spineworkspace-schema-ai` | `spineworkspace-schema-ai-test` | D1×1, KV×1, AI×1 | — |
| `agent-registry` | `spineworkspace-agent-registry` | `spineworkspace-agent-registry-test` | Service×1 | — |
| `task-management` | `spineworkspace-task-management` | `spineworkspace-task-management-test` | D1×1, Queue×1 | — |
| `webhook-ingress` | `spineworkspace-webhook-ingress` | `webhook-ingress-test` | D1×1, KV×1, Queue×1, Service×3 | ingress.dev.spineworkspace.com |
| `marketplace-installation` | `spineworkspace-marketplace-installation` | `spineworkspace-marketplace-installation-test` | D1×1, Service×1 | — |
| `integration-management-mcp` | `spineworkspace-integration-management-mcp` | `spineworkspace-integration-management-mcp-test` | none | — |
| `provider-management-mcp` | `spineworkspace-provider-management-mcp` | `spineworkspace-provider-management-mcp-test` | none | — |
| `twin-orchestrator` | `spineworkspace-twin-orchestrator` | `twin-orchestrator-test` | D1×1, KV×1, Service×6, Vectorize×2, AI×1 | twin.spineworkspace.com |
| `mcp-gateway` | `spineworkspace-mcp-gateway` | `spine-mcp-gateway-test` | none | — |
| `tenants` | `spineworkspace-tenants` | `spineworkspace-tenants-test` | D1×1 | — |
| `gateway` | `spineworkspace-gateway` | `gateway-test` | D1×1, KV×6, Service×27, AI×1, Hyperdrive×1 | gateway.spineworkspace.com |

## Shared infrastructure

- **Gateway is the only fan-in**: 27 service bindings, 6 KV namespaces, 1 D1, 1 Hyperdrive, 1 AI binding.
- **Data**: PostgreSQL (entity source, via Hyperdrive on `spine` and `pipeline`), Neon (canonical business/context), D1 per service as cache/projection store, KV for session/context cache, Vectorize (2 indexes, 768/cosine) for retrieval.
- **Async**: Queues on 14 services (`pipeline-process` fan-in, `ops-dlq` dead-letter).
- **Frontend**: 8 Next apps; 4 have a live host, 1 (`workbench`) has a Worker name and no attachment, 3 have DNS with nothing behind it.

## The gap this map exposes

Every app in the estate reaches the platform through exactly one door — `gateway.spineworkspace.com` — and that door is the only service with 27 bindings. Identity, tenants and projections all sit behind it, which means onboarding, host connection and role scoping are gateway contracts before they are UI.
