# Discovery Contract v1.0

**Status:** Production-Ready (Tier 1 MVP)
**Version:** 1.0
**Last Updated:** Phase 2e - Tier 1 Complete

## Overview

The Discovery Contract defines what consumers learn about the ecosystem when they authenticate. It enables clients (web, mobile, AI) to understand what they can do and what personalization applies.

## Endpoint

```
GET /api/v1/discovery
Authorization: Bearer <jwt_token>
```

## Request

```json
{
  "device": "web|mobile|api",
  "locale": "en-US",
  "version": "1.0"
}
```

## Response

```json
{
  "identity": {
    "user_id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "roles": ["admin|owner|member|viewer"],
    "permissions": ["read:all|write:all|execute:all|approve:all"]
  },
  "tenant": {
    "id": "tenant-uuid",
    "name": "Company Name",
    "slug": "company-slug",
    "plan": "free|pro|enterprise",
    "status": "active|trial|suspended"
  },
  "workspace": {
    "id": "workspace-uuid",
    "name": "Default",
    "type": "production|sandbox"
  },
  "capabilities": {
    "projections": [
      {
        "type": "workspace",
        "label": "Workspace",
        "description": "Unified workspace dashboard",
        "available": true,
        "tier_required": "free"
      },
      {
        "type": "customer-success",
        "label": "Customer Success",
        "description": "Customer health and renewals",
        "available": true,
        "tier_required": "pro"
      },
      {
        "type": "executive",
        "label": "Executive Dashboard",
        "description": "Key metrics and forecast",
        "available": true,
        "tier_required": "enterprise"
      },
      {
        "type": "twin-interface",
        "label": "AI Twin",
        "description": "AI assistant interface",
        "available": false,
        "tier_required": "enterprise",
        "reason": "Feature not available on current plan"
      }
    ],
    "actions": [
      {
        "id": "entity360",
        "name": "View Entity 360",
        "description": "View complete entity context",
        "available": true
      },
      {
        "id": "query-memory",
        "name": "Query Memory",
        "description": "Search adaptive memory",
        "available": true
      },
      {
        "id": "save-memory",
        "name": "Save Memory",
        "description": "Add to adaptive memory",
        "available": true
      },
      {
        "id": "execute-capability",
        "name": "Execute Capability",
        "description": "Execute a named business action",
        "available": false,
        "reason": "Tier restriction (requires pro)"
      }
    ]
  },
  "features": {
    "timeline": {
      "enabled": true,
      "description": "Continuity timeline for entity"
    },
    "signals": {
      "enabled": true,
      "description": "Risk and opportunity signals"
    },
    "chat": {
      "enabled": true,
      "description": "AI-powered chat interface"
    },
    "search": {
      "enabled": true,
      "description": "Global entity search"
    },
    "audit": {
      "enabled": true,
      "description": "Audit trail access"
    },
    "exports": {
      "enabled": false,
      "reason": "Tier restriction (requires enterprise)"
    }
  },
  "navigation": {
    "primary": [
      { "label": "Workspace", "route": "/workspace", "icon": "layout-grid" },
      { "label": "Entities", "route": "/entities", "icon": "users" },
      { "label": "Intelligence", "route": "/intelligence", "icon": "brain" },
      { "label": "Settings", "route": "/settings", "icon": "settings" }
    ],
    "secondary": [
      { "label": "Help", "route": "https://help.integratewise.ai", "external": true }
    ]
  },
  "personalization": {
    "tier": "pro",
    "device": "web",
    "device_capabilities": {
      "camera": false,
      "location": false,
      "notifications": true
    },
    "ui_theme": "light",
    "language": "en-US",
    "timezone": "UTC"
  },
  "limits": {
    "api_requests_per_minute": 100,
    "memory_items": 10000,
    "concurrent_sessions": 5,
    "export_size_mb": 0
  },
  "metadata": {
    "api_version": "v1",
    "timestamp": "2026-06-30T10:00:00Z",
    "request_id": "req-uuid",
    "cache_ttl": 300
  }
}
```

## Implementation

### Status
- **Tier 1 MVP:** Response returns static structure with user/tenant/workspace identity
- **Phase 2e:** Expanded with all capabilities, features, and gating rules
- **Phase 3:** Dynamic based on user actions and AI learning

### Code Location
```
services/gateway/src/routes/discovery.ts
```

### Pattern
```typescript
router.get('/api/v1/discovery', async (c) => {
  const identity = c.get('identity') // From auth middleware
  
  // Fetch user's workspace and tier from database
  const workspace = await getWorkspace(identity.tenantId)
  const tier = await getUserTier(identity.userId)
  
  // Build discovery response with gating applied
  const discovery = buildDiscovery({
    identity,
    workspace,
    tier,
    device: c.req.query('device') || 'web',
  })
  
  // Apply context gating to capabilities
  return c.json(applyGating(discovery, identity))
})
```

### Caching

Discovery response is cached client-side for 5 minutes (300 seconds). Clients should:
1. Call discovery endpoint on app start
2. Cache response in localStorage
3. Refresh cache every 5 minutes or on app focus
4. Invalidate cache on logout

### Usage

**Web Frontend:**
```typescript
const discovery = await gatewaySDK.getDiscovery()

// Check if user can access projection
if (discovery.capabilities.projections.find(p => p.type === 'executive' && p.available)) {
  // Show executive dashboard
}

// Check if feature is enabled
if (discovery.features.exports.enabled) {
  // Show export button
}

// Apply tier restrictions
const limit = discovery.limits.api_requests_per_minute
```

**Mobile Frontend:**
```typescript
const discovery = await gatewaySDK.getDiscovery({ device: 'mobile' })

// Mobile-specific features
if (discovery.personalization.device_capabilities.notifications) {
  // Enable push notifications
}
```

**API Client:**
```typescript
const discovery = await gatewaySDK.getDiscovery()

// Validate before making requests
if (!discovery.capabilities.actions.find(a => a.id === 'execute-capability' && a.available)) {
  throw new Error('Capability execution not available on your plan')
}
```

## Gating Rules

Discovery response applies the following gating:

### Tier-Based
- **Free:** workspace, entities, search, signals only
- **Pro:** + memory, timeline, chat, capabilities
- **Enterprise:** + exports, audit, governance, twin

### Role-Based
- **Owner:** Full access to all features
- **Admin:** All except governance and exports
- **Member:** All except exports and audit
- **Viewer:** Read-only access to workspace and entities

### Device-Based
- **Web:** Full feature set
- **Mobile:** Simplified UI, camera/location disabled
- **API:** No UI features, all data operations

## Error Responses

**401 Unauthorized**
```json
{
  "code": "UNAUTHORIZED",
  "message": "Invalid or missing authentication token"
}
```

**403 Forbidden**
```json
{
  "code": "FORBIDDEN",
  "message": "User does not have access to this tenant"
}
```

**500 Internal Server Error**
```json
{
  "code": "DISCOVERY_ERROR",
  "message": "Failed to build discovery response"
}
```

## Versioning

Discovery API uses semantic versioning:
- **Major:** Breaking changes to response structure
- **Minor:** New fields added (backward compatible)
- **Patch:** Bug fixes

Current version: `v1` (stable)

Next major version planned for Phase 3 with governance additions.

---

**Usage:** Clients call this endpoint after login to understand what the ecosystem offers them. All UI elements, features, and capabilities should respect the discovery response.
