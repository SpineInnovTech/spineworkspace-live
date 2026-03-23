# Schema → Loader → Normalizer → UI Flow

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                    SCHEMA-DRIVEN DATA FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  SCHEMA DEFINITION                                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │ DOMAIN_SPINE_CONFIG                                                     │   │
│  │   CUSTOMER_SUCCESS: {                                                   │   │
│  │     entity_types: ["account", "contact", "success_plan", ...],          │   │
│  │     priority_fields: {                                                  │   │
│  │       account: ["health_score", "arr", "renewal_date", ...],            │   │
│  │       contact: ["email", "phone", "role", ...]                          │   │
│  │     }                                                                   │   │
│  │   }                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                             │
│                                    ▼                                             │
│  LOADER (Per Connector)                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │ Salesforce Connector                                                    │   │
│  │   Raw API Response:                                                     │   │
│  │   { Account_Name: "Acme", AnnualRevenue: 50000, ... }                   │   │
│  │                                                                         │   │
│  │   Maps to: entity_type="account", fields={name, arr, ...}              │   │
│  │                                                                         │   │
│  │   Output: RawRecord {                                                   │   │
│  │     entity_type: "account",                                             │   │
│  │     source_fields: { Account_Name, AnnualRevenue, ... },                │   │
│  │     target_schema: "account"                                            │   │
│  │   }                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                             │
│                                    ▼                                             │
│  NORMALIZER (8-Stage Pipeline)                                                   │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │ S1: ANALYZE    → Parse raw record structure                              │   │
│  │ S2: CLASSIFY   → Determine entity_type="account"                         │   │
│  │ S3: FILTER     → Check against schema.allowed_entity_types               │   │
│  │ S4: REFINE     → Map source→target fields (Account_Name → name)         │   │
│  │ S5: EXTRACT    → Pull nested data, validate types                        │   │
│  │ S6: VALIDATE   → Ensure required fields present (name, arr)             │   │
│  │ S7: SANITY     → Check values (arr > 0, health_score 0-100)             │   │
│  │ S8: SECTORIZE  → Write to Spine table: accounts                         │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                             │
│                                    ▼                                             │
│  SPINE (SSOT - Source of Truth)                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │ Table: accounts (entity_type="account")                                 │   │
│  │ ┌─────────┬─────────────────────────────────────────────────────────┐  │   │
│  │ │ id      │ data                                                    │  │   │
│  │ ├─────────┼─────────────────────────────────────────────────────────┤  │   │
│  │ │ acc_001 │ {name:"Acme", arr:50000, health_score:85, ...}         │  │   │
│  │ │ acc_002 │ {name:"TechCorp", arr:120000, health_score:72, ...}    │  │   │
│  │ └─────────┴─────────────────────────────────────────────────────────┘  │   │
│  │                                                                             │   │
│  │ Table: contacts (entity_type="contact")                                 │   │
│  │ ┌─────────┬─────────────────────────────────────────────────────────┐  │   │
│  │ │ id      │ data                                                    │  │   │
│  │ ├─────────┼─────────────────────────────────────────────────────────┤  │   │
│  │ │ con_001 │ {name:"John", email:"john@acme.com", role:"CEO", ...}    │  │   │
│  │ └─────────┴─────────────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                             │
│                                    ▼                                             │
│  BFF PROJECTION                                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │ GET /api/v1/workspace/projection/cs                                     │   │
│  │                                                                         │   │
│  │ Query: SELECT * FROM accounts WHERE tenant_id='t1'                     │   │
│  │                                                                         │   │
│  │ Transform:                                                              │   │
│  │   health_score: 85 → "85" + green color                                 │   │
│  │   arr: 50000 → "$50K"                                                   │   │
│  │   renewal_date: "2026-04-15" → "29 days"                               │   │
│  │                                                                         │   │
│  │ Output (Organic UI Format):                                             │   │
│  │   { totalAccounts: 24, avgHealth: 78, totalARR: "$2.4M", ... }          │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                    │                                             │
│                                    ▼                                             │
│  UI (L1 - Workspace)                                                             │
│  ┌─────────────────────────────────────────────────────────────────────────┐   │
│  │ Dashboard: Customer Success                                             │   │
│  │                                                                         │   │
│  │ ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │   │
│  │ │ 24               │  │ 78               │  │ $2.4M            │       │   │
│  │ │ Total Accounts   │  │ Avg Health       │  │ Total ARR        │       │   │
│  │ └──────────────────┘  └──────────────────┘  └──────────────────┘       │   │
│  │                                                                         │   │
│  │ ┌─────────────────────────────────────────────────────────────────┐    │   │
│  │ │ At-Risk Accounts (entity_type="account")                        │    │   │
│  │ │ • Acme Corp         Health: 72 🔶   Renewal: 29 days           │    │   │
│  │ │ • TechCorp          Health: 68 🔶   Renewal: 45 days           │    │   │
│  │ └─────────────────────────────────────────────────────────────────┘    │   │
│  │                                                                         │   │
│  │ ┌─────────────────────────────────────────────────────────────────┐    │   │
│  │ │ Today's Tasks (entity_type="task")                              │    │   │
│  │ │ • Review renewal strategy    Due: Today  Owner: CS             │    │   │
│  │ │ • Schedule QBR               Due: Today  Owner: Sales          │    │   │
│  │ └─────────────────────────────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## Yes: 1 Entity Type = 1 Table = 1 UI Section

