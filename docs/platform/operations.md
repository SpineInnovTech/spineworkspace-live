# Platform operation reference

Every published operation, with identity, access, payloads, behavior,
compatibility and evidence.

Source of truth: [`services/gateway/src/platform-contract.json`](../../services/gateway/src/platform-contract.json).
This document is checked against it by `pnpm run check:platform-contract`; an
operation that is published but missing here fails the build.

- Contract version: `spineworkspace-platform-contract.v2`
- API version: `v1`
- Operations: 50

## How to read a row

| Column | Meaning |
|---|---|
| `operationId` | Stable identity. Use it in `?operationId=` and in the OpenAPI `operationId`. |
| Audience | `public`, `workbench`, `host`, `external-assistant`, `provider`, `ops`. |
| Auth | `none`, `bearer`, `oauth`, `signature`. |
| Stability | `stable`, `additive`, `deprecated`, `retired`. |
| Behavior | `sync`, `async`, `stream`, `webhook`. |
| SDK | The `@spineworkspace/sdk` binding, or `—` when the operation is not a workbench surface. |

## Discovery

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `platform_catalogue` | GET | `/api/v1/platform` | public | none | stable | sync | `platform.catalogue()` |
| `platform_packages` | GET | `/api/v1/platform/packages` | public | none | stable | sync | `platform.packages()` |
| `platform_services` | GET | `/api/v1/platform/services` | public | none | stable | sync | `platform.services()` |
| `platform_endpoints` | GET | `/api/v1/platform/endpoints` | public | none | stable | sync | `platform.endpoints()` |
| `platform_openapi` | GET | `/api/v1/platform/openapi.json` | public | none | stable | sync | `platform.openApi()` |

`platform_endpoints` accepts `?operationId=`, `?audience=`, `?service=` and
`?stability=`. An unknown `operationId` returns `404 operation_not_found`.

## Operations probes

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `gateway_health` | GET | `/health` | ops | none | stable | sync | — |
| `gateway_readiness` | GET | `/health/ready` | ops | none | additive | sync | — |

`gateway_readiness` returns `503 degraded` when a probed dependency is
unhealthy. Do not gate client traffic on it.

## Session

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `session_me` | GET | `/api/v1/auth/me` | workbench | bearer | stable | sync | `session.me()` |
| `session_actor` | GET | `/api/v1/workbench/actor` | workbench | bearer | stable | sync | `session.actor()` |

The Gateway derives tenant and principal from the session. A client never
supplies either. `session_actor` refuses a host session: governed execution
always runs as a human principal.

## Work

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `work_list` | GET | `/api/v1/work` | workbench | bearer | stable | sync | `work.list()` |
| `work_create` | POST | `/api/v1/work` | workbench | bearer | stable | sync | `work.create()` |

`work_list` honours `scope=all` only for roles the Gateway allows; every other
caller receives `mine`. `work_create` is not idempotent — a retry creates a
second Work item.

## Twin

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `twin_ask` | POST | `/api/v1/cognitive/twin/ask` | workbench | bearer | stable | sync | `twin.ask()` |
| `twin_plan` | POST | `/api/v1/cognitive/twin/assign` | workbench | bearer | stable | sync | `twin.plan()` |
| `twin_signals` | POST | `/api/v1/cognitive/twin/signals` | workbench | bearer | additive | sync | `twin.signals()` |
| `twin_propose` | POST | `/api/v1/twin/propose` | workbench | bearer | stable | sync | `twin.propose()` |
| `twin_handoff` | POST | `/api/v1/twin/handoff` | workbench | bearer | additive | sync | `twin.handoff()` |

The Twin observes, orients and proposes. It never executes. `twin_propose`
returns `executable: false` with a `non_executable_reason` when the Gateway will
refuse to prepare the proposal; a workbench cannot invent a capability, target
or route.

## Governed execution

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `execution_prepare` | POST | `/api/v1/handoff/prepare` | workbench | bearer | stable | async | `execution.prepare()` |
| `execution_decide` | POST | `/api/v1/handoff/{packageId}/approve` | workbench | bearer | stable | sync | `execution.approve()` / `execution.reject()` |
| `execution_state` | GET | `/api/v1/handoff/{packageId}/state` | workbench | bearer | stable | sync | `execution.state()` |
| `execution_pending` | GET | `/api/v1/handoff/pending` | host | bearer | additive | sync | — |
| `execution_claim` | POST | `/api/v1/handoff/{packageId}/claim` | host | bearer | additive | sync | — |
| `execution_outcome` | POST | `/api/v1/handoff/outcome` | host | bearer | additive | sync | — |

`execution_prepare` is the acceptance step of the governed execution command.
See [`async-and-events.md`](async-and-events.md) for the full async contract:
acceptance response, operation id, status retrieval, cancellation limits and
verified terminal states.

