# Linking UI Data Flow

## Overview

The **Linking UI** is the **Entity 360 View** (`account-360`) that connects Flow C data (AI chats, sessions) with Spine entities (accounts, contacts, deals).

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           LINKING UI ARCHITECTURE                                │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  FLOW C (AI Chats)          BACKEND                    UI (L1)                  │
│  ─────────────────          ───────                    ───────                  │
│                                                                                  │
│  ┌──────────┐              ┌──────────┐              ┌──────────┐               │
│  │ ChatGPT  │─────────────▶│   IQ Hub │─────────────▶│ Entity   │               │
│  │ Claude   │   Sessions   │ (Memory) │              │ 360 View │               │
│  │ Gemini   │─────────────▶│          │              │(Linking  │               │
│  └──────────┘              └────┬─────┘              │   UI)    │               │
│                                 │                    └────┬─────┘               │
│                                 │                         │                      │
│                                 │    link_knowledge_ui    │                      │
│                                 │    _to_entity360        │                      │
│                                 │         flag            │                      │
│                                 │                         │                      │
│  FLOW A/B                     ┌─┴────────┐                │                      │
│  (CRM/Docs)                   │  Spine   │◀───────────────┘                      │
│       │                       │  SSOT    │   Entity data                           │
│       │                       └────┬─────┘                                         │
│       │                            │                                             │
│       └────────────────────────────┘                                             │
│                    │                                                             │
│                    ▼                                                             │
│             ┌─────────────┐                                                      │
│             │  Normalizer │                                                      │
│             │ (8-stage)   │                                                      │
│             └─────────────┘                                                      │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## What is the Linking UI?

The **Linking UI** (Entity 360 View) is a unified interface that shows:

1. **Spine Entities** (Flow A/B data):
   - Account details (name, industry, size, MRR/ARR)
   - Contacts (email, phone, role)
   - Deals (amount, stage, close date)
   - Tickets (status, priority)

2. **Knowledge UI Sessions** (Flow C data):
   - AI chat sessions (ChatGPT, Claude, Gemini)
   - Chat summaries
   - Extracted insights from conversations

3. **Signals** (L2 Intelligence):
   - Risk alerts
   - Recommendations
   - Health scores

---

## Data Flow to Linking UI

### 1. Flow A/B → Spine (Standard Pipeline)

```
Salesforce/HubSpot ──▶ Loader ──▶ Normalizer (8-stage) ──▶ Spine ──▶ Entity 360
```

**Fields Populated:**
- `account.name`, `account.industry`, `account.mrr`
- `contact.email`, `contact.phone`, `contact.title`
- `deal.amount`, `deal.stage`, `deal.close_date`

### 2. Flow C → IQ Hub (Separate Path)

```
ChatGPT/Claude ──▶ Flow C Ingestion ──▶ IQ Hub (sessions) ──▶ Entity 360 (linked)
```

**Fields Populated:**
- `sessions.id`, `sessions.summary`, `sessions.participants`
- `insights.extracted_from_chat`

### 3. Entity 360 View Composition

```typescript
// services/workflow/src/views.ts
async function buildAccount360View(env, context, filters) {
  // Check if Knowledge UI should be linked
  const linkKnowledgeUI = await getTenantLinkKnowledgeToEntity360(env, context.tenant_id);
  
  const [account, contacts, deals, tickets, events, sessions, signals] = await Promise.all([
    fetchFromSpine(env, context, "accounts", { id: accountId }),        // Flow A
    fetchFromSpine(env, context, "contacts", { account_id: accountId }), // Flow A
    fetchFromSpine(env, context, "deals", { account_id: accountId }),    // Flow A
    fetchFromSpine(env, context, "tickets", { account_id: accountId }),  // Flow A/B
    fetchFromSpine(env, context, "events", { account_id: accountId }),   // Flow A/B
    linkKnowledgeUI ? fetchFromIQHub(env, context, accountId) : null,    // Flow C (conditional)
    fetchSignals(env, context, accountId),                                // L2
  ]);
  
  return {
    view_id: "account-360",
    organization: account.items?.[0],
    key_contacts: contacts.items,
    active_deals: deals.items,
    open_tickets: tickets.items,
    recent_events: events.items,
    recent_sessions: sessions?.items?.slice(0, 5),  // Flow C data (if linked)
    risk_signals: signals.items,
  };
}
```

---

## How Fields Are Populated

### Step 1: Normalizer (Backend)

The **8-stage Normalizer Pipeline** processes raw data:

```
S1: ANALYZE   ──▶ Parse Salesforce API response
S2: CLASSIFY  ──▶ "This is an account record"
S3: FILTER    ──▶ "Keep only active accounts"
S4: REFINE    ──▶ Normalize field names (Account_Name → name)
S5: EXTRACT   ──▶ Pull out nested address fields
S6: VALIDATE  ──▶ "name is required and present"
S7: SANITY    ──▶ "MRR > 0 and < $1M, looks reasonable"
S8: SECTORIZE ──▶ Write to Spine SSOT table
```

