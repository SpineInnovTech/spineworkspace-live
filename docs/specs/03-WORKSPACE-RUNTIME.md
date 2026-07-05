# 03: Workspace Runtime

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Workspace** is the runtime context for a user's work session. It contains the user's personalized view of Spine data, the modules they have enabled, the layout configuration, and the execution history.

Think of Workspace as "the operating system context" — every request (query, action, approval) happens **within** a workspace context.

---

## 1. Workspace Definition

```json
{
  "id": "wsp_sales-2024",
  "tenantId": "tnt_acme-corp",
  "name": "Sales 2024",
  "description": "Sales team workspace",
  "status": "active|archived|deleted",
  
  "context": {
    "entityTypes": ["Company", "Contact", "Deal", "Activity"],
    "visibleToRoles": ["sales", "manager", "admin"],
    "defaultPersona": "sales-analyst",
    "maxUsers": 100,
    "apiRateLimit": 10000
  },
  
  "modules": {
    "projection": true,      // Rendering engine enabled
    "twin": true,            // AI agent enabled
    "signals": true,         // Signal detection enabled
    "capabilities": true,    // Capability execution enabled
    "governance": true,      // Approval chains enabled
    "marketplace": false     // Extensions disabled
  },
  
  "config": {
    "retentionDays": 90,
    "archiveAfterDays": 365,
    "maxEntities": 1000000,
    "maxActivityEvents": 10000000,
    "dataRedactionEnabled": false
  },
  
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-07-05T12:00:00Z",
  "deletedAt": null
}
```

---

## 2. Workspace Lifecycle

### Stages

```
PENDING
  ↓ (User confirms)
ACTIVE
  ├─→ ARCHIVED (User initiates)
  └─→ DELETED (Auto after retention)
```

### State Transitions

**PENDING → ACTIVE**
- Prerequisites: 
  - At least one Connector configured
  - At least one user assigned
- Actions:
  - Initialize Spine
  - Load entity type definitions
  - Enable modules per config

**ACTIVE → ARCHIVED**
- User-initiated (e.g., end of fiscal year)
- Timeline and entities remain accessible for query
- New changes not allowed
- Projections read-only

**ACTIVE → DELETED** (or ARCHIVED → DELETED)
- Auto-triggered after `config.archiveAfterDays`
- Soft delete by default
- Hard delete only with explicit SRE action

---

## 3. User Context

Every request carries a **User Context** object:

```json
{
  "userId": "usr_alice@acme.com",
  "workspaceId": "wsp_sales-2024",
  "tenantId": "tnt_acme-corp",
  
  "identity": {
    "email": "alice@acme.com",
    "name": "Alice Smith",
    "roles": ["sales", "manager"],    // Role-based access
    "permissions": ["read:entity", "write:activity", "approve:capability"],
    "sso": {
      "provider": "okta",
      "externalId": "user_abc123@okta"
    }
  },
  
  "workspace": {
    "id": "wsp_sales-2024",
    "persona": "sales-analyst",        // User-specific persona
    "preferredLayouts": ["pipeline-view", "activity-feed"],
    "filters": {
      "defaultRegion": "NA",
      "defaultTeam": "enterprise-sales",
      "hiddenEntityTypes": []
    }
  },
  
  "session": {
    "sessionId": "sess_xyz789",
    "startTime": "2024-07-05T08:00:00Z",
    "lastActivity": "2024-07-05T12:00:00Z",
    "expiresAt": "2024-07-05T18:00:00Z",
    "mfaVerified": true
  },
  
  "capabilities": {
    "canExecuteCapability": true,
    "canApproveCapability": true,
    "canDeleteEntity": false,
    "canManageConnectors": false
  }
}
```

---

## 4. Workspace Modules

Each Workspace enables different subsystems based on team needs:

### Module: Projection Engine
- **Purpose**: Render Spine data for the user
- **Config**: Layout definitions, cursor strategy, pagination
- **Inputs**: Workspace context, query parameters
- **Outputs**: Rendered views (JSON, UI components)

### Module: Twin Runtime
- **Purpose**: AI agent that observes signals and makes proposals
- **Config**: Confidence threshold, memory layers, prompt templates
- **Inputs**: Signals, workspace context, user feedback
- **Outputs**: Proposals, recommendations

### Module: Signal Engine
- **Purpose**: Detect patterns in Spine data
- **Config**: Detection rules, aggregation strategy
- **Inputs**: Entity events from Spine
- **Outputs**: Signals, insights

### Module: Capability Fabric
- **Purpose**: Invoke and track capability execution
- **Config**: Registered capabilities, versioning policy
- **Inputs**: Capability invocation requests
- **Outputs**: Execution status, results

### Module: Governance Engine
- **Purpose**: Decide if capability needs human approval
- **Config**: Approval chains, confidence thresholds
- **Inputs**: Capability proposal, user role, context
- **Outputs**: Approval token or auto-execute flag

### Module: Marketplace
- **Purpose**: List and install extensions
- **Config**: Available extensions, billing model
- **Inputs**: Installation request
- **Outputs**: Installed extension, usage events

---

## 5. Layout Configuration

Users see data through **Layouts** — customizable views defined per workspace:

