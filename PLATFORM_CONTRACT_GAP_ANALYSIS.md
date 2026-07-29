# Platform Contract Gap Analysis

**Generated:** July 29, 2026  
**Purpose:** Identify gaps between current Gateway implementation and Platform-to-Frontend contract

---

## Summary

The Gateway service implements many of the required endpoints, but critical gaps exist in:

1. **Missing `/api/v1/workspace/discovery`** - The foundational frontend contract endpoint
2. **Missing marketplace installation APIs** - Complete acquisition/onboarding flow
3. **Missing governance/approval APIs** - Governed execution flow
4. **Missing capability APIs** - Action availability and permissions
5. **Missing projection APIs** - Workbench views (inbox, approvals, etc.)
6. **Missing Twin semantic APIs** - Ask/Assign operations
7. **Inconsistent response envelopes** - No standardized contract version, trace ID, state signaling

---

## Endpoint-by-Endpoint Analysis

### ✅ Implemented

| Endpoint | Status | Notes |
|----------|--------|-------|
| `GET /api/v1/connectors/catalog` | ✅ Implemented | Lines 839-842 in gateway/index.ts |
| `GET /api/v1/connectors/sync-status` | ✅ Implemented | Lines 827-829, 831-836 |
| `POST /api/v1/connectors/:provider/authorize` | ✅ Implemented | Lines 854-857 (routes to TENANTS) |
| `POST /api/v1/connectors/:provider/connect` | ⚠️ Partial | Routes to TENANTS, not standardized |
| `DELETE /api/v1/connectors/connections/:id` | ❌ Missing | Not found in routing table |
| `POST /api/v1/connectors/connections/:id/sync` | ⚠️ Partial | `/api/v1/connector/sync/:provider/:id` exists (lines 812-825) |
| `GET /api/v1/projections/*` | ⚠️ Partial | `/api/v1/projections` routes to INTERNAL_PROJECTIONS (line 145) |
| `POST /api/v1/twin/ask` | ❌ Missing | Twin routes exist but not semantic ask/assign |
| `POST /api/v1/twin/assign` | ❌ Missing | Twin routes exist but not semantic ask/assign |

### ❌ Missing Critical Endpoints

| Endpoint | Priority | Impact |
|----------|----------|--------|
| `GET /api/v1/workspace/discovery` | **CRITICAL** | Foundational frontend contract - completely missing |
| `GET /api/v1/connectors/connections` | **HIGH** | Connection states - not found |
| `DELETE /api/v1/connectors/connections/:id` | **HIGH** | Disconnect - not found |
| `GET /api/v1/projections/inbox` | **HIGH** | Inbox Workbench - not found |
| `GET /api/v1/projections/approvals` | **HIGH** | Approvals Workbench - not found |
| `GET /api/v1/capabilities` | **HIGH** | Available actions - not found |
| `GET /api/v1/capabilities?projectionId=inbox` | **HIGH** | Context-aware capabilities - not found |
| `GET /api/v1/capabilities?entityType=account&entityId=acc_123` | **HIGH** | Entity-specific capabilities - not found |
| `POST /api/v1/governance/approvals/:id/approve` | **HIGH** | Governed approval - not found |
| `POST /api/v1/governance/approvals/:id/reject` | **HIGH** | Rejection - not found |
| `GET /api/v1/governance/approvals` | **HIGH** | Approval list - not found |
| `POST /api/v1/twin/ask` | **HIGH** | Ask Your Twin - not found |
| `POST /api/v1/twin/assign` | **HIGH** | Assign Your Twin - not found |
| `GET /api/v1/platform/health` | **MEDIUM** | Platform health - not found |

### ❌ Missing Marketplace Installation APIs

