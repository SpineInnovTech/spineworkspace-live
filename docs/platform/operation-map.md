# Internal operation map

> **Generated** from [`services/gateway/src/platform-contract.json`](../../services/gateway/src/platform-contract.json)
> by `node scripts/generate-platform-docs.mjs`. Do not edit by hand; edit the registry and regenerate.

Contract version: `spineworkspace-platform-contract.v2` · operations: 58

This is the internal chain for every published operation. It is retained in the repository and is **not** served by discovery: a handler path and a storage substrate are implementation detail, not contract. The public half of the same record (`owner`, `readback`, `projection`, `handlerVerified`) is served by `GET /api/v1/platform/endpoints`.

## The chain

```text
Consumer
  → SDK / adapter binding
  → verified Gateway handler
  → authoritative owner
  → binding / state writer
  → event / readback
  → projection / result
```

## API Gateway (`gateway`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `session_entry`<br/>GET `/api/v1/entry` | A domain workbench acting for a signed-in user | `session.entry()` | `services/gateway/src/index.ts#/api/v1/entry` | one-access | idempotent canonical tenant registration scheduled for active human membership | GET /api/v1/entry | entry decision and Work continuity |
| `platform_catalogue`<br/>GET `/api/v1/platform` | Any integrator (browser or server) | `platform.catalogue()` | `services/gateway/src/platform-catalog.ts#routePlatformDiscoveryRequest` | gateway | none (static contract projection) | GET /api/v1/platform | platform discovery |
| `platform_packages`<br/>GET `/api/v1/platform/packages` | Any integrator (browser or server) | `platform.packages()` | `services/gateway/src/platform-catalog.ts#routePlatformDiscoveryRequest` | gateway | none (static contract projection) | GET /api/v1/platform/packages | platform discovery |
| `platform_services`<br/>GET `/api/v1/platform/services` | Any integrator (browser or server) | `platform.services()` | `services/gateway/src/platform-catalog.ts#routePlatformDiscoveryRequest` | gateway | none (static contract projection) | GET /api/v1/platform/services | platform discovery |
| `platform_endpoints`<br/>GET `/api/v1/platform/endpoints` | Any integrator (browser or server) | `platform.endpoints()` | `services/gateway/src/platform-catalog.ts#routePlatformDiscoveryRequest` | gateway | none (static contract projection) | GET /api/v1/platform/endpoints | platform discovery |
| `platform_openapi`<br/>GET `/api/v1/platform/openapi.json` | Any integrator (browser or server) | `platform.openApi()` | `services/gateway/src/platform-catalog.ts#routePlatformDiscoveryRequest` | gateway | none (static contract projection) | GET /api/v1/platform/openapi.json | platform discovery |
| `gateway_health`<br/>GET `/health` | An operator or uptime monitor | — | `services/gateway/src/index.ts#fetch` | gateway | none | GET /health | ops probe |
| `gateway_readiness`<br/>GET `/health/ready` | An operator or uptime monitor | — | `services/gateway/src/index.ts#fetch` | gateway | none | GET /health/ready | ops probe |
| `session_me`<br/>GET `/api/v1/auth/me` | A domain workbench acting for a signed-in user | `session.me()` | `services/gateway/src/auth.ts#handleMe` | one-access | none (read) | GET /api/v1/auth/me | session |
| `session_actor`<br/>GET `/api/v1/workbench/actor` | A domain workbench acting for a signed-in user | `session.actor()` | `services/gateway/src/index.ts#fetch` | gateway | none (read) | GET /api/v1/workbench/actor | session |
| `work_list`<br/>GET `/api/v1/work` | A domain workbench acting for a signed-in user | `work.list()` | `services/gateway/src/index.ts#fetch` | spine | none (read) | GET /api/v1/work | workbench Work list |
| `work_create`<br/>POST `/api/v1/work` | A domain workbench acting for a signed-in user | `work.create()` | `services/gateway/src/index.ts#fetch` | spine | Spine Work store (canonical) | GET /api/v1/work | workbench Work list |

