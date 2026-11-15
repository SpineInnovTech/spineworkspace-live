# Internal operation map

> **Generated** from [`services/gateway/src/platform-contract.json`](../../services/gateway/src/platform-contract.json)
> by `node scripts/generate-platform-docs.mjs`. Do not edit by hand; edit the registry and regenerate.

Contract version: `spineworkspace-platform-contract.v2` · operations: 137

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
| `pipeline_console`<br/>GET `/api/v1/pipeline-console` | A domain workbench acting for a signed-in user | — | `services/gateway/src/pipeline-console.ts#handlePipelineConsoleGateway` | gateway | none (read) | GET /api/v1/pipeline-console | Read workspace normalization observations and intake state. |
| `pipeline_runs`<br/>GET `/api/v1/pipeline-console/runs` | A domain workbench acting for a signed-in user | — | `services/gateway/src/pipeline-console.ts#handlePipelineConsoleGateway` | gateway | none (read) | GET /api/v1/pipeline-console/runs | Read bounded workspace run history. |
| `pipeline_run`<br/>GET `/api/v1/pipeline-console/runs/{runId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/pipeline-console.ts#handlePipelineConsoleGateway` | gateway | none (read) | GET /api/v1/pipeline-console/runs/{runId} | Inspect one exact workspace run. |
| `pipeline_workflow`<br/>GET `/api/v1/pipeline-console/workflow` | A domain workbench acting for a signed-in user | — | `services/gateway/src/pipeline-console.ts#handlePipelineConsoleGateway` | gateway | none (read) | GET /api/v1/pipeline-console/workflow | Read the current workspace intake control. |
| `pipeline_workflow_change`<br/>PUT `/api/v1/pipeline-console/workflow` | A domain workbench acting for a signed-in user | — | `services/gateway/src/pipeline-console.ts#handlePipelineConsoleGateway` | gateway | Durable owner revision and audit event | GET /api/v1/pipeline-console/workflow | Pause or resume new workspace intake. |
| `control_console_tenants`<br/>GET `/api/v1/control-console/tenants` | A domain workbench acting for a signed-in user | — | `services/gateway/src/control-console.ts#handleControlConsoleGateway` | gateway | none (read) | GET /api/v1/control-console/tenants | Read platform operator tenants evidence. |
| `control_console_releases`<br/>GET `/api/v1/control-console/releases` | A domain workbench acting for a signed-in user | — | `services/gateway/src/control-console.ts#handleControlConsoleGateway` | gateway | none (read) | GET /api/v1/control-console/releases | Read platform operator releases evidence. |
| `control_console_incidents`<br/>GET `/api/v1/control-console/incidents` | A domain workbench acting for a signed-in user | — | `services/gateway/src/control-console.ts#handleControlConsoleGateway` | gateway | none (read) | GET /api/v1/control-console/incidents | Read platform operator incidents evidence. |
| `control_console_access`<br/>GET `/api/v1/control-console/access` | A domain workbench acting for a signed-in user | — | `services/gateway/src/control-console.ts#handleControlConsoleGateway` | gateway | none (read) | GET /api/v1/control-console/access | Read platform operator access evidence. |
| `control_tenant_rename`<br/>POST `/api/v1/control-console/tenants` | A domain workbench acting for a signed-in user | — | `services/gateway/src/control-console.ts#handleControlConsoleGateway` | gateway | Durable owner revision and audit event | GET /api/v1/control-console/tenants | Change a tenant display name. |
| `control_incident_change`<br/>POST `/api/v1/control-console/incidents` | A domain workbench acting for a signed-in user | — | `services/gateway/src/control-console.ts#handleControlConsoleGateway` | gateway | Durable owner revision and audit event | GET /api/v1/control-console/incidents | Record or transition an operator incident. |
| `control_release_review`<br/>POST `/api/v1/control-console/releases` | A domain workbench acting for a signed-in user | — | `services/gateway/src/control-console.ts#handleControlConsoleGateway` | gateway | Durable owner revision and audit event | GET /api/v1/control-console/releases | Record an exact-release operator review. |
| `developer_console`<br/>GET `/api/v1/developers` | A domain workbench acting for a signed-in user | — | `services/gateway/src/developer-console.ts#handleDeveloperConsole` | gateway | none (read) | GET /api/v1/developers | Read Console API checks, bounded usage and receiver delivery evidence. |
| `developer_check`<br/>POST `/api/v1/developers/checks` | A domain workbench acting for a signed-in user | — | `services/gateway/src/developer-console.ts#handleDeveloperConsole` | gateway | Scoped durable owner ledger | GET /api/v1/developers | Run one approved read operation with the current identity. |
| `developer_webhook_create`<br/>POST `/api/v1/developers/webhooks` | A domain workbench acting for a signed-in user | — | `services/gateway/src/developer-console.ts#handleDeveloperConsole` | gateway | Scoped durable owner ledger | GET /api/v1/developers | Register a paused event receiver. |
| `developer_webhook_change`<br/>PATCH `/api/v1/developers/webhooks/{endpointId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/developer-console.ts#handleDeveloperConsole` | gateway | Scoped durable owner ledger | GET /api/v1/developers | Activate, pause or revoke a receiver at an exact revision. |
| `developer_delivery_retry`<br/>POST `/api/v1/developers/deliveries/{deliveryId}/retry` | A domain workbench acting for a signed-in user | — | `services/gateway/src/developer-console.ts#handleDeveloperConsole` | gateway | Scoped durable owner ledger | GET /api/v1/developers | Retry the same queued or retryable delivery. |
| `configuration_versions`<br/>GET `/api/v1/configuration-lifecycle/versions` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | none (read) | /api/v1/configuration-lifecycle/versions | List saved workspace configuration versions. |
| `configuration_active`<br/>GET `/api/v1/configuration-lifecycle/active` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | none (read) | /api/v1/configuration-lifecycle/active | Read the active saved workspace configuration. |
| `configuration_draft`<br/>POST `/api/v1/configuration-lifecycle/drafts` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | Scoped owner ledger | /api/v1/configuration-lifecycle/drafts | Save a workspace name draft without applying it. |
| `configuration_version`<br/>GET `/api/v1/configuration-lifecycle/versions/{versionId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | none (read) | /api/v1/configuration-lifecycle/versions/{versionId} | Read one exact configuration version. |
| `configuration_validate`<br/>POST `/api/v1/configuration-lifecycle/versions/{versionId}/validate` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | Scoped owner ledger | /api/v1/configuration-lifecycle/versions/{versionId}/validate | Validate an immutable workspace configuration draft. |
| `configuration_impact`<br/>GET `/api/v1/configuration-lifecycle/versions/{versionId}/impact` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | none (read) | /api/v1/configuration-lifecycle/versions/{versionId}/impact | Review the exact configuration and current workspace baseline. |
| `configuration_apply`<br/>POST `/api/v1/configuration-lifecycle/versions/{versionId}/apply` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | Scoped owner ledger | /api/v1/configuration-lifecycle/versions/{versionId}/apply | Apply the reviewed workspace name and record its audit atomically. |
| `configuration_rollback`<br/>POST `/api/v1/configuration-lifecycle/versions/{versionId}/rollback` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | Scoped owner ledger | /api/v1/configuration-lifecycle/versions/{versionId}/rollback | Create a new draft from a previously applied version. |
| `configuration_observe`<br/>POST `/api/v1/configuration-lifecycle/observe` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | Scoped owner ledger | /api/v1/configuration-lifecycle/observe | Independently read the applied workspace metadata and record its observation. |
| `configuration_audit`<br/>GET `/api/v1/configuration-lifecycle/audit` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | none (read) | /api/v1/configuration-lifecycle/audit | Read the workspace configuration audit. |
| `configuration_version_audit`<br/>GET `/api/v1/configuration-lifecycle/versions/{versionId}/audit` | A domain workbench acting for a signed-in user | — | `services/gateway/src/configuration-lifecycle.ts#handleConfigurationLifecycleGateway` | tenants | none (read) | /api/v1/configuration-lifecycle/versions/{versionId}/audit | Read immutable events for one configuration version. |
| `continuity_console_read`<br/>GET `/api/v1/continuity-console` | A domain workbench acting for a signed-in user | — | `services/gateway/src/continuity-console.ts#handleContinuityConsoleGateway` | pipeline | Durable scoped owner ledger | /api/v1/continuity-console | Read the current actor’s Work continuity in the selected workspace. |
| `operator_reconciliation_read`<br/>GET `/api/v1/control-reconciliation` | A domain workbench acting for a signed-in user | — | `services/gateway/src/operator-reconciliation.ts#handleOperatorReconciliationGateway` | pipeline | Durable scoped owner ledger | /api/v1/control-reconciliation | Inspect bounded operational failures under an explicit platform operator grant. |
| `mcp_inventory_read`<br/>GET `/api/v1/mcp-inventory` | A domain workbench acting for a signed-in user | — | `services/gateway/src/mcp-inventory.ts#handleMcpInventory` | gateway | Durable scoped owner ledger | /api/v1/mcp-inventory | Read reviewed workspace MCP tool inventory and its current evidence state. |
| `mcp_inventory_discover`<br/>POST `/api/v1/mcp-inventory/{serverId}/discover` | A domain workbench acting for a signed-in user | — | `services/gateway/src/mcp-inventory.ts#handleMcpInventory` | gateway | Durable scoped owner ledger | /api/v1/mcp-inventory | Queue bounded initialize/tools-list discovery of an operator-approved HTTPS endpoint. Never calls tools/call. Acceptance is durable queue acknowledgement; poll inventory for discovery outcome. |
| `mcp_inventory_activate`<br/>POST `/api/v1/mcp-inventory/{serverId}/activate` | A domain workbench acting for a signed-in user | — | `services/gateway/src/mcp-inventory.ts#handleMcpInventory` | gateway | Durable scoped owner ledger | /api/v1/mcp-inventory | Record review of the exact discovered snapshot hash and revision. This activates inventory only; dynamic endpoint execution remains unavailable. |
| `mcp_inventory_pause`<br/>POST `/api/v1/mcp-inventory/{serverId}/pause` | A domain workbench acting for a signed-in user | — | `services/gateway/src/mcp-inventory.ts#handleMcpInventory` | gateway | Durable scoped owner ledger | /api/v1/mcp-inventory | Pause reviewed inventory at the exact current revision. |
| `mcp_inventory_revoke`<br/>POST `/api/v1/mcp-inventory/{serverId}/revoke` | A domain workbench acting for a signed-in user | — | `services/gateway/src/mcp-inventory.ts#handleMcpInventory` | gateway | Durable scoped owner ledger | /api/v1/mcp-inventory | Revoke this workspace inventory record at the exact revision; this does not revoke external provider credentials. |
| `personal_activation_list`<br/>GET `/api/v1/activation/personal/hubspot` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-activation.ts#handlePersonalActivation` | pipeline | Scoped intake ledger and canonical event receipt | /api/v1/activation/personal/hubspot/{activationId} | List the current actor’s personal company intakes. |
| `personal_activation_create`<br/>POST `/api/v1/activation/personal/hubspot` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-activation.ts#handlePersonalActivation` | pipeline | Scoped intake ledger and canonical event receipt | /api/v1/activation/personal/hubspot/{activationId} | Create or reuse a company intake for the exact personal grant and existing Work. |
| `personal_activation_read`<br/>GET `/api/v1/activation/personal/hubspot/{activationId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-activation.ts#handlePersonalActivation` | pipeline | Scoped intake ledger and canonical event receipt | /api/v1/activation/personal/hubspot/{activationId} | Independently read the exact canonical event and projection receipt. |
| `personal_activation_intake`<br/>POST `/api/v1/activation/personal/hubspot/{activationId}/intake` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-activation.ts#handlePersonalActivation` | pipeline | Scoped intake ledger and canonical event receipt | /api/v1/activation/personal/hubspot/{activationId} | Queue or retry the retained original scoped company envelope. |
| `access_grants_list`<br/>GET `/api/v1/access/grants` | A domain workbench acting for a signed-in user | — | `services/gateway/src/access-grants.ts#handleAccessGrantsGateway` | tenants | Retained invitation or continuity consent owner | /api/v1/access/grants/{grantId} | Review your retained continuity consent. |
| `access_grants_read`<br/>GET `/api/v1/access/grants/{grantId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/access-grants.ts#handleAccessGrantsGateway` | tenants | Retained invitation or continuity consent owner | /api/v1/access/grants/{grantId} | Independently read an exact consent record. |
| `access_grants_revoke`<br/>POST `/api/v1/access/grants/{grantId}/revoke` | A domain workbench acting for a signed-in user | — | `services/gateway/src/access-grants.ts#handleAccessGrantsGateway` | tenants | Retained invitation or continuity consent owner | /api/v1/access/grants/{grantId} | Revoke your current continuity consent with a durable audit. |
| `invitation_preview`<br/>POST `/api/v1/invitations/preview` | A domain workbench acting for a signed-in user | — | `services/gateway/src/invitation-entry.ts#handleInvitationEntry` | tenants | Retained invitation or continuity consent owner | /api/v1/invitations/preview | Review an invitation for your verified email. |
| `invitation_accept`<br/>POST `/api/v1/invitations/accept` | A domain workbench acting for a signed-in user | — | `services/gateway/src/invitation-entry.ts#handleInvitationEntry` | tenants | Retained invitation or continuity consent owner | /api/v1/invitations/preview | Explicitly accept an invitation and read retained membership. |
| `personal_company_grant_status`<br/>GET `/api/v1/managed-connection-intents/hubspot/company-grants/{grantId}/status` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-hubspot-company.ts#routePersonalHubSpotCompany` | gateway | Personal company grant owner | /api/v1/managed-connection-intents/hubspot/company-grants/{grantId}/status | Independently read personal company access or persisted revocation. |
| `api_keys_list`<br/>GET `/api/v1/keys` | A domain workbench acting for a signed-in user | — | `services/gateway/src/api-keys.ts#handleApiKeysGateway` | tenants | Retained scoped API-key records and immutable audit | /api/v1/keys/{keyId} | List durable scoped machine keys. |
| `api_keys_read`<br/>GET `/api/v1/keys/{keyId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/api-keys.ts#handleApiKeysGateway` | tenants | Retained scoped API-key records and immutable audit | /api/v1/keys/{keyId} | Independently read a scoped key and its audit. |
| `api_keys_issue`<br/>POST `/api/v1/keys` | A domain workbench acting for a signed-in user | — | `services/gateway/src/api-keys.ts#handleApiKeysGateway` | tenants | Retained scoped API-key records and immutable audit | /api/v1/keys/{keyId} | Issue an expiring read key with a one-time credential. |
| `api_keys_revoke`<br/>DELETE `/api/v1/keys/{keyId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/api-keys.ts#handleApiKeysGateway` | tenants | Retained scoped API-key records and immutable audit | /api/v1/keys/{keyId} | Revoke the exact reviewed key revision. |
| `api_key_workspace_read`<br/>GET `/api/v1/key-access/workspace` | A domain workbench acting for a signed-in user | — | `services/gateway/src/api-keys.ts#handleApiKeyAccessGateway` | tenants | Retained scoped API-key records and immutable audit | /api/v1/key-access/workspace | Read retained workspace metadata using a scoped machine key. |
| `api_key_activation_read`<br/>GET `/api/v1/key-access/activation` | A domain workbench acting for a signed-in user | — | `services/gateway/src/api-keys.ts#handleApiKeyAccessGateway` | tenants | Retained scoped API-key records and immutable audit | /api/v1/key-access/activation | Read the retained activation revision using a scoped machine key. |
| `domain_roles_self`<br/>GET `/api/v1/access/domain-roles` | A domain workbench acting for a signed-in user | — | `services/gateway/src/domain-roles.ts#handleDomainRolesGateway` | tenants | Current membership metadata with exact revision and membership audit | /api/v1/access/domain-roles/{memberId} | Read your current effective domain roles. |
| `domain_roles_member`<br/>GET `/api/v1/access/domain-roles/{memberId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/domain-roles.ts#handleDomainRolesGateway` | tenants | Current membership metadata with exact revision and membership audit | /api/v1/access/domain-roles/{memberId} | Review an exact member domain-role revision. |
| `domain_roles_update`<br/>PUT `/api/v1/access/domain-roles/{memberId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/domain-roles.ts#handleDomainRolesGateway` | tenants | Current membership metadata with exact revision and membership audit | /api/v1/access/domain-roles/{memberId} | Commit a domain decision against the reviewed membership revision. |
| `control_registries_read`<br/>GET `/api/v1/control-registries` | An operator or uptime monitor | — | `services/gateway/src/registry-console.ts#handleRegistryConsoleGateway` | tenants | Immutable operator review audit; source definitions stay with their existing owners | /api/v1/control-registries/reviews/{requestKey} | Inspect authoritative registry sources and consistency. |
| `control_registries_review`<br/>POST `/api/v1/control-registries` | An operator or uptime monitor | — | `services/gateway/src/registry-console.ts#handleRegistryConsoleGateway` | tenants | Immutable operator review audit; source definitions stay with their existing owners | /api/v1/control-registries/reviews/{requestKey} | Record a review of the exact current registry snapshot. |
| `control_registries_review_read`<br/>GET `/api/v1/control-registries/reviews/{requestKey}` | An operator or uptime monitor | — | `services/gateway/src/registry-console.ts#handleRegistryConsoleGateway` | tenants | Immutable operator review audit; source definitions stay with their existing owners | /api/v1/control-registries/reviews/{requestKey} | Independently read the retained registry review. |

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
| `context_graph`<br/>GET `/api/v1/context-graph` | A domain workbench acting for a signed-in user | — | `services/gateway/src/context-graph.ts#handleContextGraphGateway` | spine | none (read) | GET /api/v1/context-graph | Read the current workspace canonical entity graph. |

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
| `workspace_approval_workflow`<br/>GET `/api/v1/govern/approvals/{planId}/workflow` | A domain workbench acting for a signed-in user | — | `services/gateway/src/workspace-approval-workflow.ts#handleWorkspaceApprovalWorkflow` | capabilities | none (read) | GET /api/v1/govern/approvals/{planId}/outcome | Exact-plan human decision and independently observed execution outcome |
| `workspace_approval_decide`<br/>POST `/api/v1/govern/approvals/{planId}/decide` | A domain workbench acting for a signed-in user | — | `services/gateway/src/workspace-approval-workflow.ts#handleWorkspaceApprovalWorkflow` | capabilities | Govern human decision, dispatch claim and reconciliation ledger | GET /api/v1/govern/approvals/{planId}/outcome | Exact-plan human decision and independently observed execution outcome |
| `workspace_approval_outcome`<br/>GET `/api/v1/govern/approvals/{planId}/outcome` | A domain workbench acting for a signed-in user | — | `services/gateway/src/workspace-approval-workflow.ts#handleWorkspaceApprovalWorkflow` | capabilities | none (read) | GET /api/v1/govern/approvals/{planId}/outcome | Exact-plan human decision and independently observed execution outcome |
| `workspace_approval_resume`<br/>GET `/api/v1/govern/approvals/{planId}/resume` | A domain workbench acting for a signed-in user | — | `services/gateway/src/workspace-approval-workflow.ts#handleWorkspaceApprovalWorkflow` | capabilities | none (read) | GET /api/v1/govern/approvals/{planId}/resume | Same owned Work context and exact persisted continuity |
| `workbench_connected_ecosystem`<br/>GET `/api/v1/workbench/connected-ecosystem` | A domain workbench acting for a signed-in user | `workbench.connectedEcosystem()` | `services/gateway/src/connected-ecosystem.ts#routeConnectedEcosystemRequest` | capabilities | none (read) | GET /api/v1/workbench/connected-ecosystem | connected ecosystem evidence |
| `governance_console_activity`<br/>GET `/api/v1/governance-console/activity` | A domain workbench acting for a signed-in user | — | `services/gateway/src/governance-console.ts#handleGovernanceConsoleGateway` | capabilities | none (read) | GET /api/v1/governance-console/activity | Read activity evidence from Govern. |
| `governance_console_executions`<br/>GET `/api/v1/governance-console/executions` | A domain workbench acting for a signed-in user | — | `services/gateway/src/governance-console.ts#handleGovernanceConsoleGateway` | capabilities | none (read) | GET /api/v1/governance-console/executions | Read executions evidence from Govern. |
| `governance_console_audit`<br/>GET `/api/v1/governance-console/audit` | A domain workbench acting for a signed-in user | — | `services/gateway/src/governance-console.ts#handleGovernanceConsoleGateway` | capabilities | none (read) | GET /api/v1/governance-console/audit | Read audit evidence from Govern. |
| `governance_console_traces`<br/>GET `/api/v1/governance-console/traces` | A domain workbench acting for a signed-in user | — | `services/gateway/src/governance-console.ts#handleGovernanceConsoleGateway` | capabilities | none (read) | GET /api/v1/governance-console/traces | Read traces evidence from Govern. |
| `governance_console_observability`<br/>GET `/api/v1/governance-console/observability` | A domain workbench acting for a signed-in user | — | `services/gateway/src/governance-console.ts#handleGovernanceConsoleGateway` | capabilities | none (read) | GET /api/v1/governance-console/observability | Read observability evidence from Govern. |
| `governance_console_policies`<br/>GET `/api/v1/governance-console/policies` | A domain workbench acting for a signed-in user | — | `services/gateway/src/governance-console.ts#handleGovernanceConsoleGateway` | capabilities | none (read) | GET /api/v1/governance-console/policies | Read policies evidence from Govern. |
| `governance_policy_change`<br/>PUT `/api/v1/governance-console/policies` | A domain workbench acting for a signed-in user | — | `services/gateway/src/governance-console.ts#handleGovernanceConsoleGateway` | capabilities | Durable owner revision and audit event | GET /api/v1/governance-console/policies | Save a revisioned tenant governance policy. |

