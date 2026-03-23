# Frontend-Backend Separation Summary

> **Core Principle**: Two disconnected worlds communicating through API contracts.

---

## Visual Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (L1 Workspace)                           │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  React + Vite + TypeScript                                          │   │
│  │                                                                     │   │
│  │  • Today View         • Accounts List      • Task Board             │   │
│  │  • Health Cards       • Risk Alerts        • Signal Panel           │   │
│  │                                                                     │   │
│  │  **KNOWS:**                                                         │   │
│  │  • Display names ("Acme Inc")                                       │   │
│  │  • Formatted values ("85% Healthy", "$2.4M")                        │   │
│  │  • Natural language ("3 renewals this month")                       │   │
│  │                                                                     │   │
│  │  **DOES NOT KNOW:**                                                 │   │
│  │  ❌ entity_type (account, risk, task)                               │   │
│  │  ❌ Field names (health_score, arr, mrr)                            │   │
│  │  ❌ Schema structure                                                │   │
│  │  ❌ Sync state                                                      │   │
│  │  ❌ Connector configuration                                         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                              │                                              │
│                              │ HTTPS/JSON                                   │
│                              │ API Contract v1                              │
│                              ▼                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GATEWAY (Cloudflare Edge)                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  • JWT Validation                                                   │   │
│  │  • Rate Limiting (per tenant/plan)                                  │   │
│  │  • Route to: WORKFLOW (L1) or INTELLIGENCE (L2)                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              │                               │
              ▼                               ▼
┌─────────────────────────┐      ┌─────────────────────────┐
│    WORKFLOW SERVICE     │      │  INTELLIGENCE SERVICE   │
│    (L1 - BFF Pattern)   │      │    (L2 - Twin/AI)       │
│                         │      │                         │
│ ┌───────────────────┐   │      │  • Predictions          │
│ │  Transformers     │   │      │  • Simulations          │
│ │                   │   │      │  • Natural Language     │
│ │ entity_type       │   │      │  • Insights             │
│ │    ↓              │   │      │                         │
│ │ "Account"         │   │      │  Overlay (⌘J to open)   │
│ │                   │   │      │                         │
│ │ health_score      │   │      └─────────────────────────┘
│ │    ↓              │   │
│ │ "85% Healthy"     │   │
│ │                   │   │
│ │ arr               │   │
│ │    ↓              │   │
│ │ "$2.4M ARR"       │   │
│ └───────────────────┘   │
│                         │
│ **SCHEMA → ORGANIC**    │
└─────────────────────────┘
              │
              │ Service Bindings
              │ (internal <1ms)
              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SPINE (Supabase PostgreSQL)                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                                                                     │   │
│  │  spine_entities (tenant_id, entity_type, external_id, data)        │   │
│  │                                                                     │   │
│  │  Example: {                                                        │   │
│  │    entity_type: "account",     ← Backend knows                     │   │
│  │    data: {                                                         │   │
│  │      health_score: 85,         ← Backend knows                     │   │
│  │      arr: 2400000,             ← Backend knows                     │   │
│  │      renewal_date: "2026-06-15" ← Backend knows                    │   │
│  │    }                                                               │   │
│  │  }                                                                 │   │
│  │                                                                     │   │
│  │  **NEVER directly accessed by Frontend**                           │   │
│  │  **Schema is Backend IP**                                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## API Contract: Request/Response Examples

### Example 1: Get Today View

**Frontend Request:**
```http
GET /api/v1/workspace/today
Authorization: Bearer <jwt>
```

