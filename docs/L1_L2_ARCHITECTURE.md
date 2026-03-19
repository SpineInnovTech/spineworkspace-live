# L1 vs L2 Architecture

Based on the IntegrateWise Business Operations Design, here's the clear separation:

---

## 🏢 L1: WORKSPACE LAYER (Business Operations)

**Purpose**: Day-to-day business operations and data management

### Visual Elements
- **Left Navigation**: Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Notes, Knowledge Space, Team, Pipeline, Risks, Expansion, Analytics, Workflows
- **Top Header**: Search, Notifications, User Profile
- **Main Content**: Module-specific views (Dashboard, Risks, Pipeline, etc.)
- **Alert Banner**: "Renewal Risk — FinanceFlow Solutions"

### Components
```
┌─────────────────────────────────────────────────────────────┐
│  Header: Logo    Search    Notifications    User Profile   │
├──────────┬────────────────────────────────────────────────┤
│          │  Alert: Renewal Risk Banner                     │
│  L1      ├────────────────────────────────────────────────┤
│  NAV     │                                                │
│          │  Content Area (Module-specific)                │
│  -       │                                                │
│  Accounts│  Example: RISKS MODULE                         │
│  -       │  ┌────────────────────────────────────────┐   │
│  Contacts│  │  FinanceFlow Solutions    at-risk      │   │
│  -       │  │  Health: 54%    ARR: $180K             │   │
│  Tasks   │  └────────────────────────────────────────┘   │
│  -       │                                                │
│  Risks   │  ┌────────────────────────────────────────┐   │
│  -       │  │  LogiPrime Corp           at-risk      │   │
│  Pipeline│  │  Health: 42%    ARR: $145K             │   │
│  ...     │  └────────────────────────────────────────┘   │
│          │                                                │
└──────────┴────────────────────────────────────────────────┘
```

### Data Flow
- Reads from **Spine** (SSOT)
- Displays structured business data
- User actions trigger workflows
- Shows AI-generated signals as alerts/banners

---

## 🧠 L2: COGNITIVE LAYER (Intelligence Engine)

**Purpose**: AI-powered analysis, reasoning, and decision support

### Visual Elements
- **Trigger**: ⌘J (Command+J) or click "Intelligence" in sidebar
- **Position**: Slides up from bottom as overlay panel
- **Tabs**: Context, IQ Hub, Evidence, Signals, Think Engine, Act, Approval, Governance, Adjust, Loop, Audit, Agents, Twin

### Components
```
┌─────────────────────────────────────────────────────────────┐
│  L1 WORKSPACE (Background - dimmed when L2 active)         │
│                                                             │
│  ...                                                        │
│                                                             │
├─────────────────────────────────────────────────────────────┤  ← L2 Panel
│  ⌘J to close                                                │
│  Intelligence Engine    CTX_BIZOPS                         │
│                                                             │
│  [Context] [IQ Hub] [Evidence] [Signals] [Think Engine] ... │
│                                                             │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  │
│  │  Active Spine Nodes     │  │  Normalization Health   │  │
│  │  (CTX_BIZOPS)           │  │  98.4%                  │  │
│  │                         │  │  Sectorizer active      │  │
│  │  A1 Account Node 1      │  └─────────────────────────┘  │
│  │  A2 Account Node 2      │                               │
│  │  A3 Account Node 3      │                               │
│  │  A4 Account Node 4      │                               │
│  └─────────────────────────┘                               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Tab Functions

| Tab | Purpose | Backend Service |
|-----|---------|-----------------|
| **Context** | Current workspace/entity context | BFF |
| **IQ Hub** | Memory Consolidator, approved sessions | Knowledge |
| **Evidence** | Source citations from Spine + Knowledge | BFF |
| **Signals** | AI-generated alerts from Python Intelligence | Intelligence |
| **Think Engine** | AI reasoning and analysis | Think |
| **Act** | Action execution interface | Act |
| **Approval** | HITL queue for pending actions | HITL Durable Object |
| **Governance** | Policy checks and audit | Govern |
| **Adjust** | Learning from user feedback | Think |
| **Loop** | Cognitive loop visualization | Intelligence |
| **Audit** | Decision history and governance log | Govern |
| **Agents** | Agent colony status | Agents |
| **Twin** | AI Twin interaction | Intelligence |

---

## 🔄 Interaction Between L1 and L2

### L1 → L2 Triggers
```
User in L1 Workspace:
  ├─ Sees "Renewal Risk" alert banner
  ├─ Clicks "Intelligence" in sidebar OR presses ⌘J
  └─ L2 Panel slides up
       └─ Shows "Signals" tab with risk details
       └─ User can explore evidence, approve actions
```

### L2 → L1 Updates
```
L2 Cognitive Loop:
  ├─ Think analyzes entity
  ├─ Govern checks policy
  ├─ Act creates proposal
  └─ HITL shows in "Approval" tab
       └─ User approves in L2
       └─ Action executes
       └─ L1 refreshes (real-time broadcast)
       └─ Alert banner disappears or updates
```

---

## 📊 Data Sources

### L1 Data Sources
| Source | Data Type | API |
|--------|-----------|-----|
| Spine | Entities, Accounts, Contacts | `/api/v1/spine/*` |
| Pipeline | Sync status, hydration | `/api/v1/workspace/readiness` |
| BFF | Dashboard aggregations | `/api/v1/workspace/dashboard` |

### L2 Data Sources
| Source | Data Type | API |
|--------|-----------|-----|
| Intelligence | Signals, Think output | `/api/v1/cognitive/*` |
| Knowledge | IQ Hub, memories | `/api/v1/knowledge/*` |
| Govern | Policies, audit | `/api/v1/cognitive/govern` |
| HITL | Approval queue | `/api/v1/cognitive/hitl/*` |

---

## 🎯 Key Distinction

| Aspect | L1 Workspace | L2 Cognitive |
|--------|--------------|--------------|
| **Purpose** | Do work | Understand & Decide |
| **Data** | Raw business data | AI analysis & insights |
| **Interaction** | CRUD operations | Review, Approve, Explore |
| **Triggers** | User navigation | ⌘J, Signals, Alerts |
| **Backend** | BFF reads Spine | Intelligence services |
| **Visual** | Full-screen modules | Bottom panel overlay |

---

## 🚀 Implementation Notes

### L1 Components
```typescript
// apps/web/src/components/workspace/
├── workspace-shell-new.tsx      // L1 container
├── navigation.tsx               // Left sidebar
├── content-router.tsx           // Module routing
├── modules/
│   ├── dashboard.tsx
│   ├── risks.tsx
│   ├── pipeline.tsx
│   └── ...
```

### L2 Components
```typescript
// apps/web/src/components/cognitive/
├── cognitive-drawer.tsx         // L2 container (⌘J)
├── cognitive-tabs.tsx           // Tab navigation
├── tabs/
│   ├── context-tab.tsx
│   ├── iq-hub-tab.tsx
│   ├── evidence-tab.tsx
│   ├── signals-tab.tsx
│   ├── think-engine-tab.tsx
│   ├── act-tab.tsx
│   ├── approval-tab.tsx
│   └── ...
```

### Backend Wiring
```
L1 API Calls:
  GET /api/v1/workspace/dashboard
  GET /api/v1/spine/accounts
  GET /api/v1/spine/contacts

L2 API Calls:
  GET /api/v1/cognitive/signals
  GET /api/v1/knowledge/iq/sessions
  GET /api/v1/cognitive/hitl/queue
  POST /api/v1/cognitive/think/analyze
```

---

**Summary**: L1 is where users do their daily work. L2 is where AI helps them understand, decide, and act on that work.
