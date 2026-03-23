# Frontend-Backend Separation Architecture

> **Core Principle**: Frontend and Backend are disconnected worlds.  
> They communicate ONLY through well-defined API contracts.  
> **Schema is Backend IP** — never exposed to the client.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (L1)                                  │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         BROWSER                                      │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────┐ │   │
│  │  │   Today     │  │  Accounts   │  │  Signals    │  │   Twin     │ │   │
│  │  │   View      │  │   List      │  │  Panel      │  │   (L2)     │ │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └────────────┘ │   │
│  │                                                                      │   │
│  │  **NO schema knowledge**                                             │   │
│  │  **NO entity_type names**                                            │   │
│  │  **NO field names**                                                  │   │
│  │  **ONLY organic views**                                              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       │ HTTPS/JSON
                                       │ API Contract v1
                                       │
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GATEWAY (Edge)                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  • JWT Validation                                                   │   │
│  │  • Rate Limiting                                                    │   │
│  │  • Route to: WORKFLOW (L1) or INTELLIGENCE (L2)                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    │                  │                  │
                    ▼                  ▼                  ▼
┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐
│     WORKFLOW (L1)     │  │   INTELLIGENCE (L2)   │  │      OTHER SVCS       │
│    Backend-for-Front  │  │    Twin, Signals      │  │  Connector, Pipeline  │
│                       │  │                       │  │                       │
│ • Transforms schema   │  │ • Predictions         │  │                       │
│   data to views       │  │ • Simulations         │  │                       │
│ • Organic responses   │  │ • Insights            │  │                       │
│ • HITL Durable Object │  │ • ⌘J overlay          │  │                       │
│ • Real-time WebSocket │  │                       │  │                       │
└───────────────────────┘  └───────────────────────┘  └───────────────────────┘
         │                                                               │
         │ Service Bindings (internal)                                   │
         ▼                                                               ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SPINE (Supabase)                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  **SSOT** — Source of Truth                                          │   │
│  │  • spine_entities (with schema enforcement)                          │   │
│  │  • tenant_spine_config (schema definition — BACKEND ONLY)            │   │
│  │  • audit_log, signals, actions                                       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  **FRONTEND NEVER ACCESSES DIRECTLY**                                       │
│  **NO schema metadata in responses**                                        │
│  **ONLY through WORKFLOW BFF transformation**                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## The Golden Rules

### Rule 1: Schema is Backend IP

| What | Backend | Frontend |
|------|---------|----------|
| `entity_type` (account, risk, task) | ✅ Knows | ❌ Never sees |
| Field names (`health_score`, `arr`) | ✅ Knows | ❌ Never sees |
| Schema structure | ✅ Knows | ❌ Never sees |
| Adaptive schema resolution | ✅ Does | ❌ Never knows |
| Organic views ("Health: 85%") | ✅ Transforms to | ✅ Only sees this |

**Violation**: Frontend receives `{entity_type: 'account', health_score: 85}`  
**Correct**: Frontend receives `{health: '85%', trend: 'up', status: 'healthy'}`

### Rule 2: API Contracts Are Everything

