# 02: Operational Spine

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Spine** is the canonical entity graph for IntegrateWise. It is the single source of truth for all data: the graph structure, versioning, timeline, relationships, events, and provenance.

All Connectors sync data **into** the Spine. All Twins, Signals, and Capabilities query **from** the Spine. The Spine is not the system of record for day-to-day operations (Salesforce is); it is the system of record for business intelligence.

---

## 1. Responsibilities

The Spine owns:

- **Canonical Entity Graph**: All entities in a Workspace (Companies, Contacts, Deals, etc.)
- **Relationships**: All edges between entities (Company → Contact, Opportunity → Product)
- **Timeline**: Immutable event log showing when each entity/relationship changed
- **Versioning**: Multi-version concurrency control (MVCC) allowing temporal queries
- **Provenance**: Who changed what, when, and from which Connector
- **Event Stream**: Immutable audit log for compliance and signal generation

---

## 2. Tenant & Workspace Hierarchy

### Tenant
```json
{
  "id": "tnt_acme-corp",
  "name": "Acme Corporation",
  "status": "active|suspended|deleted",
  "createdAt": "2024-01-01T00:00:00Z",
  "deletedAt": null,
  "metadata": {}
}
```

### Workspace (Workspace owns all data below it)
```json
{
  "id": "wsp_sales-2024",
  "tenantId": "tnt_acme-corp",
  "name": "Sales 2024",
  "status": "active|archived|deleted",
  "createdAt": "2024-01-01T00:00:00Z",
  "deletedAt": null,
  "config": {
    "entityTypes": ["Company", "Contact", "Opportunity", ...],
    "maxEntities": 1000000,
    "retentionDays": 7
  }
}
```

---

## 3. Entity Model

### Generic Entity
```json
{
  "id": "ent_abc123",                // Canonical ID (Spine-assigned)
  "workspaceId": "wsp_sales-2024",
  "type": "Contact|Company|Deal|...", // Entity type
  "externalId": "000123456@salesforce", // ID in source system
  "data": {
    "name": "Alice Smith",
    "email": "alice@acme.com",
    "phone": "+1-555-0100",
    "customField": "value"
  },
  "metadata": {
    "source": "con_salesforce-prod",  // Which Connector ingested
    "lastSyncAt": "2024-07-05T12:00:00Z",
    "lastModifiedBy": "usr_admin",
    "tags": ["vip", "priority"]
  },
  "versionId": "v_xyz789",            // Current version
  "deletedAt": null,                  // null = active; timestamp = soft deleted
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-07-05T12:00:00Z"
}
```

### Entity Type Definition
```json
{
  "id": "ent_type_contact",
  "workspaceId": "wsp_sales-2024",
  "name": "Contact",
  "baseFields": {
    "name": { "type": "string", "required": true },
    "email": { "type": "string", "format": "email" },
    "phone": { "type": "string" },
    "company": { "type": "ref", "refType": "Company" }
  },
  "customFields": {
    "leadScore": { "type": "number", "default": 0 },
    "source": { "type": "string", "enum": ["inbound", "outbound", "import"] }
  },
  "indexes": [
    { "fields": ["email"], "unique": true },
    { "fields": ["externalId"], "sparse": true }
  ]
}
```

---

## 4. Relationships

Relationships capture edges between entities with rich metadata:

### Relationship Model
```json
{
  "id": "rel_comp-to-contact",
  "workspaceId": "wsp_sales-2024",
  "fromEntityId": "ent_company_123",  // Company
  "toEntityId": "ent_contact_456",    // Contact
  "relationType": "works_at|owns|...", // Relationship type
  "metadata": {
    "title": "CEO",
    "department": "C-Suite",
    "startDate": "2020-01-01"
  },
  "versionId": "v_xyz789",
  "createdAt": "2020-01-01T00:00:00Z",
  "updatedAt": "2024-07-05T12:00:00Z",
  "deletedAt": null
}
```

### Relationship Type Definition
```json
{
  "id": "rel_type_works_at",
  "workspaceId": "wsp_sales-2024",
  "name": "works_at",
  "fromType": "Contact",
  "toType": "Company",
  "bidirectional": true,  // Both directions queryable
  "metadata": {
    "title": { "type": "string" },
    "department": { "type": "string" },
    "startDate": { "type": "date" }
  }
}
```

---

## 5. Timeline Model

Every entity and relationship change is recorded with **immutable** timeline entries:

