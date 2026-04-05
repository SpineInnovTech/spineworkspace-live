# Department-Specific L1 Architecture

## Overview

**L1 (Workspace Layer)** is customized per department/domain, while **L2 (Cognitive Layer)** is universal across all departments.

---

## 🏢 L1: Department-Specific Workspaces

Each department gets a tailored L1 experience with relevant modules, metrics, and navigation.

### Customer Success (CS)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  L1: CUSTOMER SUCCESS WORKSPACE                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  NAVIGATION:                                                                │
│  ├── Personal View                                                          │
│  │   ├── Personal Dashboard                                                 │
│  │   ├── Tasks                                                             │
│  │   └── Calendar                                                          │
│  ├── Team View                                                              │
│  │   ├── Meetings                                                           │
│  │   └── Projects                                                           │
│  └── Work View (Customer Success)                                           │
│      ├── Home ⭐                                                            │
│      ├── Accounts                                                           │
│      ├── Contacts                                                           │
│      ├── Docs                                                               │
│      ├── Risks                                                              │
│      ├── Expansion                                                          │
│      ├── Analytics                                                          │
│      ├── Workflows                                                          │
│      └── Account Success                                                    │
│                                                                             │
│  DASHBOARD CONTENT:                                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  SSOT Sync Progress Bar (Adding: 45%)                              │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  Today — February 10, 2026                                          │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │   │
│  │  │ 2           │ │ 3           │ │ 3           │ │ 2           │   │   │
│  │  │ Engagements │ │ Tasks Due   │ │ Risk Alerts │ │ Renewals    │   │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  METRICS CARDS:                                                     │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │   │
│  │  │ Avg Health  │ │ Total ARR   │ │ Renewals    │ │ At-Risk     │   │   │
│  │  │    75       │ │   $1.9M     │ │ 2 ($325K)   │ │   4         │   │   │
│  │  │  +2.3%      │ │   +8.2%     │ │             │ │ 2 critical  │   │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  CHARTS:                                                            │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                   │   │
│  │  │ Health      │ │ Health      │ │ Portfolio   │                   │   │
│  │  │ Distribution│ │ Trend (6mo) │ │ Breakdown   │                   │   │
│  │  │ [bar chart] │ │ [line chart]│ │ [donut]     │                   │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘                   │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  TOP ACCOUNTS BY ARR              │  ACTIVE RISK ALERTS            │   │
│  │  • TechServe India - $420K        │  • CRITICAL: FinanceFlow       │   │
│  │  • DataVault Australia - $385K    │    Payment Gateway Issue       │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**CS-Specific Metrics:**
- Health Score
- Net Revenue Retention (NRR)
- At-Risk Accounts
- Renewal Pipeline
- Expansion Opportunities

**CS Connectors:**
- Salesforce (CRM)
- HubSpot (CRM)
- Zendesk (Support)
- Stripe (Billing)
- Mixpanel (Analytics)

---

### Sales

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  L1: SALES WORKSPACE                                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  NAVIGATION:                                                                │
│  ├── Personal View                                                          │
│  │   ├── Personal Dashboard                                                 │
│  │   ├── Tasks                                                             │
│  │   └── Calendar                                                          │
│  ├── Team View                                                              │
│  │   ├── Meetings                                                           │
│  │   └── Deals                                                              │
│  └── Work View (Sales)                                                      │
│      ├── Pipeline ⭐                                                        │
│      ├── Deals                                                              │
│      ├── Contacts                                                           │
│      ├── Accounts                                                           │
│      ├── Forecast                                                           │
│      ├── Quotes                                                             │
│      ├── Activities                                                         │
│      └── Analytics                                                          │
│                                                                             │
│  DASHBOARD CONTENT:                                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  PIPELINE VIEW: $2.4M Total Pipeline                                │   │
│  │  [Kanban: Prospecting → Qualification → Proposal → Negotiation →   │   │
│  │   Closed-Won/Closed-Lost]                                           │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  METRICS CARDS:                                                     │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │   │
│  │  │ Open Deals  │ │ Win Rate    │ │ Avg Deal    │ │ Sales Cycle │   │   │
│  │  │    24       │ │    32%      │ │   $45K      │ │   45 days   │   │   │
│  │  │  $1.2M      │ │   +5%       │ │   +12%      │ │   -3 days   │   │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  FORECAST CHART:                                                    │   │
│  │  [Quarterly forecast vs quota vs actual]                            │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  TOP DEALS THIS QUARTER           │  DEALS CLOSING SOON            │   │
│  │  • Acme Corp - $250K (Proposal)   │  • TechStart Inc - 3 days      │   │
│  │  • GlobalTech - $180K (Negotiate) │  • MegaRetail - 5 days         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Sales-Specific Metrics:**
- Pipeline Value
- Win Rate
- Average Deal Size
- Sales Cycle Length
- Quota Attainment