```typescript
// packages/types/src/api-contracts.ts

// ========================================
// FRONTEND → BACKEND (Requests)
// ========================================

/** Workspace Today view request */
export interface GetTodayRequest {
  // NO entity types
  // NO schema references
  // ONLY view parameters
  date?: string;           // ISO date
  filters?: ViewFilter[];  // Abstract filters
}

/** View filter - schema-agnostic */
export interface ViewFilter {
  type: 'priority' | 'status' | 'owner' | 'time';
  value: string;
  operator?: 'eq' | 'ne' | 'gt' | 'lt';
}

// ========================================
// BACKEND → FRONTEND (Responses)
// ========================================

/** Today view response - organic, no schema */
export interface TodayViewResponse {
  // Summary cards (not entities)
  summary: {
    health: HealthSummary;      // "85% healthy"
    pipeline: PipelineSummary;  // "$2.4M at risk"
    tasks: TaskSummary;         // "12 due today"
  };
  
  // Action items (not raw records)
  actions: ActionItem[];
  
  // Signals for attention (not raw signals)
  alerts: Alert[];
}

/** Health summary - natural language */
export interface HealthSummary {
  score: string;        // "85%" (not 85)
  label: string;        // "Healthy"
  trend: 'up' | 'down' | 'stable';
  change: string;       // "+5% from last week"
  details?: string;     // "3 accounts need attention"
}

/** Action item - actionable, not data */
export interface ActionItem {
  id: string;           // Opaque ID (not spine ID)
  title: string;        // "Follow up with Acme Inc"
  priority: 'urgent' | 'high' | 'normal';
  due: string;          // "Today" | "Tomorrow" | ISO
  context: string;      // "Renewal in 30 days"
  action: {
    type: 'call' | 'email' | 'meet' | 'review';
    target?: string;    // Display name only
  };
}

/** Alert - signal translated to UX */
export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;      // "QBR deck incomplete for Acme"
  suggestion?: string;  // "Schedule prep meeting"
  dismissable: boolean;
}

// ========================================
// TWIN (L2) API - Separate overlay
// ========================================

/** Twin prediction request */
export interface TwinPredictionRequest {
  context: 'renewal' | 'expansion' | 'risk' | 'forecast';
  subject: string;      // Opaque reference
  horizon?: '30d' | '90d' | '1y';
}

/** Twin prediction response */
export interface TwinPredictionResponse {
  prediction: string;   // "High confidence renewal"
  confidence: string;   // "87%" (formatted)
  factors: string[];    // ["Usage trending up", "NPS positive"]
  simulation?: {
    what_if: string;
    outcome: string;
  }[];
}
```

### Rule 3: BFF Transforms Everything

```typescript
// services/workflow/src/transformers/today-transformer.ts

export class TodayViewTransformer {
  /**
   * Transform Spine entities to organic Today view
   * NO entity_type exposure
   * NO field name exposure
   */
  transformToTodayView(
    entities: SpineEntity[],
    signals: Signal[],
    userContext: UserContext
  ): TodayViewResponse {
    
    // Extract and compute - backend knows schema
    const accounts = entities.filter(e => e.entity_type === 'account');
    const risks = entities.filter(e => e.entity_type === 'risk');
    const tasks = entities.filter(e => e.entity_type === 'task');
    
    // Compute health (backend knows health_score field)
    const avgHealth = this.computeAverageHealth(accounts);
    
    // Transform to organic view
    return {
      summary: {
        health: {
          score: `${Math.round(avgHealth)}%`,  // "85%" not 85
          label: this.healthLabel(avgHealth),   // "Healthy"
          trend: this.computeTrend(accounts, 'health_score'),
          change: this.formatChange(accounts, 'health_score'),
          details: this.healthDetails(accounts)
        },
        pipeline: this.transformPipeline(accounts),
        tasks: this.transformTaskSummary(tasks)
      },
      actions: this.generateActionItems(entities, signals),
      alerts: this.transformAlerts(signals)
    };
  }
  
  private computeAverageHealth(accounts: SpineEntity[]): number {
    // Backend knows schema field names
    const scores = accounts
      .map(a => a.data.health_score as number)
      .filter(Boolean);
    return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  }
  
  private healthLabel(score: number): string {
    if (score >= 80) return 'Healthy';
    if (score >= 60) return 'At Risk';
    return 'Critical';
  }
  
  private generateActionItems(
    entities: SpineEntity[],
    signals: Signal[]
  ): ActionItem[] {
    // Backend analyzes signals and entities
    // Frontend receives only actionable items
    return signals
      .filter(s => s.severity === 'high')
      .map(signal => ({
        id: opaqueId(signal.id),
        title: this.actionTitle(signal),
        priority: this.mapPriority(signal.severity),
        due: this.formatDue(signal),
        context: this.actionContext(signal, entities),
        action: {
          type: this.suggestActionType(signal),
          target: this.getDisplayName(signal.entity_id, entities)
        }
      }));
  }
}
```