## Adaptive Spine and Workbench (`spine`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `workspace_discovery`<br/>GET `/api/v1/workspace/discovery` | A domain workbench acting for a signed-in user | `workspace.discovery()` | `services/gateway/src/platform-discovery.ts#handleWorkspaceDiscovery` | spine | none (read) | GET /api/v1/workspace/discovery | workspace navigation and owner evidence |
| `projection_profile`<br/>GET `/api/v1/projections/profile` | A domain workbench acting for a signed-in user | `workspace.profile()` | `services/gateway/src/projections.ts#routeProjectionRequest` | spine | none (read) | GET /api/v1/projections/profile | authorized profile, navigation and field visibility |
| `projection_compose`<br/>GET `/api/v1/projections/compose/{department}` | A domain workbench acting for a signed-in user | `workspace.compose()` | `services/gateway/src/projections.ts#routeProjectionRequest` | spine | none (read) | GET /api/v1/projections/compose/{department} | canonical department workbench |
| `projection_entity360`<br/>GET `/api/v1/projections/entity360/{entityId}` | A domain workbench acting for a signed-in user | `workspace.entity360()` | `services/gateway/src/projections.ts#routeProjectionRequest` | spine | none (read) | GET /api/v1/projections/entity360/{entityId} | entity context |
| `workspace_canvas`<br/>POST `/api/v1/workspace/canvas` | A domain workbench acting for a signed-in user | `workspace.canvas()` | `services/gateway/src/workspace-http.ts#routeWorkspaceHttp` | spine | none (read) | POST /api/v1/workspace/canvas | scoped workspace canvas |
| `workspace_projection`<br/>GET `/api/v1/workspace/projection/{department}` | A domain workbench acting for a signed-in user | `workspace.projection()` | `services/workflow/src/index.ts#getProjection` | spine | none (read) | GET /api/v1/workspace/projection/{department} | department Workbench projection |
| `workspace_entities`<br/>GET `/api/v1/workspace/entities` | A domain workbench acting for a signed-in user | `workspace.entities()` | `services/workflow/src/index.ts#fetch` | spine | none (read) | GET /api/v1/workspace/entities | Spine entity list |

