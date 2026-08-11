# Connector Projection Architecture

## Core Principle

**The platform does NOT own connectors.** Connectors are defined, managed, and operated by a HOST system. The platform is a pure **view/projection layer** that fetches and displays host connectors.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        HOST SYSTEM                          │
│  (System of Record for Connector Definitions & Operations)  │
│                                                             │
│  - GET /api/v1/connectors (catalog)                       │
│  - GET /api/v1/connectors/{id}/state (telemetry)          │
│  - GET /api/v1/connectors/{id}/capabilities               │
│  - POST /api/v1/connectors/{id}/authorize (delegation)    │
└──────────────────────────────────┬──────────────────────────┘
                                   │
                    (HTTP REST API)│
                                   │
┌──────────────────────────────────▼──────────────────────────┐
│                     PROJECTION LAYER                        │
│           (This Platform — Pure View System)                │
│                                                             │
│  connector-projections.ts                                   │
│  - fetchConnectorProjections()   → maps host to platform    │
│  - fetchConnectorState()         → real-time state          │
│  - fetchConnectorCapabilities()  → capabilities metadata    │
│  - authorizeConnectorProjection()→ delegate auth to host    │
│                                                             │
│  useConnectorProjections() hook                             │
│  - Manages projection fetching in components               │
│  - Falls back to static data in dev/errors                 │
└──────────────────────────────────┬──────────────────────────┘
                                   │
                    (React Hooks)  │
                                   │
┌──────────────────────────────────▼──────────────────────────┐
│                    COMPONENTS LAYER                         │
│              (Connector Display/Configuration)              │
│                                                             │
│  - connector-catalog.tsx                                   │
│  - network-catalog.tsx                                     │
│  - config-manager-panel.tsx                                │
│  - mcp-hub.tsx                                             │
│                                                             │
│  All read connectors from hook, display projections        │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Discovery Phase

```typescript
// Component requests connector projections
const { connectors, isLoading, error } = useConnectorProjections(
  staticConnectors, // fallback
  { autoFetch: true }
);

// Hook fetches from host
const projections = await fetchConnectorProjections();
// → GET /api/v1/connectors
// → Host returns connector catalog
```

### 2. Projection Phase

```typescript
// Transform host connector to platform shape
const projection = {
  hostId: "prod.salesforce.oauth", // Host's ID
  projection: {
    id: "salesforce", // Platform ID
    name: "Salesforce",
    category: "crm",
    type: "api",
    state: "active",
    origin: "external",
    mcp: false,
  },
  syncedAt: Date.now(),
  isLive: true,
};
```

### 3. Display Phase

```typescript
// Component renders projected connectors
{connectors.map(connector => (
  <ConnectorCard
    key={connector.id}
    connector={connector}  // This is a projection
    logo={getConnectorLogo(connector.name)}
  />
))}
```

## Key Points

### What the Platform Owns

- ✅ Display/rendering logic
- ✅ UI component hierarchy
- ✅ Logo and branding mappings
- ✅ User configuration preferences
- ✅ Navigation and discovery UX

### What the Host Owns

- ✅ Connector definitions
- ✅ Connector state and health
- ✅ Connector capabilities and operations
- ✅ Authorization and credential management
- ✅ Connector versioning and updates
- ✅ Connector telemetry and metrics

### Why Projections?

1. **Separation of Concerns** - Platform is view-only, host is source-of-truth
2. **Resilience** - Platform works with static fallbacks if host is unreachable
3. **Flexibility** - Host can change connector definitions without platform changes
4. **Scalability** - Multiple platforms can project the same host connector catalog
5. **Observability** - Clear audit trail of what host owns vs. what platform displays

## Implementation

### For Existing Components

Migrate from static `connectors` import to `useConnectorProjections()`:

```typescript
// Before
import { connectors } from '@/lib/data'

export function ConnectorCatalog() {
  return connectors.map(...)
}

// After
import { useConnectorProjections } from '@/hooks/useConnectorProjections'
import { connectors as staticConnectors } from '@/lib/data'

export function ConnectorCatalog() {
  const { connectors, isLoading } = useConnectorProjections(staticConnectors)

  if (isLoading) return <div>Loading connectors...</div>
  return connectors.map(...)
}
```

### For New Features

Always use `useConnectorProjections()` from the start:

```typescript
const { connectors, isProjected } = useConnectorProjections(fallback);

if (isProjected) {
  // Using host projections
} else {
  // Using fallback static data (dev mode)
}
```

## Host API Contract

The platform expects the host to expose:

```typescript
// GET /api/v1/connectors
interface HostConnectorCatalog {
  id: string;
  name: string;
  category: string;
  type: string;
  state: string;
  origin: string;
  mcp?: boolean;
}
[];

// GET /api/v1/connectors/{id}/state
interface ConnectorState {
  id: string;
  health: "healthy" | "degraded" | "offline";
  lastSeen: ISO8601;
  activeConnections: number;
  errorRate: number;
}

// GET /api/v1/connectors/{id}/capabilities
interface ConnectorCapabilities {
  operations: string[];
  supportedSchemas: string[];
  rateLimits: { requests: number; window: string };
}

// POST /api/v1/connectors/{id}/authorize
interface AuthorizeRequest {
  credentials: Record<string, any>;
}

interface AuthorizeResponse {
  success: boolean;
  token?: string;
  expiresIn?: number;
}
```

## Error Handling

The projection system automatically:

- Falls back to static data if host is unreachable
- Caches successful projections
- Retries failed requests
- Logs errors with context `[ConnectorProjection]`
- Never breaks UX due to host unavailability

## Monitoring

Track connector projections health:

- `useConnectorProjections.isProjected` - Is this using host data?
- `useConnectorProjections.error` - Any fetch errors?
- `useConnectorProjections.isLoading` - Initial fetch pending?
- `ConnectorProjection.isLive` - Is the projection current?
- `ConnectorProjection.syncedAt` - When was it last synced?

## References

- `lib/connector-projections.ts` - Projection system implementation
- `hooks/useConnectorProjections.ts` - React hook for components
- `lib/connector-logos.ts` - Platform-owned logo mappings
- `components/connectors/` - Projection-aware components
