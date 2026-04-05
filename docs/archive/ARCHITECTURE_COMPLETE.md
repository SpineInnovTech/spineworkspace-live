# IntegrateWise — Knowledge Workspace Architecture

> **Knowledge Workspace over the Spine, empowered by AI**  
> **Tagline**: "AI thinks in context — and works for approvals"  
> **Architecture v3.7** — March 2026  
> **Repository**: `integratewise-live`

---

## 📋 Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Layer 1: Experience](#3-layer-1-experience)
4. [Layer 2: Gateway](#4-layer-2-gateway)
5. [Layer 3: Workspace Runtime](#5-layer-3-workspace-runtime)
6. [Layer 4: External Connectivity](#6-layer-4-external-connectivity)
7. [Layer 5: Data Plane](#7-layer-5-data-plane)
8. [Layer 6: SSOT/Spine](#8-layer-6-ssotspine)
9. [Layer 7: AI Intelligence Layer](#9-layer-7-ai-intelligence-layer)
10. [Layer 8: AI Providers](#10-layer-8-ai-providers)
11. [Flow A: Structured Data](#11-flow-a-structured-data)
12. [Flow B: Unstructured Content](#12-flow-b-unstructured-content)
13. [Flow C: AI/Knowledge](#13-flow-c-aiknowledge)
14. [Security & Governance](#14-security--governance)
15. [Deployment & Operations](#15-deployment--operations)
16. [Appendix: Service Reference](#16-appendix-service-reference)

---

## 1. Executive Summary

### What is IntegrateWise?

IntegrateWise is a **Knowledge Workspace empowered by AI and the Spine**.

It combines three capabilities into one unified system:

1. **A Workspace for Daily Work**  
   A clean work environment where users manage entities, tasks, goals, records, documents, and operational views relevant to their role.

2. **A Contextual Intelligence Layer**  
   AI reasons over structured truth, linked context, evidence, signals, and work surfaces to produce grounded recommendations and summaries.

3. **A Governed Action Model**  
   Built around an approval-first operating model. AI can think, summarise, prioritise, and propose actions, but execution is policy-aware and approval-gated.

### The Adaptive Spine

The **Spine** is the foundational intelligence layer — the structured source of truth that connects entities, relationships, signals, and evidence.

It is **NOT just a database**. It is the system that gives shape, consistency, and meaning to organisational reality. The Knowledge Workspace is built **on top of** the Spine.

### Core Principle

> **AI thinks in context — and works for approvals.**

AI should not act without context, and it should not execute without approval.

### Key Architectural Principles

| Principle | Description |
|-----------|-------------|
| **Knowledge Workspace First** | The product is the workspace users see; the Spine is the foundation beneath it |
| **Single Source of Truth** | Spine holds canonical entity data; the workspace presents it |
| **Schema-First** | Tenant schema adapts based on industry × department |
| **Flow Classification** | A (structured) → Spine; B (unstructured) → Spine + Knowledge; C (AI) → Knowledge only |
| **Human-in-the-Loop** | All AI actions require human approval before execution |
| **Configuration-Driven** | Flow C uses UI-configured rules for auto-approve vs manual review |
| **Open Memory** | All AI systems (Twin, MCP, Claude, Moonshot) read from shared Knowledge UI |

---

## 2. High-Level Architecture

### Knowledge Workspace Over the Spine

```mermaid
flowchart TB
    subgraph KW["KNOWLEDGE WORKSPACE"]
        direction TB
        subgraph L1["Layer 1: Experience"]
            Landing["Landing"]
            Auth["Auth"]
            Onboard["Onboarding"]
        end
        
        subgraph L3["Layer 3: Workspace Runtime"]
            Work["L1: Work Layer"]
            Intel["L2: AI Intelligence"]
        end
    end
    
    subgraph Foundation["FOUNDATION"]
        subgraph L6["Layer 6: The Adaptive Spine"]
            Spine["Spine - SSOT"]
            Schema["Adaptive Schema"]
        end
        
        subgraph L7["Layer 7: AI Intelligence"]
            Think["Think"]
            Gov["Govern"]
            Act["Act"]
        end
    end
    
    KW --> Foundation
    Foundation --> KW
    
    style KW fill:#E8F4FD
    style Foundation fill:#F0F0F0
```

**Key Insight**: The Knowledge Workspace is what users see and use. The Spine is the foundation beneath it. AI empowers both.

### 8-Layer Architecture Overview

```mermaid
flowchart TB
    subgraph L1["1. Experience Layer"]
        Landing["Landing Pages"]
        Auth["Authentication"]
        Onboarding["Onboarding"]
    end
    
    subgraph L2["2. Gateway Layer"]
        JWT["JWT Verify"]
        Route["Routing"]
        Headers["Header Injection"]
    end
    
    subgraph L3["3. Workspace Runtime"]
        BFF["BFF Pattern"]
        Session["Session Mgmt"]
        WS["WebSocket/SSE"]
    end
    
    subgraph L4["4. External Connectivity"]
        OAuth["OAuth 51 Connectors"]
        WH["Webhooks"]
        MCP["MCP Servers"]
    end
    
    subgraph L5["5. Data Plane"]
        Queue["Queues"]
        Pipe["Pipeline 8 Stages"]
        Norm["Normalizer"]
    end
    
    subgraph L6["6. SSOT/Spine"]
        Entities["Entities"]
        Schema["Adaptive Schema"]
        Registry["Schema Registry"]
    end
    
    subgraph L7["7. AI Intelligence Layer"]
        Think["Think"]
        Gov["Govern"]
        HITL["HITL"]
        Act["Act"]
    end
    
    subgraph L8["8. AI Providers"]
        OR["OpenRouter"]
        Claude["Claude"]
        GPT["GPT-4"]
        Moon["Moonshot"]
    end
    
    L1 --> L2 --> L3 --> L4 --> L5 --> L6 --> L7 --> L8
```

### Three Data Flows

```mermaid
flowchart LR
    subgraph FA["Flow A: Structured"]
        A1["OAuth"] --> A2["Loader"] --> A3["Pipeline"] --> A4["Spine"]
        style A4 fill:#90EE90
    end
    
    subgraph FB["Flow B: Unstructured"]
        B1["OAuth"] --> B2["Loader"] --> B3["Pipeline"] --> B4["Spine"]
        B3 --> B5["Knowledge"]
        style B4 fill:#90EE90
        style B5 fill:#FFD700
    end
    
    subgraph FC["Flow C: AI/Knowledge"]
        C1["OAuth"] --> C2["D1 Buffer"] --> C3["Triage"] --> C4["Knowledge UI"]
        style C4 fill:#FFD700
    end
```

### Service Consolidation (21 Services → 5 Workers)

```mermaid
flowchart TB
    Gateway["Gateway<br/>(consolidates: admin, billing, tenants)"]
    
    Gateway --> Connector["CONNECTOR<br/>loader + mcp-connector + store"]
    Gateway --> Pipeline["PIPELINE<br/>normalizer + spine-v2"]
    Gateway --> Intelligence["INTELLIGENCE<br/>think + act + govern + agents"]
    Gateway --> Knowledge["KNOWLEDGE"]
    Gateway --> BFF["BFF<br/>workflow"]
    
    Connector --> Pipeline --> Intelligence
    Intelligence --> Knowledge
    BFF --> Intelligence
```

### Complete Data Flow: Landing → Cognitive

```mermaid
flowchart TB
    subgraph User["User Journey"]
        Land["Landing Page<br/>integratewise.ai"]
        Signup["/signup"]
        Onboard["Onboarding<br/>6 Steps"]
        Work["Workspace<br/>L1 + L2"]
    end
    
    subgraph Data["Data Flow"]
        Conn["Connectors<br/>51 Providers"]
        Pipe["Pipeline<br/>8 Stages"]
        Spine["Spine<br/>SSOT"]
        Know["Knowledge UI"]
    end
    
    subgraph AI["Cognitive Loop"]
        E360["Entity 360"]
        Think["Think"]
        Gov["Govern"]
        Approve["HITL Approval"]
        Act["Act"]
    end
    
    Land --> Signup --> Onboard --> Work
    Onboard --> Conn
    Conn --> Pipe
    Pipe --> Spine
    Pipe --> Know
    Spine --> E360
    Know --> E360
    E360 --> Think --> Gov --> Approve --> Act
    Act --> Conn
```

---

## 3. Layer 1: Knowledge Workspace (Experience Layer)

### 3.1 Landing Pages

**Location**: `apps/web/src/pages/landing/`

**URLs**:
- `/` - HomePage (marketing)
- `/#technical` - Technical architecture
- `/#problem` - Problem statement
- `/#audience` - Target audience
- `/#pricing` - Pricing
- `/#legend` - Glossary

**Key Components**:
```typescript
// apps/web/src/pages/landing/HomePage.tsx
interface HomePageProps {
  // Anti-Gravity Design
  // Hero, Technical, Pricing, Audience sections
}

// Navigation routes
// apps/web/src/routes.tsx
{ index: true, Component: HomePage }
{ path: "signup", Component: SignupPage }
{ path: "app", Component: WorkspaceApp }
```

**CTA Flow**:
```
Landing Page CTA → /app (signup/login)
                    ↓
              Supabase Auth
                    ↓
         Check onboarding_complete flag
                    ↓
            true → Workspace
            false → Onboarding
```

### 3.2 Authentication

**Method**: Supabase PKCE (Proof Key for Code Exchange)

**Flow**:
```
┌─────────────┐    ┌──────────────┐    ┌──────────────┐    ┌─────────────┐
│   Signup    │───→│   Supabase   │───→│   Callback   │───→│   /app      │
│   Form      │    │   Auth       │    │   Handler    │    │   Entry     │
└─────────────┘    └──────────────┘    └──────────────┘    └─────────────┘
      │
      ├──→ Email/Password
      ├──→ Google OAuth
      └──→ GitHub OAuth
```

**Code**:
```typescript
// After auth, check user metadata
interface OnboardingMetadata {
  onboarding_complete: boolean;
  onboarding_step: number;
  workspace_name?: string;
  domain?: Domain;
}

// Routing decision
if (onboarding_complete === false) {
  return <OnboardingFlowNew />;
} else {
  return <WorkspaceShellNew />;
}
```

### 3.3 Onboarding (6 Steps)

**URL**: `/app` (within AppShell)

**Flow**:
```
┌─────────────────────────────────────────────────────────────────┐
│                    ONBOARDING FLOW (L0)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐         │
│  │ Step 1  │ → │ Step 2  │ → │ Step 3  │ → │ Step 4  │ → ...   │
│  │Identity │   │ Schema  │   │  Scope  │   │Connect  │         │
│  └────┬────┘   └────┬────┘   └────┬────┘   └────┬────┘         │
│       │             │             │             │               │
│       ↓             ↓             ↓             ↓               │
│   ┌───────┐    ┌───────┐    ┌───────┐    ┌───────┐            │
│   │Tenant │    │Spine  │    │RBAC   │    │OAuth  │            │
│   │Create │    │Config │    │Setup  │    │Init   │            │
│   └───────┘    └───────┘    └───────┘    └───────┘            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Step 1: Identity**
- Workspace name
- Organization name
- User name
- API: `POST /api/v1/workspace/initialize`

**Step 2: Domain Schema**
- Select domain: REVOPS, CUSTOMER_SUCCESS, SALES, MARKETING, etc.
- API: `POST /api/v1/workspace/initialize-spine`

**Step 3: Role & Scope**
- Role (admin, manager, user)
- Team size
- Department
- Storage: `tenant_spine_config` table

**Step 4: Tool Connections**
- Connector selection grid
- OAuth initiation
- API: `GET /api/v1/connectors?domain=xxx`
- API: `GET /oauth/:provider/authorize`

**Step 5: AI Loader (Optional)**
- File uploads for Flow B
- Drag & drop files
- Storage: R2 (Cloudflare)

**Step 6: Activate**
- Mark `onboarding_complete = true`
- Trigger initial sync
- Redirect to Workspace

---

## 4. Layer 2: Gateway

### 4.1 Purpose

**Location**: `services/gateway/src/index.ts`

Single front door for:
- UI requests
- MCP requests
- Webhook ingress
- Internal edge policy

### 4.2 JWT Verification

```typescript
// Gateway validates JWT, extracts tenant
const jwtResult = await verifyJWT(token);
const tenantId = jwtResult.tenant_id;
const userId = jwtResult.user_id;
```

### 4.3 Header Injection

```typescript
// Trusted headers injected for downstream services
x-tenant-id: <tenant_id>
x-user-id: <user_id>
x-user-role: <role>
x-request-id: <correlation_id>
```

### 4.4 Route Table

```typescript
// services/gateway/src/index.ts
const ROUTES: [string, RouteTarget][] = [
  ["/api/v1/billing", "INTERNAL_BILLING"],
  ["/api/v1/tenants", "INTERNAL_TENANTS"],
  ["/api/v1/connectors", "CONNECTOR"],
  ["/api/v1/pipeline", "PIPELINE"],
  ["/api/v1/intelligence", "INTELLIGENCE"],
  ["/api/v1/knowledge", "KNOWLEDGE"],
  ["/api/v1/workspace", "BFF"],
  ["/api/v1/cognitive/*", "INTELLIGENCE"],
  ["/ws", "BFF"],
  ["/oauth", "INTERNAL_TENANTS"],
  ["/webhooks/*", "WEBHOOK_INGRESS"],
];
```

### 4.5 Consolidated Workers

```typescript
// Gateway routes to 5 downstream Workers
interface Env {
  CONNECTOR: Fetcher;      // loader + mcp-connector + store
  PIPELINE: Fetcher;       // normalizer + spine-v2
  INTELLIGENCE: Fetcher;   // think + act + govern + agents
  KNOWLEDGE: Fetcher;      // knowledge service
  BFF: Fetcher;            // workflow
}
```

---

## 5. Layer 3: Knowledge Workspace Runtime (BFF)

### 5.1 BFF Pattern

**Location**: `services/workflow/src/index.ts`

Backend-for-Frontend serves:
- Workspace APIs
- Session management
- Approval queue (HITL)
- Real-time streams

### 5.2 L1: Workspace Layer

**Purpose**: Day-to-day business operations and data management

**Location**: `apps/web/src/components/workspace/`

**Visual Elements**:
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

**Code**:
```typescript
// apps/web/src/components/workspace/workspace-shell-new.tsx
interface WorkspaceShellNewProps {
  domain: Domain;                    // From onboarding
  userName: string;
  department?: string;               // From onboarding
  initialView?: WorkspaceView;       // "PERSONAL" | "WORK"
  initialPath?: string;
  onLogout?: () => void;
}

// 2 Views: Personal | Work
export type WorkspaceView = "PERSONAL" | "WORK";

// Personal: Same for everyone (tasks, calendar, notes)
// Work: Domain-specific content (role-based)
```

**Navigation Structure**:
```typescript
// Left Navigation Items
const navigationItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/work/dashboard" },
  { label: "Accounts", icon: Building2, path: "/work/accounts" },
  { label: "Contacts", icon: Users, path: "/work/contacts" },
  { label: "Pipeline", icon: TrendingUp, path: "/work/pipeline" },
  { label: "Tasks", icon: CheckSquare, path: "/work/tasks" },
  { label: "Calendar", icon: Calendar, path: "/work/calendar" },
  { label: "Knowledge Space", icon: BookOpen, path: "/work/knowledge" },
  { label: "Risks", icon: AlertTriangle, path: "/work/risks" },
  { label: "Analytics", icon: BarChart3, path: "/work/analytics" },
];
```

**Data Sources**:
| Source | Data Type | API |
|--------|-----------|-----|
| Spine | Entities, Accounts, Contacts | `/api/v1/spine/*` |
| Pipeline | Sync status, hydration | `/api/v1/workspace/readiness` |
| BFF | Dashboard aggregations | `/api/v1/workspace/dashboard` |

### 5.3 L2: AI Intelligence Layer (Part of Knowledge Workspace)

**Purpose**: AI-powered analysis, reasoning, and decision support — triggered from within the Knowledge Workspace via ⌘J

**Concept**: L2 is the **intelligence overlay** within the Knowledge Workspace. It doesn't replace the workspace; it empowers it with AI capabilities.

**Location**: `apps/web/src/components/cognitive/`

**Trigger**: ⌘J (Command+J) or click "Intelligence" in sidebar

**Visual Elements**:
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

**Tabs**:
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
| **Twin** | AI Twin interaction | Intelligence |

**Data Sources**:
| Source | Data Type | API |
|--------|-----------|-----|
| Intelligence | Signals, Think output | `/api/v1/cognitive/*` |
| Knowledge | IQ Hub, memories | `/api/v1/knowledge/*` |
| Govern | Policies, audit | `/api/v1/cognitive/govern` |
| HITL | Approval queue | `/api/v1/cognitive/hitl/*` |

### 5.4 L1 ↔ L2 Interaction

**L1 → L2 Triggers**:
```
User in L1 Workspace:
  ├─ Sees "Renewal Risk" alert banner
  ├─ Clicks "Intelligence" in sidebar OR presses ⌘J
  └─ L2 Panel slides up
       └─ Shows "Signals" tab with risk details
       └─ User can explore evidence, approve actions
```

**L2 → L1 Updates**:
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

## 6. Layer 4: External Connectivity

### 6.1 OAuth Flow (51 Connectors)

**Location**: `services/tenants/src/oauth-configs.ts`

**Classification**:
```typescript
// Flow A: Structured (35 connectors)
// CRM: Salesforce, HubSpot, Pipedrive, Zoho, Freshsales, Close
// Support: Zendesk, Freshdesk, Front, HelpScout, Kustomer, Intercom, WhatsApp
// Billing: Stripe, Chargebee, Paddle, QuickBooks, Xero, FreshBooks
// Marketing: HubSpot Marketing, Mailchimp, Marketo, Braze, Segment...
// Analytics: Google Analytics, Mixpanel, Amplitude, Heap, Tableau...
// Project: Jira, Asana, Linear, Monday, ClickUp, Trello
// Engineering: GitHub, GitLab, Bitbucket
// Commerce: Shopify, WooCommerce, BigCommerce

// Flow B: Unstructured (13 connectors)
// Communication: Gmail, Outlook, Slack, Teams, Discord, Zoom, Google Calendar
// Productivity: Notion, Google Drive, Dropbox, OneDrive, Airtable, Calendly

// Flow C: AI/Knowledge (4 connectors)
// AI: MCP, OpenAI, Claude, Moonshot
```

**OAuth Config Example**:
```typescript
// services/tenants/src/oauth-configs.ts
export const HUBSPOT_OAUTH: OAuthConfig = {
  provider: "hubspot",
  flowType: "A",              // ← Flow classification
  category: "crm",
  authType: "oauth2",
  endpoints: {
    authorize: "https://app.hubspot.com/oauth/authorize",
    token: "https://api.hubapi.com/oauth/v1/token",
  },
  scopes: ["oauth", "crm.objects.contacts.read", ...],
  pkce: false,
};

// Flow C connector
export const CLAUDE_OAUTH: OAuthConfig = {
  provider: "claude",
  flowType: "C",              // ← Flow C marker
  category: "ai",
  authType: "apikey",
  endpoints: {
    token: "https://api.anthropic.com/v1/",
  },
  scopes: [],
};
```

**OAuth Flow**:
```
User clicks "Connect Zendesk"
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ System: 1. Generate auth URL                                                    │
│         2. Show popup to user                                                   │
│         3. WORKSPACE UPDATE (toast: "Connecting to Zendesk...")                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼ (User completes OAuth in popup)
┌─────────────────────────────────────────────────────────────────────────────────┐
│ System: 1. Exchange code → tokens                                               │
│         2. CLASSIFY: zendesk → category: "support", flow: "A"                  │
│         3. Store connector + flow classification                                │
│         4. WORKSPACE UPDATE (toast: "Zendesk connected!")                       │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Webhook Ingress

**Location**: `services/webhook-ingress/src/index.ts`

**Signature Verification**:
```typescript
// HMAC-SHA256, HMAC-SHA512, RSA, Ed25519
// Provider-specific configs (Stripe, Slack, GitHub, Zendesk, etc.)
// Replay attack protection (timestamp validation)
```

### 6.3 MCP Servers

**Location**: `services/mcp-connector/src/index.ts`

**Tools** (5 Figma tools implemented):
- `figma.get_file` - Fetch file structure
- `figma.get_components` - List components
- `figma.get_node` - Get specific node details
- `figma.export_image` - Export as PNG/SVG/PDF
- `figma.get_comments` - Fetch comments

---

## 7. Layer 5: Data Plane

### 7.1 Pipeline 8 Stages

**Location**: `services/pipeline/src/index.ts`, `services/normalizer/src/index.ts`

**Flow**:
```
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
│  Stage 1 │ → │  Stage 2 │ → │  Stage 3 │ → │  Stage 4 │
│  Analyze │   │ Classify │   │  Filter  │   │  Refine  │
└──────────┘   └──────────┘   └──────────┘   └──────────┘
                                                    │
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌────┴─────┐
│  Stage 8 │ ← │  Stage 7 │ ← │  Stage 6 │ ← │  Stage 5 │
│ Sectorize│   │  Sanity  │   │ Validate │   │  Extract │
└──────────┘   └──────────┘   └──────────┘   └──────────┘
```

**Stage Definitions**:
| Stage | Purpose | Output |
|-------|---------|--------|
| **S1: Analyze** | Parse raw payload, detect format | Parsed structure |
| **S2: Classify** | Determine entity type, flow (A/B/C) | Flow classification |
| **S3: Filter** | Apply tenant schema filters | Filtered data |
| **S4: Refine** | Normalize field names, types | Canonical fields |
| **S5: Extract** | Extract entities, relationships | Entity objects |
| **S6: Validate** | Schema validation, required fields | Validated entities |
| **S7: Sanity** | Business rule checks | Sanitized data |
| **S8: Sectorize** | Route to Spine or Knowledge | Sector assignment |

### 7.2 Queues

**PIPELINE_QUEUE**: `stage: "analyze"` messages from loader
**KNOWLEDGE_QUEUE**: Chunking + embedding jobs
**SIGNAL_QUEUE**: B5-B7 entity maturity triggers

---

## 8. Layer 6: The Adaptive Spine (Foundation)

> **The Spine is the foundation. The Knowledge Workspace is the product.**

The Spine is the **foundational intelligence layer** — the structured source of truth that connects entities, relationships, signals, and evidence. It is **NOT just a database**. It is the system that gives shape, consistency, and meaning to organisational reality.

The Knowledge Workspace is built **on top of** the Spine. Users interact with the Workspace; the Spine provides the trusted foundation beneath it.

### 8.1 Purpose

**Location**: `services/spine-v2/src/index.ts`

Single Source of Truth for:
- Canonical entities
- Relationships
- Schema observations
- Adaptive schema growth

### 8.2 Spine Tables

```sql
-- Core Spine Tables (Flow A/B write here)
entities                    -- Canonical entity data
spine_entity_registry       -- Adaptive schema observations
spine_relationships         -- Entity relationships
spine_schema_registry       -- Schema definitions

-- Per-entity tables (examples)
account_master              -- Account entities
contact_master              -- Contact entities
deal_master                 -- Deal/opportunity entities
ticket_master               -- Support tickets
```

### 8.3 Adaptive Schema

**Location**: `packages/types/src/adaptive-schema.ts`

```typescript
// Domain aliases map user selections to canonical domains
ADAPTIVE_TENANT_DOMAIN_ALIASES = {
  "Customer Success": "CUSTOMER_SUCCESS",
  "Sales": "SALES",
  "Marketing": "MARKETING",
  "RevOps": "REVOPS",
  // ... 12 total domains
};

// Entity types per domain (Traits)
ADAPTIVE_DOMAIN_TO_ENTITY_TYPES = {
  SALES: ["account", "contact", "deal", "opportunity", "activity"],
  CUSTOMER_SUCCESS: ["account", "contact", "success_plan", "ticket", "risk_register"],
  MARKETING: ["campaign", "account", "contact", "audience", "lead_attribution"],
  // ... etc
};
```

### 8.4 Truth Boundary

**CRITICAL RULE**: Flow C NEVER writes to Spine directly

```
Flow A: OAuth → Loader → Pipeline → Spine (direct write) ✅
Flow B: OAuth → Loader → Pipeline → Spine + Knowledge ✅
Flow C: OAuth → D1 → Triage → Knowledge UI (NO Spine) ❌
```

---

## 9. Layer 7: AI Intelligence Layer

### 9.1 Think → Govern → HITL → Act

```mermaid
flowchart LR
    E360["Entity 360"] --> Think["Think"]
    Think --> Gov["Govern"]
    Gov --> HITL["HITL"]
    HITL --> Act["Act"]
    Act --> Spine["Spine Update"]
    
    Gov -.->|Policy Pass| Act
    HITL -.->|Deny| Adjust["Adjust"]
    Adjust --> Think
```

### 9.2 Components

**Think** (`services/think/src/index.ts`):
- AI analysis and reasoning
- Generates action proposals
- Evidence collection

**Govern** (`services/govern/src/index.ts`):
- Policy checks
- Compliance validation
- Audit logging

**HITL** (Human-in-the-Loop):
- Approval queue
- User decisions (approve/deny)
- Decision memory

**Act** (`services/act/src/index.ts`):
- Executes approved actions
- Connector write-back
- Pipeline re-ingestion

### 9.3 Engine Repeat Loop

```
LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE → ACT → REPEAT
                                                            │
                                                            └──────┐
         (on denial, ADJUST records decision) ←────────────────────┘
```

---

## 10. Layer 8: AI Providers

### 10.1 OpenRouter Integration

**Location**: `packages/lib/src/openrouter.ts`

**Models Available**:
```typescript
OPENROUTER_MODELS = {
  chat: {
    "gpt-4o": "openai/gpt-4o",
    "claude-3.5-sonnet": "anthropic/claude-3.5-sonnet",
    "llama-3.1-405b": "meta-llama/llama-3.1-405b-instruct",
    "deepseek-chat": "deepseek/deepseek-chat",
  },
  embedding: {
    "text-embedding-3-small": "openai/text-embedding-3-small",
  }
};

DEFAULT_MODELS = {
  chat: "anthropic/claude-3.5-sonnet",
  fastChat: "openai/gpt-4o-mini",
  embedding: "openai/text-embedding-3-small",
  analysis: "anthropic/claude-3.5-sonnet",
  coding: "deepseek/deepseek-coder",
};
```

### 10.2 Flow C AI Connectors

**All read from shared Knowledge UI**:
- **AI Chat (Twin)** - Internal chatbot with Entity 360 context
- **MCP** - External MCP servers
- **OpenAI** - GPT models
- **Claude** - Anthropic models
- **Moonshot** - Moonshot AI (Chinese NLP)

---

## 11. Flow A: Structured Data

### 11.1 Path

```
OAuth → Loader → Pipeline → Spine (truth) → Entity 360
```

### 11.2 Connectors (35 total)

- **CRM**: Salesforce, HubSpot, Pipedrive, Zoho, Freshsales, Close
- **Support**: Zendesk, Freshdesk, Front, HelpScout, Kustomer, Intercom, WhatsApp
- **Billing**: Stripe, Chargebee, Paddle, QuickBooks, Xero, FreshBooks
- **Marketing**: HubSpot Marketing, Mailchimp, Marketo, Braze, Segment, SendGrid
- **Analytics**: Google Analytics, Mixpanel, Amplitude, Heap, Tableau, Metabase
- **Project**: Jira, Asana, Linear, Monday, ClickUp, Trello
- **Engineering**: GitHub, GitLab, Bitbucket
- **Commerce**: Shopify, WooCommerce, BigCommerce

### 11.3 Write Pattern

Direct Spine write after pipeline normalization:
```typescript
// After S8 (Sectorize)
await spineWriter.write({
  entityType: "contact",
  data: normalizedContact,
  source: "hubspot",
  tenantId,
});
```

---

## 12. Flow B: Unstructured Content

### 12.1 Path

```
OAuth → Loader → Pipeline → Spine (refs) + Knowledge → Entity 360
```

### 12.2 Connectors (13 total)

- **Communication**: Gmail, Outlook, Slack, Teams, Discord, Zoom, Google Calendar
- **Productivity**: Notion, Google Drive, Dropbox, OneDrive, Airtable, Calendly

### 12.3 Dual Write Pattern

```typescript
// Spine gets references
await spineWriter.write({
  entityType: "file",
  data: { filename, metadata, r2Url },
  source: "google-drive",
});

// Knowledge gets chunks + embeddings
await knowledgeService.chunkAndEmbed({
  fileContent,
  tenantId,
  source: "google-drive",
});
```

---

## 13. Flow C: AI/Knowledge

### 13.1 Path

```
OAuth → D1 Buffer → Config Check → Triage → Knowledge UI
```

### 13.2 Configuration-Driven

**Location**: `services/tenants/src/flow-c-config.ts`

```typescript
// Configuration stored in D1
interface FlowCConfig {
  tenant_id: string;
  auto_approve_sources: string[];  // ['mcp', 'claude']
  min_confidence_threshold: number; // 0.8
  require_hitl_for: string[];
  triage_rules: FlowCRule[];
}

// Evaluation
const action = evaluateFlowCConfig(data, config);
// Returns: 'auto' | 'hitl' | 'reject'
```

### 13.3 Storage Separation

| Storage | Purpose | Flow C Data? |
|---------|---------|--------------|
| **Spine** | SSOT, Flow A/B truth | ❌ NEVER |
| **Knowledge UI** | AI content, curated | ✅ YES |
| **D1 Buffer** | Temporary triage | ✅ Temporary |

### 13.4 Full Documentation

See **[ARCHITECTURE_FLOW_C.md](ARCHITECTURE_FLOW_C.md)** for complete Flow C documentation.

---

## 14. Security & Governance

### 14.1 JWT Verification

```typescript
// services/mcp-connector/src/lib/jwt-verify.ts
class JWTVerifier {
  async verify(token: string): Promise<JWTResult> {
    // 1. Fetch JWK from Supabase
    const jwks = await fetch(`${supabaseUrl}/auth/v1/jwks`);
    
    // 2. Verify RSA-PSS signature
    const publicKey = await importKey(jwk);
    
    // 3. Check expiration
    // 4. Return typed result
    return { tenant_id, user_id, roles };
  }
}
```

### 14.2 Webhook Signatures

- HMAC-SHA256, HMAC-SHA512
- RSA, Ed25519
- Timestamp validation (replay protection)

### 14.3 RLS Policies

```sql
-- Row Level Security for tenant isolation
ALTER TABLE entities ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON entities
  FOR ALL USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
```

---

## 15. Deployment & Operations

### 15.1 Cloudflare Workers

**5 Consolidated Workers**:
1. `integratewise-gateway` - Entry point
2. `integratewise-connector` - Connectivity
3. `integratewise-pipeline` - Data processing
4. `integratewise-intelligence` - AI/ML
5. `integratewise-knowledge` - Knowledge base
6. `integratewise-bff` - BFF/Workflow

### 15.2 Storage

| Service | Use Case |
|---------|----------|
| **Supabase** | SSOT/Spine, Knowledge UI, persistent data |
| **D1** | Flow C buffer, config, edge cache |
| **KV** | Session, idempotency, caching |
| **R2** | File storage, artifacts |
| **Queues** | Pipeline, async processing |

### 15.3 Service Bindings

```toml
# wrangler.toml
[[services]]
binding = "CONNECTOR"
service = "integratewise-connector"

[[services]]
binding = "PIPELINE"
service = "integratewise-pipeline"

[[services]]
binding = "INTELLIGENCE"
service = "integratewise-intelligence"
```

---

## 16. Appendix: Service Reference

### 16.1 All 21 Services

| Service | Worker | Purpose | Flow |
|---------|--------|---------|------|
| gateway | Gateway | Entry point, routing | All |
| admin | Gateway | Admin APIs | All |
| billing | Gateway | Billing APIs | All |
| tenants | Gateway | Tenant/OAuth | All |
| connector | CONNECTOR | Connector management | A/B |
| loader | CONNECTOR | Data loading | A/B |
| mcp-connector | CONNECTOR | MCP servers | C |
| store | CONNECTOR | File storage | B |
| pipeline | PIPELINE | Queue management | A/B/C |
| normalizer | PIPELINE | 8-stage pipeline | A/B/C |
| spine-v2 | PIPELINE | Spine writes | A/B |
| webhook-ingress | CONNECTOR | Webhook handling | A/B |
| think | INTELLIGENCE | AI analysis | Cognitive |
| act | INTELLIGENCE | Action execution | Cognitive |
| govern | INTELLIGENCE | Policy/audit | Cognitive |
| agents | INTELLIGENCE | Agent colony | Cognitive |
| knowledge | KNOWLEDGE | Knowledge base | B/C |
| workflow | BFF | BFF APIs | All |
| l2 | L2 | Insights | All |

### 16.2 API Endpoints

| Endpoint | Service | Purpose |
|----------|---------|---------|
| `/api/v1/workspace/*` | BFF | Workspace APIs |
| `/api/v1/spine/*` | PIPELINE | Spine CRUD |
| `/api/v1/pipeline/*` | PIPELINE | Pipeline control |
| `/api/v1/connectors/*` | CONNECTOR | Connector mgmt |
| `/api/v1/cognitive/*` | INTELLIGENCE | AI services |
| `/api/v1/knowledge/*` | KNOWLEDGE | Knowledge APIs |
| `/oauth/*` | TENANTS | OAuth flow |
| `/webhooks/*` | WEBHOOK | Webhook ingress |

### 16.3 Key Files

| Component | File |
|-----------|------|
| Entry Point | `apps/web/src/app.tsx` |
| Routing | `apps/web/src/routes.tsx` |
| Workspace Shell | `apps/web/src/components/workspace/workspace-shell-new.tsx` |
| L2 Drawer | `apps/web/src/components/cognitive/l2-drawer-animated.tsx` |
| Gateway | `services/gateway/src/index.ts` |
| OAuth Configs | `services/tenants/src/oauth-configs.ts` |
| Flow C Config | `services/tenants/src/flow-c-config.ts` |
| Pipeline | `services/pipeline/src/index.ts` |
| Normalizer | `services/normalizer/src/index.ts` |
| Spine Writer | `services/spine-v2/src/index.ts` |
| Think | `services/think/src/index.ts` |
| JWT Verify | `services/mcp-connector/src/lib/jwt-verify.ts` |

---

## Related Documentation

- **[ARCHITECTURE_FLOW_C.md](ARCHITECTURE_FLOW_C.md)** - Flow C: AI/Knowledge layer for the Knowledge Workspace
- **[STORAGE_SEPARATION.md](STORAGE_SEPARATION.md)** - Spine vs Knowledge UI storage architecture
- **[AI_CONNECTORS_SUMMARY.md](AI_CONNECTORS_SUMMARY.md)** - AI connectors that empower the Knowledge Workspace
- **[FIGMA_MCP_STATUS.md](FIGMA_MCP_STATUS.md)** - Figma MCP integration for the Knowledge Workspace

---

## Summary: Knowledge Workspace vs The Adaptive Spine

### The Knowledge Workspace (The Product)

**What users see and interact with:**
- Landing pages, authentication, onboarding
- L1 Workspace Layer (accounts, contacts, tasks, pipeline, etc.)
- L2 AI Intelligence Layer (⌘J drawer, insights, approvals)
- Real-time updates, notifications, collaboration

**Purpose**: A clean work environment where users manage work with full context

### The Adaptive Spine (The Foundation)

**What powers the workspace beneath the surface:**
- Structured source of truth for all entities
- Adaptive schema that grows with the tenant
- Relationships, signals, evidence, history
- NOT a database — it's the intelligence layer

**Purpose**: Ground AI in trusted context; provide single source of truth

### AI (The Empowerment Layer)

**What makes the workspace intelligent:**
- Reasons over Spine data + Knowledge UI
- Generates insights, recommendations, proposals
- Subject to human approval (HITL)
- Open Memory: All AI systems read from shared Knowledge UI

**Purpose**: Empower the Knowledge Workspace with contextual intelligence

### The Relationship

```
┌─────────────────────────────────────────────┐
│         KNOWLEDGE WORKSPACE                 │
│    (What Users See and Use - The Product)   │
│                                             │
│   ┌─────────────┐   ┌──────────────────┐   │
│   │  L1 Work    │   │  L2 AI Intel     │   │
│   │  Layer      │◄──┤  (⌘J overlay)    │   │
│   └─────────────┘   └──────────────────┘   │
│          │                                  │
│          └────────────────┐                 │
│                           ▼                 │
│   ┌─────────────────────────────────────┐  │
│   │      THE ADAPTIVE SPINE             │  │
│   │  (Foundation - Structured Truth)    │  │
│   └─────────────────────────────────────┘  │
│                                             │
│   ┌─────────────────────────────────────┐  │
│   │      AI INTELLIGENCE LAYER          │  │
│   │  (Think → Govern → HITL → Act)      │  │
│   └─────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

**Key Principle**: 
> The Knowledge Workspace is built **on top of** the Spine. AI **empowers** the Workspace. Governance ensures **humans remain in control**.

**Tagline**:
> **AI thinks in context — and works for approvals.**

---

**End of Document**  
**Last Updated**: March 2026  
**Version**: 3.7  
**Positioning**: Knowledge Workspace over the Spine, empowered by AI