### Timeline Entry
```json
{
  "id": "tml_xyz789",
  "workspaceId": "wsp_sales-2024",
  "entityId": "ent_deal_123",           // Which entity changed
  "versionId": "v_new",                // New version after change
  "changeType": "created|updated|deleted|merged|restored",
  "previousVersionId": "v_old",        // Link to prior version
  "delta": {
    // Only fields that changed
    "name": { "old": "Old Deal Name", "new": "New Deal Name" },
    "value": { "old": 50000, "new": 75000 }
  },
  "source": {
    "connectorId": "con_salesforce-prod",
    "externalId": "000123456@salesforce",
    "reason": "User synced manually"
  },
  "actor": {
    "userId": "usr_alice",           // If human-initiated
    "systemId": "sys_auto-sync"      // If system-initiated
  },
  "timestamp": "2024-07-05T12:00:00Z",
  "metadata": {
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0...",
    "approvalToken": "tok_gov_abc123" // If approval-gated
  }
}
```

---

## 6. Versioning & Multi-Version Concurrency Control (MVCC)

### Version Model
```json
{
  "id": "v_xyz789",
  "entityId": "ent_deal_123",
  "workspaceId": "wsp_sales-2024",
  "versionNumber": 42,                 // Sequential
  "parentVersionId": "v_parent",       // Link to prior version
  "snapshotData": {
    // Full entity state at this version
    "name": "Deal Name",
    "value": 75000,
    // ... all fields
  },
  "metadata": {
    "createdAt": "2024-07-05T12:00:00Z",
    "createdBy": "usr_alice|con_salesforce-prod",
    "reason": "User update|Connector sync"
  }
}
```

**Benefits**:
- Temporal queries: "What was Deal #123's value on Jan 1?"
- Conflict detection: "Did the same field change in two different versions?"
- Rollback: Revert to prior version without data loss
- Audit: Full change history for compliance

---

## 7. Event Model

The Spine emits events for every state change:

### Event
```json
{
  "id": "evt_deal_closed_xyz",
  "workspaceId": "wsp_sales-2024",
  "aggregateType": "Entity|Relationship",
  "aggregateId": "ent_deal_123",
  "eventType": "entity.created|entity.updated|entity.deleted|relationship.created|relationship.deleted",
  "versionId": "v_xyz789",             // Which version triggered this event
  "delta": {
    "name": { "old": "Old Name", "new": "New Name" }
  },
  "source": {
    "connectorId": "con_salesforce-prod",
    "reason": "User sync"
  },
  "timestamp": "2024-07-05T12:00:00Z",
  "metadata": {}
}
```

**Event Subscribers**:
- Signal Engine: Detects patterns (e.g., "Deal closed = potential upsell signal")
- Memory System: Records facts for Twin's long-term memory
- Workflow Engine: Triggers automations
- Audit Log: Compliance record

---

## 8. Merge & Conflict Resolution

When duplicate entities are detected (e.g., same contact in multiple Connectors):

### Merge Strategy
```json
{
  "id": "merge_abc123",
  "workspaceId": "wsp_sales-2024",
  "mergeType": "entity|relationship",
  "sourceId": "ent_contact_primary",   // Keep this
  "targetId": "ent_contact_duplicate", // Delete this
  "fieldMergeRules": {
    "name": "keep_newer",              // Use newer value
    "phone": "keep_primary",           // Use primary's value
    "email": "merge",                  // Combine (store both)
    "customField": "keep_target"       // Use duplicate's value
  },
  "relationshipRedirection": {
    // All relationships pointing to target now point to source
    "Works_at": "contact_primary → company" // Redirected
  },
  "timestamp": "2024-07-05T12:00:00Z",
  "approvedBy": "usr_data_steward",
  "status": "pending|approved|executed|rejected"
}
```

---

## 9. Soft vs. Hard Deletion

### Soft Deletion (default)
```json
{
  "id": "ent_contact_123",
  "deletedAt": "2024-07-05T12:00:00Z",  // Soft deleted
  "deletedBy": "usr_alice",
  "deletionReason": "duplicate|incorrect|requested"
}
```

**Behavior**:
- Entity hidden from normal queries
- Retained in timeline/audit log
- Recoverable (restore endpoint)
- Relationships soft-deleted too

### Hard Deletion (GDPR, compliance)
Only after retention window (configurable per workspace):
- Irreversibly removes entity and all versions from Spine
- Timeline entries anonymized (user names removed)
- Audit trail retained for "who deleted" but not "what was deleted"

---

## 10. Spine APIs