### Rule 4: Frontend Knows Nothing About Sync

```typescript
// apps/web/src/api/workspace.ts

// ========================================
// FRONTEND API CLIENT - Only organic views
// ========================================

export async function getTodayView(
  date?: string
): Promise<TodayViewResponse> {
  // Calls: GET /api/v1/workspace/today
  // Receives: Organic view (no entity_types, no fields)
  
  const response = await fetch('/api/v1/workspace/today' + 
    (date ? `?date=${date}` : ''));
  
  return response.json();
  // Returns: { summary, actions, alerts }
  // NOT: { entities: [{entity_type: 'account', health_score: 85}] }
}

export async function getAccountsList(
  filters?: ViewFilter[]
): Promise<AccountsListResponse> {
  // Calls: GET /api/v1/workspace/accounts
  // Receives: Organic list view
  
  const response = await fetch('/api/v1/workspace/accounts', {
    method: 'POST',
    body: JSON.stringify({ filters })
  });
  
  return response.json();
  // Returns: { accounts: [{name, health, status, owner, nextAction}] }
  // NOT: { entity_type: 'account', fields: {...} }
}

export async function askTwin(
  question: string
): Promise<TwinResponse> {
  // Calls: POST /api/v1/twin/ask
  // L2 overlay - separate from workspace
  
  const response = await fetch('/api/v1/twin/ask', {
    method: 'POST',
    body: JSON.stringify({ question })
  });
  
  return response.json();
}

// ========================================
// NO SYNC-RELATED APIS IN FRONTEND
// NO CONNECTOR CONFIGURATION
// NO SCHEMA ACCESS
// ========================================
```

### Rule 5: Error Responses Are Generic

```typescript
// services/workflow/src/error-handler.ts

export function sanitizeError(error: unknown): ApiError {
  // NEVER expose backend internals
  
  if (error instanceof QuotaExceededError) {
    return {
      code: 'QUOTA_EXCEEDED',
      message: 'Sync quota exceeded. Upgrade for more capacity.',
      action: 'upgrade'
      // NO: actual quota numbers
      // NO: backend error details
    };
  }
  
  if (error instanceof SyncInProgressError) {
    return {
      code: 'SYNC_IN_PROGRESS',
      message: 'Data is being refreshed. Check back shortly.',
      retryAfter: 60
      // NO: which connector
      // NO: stage details
    };
  }
  
  // Generic fallback
  return {
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong. Please try again.'
    // NO: stack traces
    // NO: internal IDs
  };
}
```

---

## API Routes (Frontend-Accessible)

### L1 Workspace APIs (Workflow Service)

| Route | Method | Request | Response | Purpose |
|-------|--------|---------|----------|---------|
| `/api/v1/workspace/today` | GET | `{date?}` | `TodayViewResponse` | Daily dashboard |
| `/api/v1/workspace/accounts` | POST | `{filters?}` | `AccountsListResponse` | Account list |
| `/api/v1/workspace/accounts/:id` | GET | - | `AccountDetailResponse` | Account detail |
| `/api/v1/workspace/tasks` | GET | `{status?}` | `TasksResponse` | Task list |
| `/api/v1/workspace/signals` | GET | - | `SignalsResponse` | Active signals |
| `/api/v1/workspace/health` | GET | - | `HealthTrendResponse` | Health over time |

### L2 Intelligence APIs (Intelligence Service)

| Route | Method | Request | Response | Purpose |
|-------|--------|---------|----------|---------|
| `/api/v1/twin/predict` | POST | `TwinPredictionRequest` | `TwinPredictionResponse` | Prediction |
| `/api/v1/twin/simulate` | POST | `{scenario}` | `SimulationResponse` | What-if |
| `/api/v1/twin/insights` | GET | `{context}` | `InsightsResponse` | Pattern insights |
| `/api/v1/twin/ask` | POST | `{question}` | `ChatResponse` | Natural language |

