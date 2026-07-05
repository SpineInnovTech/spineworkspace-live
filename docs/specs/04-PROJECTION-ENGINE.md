# 04: Projection Engine

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Projection Engine** renders Spine data for a user according to their workspace context and layout. It handles pagination, filtering, sorting, personalization, and lazy loading.

A Projection is **not** a direct database query. It is a composed view of Spine data tailored to a user's role, persona, and preferences.

---

## 1. Responsibilities

The Projection Engine owns:

- **Data Rendering**: Transform Spine entities/relationships into user-facing views
- **Pagination**: Cursor-based pagination for infinite scrolling
- **Filtering**: Role-based, persona-based, and custom filters
- **Sorting**: Per-field sorting with user preferences
- **Lazy Loading**: Load details on-demand (entity details, relationships)
- **Personalization**: Different users see different data based on role/persona
- **Caching**: Cache frequently-accessed projections in KV

---

## 2. Projection Model

### Projection Request
```json
{
  "workspaceId": "wsp_sales-2024",
  "userId": "usr_alice@acme.com",
  "layoutId": "layout_sales-pipeline",
  "entityType": "Deal",
  
  "filters": {
    "stage": "prospecting",           // Entity field filter
    "value": ">100000",
    "owner": "{current_user}",        // Template substitution
    "tags": ["vip"]
  },
  
  "sort": [
    { "field": "value", "direction": "desc" },
    { "field": "createdAt", "direction": "asc" }
  ],
  
  "pagination": {
    "cursor": "next_page_cursor",      // Opaque cursor from prior response
    "limit": 20                        // Items per page
  },
  
  "includeRelationships": [
    "Company",                         // Related entities to include
    "Owner"
  ],
  
  "expand": {
    "Company": ["name", "industry", "revenue"],  // Which fields to include
    "Owner": ["name", "email"]
  }
}
```

### Projection Response
```json
{
  "workspaceId": "wsp_sales-2024",
  "layoutId": "layout_sales-pipeline",
  "entityType": "Deal",
  
  "items": [
    {
      "id": "ent_deal_123",
      "name": "ACME Enterprise Deal",
      "value": 250000,
      "stage": "prospecting",
      "owner": {
        "id": "ent_user_456",
        "name": "Alice Smith",
        "email": "alice@acme.com"
      },
      "company": {
        "id": "ent_company_789",
        "name": "ACME Corp",
        "industry": "Technology"
      },
      "signals": [
        { "type": "revenue-at-risk", "score": 0.8 }
      ],
      "actions": [
        { "type": "close-deal", "label": "Close Deal", "enabled": true },
        { "type": "request-discount", "label": "Request Discount", "enabled": true }
      ]
    },
    // ... more items
  ],
  
  "pagination": {
    "cursor": "next_page_cursor",      // Use in next request
    "hasMore": true,
    "count": 20,
    "totalCount": 432                  // Approximate
  },
  
  "metadata": {
    "fetchedAt": "2024-07-05T12:00:00Z",
    "cacheStatus": "HIT|MISS",
    "appliedFilters": {
      "stage": "prospecting",
      "value": ">100000",
      "owner": "usr_alice@acme.com"
    },
    "appliedSort": [
      { "field": "value", "direction": "desc" }
    ]
  }
}
```

---

## 3. Pagination Strategy (Cursor-Based)

### Why Cursor-Based, Not Offset-Based?

**Offset-based** (`LIMIT 20 OFFSET 100`):
- ❌ Slow for large offsets
- ❌ Unstable if data changes between requests
- ❌ Can skip or duplicate items

**Cursor-based**:
- ✅ O(1) lookup time
- ✅ Stable if data changes
- ✅ Efficient for infinite scrolling

### Cursor Implementation

```json
// A cursor encodes:
{
  "entityType": "Deal",
  "lastSeenId": "ent_deal_999",        // Last ID from prior page
  "lastSeenValue": 50000,              // Last sort value
  "direction": "next|prev",
  "timestamp": "2024-07-05T12:00:00Z"
}

// Encoded as: base64("Deal::ent_deal_999::50000::next::1720172400000")
// Returned to user as opaque string
```

### Cursor Query
```sql
SELECT * FROM entities
WHERE workspaceId = 'wsp_sales-2024'
  AND type = 'Deal'
  AND stage = 'prospecting'
  AND value > lastSeenValue              -- Sort field comparison
  AND value > 100000                     -- User filter
ORDER BY value DESC
LIMIT 21                                 -- Fetch 21 to detect "hasMore"
```

---

## 4. Persona-Based Personalization

