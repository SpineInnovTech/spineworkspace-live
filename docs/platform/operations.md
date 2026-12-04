# Platform operation reference

Every published operation, with identity, access, payloads, behavior,
compatibility and evidence.

Source of truth: [`services/gateway/src/platform-contract.json`](../../services/gateway/src/platform-contract.json).
This document is checked against it by `pnpm run check:platform-contract`; an
operation that is published but missing here fails the build.

- Contract version: `spineworkspace-platform-contract.v2`
- API version: `v1`
- Operations: 137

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
| `unified_registry_discover` | POST | `/api/v1/registry/discover` | workbench | bearer | additive | sync | `registry.discover()` |
| `unified_registry_invoke` | POST | `/api/v1/registry/{capabilityId}/invoke` | workbench | bearer | additive | sync | — |
| `workspace_approval_queue` | GET | `/api/v1/govern/approvals` | workbench | bearer | additive | sync | `registry.invoke()` |
| `onboarding_schema` | GET | `/api/v1/onboarding/schema` | workbench | bearer | additive | sync | — |
| `onboarding_schema_apply` | POST | `/api/v1/onboarding/schema` | workbench | bearer | additive | sync | — |
| `capability_prepare` | POST | `/api/v1/workbench/capabilities/{capabilityId}/invoke` | workbench | bearer | stable | async | `capability.prepare()` |
| `capability_approve` | POST | `/api/v1/workbench/capability-plans/{planId}/approve` | workbench | bearer | stable | sync | `capability.approve()` |
| `capability_cancel` | POST | `/api/v1/workbench/capability-plans/{planId}/cancel` | workbench | bearer | additive | sync | `capability.cancel()` |
| `capability_plans_pending` | GET | `/api/v1/workbench/capability-plans` | workbench | bearer | additive | sync | `capability.pending()` |
| `workspace_approval_review` | GET | `/api/v1/govern/approvals/{planId}` | workbench | bearer | additive | sync | — |
| `workspace_approval_workflow` | GET | `/api/v1/govern/approvals/{planId}/workflow` | workbench | bearer | additive | sync | — |
| `workspace_approval_decide` | POST | `/api/v1/govern/approvals/{planId}/decide` | workbench | bearer | additive | async | — |
| `workspace_approval_outcome` | GET | `/api/v1/govern/approvals/{planId}/outcome` | workbench | bearer | additive | sync | — |
| `workspace_approval_resume` | GET | `/api/v1/govern/approvals/{planId}/resume` | workbench | bearer | additive | sync | — |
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

### Exact-plan human decisions

Read `/api/v1/govern/approvals/{planId}/workflow` with the current verified session and `x-expected-workspace-id`. It returns the saved plan summary, full reviewable business input/verification conditions, and current decision outcome. Private or unsupported inputs are not approvable from this surface; rejection remains available.

Submit `decision`, `plan_hash`, `governance_decision_id`, a stable `idempotency_key`, and optional `reason` to the same plan's `/decide`. Browser requests cannot supply action arguments or approval credentials. Govern records the decision durably; Hermes executes only the immutable saved plan. Rejection and dispatch arbitrate atomically: rejection cannot undo an already-claimed execution. Resuming an approval retains its original actor, note and decision event.

A `202` is pending, never completion. Read `/outcome` independently after the command, including a lost response. Its scope, exact plan hash, original `work_id`, decision history, dispatch claim and receipt distinguish approved, rejected, claimed, unverified and independently verified outcomes. A provider acknowledgement alone does not count as completion. No production verification is claimed by the local fixture tests.

The original active plan actor can read `/resume` with the expected workspace to restore the same owned Work context. It independently checks the exact persisted continuity record after verified execution; it creates no Work and performs no action replay. This read grants no approval permission. Older continuity records without complete scope metadata remain unverified.

## Local Console owner operations