### Internal APIs (NOT Frontend-Accessible)

| Route | Service | Purpose |
|-------|---------|---------|
| `/api/v1/connectors/*` | Connector | Connector management |
| `/api/v1/pipeline/*` | Pipeline | Data processing |
| `/api/v1/sync/*` | Connector | Sync operations |
| `/webhooks/*` | Connector | Provider webhooks |

---

## Real-Time Communication

### WebSocket (L2 → L1 Push)

```typescript
// Backend → Frontend: Real-time signals
interface WebSocketMessage {
  type: 'signal' | 'alert' | 'refresh';
  payload: {
    // Organic, schema-free
    title: string;
    message: string;
    severity: 'critical' | 'warning' | 'info';
    action?: {
      label: string;
      href: string;  // Route, not entity ID
    };
  };
}

// NO entity_type in WebSocket
// NO field names
// ONLY actionable UX signals
```

### Server-Sent Events (Optional)

```typescript
// For sync progress (high-level only)
interface SyncProgressEvent {
  status: 'started' | 'progress' | 'completed' | 'error';
  progress?: number;  // 0-100
  message: string;    // "Syncing accounts..." | "Almost done..."
  // NO: connector names
  // NO: entity counts
  // NO: error details
}
```

---

## Data Flow Example

### Scenario: User Opens Workspace

```
┌──────────┐     ┌─────────────────────────────────────────────────────────┐
│ Frontend │     │ Backend (Disconnected World)                            │
└────┬─────┘     └─────────────────────────────────────────────────────────┘
     │                                                                          
     │ GET /api/v1/workspace/today                                             
     │──────────────────────────────────────────────────────────────────────▶│
     │                                                                          │
     │  ┌───────────────────────────────────────────────────────────────────┐  │
     │  │ WORKFLOW SERVICE                                                  │  │
     │  │ 1. Resolve tenant schema (backend only)                          │  │
     │  │ 2. Fetch entities from Spine                                     │  │
     │  │ 3. Fetch signals from Intelligence                               │  │
     │  │ 4. TRANSFORM to organic view                                     │  │
     │  │    - entity_type 'account' → 'Account' label                     │  │
     │  │    - health_score 85 → '85% Healthy'                             │  │
     │  │    - risk signals → actionable alerts                            │  │
     │  └───────────────────────────────────────────────────────────────────┘  │
     │                                                                          │
     │  {                                                                       │
     │    "summary": {                                                          │
     │      "health": { "score": "85%", "label": "Healthy", ... },               │
     │      "pipeline": { "atRisk": "$2.4M", ... },                             │
     │      "tasks": { "dueToday": 12, ... }                                    │
     │    },                                                                    │
     │    "actions": [                                                          │
     │      { "title": "Follow up with Acme", "priority": "urgent", ... }        │
     │    ],                                                                    │
     │    "alerts": [                                                           │
     │      { "message": "3 renewals this month", "severity": "warning" }         │
     │    ]                                                                     │
     │  }                                                                       │
     │◀───────────────────────────────────────────────────────────────────────│
     │                                                                          │
┌────┴─────┐                                                                    │
│ Frontend │  **NO entity_type visible**                                       │
│ renders  │  **NO field names visible**                                       │
│ organic  │  **ONLY natural language views**                                  │
│ views    │                                                                    │
└──────────┘                                                                    │
```

---

## Enforcement Mechanisms

### 1. Type Safety

```typescript
// packages/types/src/api-contracts.ts

/** @deprecated Schema entities must NEVER be sent to frontend */
export type ForbiddenSchemaExposure = {
  entity_type: string;
  fields: Record<string, unknown>;
};

/** Frontend response validator */
export function validateFrontendResponse(
  response: unknown
): asserts response is FrontendSafeResponse {
  const json = JSON.stringify(response);
  
  // Assert no schema leakage
  if (json.includes('entity_type')) {
    throw new Error('CRITICAL: entity_type exposed to frontend');
  }
  
  if (json.includes('health_score') || json.includes('arr')) {
    throw new Error('CRITICAL: schema field names exposed to frontend');
  }
}
```