### Entity Type → Table Mapping

| Entity Type | Spine Table | UI Section | Example Fields |
|-------------|-------------|------------|----------------|
| `account` | `accounts` | "Accounts" card | name, arr, health_score |
| `contact` | `contacts` | "Key Contacts" list | name, email, role |
| `success_plan` | `success_plans` | "Success Plans" section | objectives, risks, next_qbr |
| `ticket` | `tickets` | "Support Tickets" list | severity, status, assigned_to |
| `engagement` | `engagements` | "Recent Activity" timeline | date, type, notes |
| `task` | `tasks` | "Today's Focus" list | title, due_date, owner |
| `risk_register` | `risks` | "Risk Alerts" banner | level, description, mitigation |
| `generated_insight` | `insights` | "Intelligence Feed" | text, severity, timestamp |
| `contract` | `contracts` | "Contract Details" | start_date, end_date, value |
| `people_team` | `team_members` | "CSM Team" roster | name, accounts_assigned |

### Example: CS Domain (18 Entity Types = 18 Tables = 18 UI Sections)

```typescript
// DOMAIN_SPINE_CONFIG.CUSTOMER_SUCCESS
entity_types: [
  "account",              // → Table: accounts        → UI: Account cards
  "contact",              // → Table: contacts        → UI: Contact list
  "success_plan",         // → Table: success_plans   → UI: Success plan panel
  "ticket",               // → Table: tickets         → UI: Support tickets
  "engagement",           // → Table: engagements     → UI: Activity timeline
  "contract",             // → Table: contracts       → UI: Contract details
  "people_team",          // → Table: team_members    → UI: Team roster
  "business_context",     // → Table: business_context → UI: Context panel
  "strategic_objective",  // → Table: objectives      → UI: Objectives list
  "capability",           // → Table: capabilities    → UI: Capabilities matrix
  "value_stream",         // → Table: value_streams   → UI: Value streams
  "api_portfolio",        // → Table: api_portfolios  → UI: API portfolio
  "platform_health_metric", // → Table: health_metrics → UI: Health dashboard
  "initiative",           // → Table: initiatives     → UI: Initiatives tracker
  "risk_register",        // → Table: risks           → UI: Risk alerts
  "stakeholder_outcome",  // → Table: outcomes        → UI: Outcomes panel
  "generated_insight",    // → Table: insights        → UI: Intelligence feed
  "task",                 // → Table: tasks           → UI: Task list
]
```

---

## Schema Alignment Flow

### Step 1: Schema Defines Structure

```typescript
// services/workflow/src/index.ts
CUSTOMER_SUCCESS: {
  entity_types: ["account", "contact", "ticket", ...],
  priority_fields: {
    account: ["health_score", "arr", "renewal_date", ...],
    ticket: ["severity", "status", "assigned_to", ...]
  }
}
```

### Step 2: Loader Uses Schema for Mapping

```typescript
// services/connector/src/loader/salesforce-loader.ts
const FIELD_MAPPING = {
  account: {
    source: "Account",  // Salesforce object
    fields: {
      "Name": "name",                    // Source → Target
      "AnnualRevenue": "arr",
      "CSM_Health_Score__c": "health_score",
      "Renewal_Date__c": "renewal_date"
    }
  },
  contact: {
    source: "Contact",
    fields: {
      "Name": "name",
      "Email": "email",
      "Title": "role"
    }
  }
}
```

### Step 3: Normalizer Validates Against Schema

```typescript
// services/normalizer/src/index.ts (S3-S7)
function processRecord(rawRecord, schema) {
  // S3: FILTER - Is this entity type allowed?
  if (!schema.entity_types.includes(rawRecord.entity_type)) {
    return null; // Drop record
  }
  
  // S6: VALIDATE - Are required fields present?
  const requiredFields = schema.priority_fields[rawRecord.entity_type];
  for (const field of requiredFields) {
    if (rawRecord[field] === undefined) {
      // Mark as incomplete, don't fail
      record._validation_warnings.push(`Missing: ${field}`);
    }
  }
  
  // S7: SANITY - Do values make sense?
  if (rawRecord.health_score < 0 || rawRecord.health_score > 100) {
    record._validation_warnings.push("health_score out of range");
  }
  
  return record;
}
```

