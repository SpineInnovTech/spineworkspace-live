# MCP Pool Integration Guide

This document describes how the frontend integrates with the MCP Pool server that exposes Spine-native tool verbs.

## Architecture

```
Workbenches (Inbox, Email, Approvals, etc.)
    ↓
MCPPoolClient / useInboxList / useMemoryRead / useMemoryPropose
    ↓ (HTTP POST /tool/{toolName})
MCP Pool Server (mcp.spineworkspace.com)
    ↓
Gateway (auth, tenant routing)
    ↓
Integration Manager + Configuration Manager
    ↓
Fortress Spine / Pipeline / Memory (KV/DO)
```

## Environment Variables

Set these in your `.env.local` or Vercel project settings:

```env
# MCP Pool endpoint
NEXT_PUBLIC_MCP_POOL_URL=https://mcp.spineworkspace.com

# Tenant and user context
NEXT_PUBLIC_TENANT_ID=iw-customer-zero
NEXT_PUBLIC_USER_ID=user-123 (optional, resolved from auth context)

# Session token (obtained after authentication)
MCP_POOL_SESSION_TOKEN=<bearer-token> (set server-side after auth)
```

## Tool Schema

### spine.query

Query entities by type with filtering and search.

**Request:**

```json
{
  "entity": "deal",
  "filters": { "stage": "negotiation" },
  "limit": 50,
  "offset": 0
}
```

**Response:**

```json
{
  "entities": [
    {
      "id": "DEAL-001",
      "type": "deal",
      "data": { "name": "Acme Enterprise", "amount": 480000, "stage": "negotiation" },
      "createdAt": "2024-07-15T10:00:00Z"
    }
  ],
  "total": 127,
  "limit": 50,
  "offset": 0,
  "hasMore": true
}
```

### memory.read

Fetch user/team/org memory from KV or Durable Objects.

**Request:**

```json
{
  "scope": "user",
  "scopeId": "user-123",
  "category": "twin_context"
}
```

**Response:**

```json
{
  "memory": {
    "scope": "user",
    "scopeId": "user-123",
    "entries": [
      {
        "id": "mem-001",
        "key": "last_viewed_deal",
        "value": { "dealId": "DEAL-001", "viewedAt": "2024-07-29T14:30:00Z" },
        "category": "twin_context",
        "timestamp": "2024-07-29T14:30:00Z",
        "source": "ui"
      }
    ]
  }
}
```

### memory.propose

Propose a write to memory through governance gates (triage → HITL → approval).

**Request:**

```json
{
  "scope": "user",
  "category": "action_accepted",
  "data": {
    "action": "Schedule executive alignment call",
    "entity": "DEAL-001",
    "entityType": "deal",
    "confidence": 0.91,
    "timestamp": "2024-07-29T14:30:00Z"
  },
  "reasoning": "User accepted Twin proposal: Schedule executive alignment call",
  "confidence": 0.91
}
```

**Response:**

```json
{
  "proposal": {
    "id": "prop-001",
    "status": "pending",
    "governance": {
      "confidenceScore": 0.91,
      "requiresHITL": false,
      "approvalThreshold": 0.85
    }
  }
}
```

### inbox.list

Fetch inbox items (email, Slack, signals, approvals).

**Request:**

```json
{
  "status": "unread",
  "source": ["email", "slack"],
  "limit": 50,
  "offset": 0
}
```

**Response:**

```json
{
  "items": [
    {
      "id": "INX-001",
      "source": "email",
      "sender": "Sarah Kimura",
      "subject": "Re: Enterprise renewal discussion",
      "preview": "We need to finalize the renewal terms...",
      "timestamp": "2024-07-29T09:14:00Z",
      "urgency": "urgent",
      "linkedEntities": [{ "id": "ACC-441", "type": "Account", "name": "Acme Corp" }]
    }
  ],
  "total": 5
}
```

### entity.get

Fetch single entity with relationships and timeline.

**Request:**

```json
{
  "entityType": "deal",
  "entityId": "DEAL-001"
}
```

**Response:**