**Backend Response (What Frontend Receives):**
```json
{
  "date": "2026-03-23",
  "summary": {
    "health": {
      "score": "85%",
      "label": "Healthy",
      "trend": "up",
      "change": "+5% from last week",
      "details": "2 critical, 5 at risk"
    },
    "pipeline": {
      "atRisk": "$2.4M",
      "renewingThisQuarter": "$8.1M",
      "expansionOpps": "$480K",
      "trend": "improving"
    },
    "tasks": {
      "dueToday": 12,
      "overdue": 3,
      "completedToday": 5,
      "upcomingThisWeek": 28
    }
  },
  "actions": [
    {
      "id": "action_123",
      "title": "Follow up with Acme Inc",
      "priority": "urgent",
      "due": "Today",
      "context": "Renewal in 30 days",
      "suggestedAction": {
        "type": "call",
        "label": "Schedule Call",
        "href": "/accounts/acme/call"
      }
    }
  ],
  "alerts": [
    {
      "id": "alert_456",
      "severity": "warning",
      "message": "QBR deck incomplete for Acme Inc",
      "suggestion": "Schedule prep meeting",
      "dismissable": true
    }
  ]
}
```

**What Backend Knows (NOT sent to Frontend):**
```json
{
  "entity_type": "account",
  "data": {
    "health_score": 85,
    "arr": 2400000,
    "renewal_date": "2026-04-22"
  }
}
```

### Example 2: Get Accounts List

**Frontend Request:**
```http
POST /api/v1/workspace/accounts
{
  "filters": [
    { "type": "health", "value": "at-risk" }
  ],
  "sort": { "by": "health", "direction": "desc" }
}
```

**Backend Response:**
```json
{
  "accounts": [
    {
      "id": "acc_789",
      "name": "Acme Inc",
      "health": {
        "score": "65%",
        "label": "At Risk",
        "trend": "down"
      },
      "revenue": {
        "amount": "$2.4M",
        "trend": "stable"
      },
      "stage": "Expansion",
      "owner": "Jane Smith",
      "lastActivity": "3 days ago",
      "nextAction": {
        "type": "QBR",
        "due": "Tomorrow"
      }
    }
  ]
}
```

**Notice:**
- ✅ Frontend sees: `health: { score: "65%", label: "At Risk" }`
- ❌ Frontend does NOT see: `health_score: 65` or `entity_type: "account"`

---

## Code Comparison

### ❌ WRONG: Frontend Knows Schema

```typescript
// ❌ NEVER DO THIS
interface BadApiResponse {
  entity_type: 'account';  // ❌ Schema leak
  data: {
    health_score: number;  // ❌ Field name leak
    arr: number;           // ❌ Field name leak
    renewal_date: string;  // ❌ Field name leak
  };
}

// ❌ Frontend doing schema-aware filtering
const atRiskAccounts = accounts.filter(a => 
  a.entity_type === 'account' &&  // ❌ Frontend knows entity_type
  a.data.health_score < 70        // ❌ Frontend knows field name
);
```

### ✅ CORRECT: Organic Views Only

```typescript
// ✅ DO THIS
interface GoodApiResponse {
  name: string;
  health: {
    score: string;    // "65%" not 65
    label: string;    // "At Risk"
    trend: string;    // "down"
  };
  revenue: {
    amount: string;   // "$2.4M"
    trend: string;    // "stable"
  };
}

// ✅ Frontend uses abstract filters
const atRiskAccounts = accounts.filter(a => 
  a.health.label === 'At Risk'  // ✅ Display concept only
);
```

---

## File Structure

```
integratewise/
├── apps/
│   └── web/                          # FRONTEND (Disconnected)
│       ├── src/
│       │   ├── api/
│       │   │   └── workspace-api.ts  # API client (organic views)
│       │   ├── components/
│       │   │   ├── TodayView.tsx     # Uses {health.score: "85%"}
│       │   │   ├── AccountCard.tsx   # Uses {name, health, revenue}
│       │   │   └── SignalAlert.tsx   # Uses {message, severity}
│       │   └── hooks/
│       │       └── useWorkspace.ts   # React Query hooks
│       └── ...
│
├── services/
│   └── workflow/                     # BFF SERVICE (Transformer)
│       ├── src/
│       │   ├── transformers/
│       │   │   └── today-transformer.ts  # Schema → Organic
│       │   ├── routes/
│       │   │   └── workspace.ts      # /api/v1/workspace/*
│       │   └── index.ts
│       └── ...
│
├── packages/
│   └── types/
│       └── src/
│           ├── api-contracts.ts      # Shared API types
│           └── sync-entitlements.ts  # Backend-only types
│
└── sql-migrations/
    └── xxx_sync_entitlements.sql     # Database schema
```