### Entity CRUD
```
GET /api/spine/workspaces/{workspaceId}/entities/{entityId}
  → Returns current version

GET /api/spine/workspaces/{workspaceId}/entities/{entityId}/versions
  → Returns version history

GET /api/spine/workspaces/{workspaceId}/entities/{entityId}/versions/{versionId}
  → Returns specific historical version

POST /api/spine/workspaces/{workspaceId}/entities
  → Create new entity (Connector use)

PUT /api/spine/workspaces/{workspaceId}/entities/{entityId}
  → Update entity

DELETE /api/spine/workspaces/{workspaceId}/entities/{entityId}
  → Soft delete (add deletedAt)

POST /api/spine/workspaces/{workspaceId}/entities/{entityId}/restore
  → Restore soft-deleted entity
```

### Relationship CRUD
```
GET /api/spine/workspaces/{workspaceId}/relationships/{relationshipId}
POST /api/spine/workspaces/{workspaceId}/relationships
PUT /api/spine/workspaces/{workspaceId}/relationships/{relationshipId}
DELETE /api/spine/workspaces/{workspaceId}/relationships/{relationshipId}
GET /api/spine/workspaces/{workspaceId}/entities/{entityId}/relationships
  → All relationships for an entity
```

### Timeline & Versioning
```
GET /api/spine/workspaces/{workspaceId}/timeline
  → All events (paginated)

GET /api/spine/workspaces/{workspaceId}/timeline/entity/{entityId}
  → Timeline for specific entity

POST /api/spine/workspaces/{workspaceId}/query-at-time
  Body: { "asOf": "2024-01-01T00:00:00Z", "entityId": "...", ... }
  → Query entity state at historical timestamp
```

### Graph Traversal
```
GET /api/spine/workspaces/{workspaceId}/graph/traverse
  Query: {
    "startEntityId": "ent_company_123",
    "depth": 2,
    "relationshipTypes": ["works_at", "owns"],
    "filters": { "type": "Contact", ... }
  }
  → Returns connected entities up to depth N
```

---

## 11. Storage Implementation (Cloudflare D1)

### Tables

**entities**
- id, workspaceId, type, externalId, versionId, data (JSON), metadata (JSON), deletedAt, createdAt, updatedAt

**entity_versions**
- id, entityId, versionNumber, parentVersionId, snapshotData (JSON), createdAt, createdBy

**relationships**
- id, workspaceId, fromEntityId, toEntityId, relationType, metadata (JSON), versionId, deletedAt, createdAt, updatedAt

**timeline**
- id, workspaceId, entityId, versionId, changeType, delta (JSON), source (JSON), actor (JSON), timestamp

**events**
- id, workspaceId, aggregateType, aggregateId, eventType, versionId, delta (JSON), source (JSON), timestamp

---

## 12. Failure Handling

### Version Conflict (Concurrent Writes)
**Problem**: Two Connectors update the same field simultaneously.  
**Detection**: MVCC detects conflicting versions.  
**Resolution**:
- Mark conflict in timeline
- Merge rule applied (newest-wins by default)
- Alert data steward for manual review if critical field

### Merge Failure
**Problem**: Merge operation fails mid-transaction.  
**Recovery**:
- Rollback all changes to both entities
- Log error with full transaction state
- Alert data steward to retry

### Event Subscriber Failure
**Problem**: Signal Engine crashes while processing event.  
**Recovery**:
- Event remains in queue
- Automatic retry with exponential backoff
- Dead-letter queue after 3 failures
- Alert monitoring system

---

## 13. Extension Points

### Custom Entity Type
External systems can define new entity types:
```
POST /api/spine/workspaces/{workspaceId}/entity-types
  Body: { name: "CustomEntity", fields: { ... } }
```

### Custom Relationship Type
```
POST /api/spine/workspaces/{workspaceId}/relationship-types
  Body: { name: "custom_rel", fromType: "Contact", toType: "Company", ... }
```

### Event Subscription
Signal Engine, Workflows, and external systems subscribe to events:
```
POST /api/spine/workspaces/{workspaceId}/subscriptions
  Body: { eventType: "entity.updated", callbackUrl: "https://...", filter: { type: "Deal" } }
```

---

## Next Steps

- Read [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md) to understand workspace context
- Read [12 Entity Framework](./12-ENTITY-FRAMEWORK.md) for entity type standards
- Read [16 Observability](./16-OBSERVABILITY.md) for audit logging

---

**Version**: 1.0  
**Maintained By**: IntegrateWise Data Team  
**Last Updated**: July 5, 2026