## Integration Manager (`integrations`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `connector_catalog`<br/>GET `/api/v1/connectors/catalog` | Any integrator (browser or server) | `connectors.catalog()` | `services/gateway/src/index.ts#getConnectorCatalog` | integrations | none (read) | GET /api/v1/connectors/catalog | connector catalog |
| `connector_list`<br/>GET `/api/v1/connectors/list` | A domain workbench acting for a signed-in user | `connectors.list()` | `services/gateway/src/index.ts#fetch (connector route rewrite)` | integrations | none (read) | GET /api/v1/connectors/list | connector list |
| `connector_sync_status`<br/>GET `/api/v1/connectors/sync-status` | A domain workbench acting for a signed-in user | `connectors.syncStatus()` | `services/gateway/src/index.ts#fetch (connector route rewrite)` | integrations | none (read) | GET /api/v1/connectors/sync-status | connector sync status |
| `connector_sync_status_provider`<br/>GET `/api/v1/connectors/{provider}/sync-status` | A domain workbench acting for a signed-in user | `connectors.syncStatus()` | `services/gateway/src/index.ts#fetch (connector route rewrite)` | integrations | none (read) | GET /api/v1/connectors/{provider}/sync-status | connector sync status |
| `integration_list`<br/>GET `/api/v1/integrations` | A domain workbench acting for a signed-in user | `integrations.list()` | `services/gateway/src/integrations.ts#handleListIntegrations` | integrations | none (read) | GET /api/v1/integrations | integration list |
| `integration_status`<br/>GET `/api/v1/integrations/{provider}` | A domain workbench acting for a signed-in user | `integrations.status()` | `services/gateway/src/integrations.ts#routeIntegrationsRequest` | integrations | none (read) | GET /api/v1/integrations/{provider} | integration status |
| `integration_authorize`<br/>POST `/api/v1/integrations/{provider}/authorize` | A domain workbench acting for a signed-in user | `integrations.authorize()` | `services/gateway/src/integrations.ts#routeIntegrationsRequest` | integrations | none (refusal) | POST /api/v1/integrations/{provider}/authorize | none |
| `integration_disconnect`<br/>DELETE `/api/v1/integrations/{provider}` | A domain workbench acting for a signed-in user | `integrations.disconnect()` | `services/gateway/src/integrations.ts#routeIntegrationsRequest` | integrations | D1 tenant_integrations | GET /api/v1/integrations | integration list |
| `integration_host_report`<br/>POST `/api/v1/integrations/host-report` | An authorized host executor plane | `integrations.reportHostConnections()` | `services/gateway/src/integrations.ts#handleHostReport` | integrations | D1 tenant_integrations (host projection) | GET /api/v1/integrations/host-estate | host estate |
| `integration_host_estate`<br/>GET `/api/v1/integrations/host-estate` | A domain workbench acting for a signed-in user | `integrations.hostEstate()` | `services/gateway/src/integrations.ts#handleGetHostEstate` | integrations | none (read) | GET /api/v1/integrations/host-estate | host estate |
| `integration_mcp_servers_list`<br/>GET `/api/v1/integrations/mcp/servers` | A domain workbench acting for a signed-in user | `integrations.listMcpServers()` | `services/gateway/src/integrations.ts#handleListMcpServers` | integrations | none (read) | GET /api/v1/integrations/mcp/servers | tenant MCP registry |
| `integration_mcp_servers_register`<br/>POST `/api/v1/integrations/mcp/servers` | A domain workbench acting for a signed-in user | `integrations.registerMcpServer()` | `services/gateway/src/integrations.ts#handleRegisterMcpServer` | integrations | D1 tenant MCP registry | GET /api/v1/integrations/mcp/servers | tenant MCP registry |
| `workspace_connectors`<br/>GET `/api/v1/workspace/connectors` | A domain workbench acting for a signed-in user | `workspace.connectors()` | `services/gateway/src/workspace-spine.ts#routeWorkspaceSpineRequest` | integrations | none (read) | GET /api/v1/workspace/connectors | workspace connector list |
| `workspace_register_connector`<br/>POST `/api/v1/workspace/register-connector` | A domain workbench acting for a signed-in user | `workspace.registerConnector()` | `services/workflow/src/index.ts#registerConnector` | integrations | D1 tenant schema + provisioned tables | GET /api/v1/workspace/connectors | workspace connector list |