| Endpoint | Priority | Impact |
|----------|----------|--------|
| `POST /api/v1/marketplace/installations/start` | **CRITICAL** | Marketplace onboarding entry point |
| `GET /api/v1/marketplace/installations/:attemptId` | **CRITICAL** | Installation state |
| `POST /api/v1/marketplace/installations/:attemptId/workspace` | **CRITICAL** | Workspace selection |
| `POST /api/v1/marketplace/installations/:attemptId/consent` | **CRITICAL** | Consent review |
| `POST /api/v1/marketplace/installations/:attemptId/activate` | **CRITICAL** | Activation |
| `GET /api/v1/marketplace/installations/:attemptId/status` | **CRITICAL** | Status polling |
| `POST /api/v1/marketplace/installations/:attemptId/cancel` | **MEDIUM** | Cancellation |
| `DELETE /api/v1/marketplace/installations/:installationId` | **MEDIUM** | Uninstall |
| `GET /api/v1/marketplace/vercel/callback` | **HIGH** | Vercel callback |
| `POST /api/v1/marketplace/vercel/webhooks` | **HIGH** | Vercel webhooks |

---

## Response Envelope Gap Analysis

### Current State

The Gateway does NOT implement the standardized response envelope specified in the contract:

**Required envelope:**
```typescript
interface PlatformResponse<T> {
  contractVersion: string;  // ❌ Missing
  traceId: string;          // ❌ Missing
  tenantId: string;         // ❌ Missing
  workspaceId: string;      // ❌ Missing
  generatedAt: string;      // ❌ Missing
  freshness?: string;       // ❌ Missing
  state: "ready" | "partial" | "degraded" | "pending";  // ❌ Missing
  data: T;                  // ⚠️ Inconsistent
  errors?: {...};           // ❌ Missing
  provenance?: {...};       // ❌ Missing
}
```

**Impact:**
- Frontend cannot determine response state (ready/partial/degraded/pending)
- No traceability for debugging
- No contract version for evolution
- No provenance tracking
- No standardized error handling

---

## Current Routing Table Analysis

From `services/gateway/src/index.ts` lines 143-200:

**Existing Routes:**
```
/api/v1/auth → INTERNAL_AUTH
/api/v1/projections → INTERNAL_PROJECTIONS
/api/v1/capabilities/status → INTERNAL_CAPABILITY_STATUS
/api/v1/billing → INTERNAL_BILLING
/api/v1/tenants → INTERNAL_TENANTS
/api/v1/support → INTERNAL_SUPPORT
/api/v1/analytics → BFF
/api/v1/agents → INTELLIGENCE
/api/v1/workspace → BFF
/api/v1/connectors → CONNECTOR
/api/v1/pipeline → PIPELINE
/api/v1/spine → SPINE
/api/v1/mcp-pool → MCP_POOL
/api/v1/intelligence → INTELLIGENCE
/api/v1/knowledge → KNOWLEDGE
/api/v1/cognitive/* → Various services
/ws → BFF
/sse → BFF
/stream → BFF
/admin → INTERNAL_ADMIN
/oauth → INTERNAL_AUTH
/webhooks/* → WEBHOOK_INGRESS
/api → HUB_CONTROLLER
```

**Missing Routes:**
```
/api/v1/workspace/discovery → NOT FOUND
/api/v1/connectors/connections → NOT FOUND
/api/v1/connectors/connections/:id → NOT FOUND
/api/v1/connectors/connections/:id/sync → NOT FOUND
/api/v1/connectors/connections/:id/sync-status → PARTIAL (provider-scoped exists)
/api/v1/governance → NOT FOUND
/api/v1/governance/approvals → NOT FOUND
/api/v1/governance/approvals/:id → NOT FOUND
/api/v1/twin/ask → NOT FOUND
/api/v1/twin/assign → NOT FOUND
/api/v1/twin/assignments → NOT FOUND
/api/v1/twin/assignments/:id → NOT FOUND
/api/v1/signals → NOT FOUND
/api/v1/work/items → NOT FOUND
/api/v1/notifications → NOT FOUND
/api/v1/platform/health → NOT FOUND
/api/v1/marketplace → NOT FOUND
/api/v1/marketplace/installations → NOT FOUND
/api/v1/marketplace/vercel → NOT FOUND
```

---

## Service Implementation Gaps