These source contracts are verified with fixtures. Live runtime and deployment remain unverified. Operator access and tenant-wide policy changes have stricter boundaries than ordinary workspace reads.

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `pipeline_console` | GET | `/api/v1/pipeline-console` | workbench | bearer | additive | sync | — |
| `pipeline_runs` | GET | `/api/v1/pipeline-console/runs` | workbench | bearer | additive | sync | — |
| `pipeline_run` | GET | `/api/v1/pipeline-console/runs/{runId}` | workbench | bearer | additive | sync | — |
| `pipeline_workflow` | GET | `/api/v1/pipeline-console/workflow` | workbench | bearer | additive | sync | — |
| `pipeline_workflow_change` | PUT | `/api/v1/pipeline-console/workflow` | workbench | bearer | additive | sync | — |
| `governance_console_activity` | GET | `/api/v1/governance-console/activity` | workbench | bearer | additive | sync | — |
| `governance_console_executions` | GET | `/api/v1/governance-console/executions` | workbench | bearer | additive | sync | — |
| `governance_console_audit` | GET | `/api/v1/governance-console/audit` | workbench | bearer | additive | sync | — |
| `governance_console_traces` | GET | `/api/v1/governance-console/traces` | workbench | bearer | additive | sync | — |
| `governance_console_observability` | GET | `/api/v1/governance-console/observability` | workbench | bearer | additive | sync | — |
| `governance_console_policies` | GET | `/api/v1/governance-console/policies` | workbench | bearer | additive | sync | — |
| `governance_policy_change` | PUT | `/api/v1/governance-console/policies` | workbench | bearer | additive | sync | — |
| `context_graph` | GET | `/api/v1/context-graph` | workbench | bearer | additive | sync | — |
| `control_console_tenants` | GET | `/api/v1/control-console/tenants` | workbench | bearer | additive | sync | — |
| `control_console_releases` | GET | `/api/v1/control-console/releases` | workbench | bearer | additive | sync | — |
| `control_console_incidents` | GET | `/api/v1/control-console/incidents` | workbench | bearer | additive | sync | — |
| `control_console_access` | GET | `/api/v1/control-console/access` | workbench | bearer | additive | sync | — |
| `control_tenant_rename` | POST | `/api/v1/control-console/tenants` | workbench | bearer | additive | sync | — |
| `control_incident_change` | POST | `/api/v1/control-console/incidents` | workbench | bearer | additive | sync | — |
| `control_release_review` | POST | `/api/v1/control-console/releases` | workbench | bearer | additive | sync | — |

## Workspace Intelligence and Developer controls

Local source contracts; hosted runtime and provider behavior remain unverified. Receiver registration starts paused; previews perform no inference.

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `intelligence_console` | GET | `/api/v1/intelligence-console` | workbench | bearer | additive | sync | — |
| `intelligence_policy_change` | PUT | `/api/v1/intelligence-console/policy` | workbench | bearer | additive | sync | — |
| `intelligence_preflight` | POST | `/api/v1/intelligence-console/previews` | workbench | bearer | additive | sync | — |
| `developer_console` | GET | `/api/v1/developers` | workbench | bearer | additive | sync | — |
| `developer_check` | POST | `/api/v1/developers/checks` | workbench | bearer | additive | sync | — |
| `developer_webhook_create` | POST | `/api/v1/developers/webhooks` | workbench | bearer | additive | sync | — |
| `developer_webhook_change` | PATCH | `/api/v1/developers/webhooks/{endpointId}` | workbench | bearer | additive | sync | — |
| `developer_delivery_retry` | POST | `/api/v1/developers/deliveries/{deliveryId}/retry` | workbench | bearer | additive | sync | — |

## Configuration lifecycle and scoped Twin owner contracts

Local owner contracts; publication and live acceptance are separate.

### `configuration_versions`

`GET /api/v1/configuration-lifecycle/versions` — List saved workspace configuration versions. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_active`

`GET /api/v1/configuration-lifecycle/active` — Read the active saved workspace configuration. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_draft`