## Capability Fabric (`capabilities`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `execution_prepare`<br/>POST `/api/v1/handoff/prepare` | A domain workbench acting for a signed-in user | `execution.prepare()` | `services/gateway/src/host-execution.ts#routeHostExecutionRequest` | capabilities | D1 handoff_packages + handoff_state_log | GET /api/v1/handoff/{packageId}/state | governed execution receipt |
| `execution_decide`<br/>POST `/api/v1/handoff/{packageId}/approve` | A domain workbench acting for a signed-in user | `execution.approve()` | `services/gateway/src/host-execution.ts#routeHostExecutionRequest` | capabilities | D1 handoff_packages + handoff_state_log | GET /api/v1/handoff/{packageId}/state | governed execution receipt |
| `execution_state`<br/>GET `/api/v1/handoff/{packageId}/state` | A domain workbench acting for a signed-in user | `execution.state()` | `services/gateway/src/host-execution.ts#routeHostExecutionRequest` | capabilities | none (read) | GET /api/v1/handoff/{packageId}/state | governed execution receipt |
| `execution_pending`<br/>GET `/api/v1/handoff/pending` | An authorized host executor plane | — | `services/gateway/src/host-execution.ts#routeHostExecutionRequest` | capabilities | none (read) | GET /api/v1/handoff/pending | host work queue |
| `execution_claim`<br/>POST `/api/v1/handoff/{packageId}/claim` | An authorized host executor plane | — | `services/gateway/src/host-execution.ts#routeHostExecutionRequest` | capabilities | D1 handoff_packages + handoff_state_log | GET /api/v1/handoff/{packageId}/state | host work queue |
| `execution_outcome`<br/>POST `/api/v1/handoff/outcome` | An authorized host executor plane | — | `services/gateway/src/host-execution.ts#routeHostExecutionRequest` | capabilities | D1 outcome_events + handoff_state_log; canonical commit to Neon Spine | GET /api/v1/handoff/{packageId}/state | governed execution receipt |
| `capability_resolve`<br/>POST `/api/v1/workbench/capabilities/resolve` | A domain workbench acting for a signed-in user | `capability.resolve()` | `services/gateway/src/workbench-capabilities.ts#routeWorkbenchCapabilityRequest` | capabilities | none (read) | POST /api/v1/workbench/capabilities/resolve | workbench capability manifest |
| `capability_prepare`<br/>POST `/api/v1/workbench/capabilities/{capabilityId}/invoke` | A domain workbench acting for a signed-in user | `capability.prepare()` | `services/gateway/src/workbench-capabilities.ts#routeWorkbenchCapabilityRequest` | capabilities | D1 capability_plans | GET /api/v1/workbench/capability-plans | workbench approval queue |
| `capability_approve`<br/>POST `/api/v1/workbench/capability-plans/{planId}/approve` | A domain workbench acting for a signed-in user | `capability.approve()` | `services/gateway/src/workbench-capabilities.ts#routeWorkbenchCapabilityRequest` | capabilities | D1 capability_plans + governance_audit_log | GET /api/v1/workbench/capability-plans | workbench approval queue |
| `capability_cancel`<br/>POST `/api/v1/workbench/capability-plans/{planId}/cancel` | A domain workbench acting for a signed-in user | `capability.cancel()` | `services/gateway/src/workbench-capabilities.ts#routeWorkbenchCapabilityRequest` | capabilities | D1 action_proposals + action_audit | GET /api/v1/workbench/capability-plans | workbench approval queue |
| `capability_plans_pending`<br/>GET `/api/v1/workbench/capability-plans` | A domain workbench acting for a signed-in user | `capability.pending()` | `services/gateway/src/workbench-capabilities.ts#routeWorkbenchCapabilityRequest` | capabilities | none (read) | GET /api/v1/workbench/capability-plans | workbench approval queue |
| `workspace_approval_review`<br/>GET `/api/v1/govern/approvals/{planId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/workspace-approval-review.ts#handleWorkspaceApprovalReview` | capabilities | none (read of Govern execution_plans) | GET /api/v1/govern/approvals/{planId} | read-only saved-plan summary; no decision or execution claim |
| `workbench_connected_ecosystem`<br/>GET `/api/v1/workbench/connected-ecosystem` | A domain workbench acting for a signed-in user | `workbench.connectedEcosystem()` | `services/gateway/src/connected-ecosystem.ts#routeConnectedEcosystemRequest` | capabilities | none (read) | GET /api/v1/workbench/connected-ecosystem | connected ecosystem evidence |

## Intelligence and Twin (`intelligence`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `twin_ask`<br/>POST `/api/v1/cognitive/twin/ask` | A domain workbench acting for a signed-in user | `twin.ask()` | `services/gateway/src/index.ts#fetch (prefix /api/v1/cognitive/twin/* → agent runtime)` | intelligence | none (read) | POST /api/v1/cognitive/twin/ask | Twin answer |
| `twin_plan`<br/>POST `/api/v1/cognitive/twin/assign` | A domain workbench acting for a signed-in user | `twin.plan()` | `services/gateway/src/index.ts#fetch (prefix /api/v1/cognitive/twin/* → agent runtime)` | intelligence | none (read) | POST /api/v1/cognitive/twin/assign | Twin plan |
| `twin_signals`<br/>POST `/api/v1/cognitive/twin/signals` | A domain workbench acting for a signed-in user | `twin.signals()` | `services/gateway/src/index.ts#fetch (prefix /api/v1/cognitive/twin/* → agent runtime)` | intelligence | none (read) | POST /api/v1/cognitive/twin/signals | Twin signals |
| `twin_propose`<br/>POST `/api/v1/twin/propose` | A domain workbench acting for a signed-in user | `twin.propose()` | `services/gateway/src/index.ts#routeTwinProposalRequest` | intelligence | none (read) | POST /api/v1/twin/propose | Twin proposal |
| `twin_handoff`<br/>POST `/api/v1/twin/handoff` | A domain workbench acting for a signed-in user | `twin.handoff()` | `services/gateway/src/index.ts#fetch` | intelligence | Twin stage state | POST /api/v1/twin/handoff | Twin stage |