### Gateway Service (services/gateway/src/)

**Existing Handlers:**
- `routeAuthRequest` - Auth routing
- `routeProjectionRequest` - Projections routing
- `handleCapabilityStatusRequest` - Capability status
- `routeConnectorRequest` - Connector routing
- `routeIntelligenceRequest` - Intelligence routing
- `routeKnowledgeRequest` - Knowledge routing
- `routeAgentRuntimeRequest` - Agent runtime routing
- `routeBillingRequest` - Billing routing
- `routeTenantsRequest` - Tenants routing
- `routeWebhookIngressRequest` - Webhook routing

**Missing Handlers:**
- `handleWorkspaceDiscovery` - Workspace discovery
- `handleConnectorConnections` - Connection management
- `handleGovernanceApprovals` - Governance/approvals
- `handleTwinOperations` - Twin ask/assign
- `handleMarketplaceInstallations` - Marketplace onboarding
- `handleSignalsAndAttention` - Signals/work items/notifications
- `handlePlatformHealth` - Platform health
- `standardizeResponseEnvelope` - Response envelope wrapper

---

## Data Model Gaps

### Missing TypeScript Interfaces

The contract specifies these interfaces that need to be implemented:

**Workspace Discovery:**
```typescript
interface WorkspaceDiscoveryResponse { ... }  // ❌ Missing
interface WorkspaceContext { ... }           // ❌ Missing
```

**Navigation:**
```typescript
interface NavigationItem { ... }     // ❌ Missing
interface NavigationSection { ... }  // ❌ Missing
```

**Projections:**
```typescript
interface ProjectionDescriptor { ... }   // ❌ Missing
interface ProjectionResponse<T> { ... }  // ❌ Missing
```

**Connectors:**
```typescript
interface ConnectorDefinition { ... }   // ⚠️ Partial
interface ConnectionSummary { ... }      // ❌ Missing
```

**Capabilities:**
```typescript
interface CapabilityDescriptor { ... }   // ❌ Missing
```

**Governance:**
```typescript
interface ApprovalItem { ... }  // ❌ Missing
```

**Twin:**
```typescript
interface AskTwinRequest { ... }    // ❌ Missing
interface AssignTwinRequest { ... }  // ❌ Missing
```

**Marketplace:**
```typescript
interface MarketplaceInstallation { ... }  // ❌ Missing
```

**Signals:**
```typescript
interface AttentionItem { ... }  // ❌ Missing
```

**Response Envelope:**
```typescript
interface PlatformResponse<T> { ... }  // ❌ Missing
```

---

## Priority Implementation Roadmap

### Phase 1: Critical Foundation (Week 1-2)

1. **Implement `/api/v1/workspace/discovery`**
   - Create `handleWorkspaceDiscovery` handler
   - Implement `WorkspaceDiscoveryResponse` interface
   - Add standardized response envelope
   - Return: principal, workspace, navigation, projections, connectors, capabilities, approvals, continuity, activation, health

2. **Implement standardized response envelope**
   - Create `standardizeResponseEnvelope` middleware
   - Add: contractVersion, traceId, tenantId, workspaceId, generatedAt, state
   - Apply to all new endpoints
   - Gradually migrate existing endpoints

3. **Implement `/api/v1/connectors/connections`**
   - Create connection list endpoint
   - Implement `ConnectionSummary` interface
   - Return: connectionId, provider, status, health, owner, scopes, sync state

### Phase 2: Core Workbench APIs (Week 3-4)

4. **Implement `/api/v1/projections/inbox`**
   - Create inbox projection endpoint
   - Implement projection response envelope
   - Return: schema, data, allowedCapabilities, provenance

5. **Implement `/api/v1/projections/approvals`**
   - Create approvals projection endpoint
   - Return: approval items with governance context

6. **Implement `/api/v1/capabilities`**
   - Create capability discovery endpoint
   - Implement `CapabilityDescriptor` interface
   - Support: projectionId, entityType, entityId filters