### Persona Definition
```json
{
  "id": "persona_sales-rep",
  "workspaceId": "wsp_sales-2024",
  "name": "Sales Rep",
  "description": "Field sales representative",
  
  "defaultFilters": {
    "owner": "{current_user}",         // Only my deals
    "stage": "!=closed-lost"           // Hide lost deals
  },
  
  "visibleEntityTypes": ["Deal", "Company", "Contact", "Activity"],
  "hiddenEntityTypes": ["Invoice", "Contract"],
  
  "defaultSort": [
    { "field": "value", "direction": "desc" }
  ],
  
  "defaultExpand": {
    "Company": ["name", "industry", "revenue"],
    "Contact": ["name", "email", "phone"]
  },
  
  "cardFields": [                       // Fields shown on card/list item
    "name", "value", "stage", "owner", "company"
  ],
  
  "detailFields": [                     // Fields shown on detail view
    "name", "value", "stage", "probability",
    "expected-close-date", "owner", "company",
    "description", "notes", "signals"
  ],
  
  "actions": [
    "view-details", "edit", "close-deal",
    "request-discount", "add-activity"
  ]
}
```

### Persona Selection
- User can switch personas in workspace settings
- Workspace has default persona (e.g., "sales-rep")
- Admin can define company-wide personas
- External users can have restricted personas

---

## 5. Projection APIs

### Fetch Projection
```
POST /api/workspaces/{workspaceId}/projections/query
Headers:
  Authorization: Bearer {token}
  X-Workspace-Id: {workspaceId}

Body: {
  "layoutId": "layout_sales-pipeline",
  "entityType": "Deal",
  "filters": { ... },
  "sort": [ ... ],
  "pagination": { "limit": 20 }
}

Response: {
  "items": [ ... ],
  "pagination": { "cursor": "...", "hasMore": true },
  "metadata": { ... }
}
```

### Fetch Projection Detail
```
GET /api/workspaces/{workspaceId}/projections/{entityId}

Response: {
  "id": "ent_deal_123",
  "type": "Deal",
  "data": { ... },
  "relationships": {
    "Company": { ... },
    "Owner": { ... }
  },
  "signals": [ ... ],
  "timeline": [ ... ],
  "actions": [ ... ]
}
```

### List Projections (Layouts)
```
GET /api/workspaces/{workspaceId}/layouts

Response: [
  {
    "id": "layout_sales-pipeline",
    "name": "Sales Pipeline",
    "type": "kanban",
    "entityType": "Deal"
  },
  ...
]
```

---

## 6. Caching Strategy

### KV Cache Layers

**Layer 1: Persona Defaults**
```
projection:persona:{personaId}
TTL: 24 hours (rarely changes)
```

**Layer 2: Layout Config**
```
projection:layout:{layoutId}
TTL: 1 hour (user customizable)
```

**Layer 3: User Preferences**
```
projection:user:{userId}:workspace:{workspaceId}
TTL: 15 minutes (changes on every interaction)
```

**Layer 4: Query Result**
```
projection:query:{hash(workspaceId+entityType+filters+sort)}
TTL: 5 minutes (depends on data freshness)
```

### Cache Invalidation
- **On Spine Update**: Invalidate Layer 4 caches for affected entity type
- **On User Filter Change**: Invalidate Layer 3 and Layer 4
- **On Layout Edit**: Invalidate Layer 2
- **Manual**: User can force refresh (Ctrl+R)

---

## 7. State Transitions

```
User Opens Workspace
  ↓
Select Layout (or use default)
  ↓
Load Persona Defaults (from KV cache)
  ↓
Apply User Filters (role-based, custom)
  ↓
Generate Cursor Query
  ↓
Query Spine (from D1)
  ↓
Fetch Related Entities (async)
  ↓
Render Projection
  ↓
User Scrolls / Changes Filter
  ↓
Fetch Next Cursor Page
  ↓
Invalidate Cache / Update UI
```

---

## 8. Failure Handling

### Cache Miss (Layer 4)
**Problem**: Projection query result not in cache.  
**Resolution**:
- Query Spine directly
- Populate cache
- Return result

### Slow Query
**Problem**: Spine query takes >5 seconds.  
**Resolution**:
- Return partial results (first page) immediately
- Continue fetching in background
- Return full results in follow-up request

### Entity Not Found
**Problem**: User requests detail for deleted entity.  
**Resolution**:
- Check if soft-deleted (return with deletedAt flag)
- Return 404 if hard-deleted

### Relationship Expansion Timeout
**Problem**: Expanding 10 related entities takes too long.  
**Resolution**:
- Return parent entity with relationship IDs
- Lazy-load related entities on user request
- Cache expanded versions for 5 minutes

---

## 9. Extension Points

### Custom Projection Handler
External systems can define custom projection logic:
```
POST /api/workspaces/{workspaceId}/custom-projections
  Body: {
    "name": "my-projection",
    "handler": "https://external-handler.com/projection",
    "cacheTTL": 300
  }
```

### Custom Filter
```
POST /api/workspaces/{workspaceId}/custom-filters
  Body: {
    "name": "high-value-deals",
    "filter": { "value": ">250000", "stage": "!=closed-lost" }
  }
```

---

## Next Steps

- Read [05 Capability Fabric](./05-CAPABILITY-FABRIC.md) to understand action triggering
- Read [18 UI & Design System](./18-UI-DESIGN-SYSTEM.md) for component rendering
- Read [04 Projection Engine](./04-PROJECTION-ENGINE.md) for pagination examples

---

**Version**: 1.0  
**Maintained By**: IntegrateWise Frontend Team  
**Last Updated**: July 5, 2026