### Step 2: Spine Storage

```sql
-- Spine writes after Normalizer S8
INSERT INTO spine_entities (tenant_id, entity_type, data)
VALUES (
  'tenant_123',
  'account',
  {
    "name": "Acme Corp",
    "industry": "Technology",
    "mrr": 5000,
    "arr": 60000,
    "health_score": 85,
    "owner_id": "user_456"
  }
);
```

### Step 3: UI Hydration (L1)

The **Hydration Fabric** fetches from Spine:

```typescript
// apps/web/src/components/hydration/
const { data: entity360 } = useHydrate({
  viewId: 'account-360',
  entityId: 'acc_123',
  includes: ['contacts', 'deals', 'sessions'],  // Linking UI includes sessions
});

// Fields populated in UI:
// entity360.organization.name → "Acme Corp"
// entity360.organization.mrr → 5000
// entity360.key_contacts[0].email → "john@acme.com"
// entity360.recent_sessions[0].summary → "Discussed renewal"
```

---

## The `link_knowledge_ui_to_entity360` Flag

This setting controls whether Flow C data appears in Entity 360:

| Value | Behavior |
|-------|----------|
| `true` | AI chat sessions appear in Entity 360 (linked) |
| `false` | AI chat sessions only in Knowledge UI (separate) |

### Set During Onboarding

```typescript
// OnboardingFlow.tsx
await legacySpine.initialize({
  // ... other config
  linkKnowledgeUIToEntity360: 'yes',  // or 'no'
});
```

### Stored in Tenant Config

```typescript
// tenant_spine_config table
depth_matrix_snapshot: {
  link_knowledge_ui_to_entity360: true,
  // ... other settings
}
```

---

## UI Layer (L1) vs Normalizer (Backend)

| Aspect | Normalizer (Backend) | Linking UI (Frontend L1) |
|--------|---------------------|--------------------------|
| **Purpose** | Transform & validate data | Display linked data |
| **Stages** | 8-stage pipeline (S1-S8) | Hydration phases |
| **Data Source** | External APIs (SF, HubSpot) | Spine + IQ Hub |
| **Output** | Spine SSOT | Rendered UI |
| **Fields** | Raw → Normalized | Normalized → Display |

### Correct Flow

```
External API ──▶ Normalizer (S1-S8) ──▶ Spine ──▶ Hydration Fabric ──▶ Linking UI (Entity 360)
     │                                                                       │
     │     BACKEND PROCESSING                                                │     UI LAYER
     │     (8-stage pipeline)                                                │     (L1 Hydration)
```

---

## Entity 360 View Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│ Entity 360 View (Linking UI)                                         │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  Acme Corp                    [Health: 85]  [Tier: Enterprise]│   │
│  │  Technology • San Francisco, CA                               │   │
│  │  MRR: $5,000  ARR: $60,000                                    │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  TABS: [Overview] [Contacts] [Deals] [Tickets] [Activity] [AI Chats]│   │
│                                                                      │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │ Key Contacts     │  │ Active Deals     │  │ Recent AI Chats  │  │
│  │ (Flow A)         │  │ (Flow A)         │  │ (Flow C)         │  │
│  │                  │  │                  │  │                  │  │
│  │ • John Smith     │  │ • Enterprise     │  │ • ChatGPT:       │  │
│  │   john@acme.com  │  │   $25,000        │  │   "Renewal       │  │
│  │                  │  │   Proposal       │  │    discussion"   │  │
│  │ • Sarah Chen     │  │                  │  │   2 hours ago    │  │
│  │   CTO            │  │ • Expansion      │  │                  │  │
│  │                  │  │   $10,000        │  │ • Claude:        │  │
│  │                  │  │                  │  │   "Feature       │  │
│  │                  │  │                  │  │    request"      │  │
│  │                  │  │                  │  │   Yesterday      │  │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘  │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Risk Signals (L2)                                            │   │
│  │ • Renewal at risk (score: 72)                                │   │
│  │ • No activity in 14 days                                     │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Summary

1. **Normalizer (8-stage)** processes raw data → writes to **Spine**
2. **Spine** is the SSOT for all entity data
3. **IQ Hub** stores Flow C data (AI sessions) separately
4. **Entity 360 View** (Linking UI) composes data from:
   - Spine (Flow A/B entities)
   - IQ Hub (Flow C sessions) - if `link_knowledge_ui_to_entity360: true`
   - Think (L2 signals)
5. **Hydration Fabric** fetches and caches for UI

**Key Point:** The Linking UI is at **L1 (UI Layer)**, NOT the Normalizer. The Normalizer feeds data TO the Linking UI via Spine.