---

## Enforcement Checklist

### Backend (Workflow Service)

- [x] **Schema Resolution**: Resolves `entity_type` + fields from Spine
- [x] **BFF Transformation**: Converts schema data to organic views
- [x] **Field Scoping**: Only accelerator-allowed fields included
- [x] **Value Formatting**: Numbers → formatted strings (85 → "85%")
- [x] **Natural Language**: Machine values → human descriptions
- [x] **No Schema Leak**: Response contains no `entity_type` or field names

### Gateway

- [x] **JWT Validation**: All requests authenticated
- [x] **Rate Limiting**: Enforced per tenant/plan
- [x] **Response Filtering**: Block schema metadata in responses
- [x] **Route Separation**: 
  - `/api/v1/workspace/*` → Workflow (L1)
  - `/api/v1/twin/*` → Intelligence (L2)
  - `/api/v1/connectors/*` → Internal only (not frontend)

### Frontend

- [x] **API Client**: Only calls `/api/v1/workspace/*` and `/api/v1/twin/*`
- [x] **Type Safety**: Uses `TodayViewResponse`, `AccountListItem` (organic)
- [x] **No Schema References**: No `entity_type`, no field names
- [x] **Display Components**: Render organic views directly
- [x] **Error Handling**: Generic error messages, no backend details

---

## Testing for Separation

### API Response Test

```typescript
// tests/api/schema-exposure.test.ts
describe('API Response Safety', () => {
  it('NEVER exposes entity_type to frontend', async () => {
    const response = await fetch('/api/v1/workspace/today');
    const body = await response.text();
    
    expect(body).not.toContain('entity_type');
    expect(body).not.toContain('health_score');
    expect(body).not.toContain('arr');
    expect(body).not.toContain('mrr');
    expect(body).not.toContain('external_id');
  });

  it('ONLY returns organic views', async () => {
    const response = await fetch('/api/v1/workspace/accounts');
    const data = await response.json();
    
    // Should have display-friendly fields
    expect(data.accounts[0]).toHaveProperty('name');
    expect(data.accounts[0]).toHaveProperty('health');
    expect(data.accounts[0].health).toHaveProperty('score');  // "85%"
    expect(data.accounts[0].health).toHaveProperty('label');  // "Healthy"
    
    // Should NOT have schema fields
    expect(data.accounts[0]).not.toHaveProperty('entity_type');
    expect(data.accounts[0]).not.toHaveProperty('health_score');
  });
});
```

---

## Benefits of Separation

| Benefit | Description |
|---------|-------------|
| **Schema Evolution** | Change backend schema without touching frontend |
| **Security** | Schema is IP - never exposed to competitors |
| **UX Flexibility** | Backend can optimize presentation without API changes |
| **Multi-tenant** | Different tenants see different views from same API |
| **Plan Gating** | Backend controls what data each plan sees |
| **Testing** | Frontend tests against stable contracts |

---

## Quick Reference

### Frontend Can Use:
- `account.name` ✅
- `account.health.score` ("85%") ✅
- `account.health.label` ("Healthy") ✅
- `account.revenue.amount` ("$2.4M") ✅

### Frontend Cannot Use:
- `account.entity_type` ❌
- `account.health_score` ❌
- `account.arr` ❌
- `account.data` ❌

### Frontend APIs:
- `GET /api/v1/workspace/today` ✅
- `POST /api/v1/workspace/accounts` ✅
- `GET /api/v1/twin/ask` ✅

### Frontend Cannot Call:
- `/api/v1/connectors/*` ❌ (Internal only)
- `/api/v1/pipeline/*` ❌ (Internal only)
- `/api/v1/sync/*` ❌ (Internal only)