---

### Revenue Operations (RevOps)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  L1: REVENUE OPERATIONS WORKSPACE                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  NAVIGATION:                                                                │
│  ├── Personal View                                                          │
│  ├── Team View                                                              │
│  └── Work View (RevOps)                                                     │
│      ├── Command Center ⭐                                                  │
│      ├── Data Quality                                                       │
│      ├── Routing                                                            │
│      ├── Attribution                                                        │
│      ├── Forecasting                                                        │
│      ├── Territory                                                          │
│      ├── Quotas                                                             │
│      └── Analytics                                                          │
│                                                                             │
│  DASHBOARD CONTENT:                                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  SYSTEM HEALTH:                                                     │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │   │
│  │  │ Data        │ │ Sync        │ │ Routing     │ │ Attribution │   │   │
│  │  │ Quality     │ │ Status      │ │ Rules       │ │ Accuracy    │   │   │
│  │  │    94%      │ │  12 active  │ │   8 rules   │ │    87%      │   │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  CONNECTOR STATUS:                                                  │   │
│  │  [Grid of 15+ connectors with sync status, entity counts]          │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  REVENUE METRICS:                                                   │   │
│  │  • ARR: $12.4M (+15% YoY)                                           │   │
│  │  • NRR: 108%                                                        │   │
│  │  • CAC Payback: 14 months                                           │   │
│  │  • LTV/CAC: 3.2x                                                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### Product & Engineering

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  L1: PRODUCT & ENGINEERING WORKSPACE                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  NAVIGATION:                                                                │
│  ├── Personal View                                                          │
│  ├── Team View                                                              │
│  └── Work View (Product)                                                    │
│      ├── Roadmap ⭐                                                         │
│      ├── Features                                                           │
│      ├── Bugs                                                               │
│      ├── Sprints                                                            │
│      ├── Releases                                                           │
│      ├── Feedback                                                           │
│      └── Analytics                                                          │
│                                                                             │
│  DASHBOARD CONTENT:                                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  ROADMAP TIMELINE:                                                  │   │
│  │  [Gantt chart: Q1-Q4 initiatives across teams]                      │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  SPRINT STATUS:                                                     │   │
│  │  Sprint 24: 34/42 points completed (81%)                            │   │
│  │  [Burndown chart]                                                   │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │  BACKLOG HEALTH:                                                    │   │
│  │  • 156 Open Issues (23 critical)                                    │   │
│  │  • 42 In Progress                                                   │   │
│  │  • Avg Resolution: 4.2 days                                         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  CONNECTORS: Jira, GitHub, Linear, Figma, Mixpanel, Intercom               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🧠 L2: Universal Cognitive Layer (All Departments)

L2 is **identical** across all departments. It provides the AI-powered cognitive capabilities that work with any L1.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  L2: INTELLIGENCE ENGINE (Universal - Same for ALL departments)            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Header: Intelligence Engine    CTX_CS (context from L1)                   │
│  Trigger: ⌘J to close                                                       │
│                                                                             │
│  TABS:                                                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ [Truth] [Context] [IQ Hub] [Evidence] [Signals] [Think Engine] ... │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  CONTENT ADAPTS TO L1 CONTEXT:                                              │
│                                                                             │
│  Example 1: CS User in "Accounts" view                                      │
│  → L2 shows: Account health signals, churn predictions, expansion opps     │
│                                                                             │
│  Example 2: Sales User in "Pipeline" view                                   │
│  → L2 shows: Deal risk scores, next-best-actions, forecast insights        │
│                                                                             │
│  Example 3: RevOps User in "Data Quality" view                              │
│  → L2 shows: Schema drift alerts, sync issues, normalization health        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔗 L1-L2 Context Passing

When L2 opens, it receives context from L1:

```typescript
interface L2Context {
  // From L1
  domain: 'CS' | 'SALES' | 'REVOPS' | 'PRODUCT' | ...;
  currentView: string;           // e.g., "Accounts", "Pipeline", "Roadmap"
  selectedEntity?: {
    type: 'account' | 'contact' | 'deal' | ...;
    id: string;
    data: EntityData;
  };
  
  // Hydration bucket (B0-B7)
  entityMaturity: 'B0' | 'B1' | 'B2' | 'B3' | 'B4' | 'B5' | 'B6' | 'B7';
  
  // User permissions
  userRole: 'admin' | 'manager' | 'user';
}
```

### Context-Aware L2 Content