`POST /api/v1/configuration-lifecycle/drafts` — Save a workspace name draft without applying it. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_version`

`GET /api/v1/configuration-lifecycle/versions/{versionId}` — Read one exact configuration version. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_validate`

`POST /api/v1/configuration-lifecycle/versions/{versionId}/validate` — Validate an immutable workspace configuration draft. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_impact`

`GET /api/v1/configuration-lifecycle/versions/{versionId}/impact` — Review the exact configuration and current workspace baseline. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_apply`

`POST /api/v1/configuration-lifecycle/versions/{versionId}/apply` — Apply the reviewed workspace name and record its audit atomically. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_rollback`

`POST /api/v1/configuration-lifecycle/versions/{versionId}/rollback` — Create a new draft from a previously applied version. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_observe`

`POST /api/v1/configuration-lifecycle/observe` — Independently read the applied workspace metadata and record its observation. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_audit`

`GET /api/v1/configuration-lifecycle/audit` — Read the workspace configuration audit. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `configuration_version_audit`

`GET /api/v1/configuration-lifecycle/versions/{versionId}/audit` — Read immutable events for one configuration version. Only workspace.name is supported; this does not activate connections, model routes, schemas or execution policies.

### `twin_plan_read`

`GET /api/v1/cognitive/twin/plans/{planId}` — Read the current actor's durable workspace reasoning proposal.

### `twin_workspace_chat`

`POST /api/v1/cognitive/twin/chat` — Stream a workspace-scoped Twin answer from an admitted model route.
## Current continuity and MCP inventory owners

These operations use the verified current workspace. MCP acceptance is a durable inventory command, not execution success. Customer continuity is actor scoped; operator reconciliation requires a separately verified operator grant.

- `continuity_console_read` — `GET /api/v1/continuity-console`: Read the current actor’s Work continuity in the selected workspace.
- `operator_reconciliation_read` — `GET /api/v1/control-reconciliation`: Inspect bounded operational failures under an explicit platform operator grant.
- `mcp_inventory_read` — `GET /api/v1/mcp-inventory`: Read reviewed workspace MCP tool inventory and its current evidence state.
- `mcp_inventory_discover` — `POST /api/v1/mcp-inventory/{serverId}/discover`: Queue bounded initialize/tools-list discovery of an operator-approved HTTPS endpoint. Never calls tools/call. Acceptance is durable queue acknowledgement; poll inventory for discovery outcome.
- `mcp_inventory_activate` — `POST /api/v1/mcp-inventory/{serverId}/activate`: Record review of the exact discovered snapshot hash and revision. This activates inventory only; dynamic endpoint execution remains unavailable.
- `mcp_inventory_pause` — `POST /api/v1/mcp-inventory/{serverId}/pause`: Pause reviewed inventory at the exact current revision.
- `mcp_inventory_revoke` — `POST /api/v1/mcp-inventory/{serverId}/revoke`: Revoke this workspace inventory record at the exact revision; this does not revoke external provider credentials.
## Personal company intake

- `personal_activation_list` — `GET /api/v1/activation/personal/hubspot`: List the current actor’s personal company intakes.
- `personal_activation_create` — `POST /api/v1/activation/personal/hubspot`: Create or reuse a company intake for the exact personal grant and existing Work.
- `personal_activation_read` — `GET /api/v1/activation/personal/hubspot/{activationId}`: Independently read the exact canonical event and projection receipt.
- `personal_activation_intake` — `POST /api/v1/activation/personal/hubspot/{activationId}/intake`: Queue or retry the retained original scoped company envelope.


## Invitation and access review — local candidate

These additive operations preserve the existing identity and consent owners. Invitation acceptance requires verified issuer email and an explicit invitation; it never provisions an unrelated organization. Access records describe organization-wide continuity consent, separately from provider OAuth or identity-token revocation. Source and local fixtures are under verification; hosted acceptance is unverified.

| Operation | Method | Path | Purpose |
| --- | --- | --- | --- |
| `invitation_preview` | POST | `/api/v1/invitations/preview` | Review the invitation matched to verified email. |
| `invitation_accept` | POST | `/api/v1/invitations/accept` | Explicit acceptance and retained membership readback. |
| `access_grants_list` | GET | `/api/v1/access/grants` | Current actor continuity-consent records. |
| `access_grants_read` | GET | `/api/v1/access/grants/{grantId}` | Exact independent record readback. |
| `access_grants_revoke` | POST | `/api/v1/access/grants/{grantId}/revoke` | Durable revocation with a stable request key. |
| `personal_company_grant_status` | GET | `/api/v1/managed-connection-intents/hubspot/company-grants/{grantId}/status` | Exact active, inactive or persisted revoked company grant. |

## Durable keys, domain roles and registry review

- `api_keys_list`: `GET /api/v1/keys` — List durable scoped machine keys.
- `api_keys_read`: `GET /api/v1/keys/{keyId}` — Independently read a scoped key and its audit.
- `api_keys_issue`: `POST /api/v1/keys` — Issue an expiring read key with a one-time secret.
- `api_keys_revoke`: `DELETE /api/v1/keys/{keyId}` — Revoke the exact reviewed key revision.
- `api_key_workspace_read`: `GET /api/v1/key-access/workspace` — Read retained workspace metadata using a scoped machine key.
- `api_key_activation_read`: `GET /api/v1/key-access/activation` — Read the retained activation revision using a scoped machine key.
- `domain_roles_self`: `GET /api/v1/access/domain-roles` — Read your current effective domain roles.
- `domain_roles_member`: `GET /api/v1/access/domain-roles/{memberId}` — Review an exact member domain-role revision.
- `domain_roles_update`: `PUT /api/v1/access/domain-roles/{memberId}` — Commit a domain decision against the reviewed membership revision.
- `control_registries_read`: `GET /api/v1/control-registries` — Inspect authoritative registry sources and consistency.
- `control_registries_review`: `POST /api/v1/control-registries` — Record a review of the exact current registry snapshot.
- `control_registries_review_read`: `GET /api/v1/control-registries/reviews/{requestKey}` — Independently read the retained registry review.

Key issuance returns 201 initially and 200 on an idempotent replay; replay never reveals the secret. A lost one-time secret requires revoking the retained key and issuing a new key. Keys only support the two bounded metadata-read routes. Key reads write usage audits.

Domain-role decisions apply to the organization membership; current workspace selection guards the session. Contributor permits bounded preparation within the selected domain, never approval or external execution. Canonical record authorization remains an additional boundary. Registry review records inspection evidence only; activation remains with its owning workflow.

## Personal continuity

These operations require a verified product session, exact expected workspace and current Personal context. Machine keys and host principals cannot access Personal records. Use the same request key for an identical command and independently read the exact record before confirming completion.

| operationId | Method | Path | Audience | Auth | Stability | Behavior | SDK |
|---|---|---|---|---|---|---|---|
| `personal_context_select` | POST | `/api/v1/personal-continuity/context` | workbench | bearer | additive | sync | — |
| `personal_memory_list` | GET | `/api/v1/personal-continuity` | workbench | bearer | additive | sync | — |
| `personal_memory_save` | POST | `/api/v1/personal-continuity` | workbench | bearer | additive | sync | — |
| `personal_memory_read` | GET | `/api/v1/personal-continuity/{recordId}` | workbench | bearer | additive | sync | — |
| `personal_memory_forget` | DELETE | `/api/v1/personal-continuity/{recordId}` | workbench | bearer | additive | sync | — |

Twin ask/chat accept `personal_memory_id` for an exact owned note; saved contents are fetched by the owner and current authorization is rechecked after inference. AI answers are not automatically saved. Forgetting clears title/content while retaining minimal provenance and receipts. See the [Personal continuity contract](../../apps/platform/docs/PERSONAL-CONTINUITY.md).

Approval outcomes may additionally include `execution.refusal`: an immutable stop before provider dispatch. It never means completion or permits retrying a consumed approval; a new plan is required.
