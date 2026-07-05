# 19: API Contracts

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

All IntegrateWise APIs follow a **REST-first** design with **standardized error handling**, **pagination**, and **versioning**.

---

## 1. Base URL & Authentication

```
Base URL: https://api.integratewise.com/v1

Auth Header: Authorization: Bearer {jwt}
Content-Type: application/json
```

---

## 2. Request/Response Format

### Success Response (200, 201)
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2024-07-05T12:00:00Z",
    "requestId": "req_abc123"
  }
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "status": 400,
    "details": {
      "field": "email",
      "issue": "Invalid email format"
    }
  },
  "meta": {
    "timestamp": "2024-07-05T12:00:00Z",
    "requestId": "req_abc123"
  }
}
```

---

## 3. Error Codes

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Invalid input (missing field, wrong type) |
| `UNAUTHORIZED` | 401 | Missing or invalid JWT |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Entity not found |
| `CONFLICT` | 409 | Version mismatch, duplicate |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_SERVER_ERROR` | 500 | Unrecoverable error |
| `SERVICE_UNAVAILABLE` | 503 | Temporary outage |

---

## 4. Pagination

List endpoints support:

```
?limit=100 (default 50, max 500)
?offset=0
?sort=created_at:desc (default: id:asc)
?filter[status]=active
?filter[email]=$regex:.*@example.com
```

Response:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "limit": 100,
    "offset": 0,
    "total": 5234,
    "hasMore": true
  }
}
```

---

## 5. Filtering Syntax

```
Simple equality:
  ?filter[status]=active

Comparison operators:
  ?filter[value][$gt]=100000
  ?filter[value][$gte]=100000
  ?filter[value][$lt]=500000
  ?filter[created_at][$gte]=2024-01-01

Array membership:
  ?filter[status][$in]=active,pending

Exists:
  ?filter[deletedAt][$exists]=false

Regex:
  ?filter[name][$regex]=.*Smith.*
```

---

## 6. Core Endpoints

### Entities

```
# List entities
GET /entities
  query: { type?, workspace_id, limit?, offset?, filter? }
  response: { data: [Entity...], pagination }

# Get entity
GET /entities/{entity_id}
  response: { data: Entity }

# Create entity
POST /entities
  body: { type, workspace_id, externalId?, data, metadata? }
  response: { data: Entity }

# Update entity
PATCH /entities/{entity_id}
  body: { data?, metadata? }
  response: { data: Entity }

# Delete entity
DELETE /entities/{entity_id}
  response: { success: true }

# Get timeline
GET /entities/{entity_id}/timeline
  query: { limit?, offset? }
  response: { data: [TimelineEvent...], pagination }

# Get related entities
GET /entities/{entity_id}/related
  query: { type? }
  response: { data: [Entity...] }
```

### Relationships

```
# List relationships
GET /relationships
  query: { source_id?, target_id?, type?, limit?, offset? }
  response: { data: [Relationship...], pagination }

# Create relationship
POST /relationships
  body: { source_id, target_id, type, metadata? }
  response: { data: Relationship }

# Delete relationship
DELETE /relationships/{relationship_id}
  response: { success: true }
```

### Capabilities

```
# List capabilities
GET /capabilities
  response: { data: [Capability...] }

# Get capability
GET /capabilities/{capability_id}
  response: { data: Capability }

# Invoke capability
POST /capabilities/{capability_id}/invoke
  body: { entity_id?, params, approval_token? }
  response: { data: { execution_id, status } }

# Get execution status
GET /capabilities/{capability_id}/executions/{execution_id}
  response: { data: { status, output?, error? } }
```

### Signals

```
# List signals
GET /signals
  query: { workspace_id, limit?, offset? }
  response: { data: [Signal...] }

# Get signal instances
GET /signals/{signal_id}/instances
  query: { dismissed?, limit?, offset? }
  response: { data: [SignalInstance...], pagination }

# Dismiss signal instance
POST /signals/{signal_id}/instances/{instance_id}/dismiss
  body: { reason? }
  response: { success: true }
```

### Governance

```
# Request approval token
POST /governance/tokens
  body: { capability_id, entity_id, context? }
  response: { data: { token_id, status, next_approver } }

# Get pending tokens
GET /governance/tokens
  query: { assigned_to?, status?, limit? }
  response: { data: [Token...], pagination }

# Approve token
POST /governance/tokens/{token_id}/approve
  body: { comment? }
  response: { data: { token_id, status } }

# Reject token
POST /governance/tokens/{token_id}/reject
  body: { reason }
  response: { data: { token_id, status } }
```

### Connectors

```
# List connectors
GET /connectors
  query: { tenant_id, workspace_id?, limit? }
  response: { data: [Connector...] }

# Get connector
GET /connectors/{connector_id}
  response: { data: Connector }

# Start sync
POST /connectors/{connector_id}/sync
  body: { mode: "incremental|full", dryRun? }
  response: { data: { sync_id, status } }

# Get sync status
GET /connectors/{connector_id}/syncs/{sync_id}
  response: { data: { status, progress, entities_synced, errors } }
```

### Workflows

```
# List workflows
GET /workflows
  query: { workspace_id, limit? }
  response: { data: [Workflow...] }

# Execute workflow
POST /workflows/{workflow_id}/execute
  body: { entity_id?, context? }
  response: { data: { instance_id, status } }

# Get execution status
GET /workflows/{workflow_id}/executions/{instance_id}
  response: { data: { status, steps: [...], errors } }
```

---

## 7. Common Patterns

### Async Operations

Long-running operations return immediately with a status URL:

```json
{
  "success": true,
  "data": {
    "execution_id": "exec_abc123",
    "status": "queued",
    "statusUrl": "/v1/executions/exec_abc123"
  }
}
```

Client polls status URL until completion.

### Conditional Updates

Use `If-Match` header for optimistic concurrency:

```
PATCH /entities/{entity_id}
If-Match: "revision-123"
Body: { data: {...} }

Response:
- 200: Success
- 409: Conflict (revision mismatch), client must re-fetch and retry
```

### Webhook Events

When configured, IntegrateWise posts webhook events:

```json
{
  "event": "entity.created|entity.updated|signal.detected|...",
  "timestamp": "2024-07-05T12:00:00Z",
  "data": { ... },
  "signature": "sha256=..." // HMAC signature for verification
}
```

---

## 8. Rate Limiting

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1720189200

Rate limits:
- Authenticated API: 1000 req/min
- Public endpoints: 100 req/min
- Sync operations: 10 concurrent per tenant
```

---

## 9. Versioning

API versions in URL: `/v1/`, `/v2/`, etc.

When breaking changes needed:
1. Announce 6-month deprecation notice
2. New `/v2/` endpoints live in parallel
3. Old `/v1/` endpoints sunset
4. Clients migrate on their schedule

---

## 10. SDK Support

All APIs available via official SDKs:

```typescript
import { IntegrateWise } from '@integratewise/sdk'

const client = new IntegrateWise({ apiKey: '...' })

// All endpoints available as methods
await client.entities.list()
await client.entities.create({ type, data })
await client.capabilities.invoke(capId, { params })
await client.governance.requestToken({ capabilityId, entityId })
```

---

## Cross-References

- **[Security](14-SECURITY.md)**: Authentication
- **[Observability](16-OBSERVABILITY.md)**: Request tracking
- **[SDKs](17-SDKS.md)**: Client libraries