## Intelligence and Twin (`intelligence`)

| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |
|---|---|---|---|---|---|---|---|
| `twin_ask`<br/>POST `/api/v1/cognitive/twin/ask` | A domain workbench acting for a signed-in user | `twin.ask()` | `services/gateway/src/intelligence-console.ts#handleWorkspaceTwinOperation` | intelligence | none (read) | /api/v1/cognitive/twin/ask | Twin answer |
| `twin_plan`<br/>POST `/api/v1/cognitive/twin/assign` | A domain workbench acting for a signed-in user | `twin.plan()` | `services/gateway/src/intelligence-console.ts#handleWorkspaceTwinOperation` | intelligence | Intelligence workspace proposal ledger | /api/v1/cognitive/twin/plans/{planId} | Twin plan |
| `twin_signals`<br/>POST `/api/v1/cognitive/twin/signals` | A domain workbench acting for a signed-in user | `twin.signals()` | `services/gateway/src/intelligence-console.ts#handleWorkspaceTwinOperation` | intelligence | none (read) | /api/v1/cognitive/twin/signals | Twin signals |
| `twin_propose`<br/>POST `/api/v1/twin/propose` | A domain workbench acting for a signed-in user | `twin.propose()` | `services/gateway/src/index.ts#routeTwinProposalRequest` | intelligence | none (read) | POST /api/v1/twin/propose | Twin proposal |
| `twin_handoff`<br/>POST `/api/v1/twin/handoff` | A domain workbench acting for a signed-in user | `twin.handoff()` | `services/gateway/src/index.ts#fetch` | intelligence | Twin stage state | POST /api/v1/twin/handoff | Twin stage |
| `intelligence_console`<br/>GET `/api/v1/intelligence-console` | A domain workbench acting for a signed-in user | — | `services/gateway/src/intelligence-console.ts#handleIntelligenceConsoleGateway` | intelligence | none (read) | GET /api/v1/intelligence-console | Read workspace routing, memory, contributors and preflight evidence. |
| `intelligence_policy_change`<br/>PUT `/api/v1/intelligence-console/policy` | A domain workbench acting for a signed-in user | — | `services/gateway/src/intelligence-console.ts#handleIntelligenceConsoleGateway` | intelligence | Scoped durable owner ledger | GET /api/v1/intelligence-console | Save workspace intelligence settings. |
| `intelligence_preflight`<br/>POST `/api/v1/intelligence-console/previews` | A domain workbench acting for a signed-in user | — | `services/gateway/src/intelligence-console.ts#handleIntelligenceConsoleGateway` | intelligence | Scoped durable owner ledger | GET /api/v1/intelligence-console | Record a no-inference prompt and routing preflight. |
| `twin_plan_read`<br/>GET `/api/v1/cognitive/twin/plans/{planId}` | A domain workbench acting for a signed-in user | `twin.getPlan()` | `services/gateway/src/intelligence-console.ts#handleWorkspaceTwinOperation` | intelligence | none (read) | /api/v1/cognitive/twin/plans/{planId} | Read the current actor's durable workspace reasoning proposal. |
| `twin_workspace_chat`<br/>POST `/api/v1/cognitive/twin/chat` | A domain workbench acting for a signed-in user | — | `services/gateway/src/intelligence-console.ts#handleWorkspaceTwinChat` | intelligence | Scoped owner ledger | /api/v1/cognitive/twin/chat | Stream a workspace-scoped Twin answer from an admitted model route. |
| `personal_context_select`<br/>POST `/api/v1/personal-continuity/context` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-continuity.ts#handlePersonalContinuityGateway` | mcp-connector | existing active context owner | GET /api/v1/personal-continuity; selection also independently reads current context before acknowledgement | Personal Twin continuity |
| `personal_memory_list`<br/>GET `/api/v1/personal-continuity` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-continuity.ts#handlePersonalContinuityGateway` | pipeline | none (read) | /api/v1/personal-continuity/{recordId} | Personal Twin continuity |
| `personal_memory_save`<br/>POST `/api/v1/personal-continuity` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-continuity.ts#handlePersonalContinuityGateway` | pipeline | Pipeline Personal records and immutable command receipts | /api/v1/personal-continuity/{recordId} | Personal Twin continuity |
| `personal_memory_read`<br/>GET `/api/v1/personal-continuity/{recordId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-continuity.ts#handlePersonalContinuityGateway` | pipeline | none (read) | /api/v1/personal-continuity/{recordId} | Personal Twin continuity |
| `personal_memory_forget`<br/>DELETE `/api/v1/personal-continuity/{recordId}` | A domain workbench acting for a signed-in user | — | `services/gateway/src/personal-continuity.ts#handlePersonalContinuityGateway` | pipeline | Pipeline Personal records and immutable command receipts | /api/v1/personal-continuity/{recordId} | Personal Twin continuity |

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
| `twin_ask` | verified | unverified | unverified | unverified | Scoped owner and SDK fixtures; no live inference or deployed acceptance. |
| `twin_plan` | verified | unverified | unverified | unverified | Scoped owner and SDK fixtures; no live inference or deployed acceptance. |
| `twin_signals` | verified | unverified | unverified | unverified | Scoped owner and SDK fixtures; no live inference or deployed acceptance. |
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
| `workspace_approval_workflow` | verified | verified | unverified | unverified | workspace-approval-workflow.test.ts + approval-workflow-browser-proof.json (local fixtures) |
| `workspace_approval_decide` | verified | verified | unverified | unverified | workspace-approval-workflow.test.ts + approval-workflow-browser-proof.json (local fixtures) |
| `workspace_approval_outcome` | verified | verified | unverified | unverified | workspace-approval-workflow.test.ts + approval-workflow-browser-proof.json (local fixtures) |
| `workspace_approval_resume` | verified | verified | unverified | unverified | approval-work-resumption.test.ts + continuity-resume.test.ts (local fixtures) |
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
| `pipeline_console` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `pipeline_runs` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `pipeline_run` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `pipeline_workflow` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `pipeline_workflow_change` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `governance_console_activity` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `governance_console_executions` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `governance_console_audit` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `governance_console_traces` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `governance_console_observability` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `governance_console_policies` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `governance_policy_change` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `context_graph` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `control_console_tenants` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `control_console_releases` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `control_console_incidents` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `control_console_access` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `control_tenant_rename` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `control_incident_change` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `control_release_review` | verified | unverified | unverified | unverified | Owner and boundary fixture tests only. No live provider, publication or frontend rollout claimed. |
| `intelligence_console` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `intelligence_policy_change` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `intelligence_preflight` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `developer_console` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `developer_check` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `developer_webhook_create` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `developer_webhook_change` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `developer_delivery_retry` | verified | unverified | unverified | unverified | Local owner/boundary fixture tests only; no live model, provider, deployment or frontend publication. |
| `configuration_versions` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_active` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_draft` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_version` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_validate` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_impact` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_apply` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_rollback` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_observe` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_audit` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `configuration_version_audit` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `twin_plan_read` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `twin_workspace_chat` | verified | unverified | unverified | unverified | Local handler, SQLite and browser fixtures only; no live provider or production acceptance. |
| `continuity_console_read` | verified | unverified | unverified | unverified | Local handler and SQLite/PostgreSQL fixtures only; no live provider, frontend handoff or production acceptance. |
| `operator_reconciliation_read` | verified | unverified | unverified | unverified | Local handler and SQLite/PostgreSQL fixtures only; no live provider, frontend handoff or production acceptance. |
| `mcp_inventory_read` | verified | unverified | unverified | unverified | Local handler and SQLite/PostgreSQL fixtures only; no live provider, frontend handoff or production acceptance. |
| `mcp_inventory_discover` | verified | unverified | unverified | unverified | Local handler and SQLite/PostgreSQL fixtures only; no live provider, frontend handoff or production acceptance. |
| `mcp_inventory_activate` | verified | unverified | unverified | unverified | Local handler and SQLite/PostgreSQL fixtures only; no live provider, frontend handoff or production acceptance. |
| `mcp_inventory_pause` | verified | unverified | unverified | unverified | Local handler and SQLite/PostgreSQL fixtures only; no live provider, frontend handoff or production acceptance. |
| `mcp_inventory_revoke` | verified | unverified | unverified | unverified | Local handler and SQLite/PostgreSQL fixtures only; no live provider, frontend handoff or production acceptance. |
| `personal_activation_list` | verified | unverified | unverified | unverified | Real SQLite/PostgreSQL owner proof with fixture provider data. No live connection or production acceptance. |
| `personal_activation_create` | verified | unverified | unverified | unverified | Real SQLite/PostgreSQL owner proof with fixture provider data. No live connection or production acceptance. |
| `personal_activation_read` | verified | unverified | unverified | unverified | Real SQLite/PostgreSQL owner proof with fixture provider data. No live connection or production acceptance. |
| `personal_activation_intake` | verified | unverified | unverified | unverified | Real SQLite/PostgreSQL owner proof with fixture provider data. No live connection or production acceptance. |
| `access_grants_list` | verified | unverified | unverified | unverified | Local signed-issuer, SQLite owner, mounted Gateway, BFF and component tests. See docs/evidence/2026-11-11/ui-auth-readiness.md. No hosted identity/provider or production acceptance. |
| `access_grants_read` | verified | unverified | unverified | unverified | Local signed-issuer, SQLite owner, mounted Gateway, BFF and component tests. See docs/evidence/2026-11-11/ui-auth-readiness.md. No hosted identity/provider or production acceptance. |
| `access_grants_revoke` | verified | unverified | unverified | unverified | Local signed-issuer, SQLite owner, mounted Gateway, BFF and component tests. See docs/evidence/2026-11-11/ui-auth-readiness.md. No hosted identity/provider or production acceptance. |
| `invitation_preview` | verified | unverified | unverified | unverified | Local signed-issuer, SQLite owner, mounted Gateway, BFF and component tests. See docs/evidence/2026-11-11/ui-auth-readiness.md. No hosted identity/provider or production acceptance. |
| `invitation_accept` | verified | unverified | unverified | unverified | Local signed-issuer, SQLite owner, mounted Gateway, BFF and component tests. See docs/evidence/2026-11-11/ui-auth-readiness.md. No hosted identity/provider or production acceptance. |
| `personal_company_grant_status` | verified | unverified | unverified | unverified | Local signed-issuer, SQLite owner, mounted Gateway, BFF and component tests. See docs/evidence/2026-11-11/ui-auth-readiness.md. No hosted identity/provider or production acceptance. |
| `api_keys_list` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `api_keys_read` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `api_keys_issue` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `api_keys_revoke` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `api_key_workspace_read` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `api_key_activation_read` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `domain_roles_self` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `domain_roles_member` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `domain_roles_update` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `control_registries_read` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `control_registries_review` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `control_registries_review_read` | verified | unverified | unverified | unverified | Local owner and adapter fixtures; hosted acceptance not established. |
| `personal_context_select` | verified | unverified | unverified | unverified | Local owner fixtures; hosted acceptance is held. |
| `personal_memory_list` | verified | unverified | unverified | unverified | Local owner fixtures; hosted acceptance is held. |
| `personal_memory_save` | verified | unverified | unverified | unverified | Local owner fixtures; hosted acceptance is held. |
| `personal_memory_read` | verified | unverified | unverified | unverified | Local owner fixtures; hosted acceptance is held. |
| `personal_memory_forget` | verified | unverified | unverified | unverified | Local owner fixtures; hosted acceptance is held. |
