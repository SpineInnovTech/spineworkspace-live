# Infrastructure → Console binding map

**Status:** Phase 3 artefact (Platform plan v2.2). Measured 2026-12-03, read-only.
**Method:** every `/api/v1/*` literal the Console calls was extracted from `apps/platform` (`60` distinct paths) and probed unauthenticated against `gateway.spineworkspace.com`.

## 1. Headline

| Result            | Count  | Meaning                                                       |
| ----------------- | ------ | ------------------------------------------------------------- |
| **401 — guarded** | **57** | the contract exists and correctly refuses an anonymous caller |
| **200 — public**  | **3**  | served without a session                                      |
| 404 / unreachable | **0**  | no missing contracts among Console-called paths               |

**Every contract the Console calls exists.** The Console's thinness is not missing endpoints — it is unwired payloads and unverified sessions. That is the single most useful fact this phase produces.

## 2. Public endpoints (no session)

| Path                            | Status         | Assessment |
| ------------------------------- | -------------- | ---------- |
| `/api/v1/connectors/catalog`    | **200 public** | —          |
| `/api/v1/platform/endpoints`    | **200 public** | —          |
| `/api/v1/platform/openapi.json` | **200 public** | —          |

- `/api/v1/connectors/catalog` is intentional per D2, and carries four over-broad connection fields (Phase 2 §3).
- `/api/v1/platform/endpoints` and `/api/v1/platform/openapi.json` expose the platform's own API surface publicly — deliberate documentation or an unintended disclosure is a founder call, not an assumption.

## 3. Guarded contracts the Console depends on (57)

| Path                                                          | Result      |
| ------------------------------------------------------------- | ----------- |
| `/api/v1/access-grants`                                       | 401 guarded |
| `/api/v1/access/grants`                                       | 401 guarded |
| `/api/v1/activation/runs`                                     | 401 guarded |
| `/api/v1/activation/runs/run-a/resume`                        | 401 guarded |
| `/api/v1/auth/me`                                             | 401 guarded |
| `/api/v1/auth/session`                                        | 401 guarded |
| `/api/v1/billing/subscriptions`                               | 401 guarded |
| `/api/v1/capabilities/status`                                 | 401 guarded |
| `/api/v1/cognitive/govern`                                    | 401 guarded |
| `/api/v1/cognitive/memories`                                  | 401 guarded |
| `/api/v1/configuration-lifecycle/versions`                    | 401 guarded |
| `/api/v1/connectors`                                          | 401 guarded |
| `/api/v1/connectors/mcp-pool`                                 | 401 guarded |
| `/api/v1/console`                                             | 401 guarded |
| `/api/v1/context-graph`                                       | 401 guarded |
| `/api/v1/continuity`                                          | 401 guarded |
| `/api/v1/continuity-console`                                  | 401 guarded |
| `/api/v1/developers`                                          | 401 guarded |
| `/api/v1/domain-roles`                                        | 401 guarded |
| `/api/v1/entry`                                               | 401 guarded |
| `/api/v1/example`                                             | 401 guarded |
| `/api/v1/example/item`                                        | 401 guarded |
| `/api/v1/govern/approvals`                                    | 401 guarded |
| `/api/v1/governance-console/policies`                         | 401 guarded |
| `/api/v1/home`                                                | 401 guarded |
| `/api/v1/integration-manager/composio`                        | 401 guarded |
| `/api/v1/integration-manager/composio/github/revoke`          | 401 guarded |
| `/api/v1/integration-manager/composio/perplexityai/authorize` | 401 guarded |
| `/api/v1/integration-manager/connection-registry`             | 401 guarded |
| `/api/v1/integration-manager/hubspot-adoption`                | 401 guarded |
| `/api/v1/integration-manager/hubspot-authorization`           | 401 guarded |
| `/api/v1/integration-manager/hubspot-company-grants`          | 401 guarded |
| `/api/v1/integration-manager/nango-session`                   | 401 guarded |
| `/api/v1/integration-manager/organization-installations`      | 401 guarded |
| `/api/v1/integration-manager/providers`                       | 401 guarded |
| `/api/v1/integrations`                                        | 401 guarded |
| `/api/v1/integrations/mcp/servers`                            | 401 guarded |
| `/api/v1/integrations/sync-status`                            | 401 guarded |
| `/api/v1/intelligence-console`                                | 401 guarded |
| `/api/v1/keys`                                                | 401 guarded |
| `/api/v1/knowledge/documents`                                 | 401 guarded |
| `/api/v1/knowledge/search`                                    | 401 guarded |
| `/api/v1/marketplace/connections`                             | 401 guarded |
| `/api/v1/marketplace/listings`                                | 401 guarded |
| `/api/v1/mcp-inventory`                                       | 401 guarded |
| `/api/v1/onboarding/schema`                                   | 401 guarded |
| `/api/v1/operations/services`                                 | 401 guarded |
| `/api/v1/pipeline`                                            | 401 guarded |
| `/api/v1/pipeline-console`                                    | 401 guarded |
| `/api/v1/pipeline-console/workflow`                           | 401 guarded |
| `/api/v1/plugins`                                             | 401 guarded |
| `/api/v1/projections/enterprise`                              | 401 guarded |
| `/api/v1/projections/spineworkspace`                          | 401 guarded |
| `/api/v1/tenants/v1`                                          | 401 guarded |
| `/api/v1/workbench/actor`                                     | 401 guarded |
| `/api/v1/workbench/connected-ecosystem`                       | 401 guarded |
| `/api/v1/workspace/discovery`                                 | 401 guarded |