### Step 4: Spine Stores Per-Entity Tables

```sql
-- Supabase/PostgreSQL Schema
CREATE TABLE accounts (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  entity_type VARCHAR(50) DEFAULT 'account',
  data JSONB,  -- Contains: name, arr, health_score, etc.
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  source_system VARCHAR(50)  -- "salesforce", "hubspot"
);

CREATE TABLE contacts (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  entity_type VARCHAR(50) DEFAULT 'contact',
  data JSONB,  -- Contains: name, email, role, etc.
  account_id UUID REFERENCES accounts(id),  -- Relationship
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  entity_type VARCHAR(50) DEFAULT 'task',
  data JSONB,  -- Contains: title, due_date, status, etc.
  assigned_to UUID REFERENCES users(id),
  related_entity_id UUID,  -- Polymorphic: could be account, contact, etc.
  related_entity_type VARCHAR(50),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Step 5: BFF Queries and Transforms

```typescript
// services/workflow/src/index.ts
async function getProjection(env, tenantId, "cs") {
  // Query each entity table
  const accounts = await spine.query(`
    SELECT * FROM accounts 
    WHERE tenant_id = $1
  `, [tenantId]);
  
  const tasks = await spine.query(`
    SELECT * FROM tasks 
    WHERE tenant_id = $1 AND due_date = CURRENT_DATE
  `, [tenantId]);
  
  // Transform to organic UI format
  return {
    summary: {
      totalAccounts: accounts.length,
      avgHealth: Math.round(accounts.reduce((s, a) => s + a.data.health_score, 0) / accounts.length),
      totalARR: formatCurrency(accounts.reduce((s, a) => s + a.data.arr, 0)),
      todaysTasks: tasks.length
    },
    accounts: accounts.map(a => ({
      name: a.data.name,
      health: a.data.health_score,
      healthColor: getHealthColor(a.data.health_score),
      arr: formatCurrency(a.data.arr),
      renewalDays: daysUntil(a.data.renewal_date)
    })),
    tasks: tasks.map(t => ({
      title: t.data.title,
      due: formatDate(t.data.due_date),
      owner: t.data.assigned_team
    }))
  };
}
```

### Step 6: UI Renders Sections

```tsx
// apps/web/src/components/domains/account-success/dashboard.tsx
function AccountSuccessDashboard() {
  const { data: projection } = useHydrateProjection("cs");
  
  return (
    <div>
      {/* Summary Cards */}
      <div className="grid grid-cols-4">
        <StatCard title="Total Accounts" value={projection.summary.totalAccounts} />
        <StatCard title="Avg Health" value={projection.summary.avgHealth} color={getHealthColor(projection.summary.avgHealth)} />
        <StatCard title="Total ARR" value={projection.summary.totalARR} />
        <StatCard title="Today's Tasks" value={projection.summary.todaysTasks} />
      </div>
      
      {/* Accounts Section (entity_type="account") */}
      <Card title="At-Risk Accounts">
        {projection.accounts.map(account => (
          <AccountRow key={account.id} {...account} />
        ))}
      </Card>
      
      {/* Tasks Section (entity_type="task") */}
      <Card title="Today's Focus">
        {projection.tasks.map(task => (
          <TaskRow key={task.id} {...task} />
        ))}
      </Card>
    </div>
  );
}
```

---

## Data Flow Summary

| Step | Component | Action | Schema Usage |
|------|-----------|--------|--------------|
| 1 | **Schema** | Defines entity_types & priority_fields | Source of truth |
| 2 | **Loader** | Fetches raw data, maps source→target fields | Uses entity_types for mapping |
| 3 | **Normalizer S3** | Filters: Is entity_type in schema? | Checks against entity_types array |
| 4 | **Normalizer S6** | Validates: Are priority_fields present? | Checks required fields |
| 5 | **Spine** | Stores in per-entity tables | 1 table per entity_type |
| 6 | **BFF** | Queries tables, transforms to UI format | Uses priority_fields for selection |
| 7 | **UI** | Renders sections/cards per entity | 1 section per entity_type |

---

## Key Principle

> **Schema is the Contract**: The schema file (`DOMAIN_SPINE_CONFIG`) is the single source of truth that all components use:
> - Loader knows what to fetch
> - Normalizer knows what to validate
> - Spine knows what tables to create
> - BFF knows what fields to query
> - UI knows what sections to show

**1 Entity Type = 1 Database Table = 1 UI Section** (cards, lists, or panels)
