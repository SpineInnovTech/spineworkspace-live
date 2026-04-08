# BIZOPS Domain: Schema to L1 UI Mapping

## The Screenshot UI

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ IntegrateWise Business Operations Design (BIZOPS Domain)                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Renewal Risk — FinanceFlow Solutions                                       │
│  ⚠️ 3 P1 tickets, champion silent for 12 days, payment failed twice...     │
│                                                                             │
│  My Overview — BIZOPS - PRODUCT Org - 50% data coverage                    │
│                                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                    │
│  │   12     │  │    3     │  │ undefined│  │    5     │                    │
│  │ MY TASKS │  │ MEETINGS │  │APPROVALS │  │INTELLIGENCE│                   │
│  │4 due today│  │Next:11:30│  │Waiting...│  │New insights│                   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘                    │
│                                                                             │
│  Today's Focus                           Intelligence Feed                 │
│  Tasks and actions...                                                    │
│                                           • Expansion signal detected...   │
│  🔴 Review FinanceFlow renewal strategy     • FinanceFlow champion silent  │
│     Today • CS                               • Stripe schema drift...      │
│                                                                            │
│  🟡 Approve AI-suggested upsell...                                        │
│     Today • Sales                                                         │
│                                                                            │
│  🔵 Prepare Q1 board deck data                                            │
│     Tomorrow • BizOps                                                     │
│                                                                            │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Schema Architecture (Domain-Specific)

### BIZOPS Entity Types (from `DOMAIN_SPINE_CONFIG`)

```typescript
BIZOPS: {
  entity_types: [
    "account",              // ← "FinanceFlow Solutions"
    "contact",              // ← Champion, stakeholders
    "opportunity",          // ← Renewal, upsell deals
    "task",                 // ← "Review renewal strategy"
    "campaign",             
    "activity",             // ← "Meetings Today"
    "project",              // ← "Prepare Q1 board deck"
    "workflow",             // ← "Approve AI-suggested upsell" (approval workflow)
    "kpi",                  // ← Health scores, metrics
    "okr",                  
    "cross_dept_initiative",
    "resource_allocation",
    "ops_metric",
    "generated_insight",    // ← "Expansion signal detected"
  ],
  priority_fields: {
    task: [
      "priority",           // 🔴🟡🔵 color coding
      "status",             // "Today", "Tomorrow", "This week"
      "assigned_to",        // CS, Sales, BizOps
      "due_date",           // Timeline
      "source",             // AI-suggested, manual
    ],
    project: [
      "project_name",       // "Q1 board deck data"
      "status",             // Active, At Risk
      "owner",              // Department
      "progress_percent",   // Visual progress
    ],
    workflow: [
      "workflow_name",      // "AI-suggested upsell approval"
      "status",             // Pending approval
      "trigger",            // What started it
      "steps_count",        // Approval chain
    ],
    account: [
      "name",               // "FinanceFlow Solutions"
      "health_score",       // ← Triggers "Renewal Risk" alert
      "arr",                // Annual value
      "renewal_date",       // ← "Renewal in 29 days"
      "tier",               // Enterprise/Strategic
    ],
    generated_insight: [
      "insight_text",       // "Expansion signal detected for TechServe India"
      "recommended_action", // What to do about it
      "status",             // New, Acknowledged
      "linked_kpi",         // Which metric triggered it
    ],
  },
}
```

---

## UI-to-Schema Field Mapping

| UI Element | Entity Type | Technical Field | Transform |
|------------|-------------|-----------------|-----------|
| **"12" MY TASKS | `task` | `count(*)` | `tasks.length` |
| **"4 due today" | `task` | `due_date = TODAY` | Filter + count |
| **🔴🟡🔵 colors** | `task` | `priority` | Map to colors |
| **"Today • CS"** | `task` | `due_date + assigned_to` | Format date + dept |
| **"3" MEETINGS** | `activity` | `count(*) WHERE date = TODAY` | Filter by date |
| **"Next: 11:30am"** | `activity` | `start_time` | Format time |
| **"undefined" APPROVALS** | `workflow` | `count(*) WHERE status = pending` | Workflow queue |
| **"Waiting for you"** | `workflow` | `assigned_to = current_user` | User scoping |
| **"5" INTELLIGENCE** | `generated_insight` | `count(*) WHERE status = new` | Unread insights |
| **"Renewal Risk"** | `account` + `signal` | `health_score < 70` | Alert generation |
| **"3 P1 tickets"** | `ticket` | `priority = P1 AND status = open` | Related data |
| **"champion silent"** | `engagement` | `days_since_last_contact > 10` | Calculated metric |

---

## How the BFF Transforms Data

### 1. API Endpoint