```json
{
  "entity": {
    "id": "DEAL-001",
    "type": "deal",
    "data": { "name": "Acme Enterprise", "amount": 480000, "stage": "negotiation" }
  },
  "relationships": [
    { "targetId": "ACC-441", "targetType": "account", "relationshipType": "is_for" }
  ],
  "timeline": [{ "action": "create", "timestamp": "2024-07-15T10:00:00Z", "changedBy": "system" }]
}
```

## Usage Examples

### Query entities in a workbench

```tsx
"use client";

import { useSpineQuery } from "@/lib/mcp-pool/hooks";

export function MyWorkbench() {
  const { data: deals } = useSpineQuery({
    entity: "deal",
    filters: { stage: "negotiation" },
    limit: 50,
  });

  return (
    <div>
      {deals.entities.map((deal) => (
        <div key={deal.id}>{deal.data.name}</div>
      ))}
    </div>
  );
}
```

### Read Twin context from memory

```tsx
"use client";

import { useMemoryRead } from "@/lib/mcp-pool/hooks";

export function TwinPanel() {
  const { data: memory } = useMemoryRead({
    scope: "user",
    category: "twin_context",
  });

  return (
    <div>
      {memory.memory.entries.map((entry) => (
        <div key={entry.id}>
          {entry.key}: {JSON.stringify(entry.value)}
        </div>
      ))}
    </div>
  );
}
```

### Propose an action through governance

```tsx
"use client";

import { useMemoryPropose } from "@/lib/mcp-pool/hooks";

export function ActionButton() {
  const { propose } = useMemoryPropose();

  const handleClick = async () => {
    const result = await propose({
      scope: "user",
      category: "action_accepted",
      data: {
        action: "Schedule call",
        entity: "DEAL-001",
      },
      reasoning: "User approved Twin suggestion",
      confidence: 0.91,
    });

    console.log("Proposal status:", result.proposal.status);
  };

  return <button onClick={handleClick}>Accept</button>;
}
```

## Fallback Behavior

If the MCP Pool is unavailable or returns errors, workbenches fall back to mock data. This ensures the UI remains functional during development or platform maintenance.

**Debug logging:**

- All MCP Pool errors are logged with `[MCPPoolClient]` prefix
- Errors are visible in the browser console
- No errors are shown to users — only graceful fallbacks

## Testing

### Test with curl

```bash
curl -X POST https://mcp.spineworkspace.com/tool/spine.query \
  -H "Content-Type: application/json" \
  -H "x-tenant-id: iw-customer-zero" \
  -H "Authorization: Bearer $SESSION_TOKEN" \
  -d '{
    "entity": "deal",
    "limit": 10
  }'
```

### Local development

Set `NEXT_PUBLIC_MCP_POOL_URL=http://localhost:3001` to point to a local MCP Pool server.

## Gotchas

1. **Authentication**: Session token must be obtained from the platform and passed to each request. The MCPPoolClient will use `NEXT_PUBLIC_USER_ID` but requires `MCP_POOL_SESSION_TOKEN` to be set.

2. **CORS**: MCP Pool must have CORS headers configured to allow requests from the frontend domain.

3. **Rate limiting**: Each tool call counts against the tenant's API quota. SWR hooks deduplicate requests within 30–300 second windows.

4. **Memory scope**: `user` memory is scoped to the authenticated user. `team` and `org` memory require appropriate permissions.

5. **Governance gates**: `memory.propose` requests are not written immediately. They queue for triage, and high-confidence proposals (≥0.85) may auto-approve while others require HITL review.

## Migration from Mock Data

If you want to migrate a workbench from mock data to live MCP Pool queries:

1. **Identify the data source**: What entity type does the workbench query?
2. **Replace useState with useSpineQuery**: Use the hook to fetch real data
3. **Map response to UI props**: Transform MCP Pool response shape to component props
4. **Test fallback**: Verify graceful degradation if the pool is unavailable
5. **Add memory reads**: Use `useMemoryRead` for Twin context
6. **Wire action accepts**: Use `memory.propose` to record user actions

Example migration:

```tsx
// Before: mock data
const [items, setItems] = useState(MOCK_INBOX);

// After: live data with fallback
const { data } = useInboxList({ status: "unread" });
const items = data.items.length > 0 ? data.items : MOCK_INBOX;
```
