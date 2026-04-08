# Frontend-to-Backend Wiring Through Cloudflare

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND WIRING ARCHITECTURE                             │
└─────────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐      HTTP/REST      ┌──────────────┐      Service Binding      ┌──────────────┐
│              │ ──────────────────> │              │ ────────────────────────> │              │
│   Frontend   │   /api/v1/workspace │   Gateway    │   fetch() via binding     │     BFF      │
│  (React SPA) │ <────────────────── │   (Worker)   │ <──────────────────────── │  (Workflow)  │
│              │    JSON Response    │              │    JSON Response          │              │
└──────────────┘                     └──────────────┘                           └──────────────┘
                                            │                                          │
                                            │ Service Binding                          │ DB Query
                                            ▼                                          ▼
                                     ┌──────────────┐                           ┌──────────────┐
                                     │  CONNECTOR   │                           │   Supabase   │
                                     │   (Loader)   │                           │  (Postgres)  │
                                     └──────────────┘                           └──────────────┘
                                            │
                                            │ Service Binding
                                            ▼
                                     ┌──────────────┐
                                     │   PIPELINE   │
                                     │ (Normalizer) │
                                     └──────────────┘
```

## Request Flow

### 1. Frontend → Gateway

```typescript
// Frontend (apps/web/src/api/workspace.ts)
const response = await apiClient.post('/api/v1/workspace/initialize-spine', data);
```

- Frontend makes HTTP request to `https://gateway.integratewise.ai/api/v1/workspace/initialize-spine`
- Request includes JWT Bearer token and `x-tenant-id` header
- CORS headers are handled by Gateway

### 2. Gateway Routing

```typescript
// Gateway (services/gateway/src/index.ts)
const ROUTES: [string, RouteTarget][] = [
  ["/api/v1/workspace", "BFF"],  // ← Routes to BFF (workflow service)
  // ... other routes
];

// For each request, Gateway:
// 1. Verifies JWT with Supabase
// 2. Extracts tenant_id from JWT + profiles table
// 3. Adds x-tenant-id header
// 4. Routes to BFF via service binding
```

### 3. Gateway → BFF (Service Binding)

```typescript
// Gateway routes to BFF via env.BFF.fetch(request)
const response = await env.BFF.fetch(enrichedRequest);
```

- Gateway uses Cloudflare Service Binding to call BFF
- Request is enriched with `x-tenant-id`, `x-user-id`, `x-user-role` headers
- No HTTP overhead - internal Worker-to-Worker communication

### 4. BFF Processing

```typescript
// BFF (services/workflow/src/index.ts)
if (url.pathname === "/api/v1/workspace/initialize-spine" && request.method === "POST") {
  return initializeAdaptiveSpine(env, tenantId, request);
}
```

- BFF (workflow service) receives the request
- Routes to appropriate handler based on pathname
- Can call other services (SPINE, KNOWLEDGE, etc.) via service bindings
- Queries Supabase directly for tenant data

### 5. BFF → Other Services (Optional)

```typescript
// BFF can call other services via service bindings
const spineResponse = await env.SPINE.fetch(request);
const knowledgeResponse = await env.KNOWLEDGE.fetch(request);
```

## API Endpoints

| Endpoint | Method | Gateway → | Handler | Description |
|----------|--------|-----------|---------|-------------|
| `/api/v1/workspace/initialize-spine` | POST | BFF | `initializeAdaptiveSpine()` | Sets up tenant schema |
| `/api/v1/workspace/onboarding-state` | GET | BFF | `getOnboardingState()` | Gets onboarding progress |
| `/api/v1/workspace/complete-onboarding` | POST | BFF | `completeOnboarding()` | Completes onboarding |
| `/api/v1/workspace/progress` | GET | BFF | `getSyncProgressSSE()` | SSE for real-time progress |
| `/api/v1/loader/creamy/:jobId` | GET | CONNECTOR | Loader service | Creamy layer progress |

## Service Bindings (wrangler.toml)

### Gateway
```toml
[env.production.services]
CONNECTOR = { service = "integratewise-connector" }
PIPELINE = { service = "integratewise-pipeline" }
INTELLIGENCE = { service = "integratewise-intelligence" }
KNOWLEDGE = { service = "integratewise-knowledge" }
BFF = { service = "integratewise-bff" }  # ← Routes to workflow
L2 = { service = "integratewise-l2" }
```

