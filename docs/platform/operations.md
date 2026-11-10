# Platform operation reference

Every published operation, with identity, access, payloads, behavior,
compatibility and evidence.

Source of truth: [`services/gateway/src/platform-contract.json`](../../services/gateway/src/platform-contract.json).
This document is checked against it by `pnpm run check:platform-contract`; an
operation that is published but missing here fails the build.

- Contract version: `spineworkspace-platform-contract.v2`
- API version: `v1`
- Operations: 58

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
| `session_entry` | GET | `/api/v1/entry` | workbench | bearer | additive | sync | `session.entry()` |

The Gateway verifies principal identity and current membership. A client's
optional `x-tenant-id` selects a membership; it does not assert authority.
`session_actor` refuses a host session: governed execution always runs as a
human principal. `session_entry` reports memberships, the selected workspace,
domain permissions, activation evidence, Work continuity and an `onboard` or
`resume` decision. No selected membership is a valid onboarding state. For an
active human membership it can also schedule persistent, idempotent canonical
tenant registration; the catalogue therefore classifies its side effects as
write even though its HTTP method is GET. It does not authorize provider actions.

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
| `workspace_approval_review` | GET | `/api/v1/govern/approvals/{planId}` | workbench | bearer | additive | sync | — |
| `workbench_connected_ecosystem` | GET | `/api/v1/workbench/connected-ecosystem` | workbench | bearer | stable | sync | `workbench.connectedEcosystem()` |
| `workbench_mcp_pool` | GET | `/api/v1/workbench/mcp-pool` | workbench | bearer | additive | sync | `mcp.pool()` |

`capability_prepare` prepares a signed, immutable plan. It does not execute.
`capability_approve` requires the literal body `{"confirmation":"approve"}`;
there is no implicit approval path.

`capability_cancel` requires `{"confirmation":"cancel"}` and only cancels an
unsubmitted pending plan owned by the caller. A repeated cancellation is refused.
`capability_plans_pending` requires `capabilityId` and `viewId`; optional
`entityId` must match the caller's current work context. `cursor` resumes the
same scoped read. It does not list workspace-wide approvals.

`workspace_approval_review` is a read-only summary for a current product-session
owner or admin. Its `xpl_` plan belongs to Govern, separate from a `wcp_` saved
Workbench proposal. The response contains the verified plan hash, capability,
risk, preparation time and declared effects; it omits complete inputs, provider
connection details and raw evidence. Personal grant plans remain owner-only.
This endpoint cannot approve, reject, dispatch or establish execution status.
Full input review and decisions remain in the originating workflow. The optional
`x-expected-workspace-id` header rejects a stale workspace selection. Local
fixture verification does not establish deployment or live runtime availability.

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
| `workspace_discovery` | GET | `/api/v1/workspace/discovery` | workbench | bearer | additive | sync | `workspace.discovery()` |
| `projection_profile` | GET | `/api/v1/projections/profile` | workbench | bearer | additive | sync | `workspace.profile()` |
| `projection_compose` | GET | `/api/v1/projections/compose/{department}` | workbench | bearer | additive | sync | `workspace.compose()` |
| `projection_entity360` | GET | `/api/v1/projections/entity360/{entityId}` | workbench | bearer | additive | sync | `workspace.entity360()` |
| `workspace_canvas` | POST | `/api/v1/workspace/canvas` | workbench | bearer | additive | sync | `workspace.canvas()` |

Discovery returns a platform envelope with navigation, available capabilities,
connector and approval summaries, and explicit partial/degraded state. Read
`data.projectionSnapshot` for owner-reported coverage and freshness; the
continuity timestamp alone does not prove hydration.

Profile, compose and entity360 accept optional `projection` and `view` query
parameters. These request a selection within server-owned grants. Profile can
return HTTP 404 with `profile.status: "unconfigured"`. Entity360 reports a
missing entity as HTTP 200 with `spine: {id, status: "not_found"}`.
`workspace.compose()` uses the canonical projection response;
`workspace.projection()` retains its legacy Workflow response.

The portable canvas request is
`{op:"canvas", canvas:{projectionId?, viewPath?, scope?}}`, with scope
`{scope:"personal"}`, `{scope:"organization"}`, or `{scope:"team", teamId}`.
Use an explicitly registered frontend origin. Browser requests provide
`Origin`; authenticated server callers can supply `x-request-origin`.
Organization scope requires visibility authority and team scope requires a
recorded team membership. The response preserves `{status, body}`; its body
contains profile, nullable payload, and active context with an explicit
availability state. Canvas resolution errors may use `{status,body:{error}}`,
while HTTP transport errors use the default error envelope.

Connector registration's HTTP body uses `provider` and optional `flowType`.
The SDK preserves its `connector` input and maps it to `provider`; the old
`entityTypes` input is ignored because entity types are server-owned. The
response contains `success`, `provider`, `flowType`, `connectedConnectors` and
`syncJob`. Registration does not prove that a managed provider connection or
per-user grant is ready.

## Knowledge and continuity

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `knowledge_search` | GET | `/api/v1/knowledge/search` | workbench | bearer | additive | sync | `knowledge.search()` |
| `continuity_status` | GET | `/api/v1/continuity` | workbench | bearer | additive | sync | `continuity.status()` |
| `spine_network_operation` | POST | `/api/v1/spine-network/{operation}` | workbench | bearer | additive | sync | `spineNetwork.call()` |
| `context_fetch` | POST | `/api/v1/context:fetch` | workbench | bearer | additive | sync | `context.fetch()` |

`spine_network_operation` validates the operation name before forwarding, so a
caller cannot reach a storage tool by inventing a path.

`context_fetch` accepts projection and entity selection, requested scopes,
relationship depth, return state, and optional purpose, Work and temporal
intent. The Gateway supplies identity and checks scope permissions; traversal
depth is bounded by current policy. The result contains governed context and
its evidence, freshness, policy and receipt, or explicit empty context for an
unprovisioned view or unavailable selection. Permission denials remain errors.
It performs no provider action.

The seven portable read bindings above have source and fixture coverage.
Their catalogue verification records keep integration, deployment and runtime
unverified until the target frontend and nonproduction environment are tested.
They do not imply a live HubSpot connection or production rollout.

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
