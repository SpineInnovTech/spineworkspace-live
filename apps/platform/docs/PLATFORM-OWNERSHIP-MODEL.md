## Platform Ownership Model

The platform operates on a clear principle of **what it owns** and **what it projects**.

### What the Platform OWNS

1. **Single Authentication System** (`lib/platform-auth.ts`)
   - One centralized auth for all users
   - Not per-connector, not per-host
   - Manages user sessions and roles
   - Orchestrates access to host systems on behalf of users

2. **MCP Pool** (`lib/mcp-pool.ts`)
   - Model Context Protocol capabilities available to the platform
   - Owned and managed by the platform
   - Tools and capabilities that models can access
   - Includes: Claude, OpenAI, GitHub, Slack, Database integrations

### What the Platform DOES NOT OWN

**Connectors** — All connectors are **projections from host systems**.

The platform does not define, manage, or own connectors. Instead:

- Connectors are **discovered** from host systems
- Connectors are **projected** into the platform's address space
- Connectors are **read-only views** of what hosts provide
- Authority over connectors remains with the host system

### Host Systems

Multiple hosts can connect to the platform:

1. **Vercel Marketplace** (`vercel-marketplace-projection.ts`)
   - Vercel's built-in integrations
   - Stripe, Supabase, Neon, Shopify, etc.

2. **SpineWorkspace Platform** (`host-projections.ts`)
   - Custom connector registry
   - Enterprise connectors
   - Custom integrations

3. **Enterprise Registry** (`host-projections.ts`)
   - Private connector registry
   - Organization-specific connectors

### Architecture Flow

```
┌─────────────────────────────────────────────────────────┐
│           PLATFORM (Owns: Auth + MCP Pool)              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Platform     │  │ MCP Pool     │  │ Auth System  │  │
│  │ Connectors   │  │              │  │              │  │
│  │ Grid View    │  │ - Claude     │  │ - Users      │  │
│  │              │  │ - OpenAI     │  │ - Sessions   │  │
│  │ (Projects)   │  │ - GitHub     │  │ - Roles      │  │
│  │              │  │ - Slack      │  │              │  │
│  └──────────────┘  │ - Database   │  └──────────────┘  │
│                    └──────────────┘                     │
│                                                         │
└─────────────────────────────────────────────────────────┘
         │               │                │
         ▼               ▼                ▼
    ┌─────────┐    ┌──────────┐    ┌──────────┐
    │ Vercel  │    │SpineWorkspace  Enterprise│
    │Market.  │    │  Platform    │Registry  │
    │         │    │         │    │          │
    │Stripe   │    │ Custom  │    │Private   │
    │Supabase │    │Connectors   │Connectors│
    │ Shopify │    │         │    │          │
    └─────────┘    └──────────┘    └──────────┘
    (HOST 1)       (HOST 2)        (HOST 3)

   Connectors Projected From Hosts
   ↓
   Platform Display/Configuration Layer
```

### Connector Lifecycle

1. **Discovery**: Platform discovers connectors from host systems
2. **Projection**: Host connectors are transformed into platform view
3. **Display**: Platform renders connector UI (grids, lists, cards)
4. **Configuration**: User configures connector via platform UI
5. **Delegation**: All operations delegated back to host system

The platform is a **projection display layer** that coordinates between users and host systems.

### API Contract

#### Host Systems Must Provide

```typescript
// GET /api/v1/projections/{hostId}
// Returns: ProjectedConnector[]
{
  id: 'connector-id',
  name: 'Connector Name',
  logo: 'https://...',
  description: '...',
  category: 'category',
  status: 'active' | 'beta' | 'deprecated',
  capabilities: ['...'],
  hostId: 'host-id',
  origin: 'host-projection'
}
```

#### Platform Provides to Users

```typescript
// GET /api/v1/connectors
// Returns: All projected connectors from all active hosts
// GET /api/v1/mcp/capabilities
// Returns: MCP capabilities platform owns
// GET /api/v1/user/session
// Returns: Current user session (platform auth)
```

### Key Principles

1. **Separation of Concerns**: Platform owns auth + MCP, hosts own connectors
2. **Read-Only Projections**: Connectors are displayed views, not copies
3. **No Connector Ownership**: Platform never claims to own or define connectors
4. **Single Auth Entry**: One authentication point, not per-connector
5. **Host Authority**: All connector authority remains with host systems
