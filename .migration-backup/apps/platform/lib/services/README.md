# Platform Service Client Library

Complete typed client library for all SpineWorkspace backend services.

## Overview

The Platform Service Client Library provides type-safe access to all 31 backend services running on Cloudflare Workers. Every service routes through the **Gateway** (`/api/v1/*`) which handles:

- Authentication & tenant binding
- Authorization checks
- Zero-trust enforcement
- Request routing

### Golden Loop

```
Action → UI → API → Service → Storage → Event → Cache → Render
 ↑__________________________________________________________________↓
```

## Architecture

### Services Organized by Domain

| Domain             | Services                                           | Client                         | Routes                                 |
| ------------------ | -------------------------------------------------- | ------------------------------ | -------------------------------------- |
| **Auth & Tenants** | gateway, tenants, admin                            | `tenantsClient`, `adminClient` | `/api/v1/tenants/*`, `/api/v1/admin/*` |
| **Connectors**     | integration-management-mcp, connector-sync, loader | `connectorsClient`             | `/api/v1/connectors/*`                 |
| **MCP**            | mcp-pool, provider-management-mcp                  | `mcpClient`                    | `/api/v1/mcp/*`                        |
| **Capabilities**   | intelligence, iw-agent-runtime, twin-orchestrator  | `capabilitiesClient`           | `/api/v1/capabilities/*`               |
| **Knowledge**      | knowledge                                          | `knowledgeClient`              | `/api/v1/knowledge/*`                  |
| **Memory**         | continuity, iw-agent-runtime                       | `memoryClient`                 | `/api/v1/memory/*`                     |
| **Governance**     | admin, twin-orchestrator                           | `governanceClient`             | `/api/v1/governance/*`                 |
| **Observability**  | observability, audit, telemetry, signals           | `observabilityClient`          | `/api/v1/observability/*`              |
| **Spine**          | spine                                              | `spineClient`                  | `/api/v1/spine/*`                      |
| **Agents**         | agent-registry, iw-agent-runtime                   | `agentsClient`                 | `/api/v1/agents/*`                     |

### Core Types

All service clients inherit from `ServiceClient` base class:

```typescript
export class ServiceClient {
  protected baseUrl = "/api/v1";

  protected async request<T>(path, init?): Promise<T>;
  protected async get<T>(path): Promise<T>;
  protected async post<T>(path, body?): Promise<T>;
  protected async put<T>(path, body?): Promise<T>;
  protected async patch<T>(path, body?): Promise<T>;
  protected async delete<T>(path): Promise<T>;
}
```

## Usage

### Basic Import & Usage

```typescript
'use client'

import {
  tenantsClient,
  connectorsClient,
  spineClient,
  agentsClient,
} from '@/lib/services'

export default function MyComponent() {
  return (
    <button onClick={async () => {
      const tenant = await tenantsClient.getTenant('tenant-123')
      console.log(tenant.name)
    }}>
      Load Tenant
    </button>
  )
}
```

### With SWR (Recommended)

```typescript
'use client'

import { useEffect, useState } from 'react'
import useSWR from 'swr'
import { tenantsClient } from '@/lib/services'

const fetcher = async (tenantId: string) => {
  return tenantsClient.getTenant(tenantId)
}

export function TenantInfo({ tenantId }: { tenantId: string }) {
  const { data, error, isLoading } = useSWR(
    [`tenant`, tenantId],
    () => fetcher(tenantId),
  )

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return <div>{data?.name}</div>
}
```

### Error Handling

```typescript
import { ServiceErrorClass } from "@/lib/services/types";

try {
  const tenant = await tenantsClient.getTenant("tenant-id");
} catch (err) {
  if (err instanceof ServiceErrorClass) {
    console.error(`Error (${err.code}):`, err.message);
    console.error(`Status: ${err.status}`);
    console.error(`Details:`, err.details);
  }
}
```

## Client Reference

### GatewayClient

Routes: `/api/v1/gateway/*`

```typescript
import { gatewayClient } from "@/lib/services";

await gatewayClient.getHealth(); // System health status
await gatewayClient.getRateLimitInfo(); // Rate limit usage
await gatewayClient.getConfig(); // Gateway configuration
await gatewayClient.ping(); // Test connectivity
```