| L1 View | L2 Tab | Content Shown |
|---------|--------|---------------|
| CS → Accounts | Signals | Churn risk, health alerts |
| CS → Accounts | IQ Hub | Past session memories about this account |
| Sales → Deals | Think Engine | Deal strategy recommendations |
| Sales → Deals | Approval | HITL actions for this deal |
| RevOps → Data Quality | Truth | Schema violations, normalization issues |
| Product → Roadmap | Evidence | Customer feedback supporting features |

---

## 🎨 Common Elements (All L1s)

### Universal Sidebar Items (Bottom)
```
┌─────────────────┐
│  SYSTEM & CONNECT│
├─────────────────┤
│  Integrations   │  ← Manage connectors
│  AI Chat        │  ← Standalone AI assistant
│  Settings       │  ← User/tenant settings
│  Subscriptions  │  ← Billing & plans
│  Intelligence ⌘J│  ← Opens L2
├─────────────────┤
│  User Profile   │
└─────────────────┘
```

### Universal Header Elements
- Search everything
- Notifications
- User role indicator
- Domain context switcher

---

## 📊 Department-Specific Connectors

| Department | Primary Connectors | Flow Classification |
|------------|-------------------|---------------------|
| **Customer Success** | Salesforce, HubSpot, Zendesk, Stripe, Mixpanel | A (CRM), B (Support docs) |
| **Sales** | Salesforce, HubSpot, LinkedIn, ZoomInfo | A (CRM), C (AI research) |
| **RevOps** | Salesforce, HubSpot, Stripe, NetSuite, Workato | A (all systems) |
| **Product** | Jira, GitHub, Figma, Intercom, Mixpanel | A (Eng), B (Feedback) |
| **Marketing** | HubSpot, Marketo, Google Ads, Meta, Salesforce | A (CRM), B (Content) |
| **Finance** | NetSuite, Stripe, QuickBooks, Salesforce | A (ERP), A (CRM) |

---

## 🔄 Data Flow by Department

### Customer Success Flow
```
Salesforce (Accounts) ─┐
HubSpot (Contacts) ────┼→ Pipeline → Spine → L1 Dashboard
Zendesk (Tickets) ─────┤   (Health scores, risk alerts)
Stripe (Billing) ──────┘         ↓
                           L2 Intelligence
                           (Churn prediction, expansion signals)
```

### Sales Flow
```
Salesforce (Opportunities) ─┐
LinkedIn (Research) ────────┼→ Pipeline → Spine → L1 Pipeline
Zoom (Meetings) ────────────┤   (Deal stages, activities)
Email (Gmail/Outlook) ──────┘         ↓
                                L2 Intelligence
                                (Deal coaching, next steps)
```

### RevOps Flow
```
All Connectors ─→ Pipeline → Spine → L1 Data Quality
                         ↓
                    L2 Intelligence
                    (Schema drift, sync monitoring)
```

---

## 🎯 Implementation Notes

### Frontend Structure
```
apps/web/src/components/workspace/
├── domains/
│   ├── cs/                    # Customer Success L1
│   │   ├── cs-dashboard.tsx
│   │   ├── cs-accounts.tsx
│   │   ├── cs-risks.tsx
│   │   └── cs-expansion.tsx
│   ├── sales/                 # Sales L1
│   │   ├── sales-pipeline.tsx
│   │   ├── sales-deals.tsx
│   │   └── sales-forecast.tsx
│   ├── revops/                # RevOps L1
│   │   ├── revops-command.tsx
│   │   ├── revops-data-quality.tsx
│   │   └── revops-routing.tsx
│   └── product/               # Product L1
│       ├── product-roadmap.tsx
│       ├── product-features.tsx
│       └── product-sprints.tsx
├── cognitive/                 # L2 (shared)
│   ├── cognitive-drawer.tsx
│   └── tabs/
└── common/                    # Shared L1 components
    ├── navigation.tsx
    ├── header.tsx
    └── sidebar.tsx
```

### Backend Routing
```
L1 API calls:
  GET /api/v1/workspace/dashboard?domain=CS
  GET /api/v1/spine/accounts    (for CS)
  GET /api/v1/spine/opportunities (for Sales)

L2 API calls (same for all):
  GET /api/v1/cognitive/signals?entity_type=account
  GET /api/v1/cognitive/think/analyze
  GET /api/v1/knowledge/search
```

---

## ✅ Summary

| Layer | Department-Specific | Purpose |
|-------|---------------------|---------|
| **L1** | ✅ Yes | Day-to-day operations tailored to role |
| **L2** | ❌ No (Universal) | AI intelligence that works with any L1 |

**Key Insight**: Users in different departments see completely different L1 workspaces, but when they open L2 (⌘J), they get the same AI-powered intelligence layer - just contextualized to their current L1 view.