Two entries look like sample routes rather than product contracts — `/api/v1/example` and `/api/v1/example/item`. They are counted as guarded because the Gateway guards everything, but they should be confirmed as placeholders and removed from any customer-facing surface.

## 4. Service estate → configuration

`apps/platform/lib/services/service-inventory.generated.json` — 44 services.

| Service                      | Worker                                      | Config                                            | Environments | Release          |
| ---------------------------- | ------------------------------------------- | ------------------------------------------------- | ------------ | ---------------- |
| `admin`                      | `spineworkspace-admin`                      | services/admin/wrangler.toml                      | 2 env        | outside pipeline |
| `agent-registry`             | `spineworkspace-agent-registry`             | services/agent-registry/wrangler.toml             | 3 env        | release unit     |
| `ai-provider-mcp`            | `spineworkspace-ai-provider-mcp`            | services/ai-provider-mcp/wrangler.toml            | 1 env        | outside pipeline |
| `billing`                    | `spineworkspace-billing`                    | services/billing/wrangler.toml                    | 2 env        | outside pipeline |
| `capability`                 | `spineworkspace-capability-worker`          | services/capability/wrangler.toml                 | 1 env        | outside pipeline |
| `connector`                  | `spineworkspace-connector`                  | services/connector/wrangler.toml                  | 2 env        | release unit     |
| `connector-sync`             | `spineworkspace-connector-sync`             | services/connector-sync/wrangler.toml             | 2 env        | release unit     |
| `context`                    | `spineworkspace-context-worker`             | services/context/wrangler.toml                    | 2 env        | outside pipeline |
| `context-fetch`              | `spineworkspace-context-fetch`              | services/context-fetch/wrangler.toml              | 2 env        | release unit     |
| `continuity`                 | `spineworkspace-continuity`                 | services/continuity/wrangler.toml                 | 2 env        | release unit     |
| `core-engine`                | `spineworkspace-core-engine`                | services/core-engine/wrangler.toml                | 1 env        | outside pipeline |
| `deployment-mcp`             | `spineworkspace-deployment-mcp`             | services/deployment-mcp/wrangler.toml             | 0 env        | outside pipeline |
| `dev-mcp`                    | `spineworkspace-dev-mcp`                    | services/dev-mcp/wrangler.toml                    | 0 env        | outside pipeline |
| `folder-watcher`             | `folder-watcher-prod`                       | services/folder-watcher/wrangler.toml             | 2 env        | outside pipeline |
| `gateway`                    | `spineworkspace-gateway`                    | services/gateway/wrangler.toml                    | 3 env        | release unit     |
| `govern`                     | `spineworkspace-govern`                     | services/govern/wrangler.toml                     | 2 env        | release unit     |
| `hermes`                     | `spineworkspace-hermes`                     | services/hermes/wrangler.toml                     | 3 env        | release unit     |
| `huggingface-inference`      | `spineworkspace-huggingface-inference`      | services/huggingface-inference/wrangler.toml      | 1 env        | outside pipeline |
| `integration-management-mcp` | `spineworkspace-integration-management-mcp` | services/integration-management-mcp/wrangler.toml | 3 env        | release unit     |
| `intelligence`               | `spineworkspace-intelligence`               | services/intelligence/wrangler.toml               | 2 env        | release unit     |
| `iw-agent-runtime`           | `spineworkspace-agent-runtime`              | services/iw-agent-runtime/wrangler.toml           | 2 env        | release unit     |
| `knowledge`                  | `spineworkspace-knowledge`                  | services/knowledge/wrangler.toml                  | 2 env        | release unit     |
| `loader`                     | `spineworkspace-loader`                     | services/loader/wrangler.toml                     | 4 env        | release unit     |
| `marketplace-installation`   | `spineworkspace-marketplace-installation`   | services/marketplace-installation/wrangler.toml   | 3 env        | release unit     |
| `mcp-connector`              | `spineworkspace-mcp-connector`              | services/mcp-connector/wrangler.toml              | 2 env        | release unit     |
| `mcp-gateway`                | `spineworkspace-mcp-gateway`                | services/mcp-gateway/wrangler.toml                | 5 env        | release unit     |
| `mcp-pool`                   | `spineworkspace-mcp-pool`                   | services/mcp-pool/wrangler.toml                   | 3 env        | release unit     |
| `normalizer`                 | `spineworkspace-normalizer-worker`          | services/normalizer/wrangler.toml                 | 1 env        | outside pipeline |
| `one-access`                 | `spineworkspace-one-access`                 | services/one-access/wrangler.toml                 | 1 env        | outside pipeline |
| `pipeline`                   | `spineworkspace-pipeline`                   | services/pipeline/wrangler.toml                   | 2 env        | release unit     |
| `projection`                 | `spineworkspace-projection-worker`          | services/projection/wrangler.toml                 | 2 env        | release unit     |
| `provider-management-mcp`    | `spineworkspace-provider-management-mcp`    | services/provider-management-mcp/wrangler.toml    | 3 env        | release unit     |
| `schema-ai`                  | `spineworkspace-schema-ai`                  | services/schema-ai/wrangler.toml                  | 3 env        | release unit     |
| `session-logs`               | `spineworkspace-session-logs`               | services/session-logs/wrangler.toml               | 3 env        | outside pipeline |
| `signals`                    | `spineworkspace-signals`                    | services/signals/wrangler.toml                    | 2 env        | release unit     |
| `spine`                      | `spineworkspace-spine`                      | services/spine/wrangler.toml                      | 3 env        | release unit     |
| `store`                      | `spineworkspace-store`                      | services/store/wrangler.toml                      | 2 env        | outside pipeline |
| `task-management`            | `spineworkspace-task-management`            | services/task-management/wrangler.toml            | 3 env        | release unit     |
| `telemetry`                  | `spineworkspace-telemetry`                  | services/telemetry/wrangler.toml                  | 1 env        | outside pipeline |
| `tenants`                    | `spineworkspace-tenants`                    | services/tenants/wrangler.toml                    | 4 env        | release unit     |
| `twin-orchestrator`          | `spineworkspace-twin-orchestrator`          | services/twin-orchestrator/wrangler.toml          | 2 env        | release unit     |
| `webhook-ingress`            | `spineworkspace-webhook-ingress`            | services/webhook-ingress/wrangler.toml            | 2 env        | release unit     |
| `workbench`                  | `spineworkspace-workbench`                  | services/workbench/wrangler.toml                  | 4 env        | outside pipeline |
| `workflow`                   | `spineworkspace-workflow`                   | services/workflow/wrangler.toml                   | 2 env        | release unit     |

## 5. What this proves, and what it does not

- **Proves:** each Console-called path resolves on the deployed Gateway and fails closed. Reachability and an auth boundary, nothing more.
- **Does not prove:** that the Gateway implements the response shape a screen expects, that authorization admits a paying tenant, or that any screen renders real data. A 401 is a door, not a room.
- No authenticated read exists (Phase 5), so no row here demonstrates data.