### 2. Gateway Filtering

```typescript
// services/gateway/src/response-filter.ts

export function filterResponse(response: unknown): unknown {
  const str = JSON.stringify(response);
  
  // Block schema metadata
  const blockedPatterns = [
    /"entity_type"\s*:/,
    /"spine_\w+"\s*:/,
    /"schema_version"\s*:/,
    /"field_mapping"\s*:/
  ];
  
  for (const pattern of blockedPatterns) {
    if (pattern.test(str)) {
      throw new GatewayError('Schema metadata detected in response');
    }
  }
  
  return response;
}
```

### 3. API Testing

```typescript
// tests/api/schema-exposure.test.ts

describe('API Response Safety', () => {
  it('NEVER exposes entity_type', async () => {
    const response = await fetch('/api/v1/workspace/today');
    const body = await response.text();
    
    expect(body).not.toContain('entity_type');
    expect(body).not.toContain('health_score');
    expect(body).not.toContain('arr');
  });
  
  it('ONLY returns organic views', async () => {
    const response = await fetch('/api/v1/workspace/accounts');
    const data = await response.json();
    
    // Should have display names, not field names
    expect(data.accounts[0]).toHaveProperty('name');
    expect(data.accounts[0]).toHaveProperty('health'); // not health_score
    expect(data.accounts[0]).toHaveProperty('revenue'); // not arr
    
    // Should NOT have schema fields
    expect(data.accounts[0]).not.toHaveProperty('entity_type');
    expect(data.accounts[0]).not.toHaveProperty('external_id');
  });
});
```

---

## Common Anti-Patterns (FORBIDDEN)

### ❌ DON'T: Expose Entity Types

```typescript
// FORBIDDEN
interface BadResponse {
  entity_type: 'account';  // ❌ NEVER
  data: {
    health_score: number;  // ❌ NEVER
    arr: number;           // ❌ NEVER
  };
}

// CORRECT
interface GoodResponse {
  name: string;
  health: string;    // "85%" not 85
  revenue: string;   // "$100K" not 100000
  trend: 'up' | 'down';
}
```

### ❌ DON'T: Frontend Knows Sync State

```typescript
// FORBIDDEN - Frontend should not know about sync
const [syncProgress, setSyncProgress] = useState();  // ❌ NEVER
const [connectorStatus, setConnectorStatus] = useState();  // ❌ NEVER

// CORRECT - Just show data freshness
const [lastUpdated, setLastUpdated] = useState();  // ✅ "2 min ago"
const [isRefreshing, setIsRefreshing] = useState();  // ✅ boolean
```

### ❌ DON'T: Frontend Constructs Queries

```typescript
// FORBIDDEN
const query = {
  entity_type: 'account',  // ❌ NEVER
  filters: [{ field: 'health_score', op: 'lt', value: 60 }]  // ❌ NEVER
};

// CORRECT
const filters: ViewFilter[] = [
  { type: 'health', value: 'at-risk' }  // ✅ Abstract
];
```

---

## Summary

| Aspect | Frontend | Backend |
|--------|----------|---------|
| **Knows Schema** | ❌ NO | ✅ YES |
| **Knows entity_type** | ❌ NO | ✅ YES |
| **Knows Field Names** | ❌ NO | ✅ YES |
| **Accesses Spine** | ❌ NO | ✅ YES |
| **Sees Organic Views** | ✅ YES | ✅ Transforms to |
| **Sync Configuration** | ❌ NO | ✅ YES |
| **Connector Mgmt** | ❌ NO | ✅ YES |
| **Schema Evolution** | ❌ NO impact | ✅ Handles all |

**The Contract**: Frontend asks for *views* ("show me today's priorities").  
Backend decides *how* to answer based on schema, entitlements, and accelerators.
