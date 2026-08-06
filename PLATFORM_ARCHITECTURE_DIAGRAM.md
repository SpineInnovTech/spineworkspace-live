# IntegrateWise Platform - Visual Architecture

## High-Level Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                         VERCEL (Frontend)                            │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  apps/platform (Next.js 16, React 19, Tailwind CSS)                │
│  ├─ /                      (Dashboard)                              │
│  ├─ /workspace             (Topology & Discovery)                   │
│  ├─ /connectors            (Integration Management)                 │
│  ├─ /marketplace           (Plugin Discovery)                       │
│  ├─ /network/mcp           (MCP Server Registry)                   │
│  ├─ /agents                (AI Agent Orchestration)                 │
│  ├─ /approvals             (Workflow Approvals)                     │
│  ├─ /governance            (Policies & Access Control)              │
│  ├─ /my-work               (User Dashboard)                         │
│  ├─ /communications        (Alerts & Events)                        │
│  ├─ /settings              (Configuration)                          │
│  ├─ /workbench             (Low-Code Builder)                       │
│  └─ /control/[surface]     (Admin Controls)                         │
│                                                                       │
│  Auth: Clerk (JWT + Session)                                        │
│  Data: SWR (fetch, cache, revalidate)                               │
│  Storage: D1/Neon (backend only)                                    │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
                              ↑ fetch(/api/v1/*)
                              ↓ JSON response
┌──────────────────────────────────────────────────────────────────────┐
│                   CLOUDFLARE WORKERS (Backend)                       │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  services/gateway (Request Router)                                   │
│  ├─ Validate Clerk JWT                                              │
│  ├─ Resolve tenant context                                          │
│  ├─ Check permissions (RBAC)                                        │
│  └─ Route to service                                                │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Auth & Control Plane Services                               │   │
│  ├──────────────────────────────────────────────────────────────┤   │
│  │ • tenants (org lifecycle)                                    │   │
│  │ • admin (users, roles, permissions)                         │   │
│  │ • billing (subscriptions)                                   │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Connector Platform Services                                 │   │
│  ├──────────────────────────────────────────────────────────────┤   │
│  │ • connector (activation, state)                              │   │
│  │ • connector-sync (sync orchestration)                        │   │
│  │ • integration-management-mcp (OAuth, providers)              │   │
│  │ • provider-management-mcp (provider registry)                │   │
│  │ • marketplace-installation (plugin install)                  │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ MCP & Capability Services                                   │   │
│  ├──────────────────────────────────────────────────────────────┤   │
│  │ • mcp-pool (MCP server registry)                             │   │
│  │ • mcp-connector (tool invocation)                            │   │
│  │ • intelligence (semantic capabilities)                       │   │
│  │ • provider-management-mcp (providers)                        │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Agent & Workflow Services                                   │   │
│  ├──────────────────────────────────────────────────────────────┤   │
│  │ • agent-registry (agent metadata)                            │   │
│  │ • iw-agent-runtime (execution engine)                        │   │
│  │ • continuity (memory & state)                                │   │
│  │ • twin-orchestrator (orchestration)                          │   │
│  │ • task-management (task tracking)                            │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Data & Knowledge Services                                   │   │
│  ├──────────────────────────────────────────────────────────────┤   │
│  │ • spine (immutable event log)                                │   │
│  │ • knowledge (semantic search)                                │   │
│  │ • loader (data transformation)                               │   │
│  │ • pipeline (workflow definitions)                            │   │
│  │ • schema-ai (schema inference)                               │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Observability & Integration Services                        │   │
│  ├──────────────────────────────────────────────────────────────┤   │
│  │ • telemetry (metrics collection)                             │   │
│  │ • signals (real-time events)                                 │   │
│  │ • hermes (approvals)                                         │   │
│  │ • webhook-ingress (external webhooks)                        │   │
│  │ • context-fetch (context enrichment)                         │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
                                 ↑
                                 ↓
┌──────────────────────────────────────────────────────────────────────┐
│                         Storage Layer                                 │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  Neon (PostgreSQL)              D1 (Turso/SQLite)                   │
│  ├─ tenants                    ├─ entity_spine                      │
│  ├─ organizations              ├─ connector_catalog                 │
│  ├─ subscriptions              ├─ tenant_connections               │
│  └─ entitlements               ├─ capability_registry               │
│                                 ├─ mcp_bindings                     │
│                                 ├─ agent_registry                   │
│                                 ├─ agent_sessions                   │
│                                 ├─ memory_entries                   │
│                                 ├─ policies                         │
│                                 ├─ documents                        │
│                                 ├─ pipeline_definitions             │
│                                 ├─ usage_rollups                    │
│                                 └─ audit_events                     │
│                                                                       │
│  Upstash (Redis)               R2 (Cloudflare)                      │
│  ├─ Cache                      ├─ Documents                        │
│  ├─ Pub/Sub                    ├─ Artifacts                        │
│  └─ Sessions                   └─ Evidence                         │
│                                                                       │
│  Vectorize (Embeddings)                                             │
│  └─ Semantic search index                                           │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: User Action → Storage

```
┌─ User Action (click connector install button)
│
├─→ Platform UI Component (app/(shell)/connectors/page.tsx)
│    └─ State: form input, loading state, error message
│       (UI state only, never cached in component)
│
├─→ Event Handler (onInstallConnector)
│    └─ Call mutation: fetch(POST /api/v1/connectors/install, {...})
│
├─→ Network Request
│    └─ Clerk JWT attached automatically
│    └─ Gateway validates & routes
│
├─→ Backend Service (services/connector)
│    ├─ Validate request
│    ├─ Check tenant permissions
│    ├─ Create connector record
│    └─ Store in D1
│
├─→ Event Emission
│    ├─ D1: INSERT INTO connector_catalog
│    └─ Redis Pub/Sub: "connector.installed" event
│
├─→ Projection Update
│    ├─ Increment connector count
│    └─ Update last_modified timestamp
│
├─→ SWR Cache Invalidation
│    ├─ mutate("/connectors") in UI
│    └─ Triggers fresh fetch
│
└─→ UI Re-render
     └─ Display new connector in list
     └─ Show success message
```

---

## Page Architecture Example: /connectors

```
app/(shell)/connectors/page.tsx (Server Component)
│
├─ Metadata & Layout
│  └─ Platform Shell Layout
│     ├─ Navigation Sidebar
│     ├─ Header
│     └─ Page Content
│
└─ Dynamic Content
   │
   ├─ ConnectorsPage Component
   │  │
   │  ├─ useSession() Hook
   │  │  └─ SWR: GET /api/v1/auth/session
   │  │
   │  ├─ useConnectors() Hook
   │  │  └─ SWR: GET /api/v1/connectors
   │  │
   │  ├─ useConnections() Hook
   │  │  └─ SWR: GET /api/v1/connections
   │  │
   │  └─ Render UI
   │     ├─ Connector Cards
   │     │  ├─ Name, Icon, Status
   │     │  └─ Install / Remove Buttons
   │     │
   │     ├─ Active Connections List
   │     │  ├─ OAuth Status
   │     │  └─ Sync State
   │     │
   │     └─ Error Boundaries
   │        ├─ Network Failure → Retry
   │        ├─ Auth Failure → Redirect to /login
   │        └─ Permission Denied → Show message
│
└─ Mutations (State Changes)
   │
   ├─ Install Connector
   │  ├─ POST /api/v1/connectors/{id}/install
   │  ├─ SWR mutate → refetch
   │  └─ Show toast notification
   │
   ├─ Remove Connector
   │  ├─ DELETE /api/v1/connectors/{id}
   │  ├─ SWR mutate → refetch
   │  └─ Show toast notification
   │
   └─ Update Connection
      ├─ PATCH /api/v1/connections/{id}
      ├─ SWR mutate → refetch
      └─ Show toast notification
```

---

## Request → Response Cycle (Detailed)

```
1. Platform Makes Request
   ┌──────────────────────────────────┐
   │ fetch(POST /api/v1/connectors)   │
   │ Headers: Authorization: Bearer {JWT}
   │ Body: { connectorId, config }    │
   └──────────────────────────────────┘

2. Gateway Service (services/gateway)
   ├─ Extract JWT from header
   ├─ Validate with Clerk
   ├─ Resolve tenant from JWT claims
   ├─ Load tenant permissions
   ├─ Check: can user install connectors?
   │  └─ RBAC lookup in D1: roles → permissions
   ├─ Route to service/connector
   └─ Attach tenant context to request

3. Connector Service (services/connector)
   ├─ Receive request with tenant context
   ├─ Validate connector exists
   ├─ Check compatibility with tenant
   ├─ Store in D1: INSERT INTO connector_catalog
   ├─ Emit event: { type: "connector.installed", ... }
   └─ Return 200 JSON response

4. Event Propagation (Redis Pub/Sub)
   ├─ connector-sync service subscribes
   │  └─ Prepare sync hydration
   ├─ telemetry service subscribes
   │  └─ Increment connector.installed metric
   └─ Broadcast to connected WebSockets
      └─ Real-time UI updates (optional)

5. Platform Receives Response
   ┌────────────────────────────────────┐
   │ 200 OK { success: true, data: ... }│
   └────────────────────────────────────┘

6. SWR Cache Invalidated
   └─ mutate("/connectors") triggers fresh fetch

7. Fresh Fetch (Step 1 again, but GET)
   ├─ fetch(GET /api/v1/connectors)
   ├─ Returns updated connector list
   └─ SWR caches response

8. Component Re-renders
   ├─ New connector appears in list
   ├─ Status badge shows "installing"
   └─ Success toast displayed
```

---

## Service Dependencies Graph

```
apps/platform
   ↓ (via Gateway)
   ├─→ tenants (auth context)
   ├─→ admin (permissions, users)
   │
   ├─→ connector → connector-sync
   ├─→ integration-management-mcp → provider-management-mcp
   ├─→ marketplace-installation
   │
   ├─→ mcp-pool → mcp-connector
   ├─→ intelligence → knowledge
   │
   ├─→ agent-registry → iw-agent-runtime → continuity
   ├─→ twin-orchestrator → hermes
   ├─→ task-management → workflow
   │
   ├─→ pipeline → loader → schema-ai
   ├─→ spine (event log)
   │
   ├─→ telemetry → signals
   ├─→ webhook-ingress
   └─→ billing
```

---

## Critical Invariants

```
✅ ALLOWED                           ❌ NOT ALLOWED
─────────────────────────────────────────────────────────
fetch(/api/v1/*)                    Direct D1/Neon queries
Clerk JWT validation                Hardcoded API keys
SWR for caching                     localStorage persistence
Gateway routing                     Service-to-service calls
Typed JSON responses                Raw SQL in components
Error boundaries                    Unhandled promise rejections
React Context for UI state          Backend state in localStorage
Optimistic UI updates               Long-polling instead of SWR
```

---

## Deployment Topology

```
┌─ DNS (integratewise.com)
│
├─→ Vercel (Frontends)
│   ├─ apps/platform (apps-platform.vercel.app)
│   ├─ apps/workbench (apps-workbench.vercel.app)
│   └─ apps/auth (apps-auth.vercel.app)
│
├─→ Cloudflare Workers (Backend Services)
│   ├─ gateway.iw.workers.dev
│   ├─ tenants.iw.workers.dev
│   ├─ connector.iw.workers.dev
│   ├─ agent-registry.iw.workers.dev
│   ├─ ... (28 more services)
│   └─ webhook-ingress.iw.workers.dev
│
└─→ Storage
    ├─ Neon (PostgreSQL)
    ├─ Turso/D1 (SQLite)
    ├─ Upstash (Redis)
    ├─ R2 (Object Storage)
    └─ Vectorize (Embeddings)
```

---

## Testing Strategy

```
Unit Tests (Jest)
├─ Component rendering
├─ Hook behavior (useSWR mocking)
└─ Form validation

Integration Tests (Vitest + MSW)
├─ SWR cache lifecycle
├─ Error boundary handling
└─ Auth flow with Clerk mock

E2E Tests (Playwright)
├─ Full user journeys
├─ Multi-page workflows
└─ Real backend service calls (staging)
```

---

Generated by v0 Audit  
For details, see: PLATFORM_BACKEND_MAP.md