## Capability fabric

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `capability_resolve` | POST | `/api/v1/workbench/capabilities/resolve` | workbench | bearer | stable | sync | `capability.resolve()` |
| `capability_prepare` | POST | `/api/v1/workbench/capabilities/{capabilityId}/invoke` | workbench | bearer | stable | async | `capability.prepare()` |
| `capability_approve` | POST | `/api/v1/workbench/capability-plans/{planId}/approve` | workbench | bearer | stable | sync | `capability.approve()` |
| `capability_cancel` | POST | `/api/v1/workbench/capability-plans/{planId}/cancel` | workbench | bearer | additive | sync | `capability.cancel()` |
| `capability_plans_pending` | GET | `/api/v1/workbench/capability-plans` | workbench | bearer | additive | sync | `capability.pending()` |
| `workbench_connected_ecosystem` | GET | `/api/v1/workbench/connected-ecosystem` | workbench | bearer | stable | sync | `workbench.connectedEcosystem()` |
| `workbench_mcp_pool` | GET | `/api/v1/workbench/mcp-pool` | workbench | bearer | additive | sync | `mcp.pool()` |

`capability_prepare` prepares a signed, immutable plan. It does not execute.
`capability_approve` requires the literal body `{"confirmation":"approve"}`;
there is no implicit approval path.

## Connectors and integrations

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `connector_catalog` | GET | `/api/v1/connectors/catalog` | public | none | stable | sync | `connectors.catalog()` |
| `connector_list` | GET | `/api/v1/connectors/list` | workbench | bearer | additive | sync | `connectors.list()` |
| `connector_sync_status` | GET | `/api/v1/connectors/sync-status` | workbench | bearer | additive | sync | `connectors.syncStatus()` |
| `connector_sync_status_provider` | GET | `/api/v1/connectors/{provider}/sync-status` | workbench | bearer | additive | sync | `connectors.syncStatus(provider)` |
| `integration_list` | GET | `/api/v1/integrations` | workbench | bearer | additive | sync | `integrations.list()` |
| `integration_status` | GET | `/api/v1/integrations/{provider}` | workbench | bearer | additive | sync | `integrations.status()` |
| `integration_authorize` | POST | `/api/v1/integrations/{provider}/authorize` | workbench | bearer | retired | sync | `integrations.authorize()` |
| `integration_disconnect` | DELETE | `/api/v1/integrations/{provider}` | workbench | bearer | additive | sync | `integrations.disconnect()` |
| `integration_host_report` | POST | `/api/v1/integrations/host-report` | host | bearer | additive | sync | `integrations.reportHostConnections()` |
| `integration_host_estate` | GET | `/api/v1/integrations/host-estate` | workbench | bearer | additive | sync | `integrations.hostEstate()` |
| `integration_mcp_servers_list` | GET | `/api/v1/integrations/mcp/servers` | workbench | bearer | additive | sync | `integrations.listMcpServers()` |
| `integration_mcp_servers_register` | POST | `/api/v1/integrations/mcp/servers` | workbench | bearer | additive | sync | `integrations.registerMcpServer()` |

`integration_authorize` is **retired**: it always returns
`410 own_connections_retired`. SpineWorkspace does not create its own tool
connections. Connect the tool in the AI host and report the projection through
`integration_host_report`, or use a managed connection.

## Workspace and Spine

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `workspace_projection` | GET | `/api/v1/workspace/projection/{department}` | workbench | bearer | additive | sync | `workspace.projection()` |
| `workspace_entities` | GET | `/api/v1/workspace/entities` | workbench | bearer | additive | sync | `workspace.entities()` |
| `workspace_connectors` | GET | `/api/v1/workspace/connectors` | workbench | bearer | additive | sync | `workspace.connectors()` |
| `workspace_register_connector` | POST | `/api/v1/workspace/register-connector` | workbench | bearer | additive | sync | `workspace.registerConnector()` |

## Knowledge and continuity

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `knowledge_search` | GET | `/api/v1/knowledge/search` | workbench | bearer | additive | sync | `knowledge.search()` |
| `continuity_status` | GET | `/api/v1/continuity` | workbench | bearer | additive | sync | `continuity.status()` |
| `spine_network_operation` | POST | `/api/v1/spine-network/{operation}` | workbench | bearer | additive | sync | `spineNetwork.call()` |

`spine_network_operation` validates the operation name before forwarding, so a
caller cannot reach a storage tool by inventing a path.

## MCP and webhooks

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `mcp_operation` | POST | `/v1/mcp/{operation}` | external-assistant | oauth | additive | sync | — |
| `webhook_ingress` | POST | `/webhooks/{provider}` | provider | signature | additive | webhook | — |

`mcp_operation` is the OAuth resource server for external assistants. It is a
different surface from `workbench_mcp_pool`, which is the bearer workbench view.
`webhook_ingress` is authenticated by provider signature, not by a session.

## Error envelope

Every non-2xx response uses:

```json
{ "error": "stable_code", "message": "human readable", "code": "optional_finer_code" }
```

`message` never contains a credential or an internal address.

## Compatibility rules

- `stable` — frozen. A breaking change requires a new major `apiVersion` and a
  deprecation window of at least one minor release.
- `additive` — frozen for existing fields. New optional fields and new enum
  members may be added without a version bump.
- `deprecated` — still served, scheduled for removal. `compatibility.replacedBy`
  names the replacement.
- `retired` — served only to return a terminal refusal. Never returns success.

## Evidence

Each operation carries an evidence record. The public half is served by
`platform_endpoints`:

```json
{ "owner": "capabilities", "readback": "GET /api/v1/handoff/{packageId}/state",
  "projection": "governed execution receipt", "handlerVerified": true }
```

The internal half — the verified handler path and the state writer — is retained
in the repository and rendered in [`operation-map.md`](operation-map.md). It is
deliberately not served: a handler path and a storage substrate are
implementation detail, not contract.