```typescript
// BFF: GET /api/v1/workspace/projection/bizops
async function getProjection(env, tenantId, "bizops") {
  // Fetch from Spine
  const entities = await spine.fetch({ domain: "BIZOPS", limit: 100 });
  
  // Group by entity type
  const tasks = entities.filter(e => e.entity_type === "task");
  const activities = entities.filter(e => e.entity_type === "activity");
  const workflows = entities.filter(e => e.entity_type === "workflow");
  const insights = entities.filter(e => e.entity_type === "generated_insight");
  const accounts = entities.filter(e => e.entity_type === "account");
  
  // Transform to organic UI format
  return {
    summary: {
      myTasks: {
        total: tasks.length,                    // "12"
        dueToday: tasks.filter(t => isToday(t.due_date)).length, // "4"
      },
      meetingsToday: activities.filter(a => isToday(a.start_time)).length, // "3"
      approvalsWaiting: workflows.filter(w => w.status === "pending").length, // undefined
      newIntelligence: insights.filter(i => i.status === "new").length, // "5"
    },
    tasks: tasks.slice(0, 5).map(t => ({
      title: t.title,                           // "Review FinanceFlow renewal strategy"
      dueDate: formatDate(t.due_date),          // "Today"
      assigneeDept: t.assigned_team,            // "CS"
      priorityColor: mapPriority(t.priority),   // 🔴 red
    })),
    alerts: accounts
      .filter(a => a.health_score < 70)         // At-risk accounts
      .map(a => ({
        accountName: a.name,                    // "FinanceFlow Solutions"
        riskLevel: "high",
        reason: generateRiskReason(a),          // "3 P1 tickets, champion silent..."
        renewalDays: daysUntil(a.renewal_date), // "29 days"
      })),
    intelligence: insights.slice(0, 5).map(i => ({
      text: i.insight_text,                     // "Expansion signal detected..."
      timestamp: i.created_at,                  // "12m ago"
      type: i.severity,                         // for dot color
    })),
  };
}
```

### 2. UI Hydration

```typescript
// Frontend: apps/web/src/components/domains/bizops/dashboard.tsx
const { data: projection } = useHydrateProjection("bizops");

// Access transformed data
const { summary, tasks, alerts, intelligence } = projection;

// Render
<div>
  <StatCard 
    value={summary.myTasks.total}           // "12"
    subtext={`${summary.myTasks.dueToday} due today`}  // "4 due today"
  />
  
  {alerts.map(alert => (
    <AlertBanner 
      title={`Renewal Risk — ${alert.accountName}`}
      description={alert.reason}
    />
  ))}
  
  <TaskList tasks={tasks} />
  <IntelligenceFeed items={intelligence} />
</div>
```

---

## Schema is Backend IP (Frontend Never Sees)

### What Frontend Sees (Organic)

```typescript
// UI-friendly, user-centric labels
{
  "My Tasks": 12,
  "Meetings Today": 3,
  "Waiting for approval": 2,
  "New insights": 5,
  "At-risk accounts": [{
    "name": "FinanceFlow Solutions",
    "risk": "Renewal at risk",
    "details": "3 P1 tickets, champion silent"
  }]
}
```

### What Backend Knows (Technical Schema)

```typescript
// Technical entity structure (never exposed)
{
  "entity_type": "account",
  "fields": {
    "health_score": 42,           // Backend field
    "renewal_date": "2026-04-15", // Backend field
    "mrr": 5000                   // Backend field
  }
}
```

### BFF Transformation Layer

```
Backend Schema          BFF Transform           UI Display
──────────────          ─────────────           ──────────
health_score: 42    →   "Renewal Risk"      →   Alert banner
mrr: 5000           →   "$5K MRR"           →   Formatted currency
task.priority: 1    →   "High Priority"     →   🔴 Red dot
renewal_date        →   "29 days"           →   Human readable
```

---

## Data Flow to This UI

```
Salesforce/HubSpot
       │
       ▼
┌──────────────┐
│   LOADER     │  (Creamy sync)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  NORMALIZER  │  (8-stage pipeline)
│  S1-S8       │  (filter → refine → validate)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│    SPINE     │  (BIZOPS domain entities)
│    SSOT      │  (account, task, workflow...)
└──────┬───────┘
       │
       │  BFF Projection API
       ▼
┌──────────────┐
│   TRANSFORM  │  (Schema → Organic UI)
│   /api/v1/   │  (technical → user-friendly)
│  workspace/  │
│ projection/  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│      L1      │  (BIZOPS Dashboard)
│     UI       │  (Screenshot view)
└──────────────┘
```

---

## Key Principle

> **Schema is Backend IP** — The frontend NEVER sees `entity_type`, `health_score`, or `mrr`. The BFF transforms everything into organic, user-centric language before sending to the UI.

This is the **Frontend-Backend Separation v4.0** architecture:
- Backend: Technical schema (20+ fields per entity)
- BFF: Transform layer (schema → organic views)
- Frontend: User-friendly display (no schema knowledge)
