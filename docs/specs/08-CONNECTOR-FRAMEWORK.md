# 08: Connector Framework

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The **Connector Framework** integrates external systems of record (Salesforce, HubSpot, Jira, Google Workspace, etc.) into the Spine. Connectors are standardized, event-driven sync adapters that maintain bidirectional consistency.

---

## 1. Responsibilities

The Connector Framework owns:

- **Authentication**: OAuth 2.0 + credential storage (Nango)
- **Schema Mapping**: Source → Spine entity model translation
- **Incremental Sync**: Pull deltas, avoid full refreshes
- **Bidirectional Consistency**: Push entity changes back to source
- **Error Recovery**: Retry, conflict resolution, audit trail
- **Metadata**: Which entities map to which sources

---

## 2. Connector Lifecycle

### Registration
```json
{
  "id": "con_salesforce-prod",
  "tenantId": "tnt_acme-corp",
  "type": "salesforce",
  "auth": {
    "provider": "nango",
    "connectionId": "nango_conn_abc123",
    "scopes": ["read:accounts", "read:contacts", "write:deals"]
  },
  "sync": {
    "mode": "incremental|full",
    "schedule": "every 5 minutes",
    "lastSyncAt": "2024-07-05T12:00:00Z"
  },
  "entities": {
    "Account": "Company",
    "Contact": "Contact",
    "Opportunity": "Deal"
  },
  "status": "active|paused|error"
}
```

### Schema Mapping
```json
{
  "sourceEntity": "Contact",
  "spineEntity": "Contact",
  "fieldMappings": [
    { "source": "Id", "spine": "externalId", "required": true },
    { "source": "Name", "spine": "data.name", "transform": "upper" },
    { "source": "Email", "spine": "data.email", "validate": "email" }
  ]
}
```

---

## 3. Sync Modes

### Incremental (Default)
- Read `lastSyncAt` timestamp from Connector record
- Query source for `updated > lastSyncAt`
- Update Spine with deltas
- Handle conflicts via Governance rules

### Full Refresh
- Scheduled weekly or on-demand
- Re-fetch all entities, compare to Spine
- Reconcile discrepancies
- Log all changes to audit trail

---

## 4. Bidirectional Push

When a Twin executes a Capability that modifies an entity:

```
Twin executes Capability
    ↓
Capability invokes Connector.push({ent_id, delta})
    ↓
Connector validates permission in source system
    ↓
Connector applies change to source
    ↓
Connector publishes event to Timeline
    ↓
Spine updates entity.metadata.lastModifiedBy
```

---

## 5. Inputs & Outputs

### Inputs
- **Sync Trigger** (schedule, manual, webhook)
- **Entity Requests** (Spine queries for missing data)
- **Write Requests** (Capability → entity delta)
- **Credential Refresh** (from Nango)

### Outputs
- **Entity Stream** (new/updated entities for Spine)
- **Event Log** (sync start, complete, errors)
- **Metadata** (lastSyncAt, conflicts, errors)
- **Audit Trail** (who changed what in source)

---

## 6. APIs

```
POST /connectors
  input: { type, tenantId, auth_code }
  output: { id, status: "connected" }

GET /connectors/{connectorId}
  output: { id, type, status, lastSyncAt, errorCount }

POST /connectors/{connectorId}/sync
  input: { mode: "incremental|full", dryRun?: bool }
  output: { syncId, status: "running", progress: 0.X }

POST /connectors/{connectorId}/push
  input: { externalId, delta: {...} }
  output: { pushed: true, timestamp }

GET /connectors/{connectorId}/conflicts
  output: { conflicts: [{sourceId, spineId, field, sourceValue, spineValue}...] }

POST /connectors/{connectorId}/resolve-conflict
  input: { conflictId, resolution: "source|spine|custom" }
  output: { resolved: true }
```

---

## 7. Events

- `connector.sync_started` → Observability
- `connector.sync_complete` → Timeline
- `connector.conflict_detected` → Governance
- `connector.push_failed` → Error handling

---

## 8. Failure Handling

- **Auth Expired**: Trigger Nango refresh, queue retry
- **Rate Limited**: Exponential backoff, respect source limits
- **Validation Failed**: Log to conflicts table, alert operator
- **Source Unavailable**: Mark connector as degraded, retry hourly
- **Schema Changed**: Detect new fields, prompt admin to remap

---

## 9. Builtin Connectors (MVP)

- **Salesforce**: Accounts, Contacts, Opportunities
- **HubSpot**: Companies, Contacts, Deals
- **Jira**: Issues, Projects
- **Google Workspace**: Calendar, Gmail metadata
- **Stripe**: Customers, Subscriptions

---

## Cross-References

- **[Spine](02-OPERATIONAL-SPINE.md)**: Target for sync
- **[Capability Fabric](05-CAPABILITY-FABRIC.md)**: Invokes bidirectional push
- **[Governance Engine](09-GOVERNANCE-ENGINE.md)**: Approval for external changes