### Layout Definition
```json
{
  "id": "layout_sales-pipeline",
  "workspaceId": "wsp_sales-2024",
  "name": "Sales Pipeline",
  "type": "kanban|table|chart|map|custom",
  
  "config": {
    "entityType": "Deal",
    
    // Kanban-specific
    "groupBy": "stage",                // Deal stage
    "orderBy": "value:desc",           // Sort within group
    "cardFields": ["name", "value", "owner"],
    "swimlanes": {
      "stage": ["prospecting", "qualified", "proposal", "negotiation", "closed-won"]
    },
    
    // Filtering
    "filters": {
      "owner": "{current_user}",       // Template: current user
      "value": ">100000",              // Only deals >$100k
      "stage": "!=closed-lost"
    },
    
    // Personalization
    "persona": "sales-rep",
    "columns": ["deal_name", "company", "value", "stage", "owner"],
    "actions": ["view-details", "edit", "close-deal", "request-discount"]
  },
  
  "createdAt": "2024-01-01T00:00:00Z",
  "createdBy": "usr_alice"
}
```

---

## 6. Workspace APIs

### Workspace CRUD
```
GET /api/workspaces/{workspaceId}
  → Return workspace config

PUT /api/workspaces/{workspaceId}
  → Update workspace config

DELETE /api/workspaces/{workspaceId}
  → Archive workspace

POST /api/workspaces/{workspaceId}/restore
  → Restore archived workspace
```

### User Context
```
GET /api/workspaces/{workspaceId}/context
  → Return authenticated user's context

PUT /api/workspaces/{workspaceId}/context/persona
  Body: { "persona": "sales-analyst" }
  → Update user's persona
```

### Module Management
```
POST /api/workspaces/{workspaceId}/modules/{moduleId}/enable
  → Enable Twin, Signal, Marketplace, etc.

POST /api/workspaces/{workspaceId}/modules/{moduleId}/disable
  → Disable a module
```

### Layout Management
```
GET /api/workspaces/{workspaceId}/layouts
  → List all layouts in workspace

POST /api/workspaces/{workspaceId}/layouts
  Body: { layout definition }
  → Create new layout

PUT /api/workspaces/{workspaceId}/layouts/{layoutId}
  → Update layout

DELETE /api/workspaces/{workspaceId}/layouts/{layoutId}
  → Delete layout
```

---

## 7. Workspace State Transitions

### Entity Workflow
```
User opens Workspace
  ↓
Load User Context (roles, permissions, session)
  ↓
Load Workspace Config (modules, layouts, entity types)
  ↓
Fetch Spine Snapshot (entities, relationships at this moment)
  ↓
Apply User Filters (persona, role, custom filters)
  ↓
Render Layouts (Projection Engine)
  ↓
Subscribe to Events (Spine changes, Signals, proposals)
  ↓
User Interact (view, approve, execute capability)
  ↓
Record Activity (Activity event in Spine)
  ↓
Notify Observers (Workflows, Governance, Audit)
```

---

## 8. Workspace Persistence

### In-Memory Cache (Cloudflare KV)
```
workspace:{workspaceId}
  ├─ config
  ├─ user_context:{userId}
  ├─ active_session:{sessionId}
  └─ entity_snapshot:latest
```

**TTL**: 15 minutes (refreshed on each request)

### Database Storage (Cloudflare D1)
```
workspaces table
  - id, tenantId, name, status, modules (JSON), config (JSON), createdAt, updatedAt

workspace_layouts table
  - id, workspaceId, name, config (JSON), createdAt, createdBy

workspace_activity table
  - id, workspaceId, userId, action, entityId, timestamp
```

---

## 9. Failure Handling

### Missing User Context
**Problem**: User context not available (expired session, token revoked).  
**Resolution**:
- Redirect to login
- Clear session from KV
- Return 401 Unauthorized

### Workspace Not Found
**Problem**: User requests deleted or non-existent workspace.  
**Resolution**:
- Check if user has permission to this workspace
- Return 404 if not found
- Return 403 if no permission

### Module Load Failure
**Problem**: A module (Twin, Signal) fails to initialize.  
**Resolution**:
- Mark module as "degraded"
- Log error to observability
- Return degraded status in workspace context
- User can still query Spine; AI/Signals unavailable

### Activity Event Overflow
**Problem**: Too many activity events (workspace log full).  
**Resolution**:
- Archive old events (>90 days by default)
- Alert workspace admin
- Return 429 if append rate exceeds quota

---

## 10. Extension Points

### Custom Persona
External systems can define new personas:
```
POST /api/workspaces/{workspaceId}/personas
  Body: { name: "account-executive", filters: { ... }, layout: "..." }
```

### Custom Layout Type
```
POST /api/workspaces/{workspaceId}/custom-layout-types
  Body: { name: "gantt", schema: { ... } }
```

### Workspace Event Subscription
Workflows and custom systems subscribe to workspace events:
```
POST /api/workspaces/{workspaceId}/subscriptions
  Body: { event: "user.joined", callback: "https://..." }
```

---

## Next Steps

- Read [04 Projection Engine](./04-PROJECTION-ENGINE.md) to understand rendering
- Read [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md) for detailed context model
- Read [18 UI & Design System](./18-UI-DESIGN-SYSTEM.md) for layout examples

---

**Version**: 1.0  
**Maintained By**: IntegrateWise Platform Team  
**Last Updated**: July 5, 2026