## Knowledge and Continuity (`knowledge`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `context_fetch`<br/>POST `/api/v1/context:fetch` | A domain workbench acting for a signed-in user | `context.fetch()` | `services/gateway/src/context-fetch.ts#routeContextFetchRequest` | knowledge | context owner assembly receipts and traces | POST /api/v1/context:fetch | bounded active context and return navigation |
| `knowledge_search`<br/>GET `/api/v1/knowledge/search` | A domain workbench acting for a signed-in user | `knowledge.search()` | `services/gateway/src/index.ts#fetch (knowledgeSearchRequest GET-to-POST adapter)` | knowledge | none (read) | GET /api/v1/knowledge/search | knowledge search results |
| `continuity_status`<br/>GET `/api/v1/continuity` | A domain workbench acting for a signed-in user | `continuity.status()` | `services/gateway/src/continuity-status.ts` | knowledge | none (read) | GET /api/v1/continuity | continuity status |
| `spine_network_operation`<br/>POST `/api/v1/spine-network/{operation}` | A domain workbench acting for a signed-in user | `spineNetwork.call()` | `services/gateway/src/index.ts#fetch (spine-network → MCP connector)` | knowledge | none (read) | POST /api/v1/spine-network/{operation} | semantic continuity result |

## MCP Resource Server (`mcp`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `workbench_mcp_pool`<br/>GET `/api/v1/workbench/mcp-pool` | A domain workbench acting for a signed-in user | `mcp.pool()` | `services/gateway/src/index.ts#routeWorkbenchMcpPoolRequest` | mcp | none (read) | GET /api/v1/workbench/mcp-pool | workbench MCP evidence |
| `mcp_operation`<br/>POST `/v1/mcp/{operation}` | A third-party AI assistant over OAuth | — | `services/gateway/src/index.ts#fetch (MCP gate)` | mcp | per tool | POST /v1/mcp/{operation} | MCP tool result |

## Webhook Ingress (`webhooks`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `webhook_ingress`<br/>POST `/webhooks/{provider}` | A connected provider delivering a webhook | — | `services/gateway/src/index.ts#fetch (webhook ingress)` | webhooks | webhook ingress queue | provider delivery log | ingested event |

## Verification status

Implementation, integration, deployment and runtime are tracked separately. A contract can be implemented and locally verified while its remote publication is still unverified.