### TenantsClient

Routes: `/api/v1/tenants/*`

```typescript
import { tenantsClient } from "@/lib/services";

// List, create, update, delete tenants
await tenantsClient.listTenants();
await tenantsClient.createTenant({ name, slug, tier });
await tenantsClient.getTenant(id);
await tenantsClient.updateTenant(id, changes);
await tenantsClient.deleteTenant(id);

// Runtime management
await tenantsClient.getTenantRuntime(id);
await tenantsClient.provisionRuntime(id, region);
await tenantsClient.pauseRuntime(id);
await tenantsClient.resumeRuntime(id);

// Telemetry
await tenantsClient.getTenantStats(id);
await tenantsClient.getDeploymentManifest(id);
```

### AdminClient

Routes: `/api/v1/admin/*`

```typescript
import { adminClient } from '@/lib/services'

// User management
await adminClient.listUsers()
await adminClient.getUser(id)
await adminClient.createUser({ email, name, role })
await adminClient.updateUser(id, changes)
await adminClient.suspendUser(id, reason)

// Role & permissions
await adminClient.listRoles()
await adminClient.assignRole(userId, roleId, tenantId?)
await adminClient.revokeRole(userId, roleId)

// Audit & approvals
await adminClient.getAuditEvents(page, limit, filters)
await adminClient.listApprovals(status)
await adminClient.approveRequest(id, reason?)
await adminClient.rejectRequest(id, reason)
```

### ConnectorsClient

Routes: `/api/v1/connectors/*`

```typescript
import { connectorsClient } from '@/lib/services'

// Catalog
await connectorsClient.getCatalog()  // All available connectors
await connectorsClient.getCatalogItem(id)
await connectorsClient.getCapabilities(id)

// Connections
await connectorsClient.listConnections(tenantId)
await connectorsClient.createConnection({ tenantId, connectorId, authType })
await connectorsClient.revokeConnection(id)
await connectorsClient.testConnection(id)

// Sync
await connectorsClient.triggerSync(connectionId, entityTypes?)
await connectorsClient.getSyncHistory(connectionId)
await connectorsClient.triggerHydration(connectionId, entityTypes)
```

### MCPClient

Routes: `/api/v1/mcp/*`

```typescript
import { mcpClient } from "@/lib/services";

// Servers & tools
await mcpClient.listServers();
await mcpClient.registerServer({ name, uri, version });
await mcpClient.discoverTools({ category, serverId, tags });

// Bindings & grants
await mcpClient.createBinding({ tenantId, serverId, toolIds });
await mcpClient.grantCapability({ tenantId, capabilityId, roleIds });

// Execution
await mcpClient.invokeTool({ toolId, tenantId, params });
await mcpClient.getInvocationHistory(tenantId, page, limit);
```

### CapabilitiesClient

Routes: `/api/v1/capabilities/*`

```typescript
import { capabilitiesClient } from "@/lib/services";

// Agent sessions
await capabilitiesClient.startAgentSession({ tenantId, agentId });
await capabilitiesClient.executeCapability({ sessionId, capabilityId, params });
await capabilitiesClient.completeAgentSession(sessionId);

// Workflows
await capabilitiesClient.startWorkflow({ tenantId, workflowId });
await capabilitiesClient.getWorkflowExecution(id);
await capabilitiesClient.cancelWorkflow(id);
```

### KnowledgeClient

Routes: `/api/v1/knowledge/*`

```typescript
import { knowledgeClient } from "@/lib/services";

// Documents
await knowledgeClient.listDocuments(tenantId);
await knowledgeClient.createDocument({ tenantId, title, content });

// Search & RAG
await knowledgeClient.search(tenantId, query, filters);
await knowledgeClient.getRagContext(tenantId, query, options);
await knowledgeClient.indexDocuments(documentIds);
```

### MemoryClient

Routes: `/api/v1/memory/*`

```typescript
import { memoryClient } from "@/lib/services";

// Sessions
await memoryClient.createSession({ tenantId, agentId, userId });
await memoryClient.getSession(id);
await memoryClient.closeSession(id);

// Memory
await memoryClient.addMemory({ sessionId, type, content, importance });
await memoryClient.recallMemories(sessionId, query, limit);

// Snapshots
await memoryClient.createSnapshot(sessionId);
await memoryClient.resumeSession(sessionId);
```

