# MCP Universal Routing — Agent-to-Agent Communication Substrate
## Design

## Overview

This design implements the three connectivity paths and the agent communication substrate. All paths converge on the Spine. Agents communicate through shared context (Spine Cache + Registry + Log Table), not direct calls.

## D1 Schema Additions

### Agent Registry (Routing Table)

```sql
CREATE TABLE IF NOT EXISTS agent_registry (
  agent_id TEXT PRIMARY KEY,
  agent_name TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  capabilities TEXT NOT NULL,  -- JSON array: ["coda_read", "coda_write", "deploy", "monitor"]
  endpoint TEXT,               -- Worker URL or DO namespace
  runtime TEXT NOT NULL CHECK (runtime IN ('cloudflare', 'hostinger', 'external', 'local')),
  status TEXT NOT NULL CHECK (status IN ('active', 'paused', 'offline')) DEFAULT 'active',
  metadata TEXT,               -- JSON: version, last_heartbeat, etc.
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_agent_registry_tenant ON agent_registry(tenant_id, status);
CREATE INDEX idx_agent_registry_capability ON agent_registry(capabilities);
```

### Communication Log Table

```sql
CREATE TABLE IF NOT EXISTS agent_communication_log (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  sender_agent_id TEXT NOT NULL,
  receiver_agent_id TEXT NOT NULL,
  message_type TEXT NOT NULL,  -- 'request', 'response', 'event', 'heartbeat'
  payload TEXT NOT NULL,       -- JSON message body
  correlation_id TEXT NOT NULL,-- Groups related messages in a workflow
  status TEXT NOT NULL CHECK (status IN ('sent', 'delivered', 'processed', 'failed')) DEFAULT 'sent',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  processed_at TEXT
);

CREATE INDEX idx_agent_comm_log_correlation ON agent_communication_log(correlation_id);
CREATE INDEX idx_agent_comm_log_receiver ON agent_communication_log(receiver_agent_id, status);
CREATE INDEX idx_agent_comm_log_tenant ON agent_communication_log(tenant_id, created_at);
```

### Connector Catalog (for connector.list)

```sql
CREATE TABLE IF NOT EXISTS connector_catalog (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  provider TEXT NOT NULL,       -- 'hubspot', 'jira', 'coda', 'mintlify', etc.
  connection_id TEXT,           -- Nango connection ID
  status TEXT NOT NULL CHECK (status IN ('active', 'paused', 'error', 'disconnected')) DEFAULT 'active',
  entity_types TEXT NOT NULL,   -- JSON array: ["contact", "deal", "company"]
  operations TEXT NOT NULL,     -- JSON array: ["read", "write", "sync"]
  last_sync_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_connector_catalog_tenant ON connector_catalog(tenant_id, status);
```

## KV Schema: Spine Cache for Agent Context

Key pattern: `agent_ctx:{tenant_id}:{agent_id}:{context_key}`

```typescript
// Write agent context
await env.CACHE.put(
  `agent_ctx:${tenantId}:${agentId}:${contextKey}`,
  JSON.stringify(contextValue),
  { expirationTtl: ttlSeconds || 300 }  // Default 5 min
);

// Read another agent's context
const ctx = await env.CACHE.get(`agent_ctx:${tenantId}:${targetAgentId}:${contextKey}`);
```

## MCP Tool Interfaces

### connector.list

```typescript
// Input
{ tenant_id: string }

// Output
{
  connectors: [{
    provider: "hubspot",
    status: "active",
    entity_types: ["contact", "deal", "company"],
    operations: ["read", "write", "sync"],
    last_sync_at: "2026-06-19T12:00:00Z"
  }, ...]
}
```

### connector.read

```typescript
// Input
{
  provider: string,        // "coda", "hubspot", "jira"
  entity_type: string,     // "document", "opportunity", "task"
  filters?: Record<string, unknown>,
  limit?: number
}

// Logic:
// 1. Check Spine (D1) for cached canonical entities WHERE provider = ? AND entity_type = ?
// 2. If fresh (within TTL): return from Spine
// 3. If stale/missing: route to Connector (Nango) → Loader → Normalizer → Spine → return

// Output
{
  entities: [{ id, type, attributes, source, freshness, lineage }],
  source: "spine_cache" | "connector_fetch"
}
```

### connector.write

```typescript
// Input
{
  provider: string,
  entity_type: string,
  action: "create" | "update" | "delete",
  params: Record<string, unknown>
}

// Logic:
// 1. Create HandoffPackage proposal (state = PROPOSED)
// 2. Return proposal_id — execution happens after governance approval

// Output
{
  proposal_id: string,
  package_id: string,
  state: "PROPOSED",
  message: "Write proposal created. Awaiting governance approval in Approval Center."
}
```

### agent.send

```typescript
// Input
{
  target_agent_id: string,
  message_type: "request" | "event",
  payload: Record<string, unknown>,
  correlation_id?: string
}

// Logic:
// 1. Verify target exists in agent_registry
// 2. Write to agent_communication_log
// 3. Write to Spine Cache for fast pickup
// 4. Return message_id

// Output
{ message_id: string, status: "sent", correlation_id: string }
```

### agent.inbox

```typescript
// Input
{ agent_id: string, status_filter?: "sent" | "delivered", limit?: number }

// Output
{
  messages: [{
    id, sender_agent_id, message_type, payload, correlation_id, created_at
  }]
}
```

### agent.register

```typescript
// Input
{
  agent_id: string,
  agent_name: string,
  capabilities: string[],
  endpoint?: string,
  runtime: "cloudflare" | "hostinger" | "external" | "local"
}

// Output
{ registered: true, agent_id: string }
```

## Agent Communication Flow

```
┌─────────────┐                    ┌─────────────┐
│ Notion Agent│                    │ Cloudflare  │
│             │                    │ Agent       │
└──────┬──────┘                    └──────┬──────┘
       │                                  │
       │ 1. agent.send(target=cloudflare) │
       ├──────────────────────────────────►│
       │    (writes to Log + Cache)       │
       │                                  │
       │                                  │ 2. agent.inbox() → reads message
       │                                  │
       │ 3. Response via agent.send       │
       │◄──────────────────────────────────┤
       │    (writes to Log + Cache)       │
       │                                  │
```

Both agents read/write through the Spine. They never call each other directly. The Spine Cache (KV) provides low-latency pickup. The Log Table provides durability and replay.

## Error Handling

- **Agent offline:** If target agent is offline (registry status), return error immediately, don't queue.
- **Message delivery timeout:** If message not processed within configurable TTL, mark as failed and emit signal.
- **Connector fetch failure:** If external tool is unreachable, return last cached Spine data with `freshness: stale` flag.
- **Governance rejection:** connector.write proposals that are rejected → memory record "what didn't work."

## Testing Strategy

- Unit: Registry CRUD, Log Table queries, Spine Cache TTL, connector.read cache-hit vs miss
- Integration: Agent A sends → Agent B receives → Agent B responds → Agent A reads response
- Doctrine: All writes still flow through governance. Agent communication is operational (not truth promotion).

## References

- requirements.md in this spec
- external-customer-surface-completion — HandoffPackage for connector.write
- services/intelligence/src/handoff/ — transitionTo, state machine
- services/mcp-connector/ — existing MCP tools to extend