7. **Implement `/api/v1/governance/approvals`**
   - Create approval list endpoint
   - Implement `ApprovalItem` interface
   - Add approve/reject endpoints

### Phase 3: Twin and Signals (Week 5-6)

8. **Implement `/api/v1/twin/ask`**
   - Create semantic Twin ask endpoint
   - Implement `AskTwinRequest` interface
   - Route to AGENT_RUNTIME with context resolution

9. **Implement `/api/v1/twin/assign`**
   - Create semantic Twin assign endpoint
   - Implement `AssignTwinRequest` interface
   - Route to AGENT_RUNTIME with context resolution

10. **Implement `/api/v1/signals`**
    - Create signals endpoint
    - Implement `AttentionItem` interface
    - Return: tasks, approvals, signals, notifications

### Phase 4: Marketplace Onboarding (Week 7-8)

11. **Implement `/api/v1/marketplace/installations/start`**
    - Create marketplace installation start endpoint
    - Implement `MarketplaceInstallation` interface
    - Return: installationAttemptId, nextStep, continueUrl

12. **Implement marketplace installation state machine**
    - Add workspace selection endpoint
    - Add consent review endpoint
    - Add activation endpoint
    - Add status polling endpoint

13. **Implement channel-specific callbacks**
    - Add Vercel callback endpoint
    - Add Vercel webhook endpoint
    - Create channel adapter pattern

### Phase 5: Completion and Migration (Week 9-10)

14. **Implement `/api/v1/platform/health`**
    - Create platform health endpoint
    - Return: gateway, spine, integrations health

15. **Migrate existing endpoints to new envelope**
    - Update connector catalog
    - Update sync status
    - Update projection routing
    - Update connector authorization

16. **Implement frontend SDK structure**
    - Create `lib/platform/` directory
    - Implement domain-level client methods
    - Add React hooks for common operations

---

## Technical Debt Identified

1. **Legacy auth systems** - Descope code still exists (should be removed)
2. **Supabase references** - Still present in codebase (should be removed)
3. **Inconsistent routing** - Multiple routing patterns (should be standardized)
4. **Missing error handling** - No standardized error responses
5. **No tracing** - No trace ID propagation
6. **No state signaling** - No ready/partial/degraded/pending states
7. **No contract versioning** - No way to evolve API contracts
8. **No provenance tracking** - No source/evidence tracking in responses

---

## Recommendations

### Immediate Actions

1. **Start with `/api/v1/workspace/discovery`** - This is the foundational contract endpoint
2. **Implement response envelope middleware** - Apply to all new endpoints first
3. **Create TypeScript interfaces** - Define all contract types in shared package
4. **Remove legacy auth code** - Clean up Descope/Supabase references

### Architecture Decisions Needed

1. **Where to implement projection logic?** - Gateway vs BFF vs Projection Engine
2. **How to handle capability resolution?** - Centralized vs distributed
3. **How to implement governance?** - New service vs existing Govern service
4. **How to handle marketplace state?** - KV vs D1 vs new storage
5. **How to implement Twin context resolution?** - Gateway vs Twin service

### Testing Strategy

1. **Contract tests** - Verify response envelope compliance
2. **Integration tests** - Test full frontend-to-platform flow
3. **State machine tests** - Test marketplace installation flow
4. **Error handling tests** - Test degraded/partial states
5. **Performance tests** - Ensure sub-50ms response times

---

## Conclusion

The Gateway service has a solid foundation with many routing capabilities, but critical gaps exist in the Platform-to-Frontend contract implementation. The most critical missing piece is `/api/v1/workspace/discovery`, which is the foundational endpoint for the frontend contract.

The marketplace onboarding flow is completely missing and needs to be implemented as a separate contract from the post-onboarding Workbench contract.

The standardized response envelope is not implemented anywhere and needs to be added as middleware and applied to all endpoints.

A phased implementation approach over 10 weeks is recommended, starting with the foundational discovery endpoint and response envelope, then building out the Workbench APIs, Twin operations, and finally the marketplace onboarding flow.