| Operation | Implementation | Integration | Deployment | Runtime | Evidence |
|---|---|---|---|---|---|
| `session_entry` | verified | unverified | unverified | unverified | Serving handler and SDK fixture tests inspected; live frontend integration and deployment not verified. |
| `workspace_discovery` | verified | unverified | unverified | unverified | Serving handler and SDK fixture tests inspected; live frontend integration and deployment not verified. |
| `projection_profile` | verified | unverified | unverified | unverified | Serving handler and SDK fixture tests inspected; live frontend integration and deployment not verified. |
| `projection_compose` | verified | unverified | unverified | unverified | Serving handler and SDK fixture tests inspected; live frontend integration and deployment not verified. |
| `projection_entity360` | verified | unverified | unverified | unverified | Serving handler and SDK fixture tests inspected; live frontend integration and deployment not verified. |
| `workspace_canvas` | verified | unverified | unverified | unverified | Serving handler and SDK fixture tests inspected; live frontend integration and deployment not verified. |
| `context_fetch` | verified | unverified | unverified | unverified | Serving handler and SDK fixture tests inspected; live frontend integration and deployment not verified. |
| `platform_catalogue` | verified | verified | unverified | unverified | local handler test + local HTTP probe |
| `platform_packages` | verified | verified | unverified | unverified | local handler test + local HTTP probe |
| `platform_services` | verified | verified | unverified | unverified | local handler test + local HTTP probe |
| `platform_endpoints` | verified | verified | unverified | unverified | local handler test + local HTTP probe |
| `platform_openapi` | verified | verified | unverified | unverified | local handler test + local HTTP probe |
| `gateway_health` | verified | unverified | unverified | unverified | route registration only |
| `gateway_readiness` | verified | unverified | unverified | unverified | route registration only; known degraded dependency recorded in the publish-readiness plan |
| `session_me` | verified | unverified | unverified | unverified | handler + unit tests |
| `session_actor` | verified | unverified | unverified | unverified | handler |
| `work_list` | verified | unverified | unverified | unverified | handler |
| `work_create` | verified | unverified | unverified | unverified | handler |
| `twin_ask` | verified | unverified | unverified | unverified | prefix route verified in gateway.test.ts |
| `twin_plan` | verified | unverified | unverified | unverified | prefix route verified in gateway.test.ts |
| `twin_signals` | verified | unverified | unverified | unverified | prefix route verified in gateway.test.ts |
| `twin_propose` | verified | unverified | unverified | unverified | handler |
| `twin_handoff` | verified | unverified | unverified | unverified | handler |
| `execution_prepare` | verified | verified | unverified | unverified | host-execution.test.ts |
| `execution_decide` | verified | verified | unverified | unverified | host-execution.test.ts |
| `execution_state` | verified | verified | unverified | unverified | host-execution.test.ts |
| `execution_pending` | verified | unverified | unverified | unverified | handler |
| `execution_claim` | verified | verified | unverified | unverified | host-execution-claim.test.ts |
| `execution_outcome` | verified | verified | unverified | unverified | host-execution.test.ts |
| `capability_resolve` | verified | unverified | unverified | unverified | handler + SDK test |
| `capability_prepare` | verified | unverified | unverified | unverified | handler + SDK test |
| `capability_approve` | verified | unverified | unverified | unverified | handler + SDK test |
| `capability_cancel` | verified | unverified | unverified | unverified | handler |
| `capability_plans_pending` | verified | unverified | unverified | unverified | handler |
| `workspace_approval_review` | verified | verified | unverified | unverified | workspace-approval-review.test.ts + managed-connection-intents.integration.test.ts (local fixtures) |
| `workbench_connected_ecosystem` | verified | unverified | unverified | unverified | connected-ecosystem.test.ts |
| `workbench_mcp_pool` | verified | unverified | unverified | unverified | handler |
| `connector_catalog` | verified | unverified | unverified | unverified | handler |
| `connector_list` | verified | unverified | unverified | unverified | route rewrite |
| `connector_sync_status` | verified | unverified | unverified | unverified | route rewrite |
| `connector_sync_status_provider` | verified | unverified | unverified | unverified | route rewrite |
| `integration_list` | verified | unverified | unverified | unverified | integrations.test.ts |
| `integration_status` | verified | unverified | unverified | unverified | integrations.test.ts |
| `integration_authorize` | verified | unverified | unverified | unverified | integrations.test.ts (410 refusal) |
| `integration_disconnect` | verified | unverified | unverified | unverified | integrations.test.ts |
| `integration_host_report` | verified | unverified | unverified | unverified | host-estate.test.ts |
| `integration_host_estate` | verified | unverified | unverified | unverified | host-estate.test.ts |
| `integration_mcp_servers_list` | verified | unverified | unverified | unverified | handler |
| `integration_mcp_servers_register` | verified | unverified | unverified | unverified | handler |
| `workspace_projection` | verified | unverified | unverified | unverified | services/workflow route |
| `workspace_entities` | verified | unverified | unverified | unverified | services/workflow route |
| `workspace_connectors` | verified | unverified | unverified | unverified | workspace-spine route |
| `workspace_register_connector` | verified | unverified | unverified | unverified | services/workflow route |
| `knowledge_search` | verified | unverified | unverified | unverified | route rewrite |
| `continuity_status` | verified | unverified | unverified | unverified | continuity-status.test.ts |
| `spine_network_operation` | verified | unverified | unverified | unverified | route rewrite + operation validation |
| `mcp_operation` | verified | unverified | unverified | unverified | MCP gate |
| `webhook_ingress` | verified | unverified | unverified | unverified | signature verification path |