### BFF (Workflow)
```toml
[env.production.services]
SPINE = { service = "integratewise-pipeline" }  # Spine is in pipeline service
KNOWLEDGE = { service = "integratewise-knowledge" }
THINK = { service = "integratewise-intelligence" }
```

### Connector (Loader)
```toml
[env.production.services]
SPINE = { service = "integratewise-pipeline" }
PIPELINE_QUEUE = { binding = "PIPELINE_QUEUE", queue = "pipeline-queue" }
LOADER_QUEUE = { binding = "LOADER_QUEUE", queue = "loader-queue" }
```

## Data Flow Example: Initialize Spine

```
1. Frontend (Browser)
   POST /api/v1/workspace/initialize-spine
   Headers: Authorization: Bearer <JWT>, Content-Type: application/json
   Body: { domain: "CS", connectors: [...] }
   
   ↓ HTTP Request
   
2. Gateway (Cloudflare Worker)
   - Verify JWT with Supabase
   - Get tenant_id from profiles table
   - Add x-tenant-id header
   - Route to BFF via env.BFF.fetch()
   
   ↓ Service Binding
   
3. BFF (Workflow Service)
   - Parse request body
   - Call initializeAdaptiveSpine()
   - Query/Update Supabase:
     * tenant_onboarding_state
     * tenant_schema_configs
   - Return { success: true, entity_types: [...] }
   
   ↓ Service Binding Response
   
4. Gateway
   - Add CORS headers
   - Return response to Frontend
   
   ↓ HTTP Response
   
5. Frontend
   - Receive { success: true, entity_types: [...] }
   - Continue to AI Loader step
```

## Real-Time Updates (SSE)

```
1. Frontend
   const eventSource = new EventSource('/api/v1/workspace/progress');
   
   ↓ HTTP SSE Connection
   
2. Gateway
   - Verify JWT
   - Route to BFF
   
   ↓ Service Binding
   
3. BFF
   - Create ReadableStream
   - Query sync_jobs table every 2 seconds
   - Send SSE events: data: { type: "sync_progress", jobs: [...] }
   
   ↓ SSE Stream
   
4. Frontend
   - Receive real-time progress updates
   - Update UI with job status
```

## Key Design Decisions

### 1. Gateway as Single Entry Point
- All frontend requests go through Gateway
- Gateway handles auth, rate limiting, CORS
- Gateway routes to appropriate service via bindings

### 2. BFF Pattern
- Workspace/onboarding routes in BFF (workflow service)
- BFF aggregates data from multiple services
- BFF has direct Supabase access for tenant data

### 3. Service Bindings for Inter-Service Communication
- No HTTP between services
- Type-safe, fast Worker-to-Worker calls
- Defined in wrangler.toml

### 4. Supabase as SSOT
- All persistent data in Supabase PostgreSQL
- Services query Supabase directly
- RLS policies enforce tenant isolation

## Files Involved

### Frontend
- `apps/web/src/api/workspace.ts` - API client
- `apps/web/src/api/client.ts` - Base API client with JWT
- `apps/web/src/components/onboarding/*.tsx` - Onboarding components

### Gateway
- `services/gateway/src/index.ts` - Main router with service bindings
- `services/gateway/wrangler.toml` - Service binding configuration

### BFF (Workflow)
- `services/workflow/src/index.ts` - Workspace route handlers
- `services/workflow/wrangler.toml` - Service binding configuration

### Connector (Loader)
- `services/connector/src/index.ts` - Connector routes
- `services/connector/src/routes/internal.ts` - Internal routes (initialize-spine)

### Database
- `sql-migrations/20240319_onboarding_schema.sql` - Tenant onboarding tables

## Security

1. **JWT Verification**: Gateway verifies all requests with Supabase
2. **Tenant Isolation**: `x-tenant-id` header added by Gateway, enforced by RLS
3. **Rate Limiting**: Per-IP and per-user rate limits in Gateway
4. **CORS**: Strict origin checking in Gateway
5. **Service Bindings**: Internal services not exposed to internet

---

**Status**: Frontend wiring through Cloudflare bindings complete ✅