### GovernanceClient

Routes: `/api/v1/governance/*`

```typescript
import { governanceClient } from '@/lib/services'

// Policies
await governanceClient.listPolicies(tenantId)
await governanceClient.createPolicy({ tenantId, name, type, rules })

// Proposals
await governanceClient.submitProposal({ tenantId, type, requestedBy, proposedChanges })
await governanceClient.approveProposal(id, reason?)
await governanceClient.executeProposal(id)

// Audit
await governanceClient.getAuditEvents(tenantId, filters, page, limit)
await governanceClient.generateComplianceReport({ tenantId, reportType, period })
```

### ObservabilityClient

Routes: `/api/v1/observability/*`

```typescript
import { observabilityClient } from "@/lib/services";

// Health
await observabilityClient.getSystemHealth();
await observabilityClient.getServiceHealth(serviceName);

// Metrics
await observabilityClient.getMetrics(tenantId, filters, page, limit);

// Traces
await observabilityClient.getTraces(tenantId, filters, page, limit);

// Alerts & events
await observabilityClient.getSecurityEvents(tenantId, filters);
await observabilityClient.getAlerts(tenantId, status);
```

### SpineClient

Routes: `/api/v1/spine/*`

```typescript
import { spineClient } from "@/lib/services";

// Entities
await spineClient.createEntity({ tenantId, type, attributes });
await spineClient.getEntity(id);
await spineClient.updateEntity(id, { attributes, reason });

// Relationships
await spineClient.createRelationship({ sourceId, targetId, type });
await spineClient.getRelationship(id);

// Lineage & history
await spineClient.getLineage(entityId);
await spineClient.getVersionHistory(entityId);
await spineClient.getTimeline(entityId);

// External mapping
await spineClient.mapExternalIdentity({ entityId, externalSystem, externalId });
```

### AgentsClient

Routes: `/api/v1/agents/*`

```typescript
import { agentsClient } from '@/lib/services'

// Agents
await agentsClient.listAgents(tenantId, type?)
await agentsClient.createAgent({ tenantId, name, type, config })
await agentsClient.publishAgent(id)

// Deployment
await agentsClient.deployAgent({ agentId, environment, replicas })
await agentsClient.rollbackDeployment(id, toVersion)

// Execution
await agentsClient.executeAgent({ agentId, tenantId, input })
await agentsClient.getExecution(id)

// Metrics & templates
await agentsClient.getMetrics(agentId, from, to)
await agentsClient.listTemplates(category?)
await agentsClient.createFromTemplate({ tenantId, templateId, name })
```

## Key Patterns

### Pagination

All list endpoints support pagination:

```typescript
const response = await client.listItems(page, limit);
// response.items: T[]
// response.pagination: { page, limit, total, hasMore }
```

### Filtering & Search

Services support filtering:

```typescript
await connectorsClient.listConnections(tenantId, page, limit);
await adminClient.getAuditEvents(page, limit, {
  userId: "user-id",
  action: "create",
  startDate: "2026-08-01",
});
```

### Batch Operations

Services support batch operations for performance:

```typescript
await spineClient.getEntitiesBatch(["id1", "id2", "id3"]);
await spineClient.bulkUpdateEntities({
  entityIds: ["id1", "id2"],
  attributes: { status: "active" },
});
```

## Platform Never

- **Platform UI never owns truth** — All state lives in services (Neon/D1/Spine)
- **Platform UI never bypasses Gateway** — All calls go through `/api/v1/*`
- **Platform UI never talks directly to storage** — Always through service APIs

## Related Files

- `PLATFORM_BACKEND_MAP.md` — Complete audit of all services and their endpoints
- `PLATFORM_ARCHITECTURE_DIAGRAM.md` — Visual reference of the Golden Loop and service interactions

## Next Steps

1. Use these clients in hooks (see: `Create Service Hooks & Context`)
2. Wire components to services (see: `Wire Platform Pages to Services`)
3. Add error handling & retry logic (see: `Add Service Error Handling & Retry Logic`)
