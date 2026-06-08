# IntegrateWise — Frontend Architecture & V0 Prompt

> **Date:** June 4, 2026 | **Authority:** Nirmal (Founder) | **Version:** FINAL
> **Stack:** Nuxt 3 · Vue 3 · Pinia · TypeScript · Tailwind · ShadCN Vue
> **Doctrine:** The Spine is the source of operational truth. Stores are runtime projections of Spine state. Components render projections. Routes are bookmarks into workbench state.

---

## 0. What This Is

The Intelligent Workbench is NOT a traditional website. It is NOT a page-based application.
It is an **interactive state engine** designed for deep Human-AI collaboration.

```
SPINE (CF Edge — D1 + Vectorize + KV)
  ↓
PROJECTION LAYER (Gateway assembles per-route context)
  ↓
PINIA STORES (runtime state — projections of Spine)
  ↓
WORKBENCH COMPONENTS (render projections)
  ↓
ROUTES (bookmarks into workbench state — thin, no logic)
```

**Core principle:** The state is the single source of truth. Pages are mere projections of it.
Pinia stores manage lifecycle, API orchestration, and synchronization. Routes/pages simply
instantiate views and bind them to the appropriate stores.

---

## 1. The Four Layers

```
SPINE       Operational truth. Lives on CF Edge (D1 + Vectorize + KV).
            The frontend NEVER writes to Spine directly.
            All writes go through Gateway → Pipeline.
            All reads come from Gateway projections.

MEMORY      Institutional knowledge. Retrieved via Vectorize (AI Search).
            Frontend reads via Gateway projection endpoints.
            Frontend writes via memory.propose → Governance.

GOVERNANCE  Trust layer. Shared Task Board. Proposals. Decisions.
            Where Real Twin and Digital Twin engage together.
            Primary collaboration through tasks, not chat.

TWIN        The Digital Twin. Reasoning layer. Model-agnostic.
            Not a chatbot. Primarily WORKS — proposes, identifies, recommends.
            Chat is a supporting interaction, not the primary interface.
```

---

## 2. The Three Product Pillars (Surfaces)

```
IW WORKSPACE (Surface 1 — L1 Workbench)
  Where the Real Twin works. Main content area.
  All routes render here. Dense, data-forward, no decorative chrome.
  Intelligence overlay: bottom-to-top, passive, ONLY on critical trigger.

IW TWIN (Surface 2 — Twin Workbench)
  The Digital Twin's operating surface.
  Mode A: Sliding overlay (passive, pops up on critical signal/approval only)
  Mode B: Full-page hub (/twin) — tasks, skills, tools, memory, workflows, models
  NOT primarily a chat interface. The center is structured work, not conversation.

IW GOVERNANCE (Surface 3 — Governance Workbench)
  Where Real Twin and Digital Twin engage TOGETHER.
  7 structures:
    1. Shared Task Board (center of collaboration)
    2. Proposal Queue (AI recommendations awaiting approval)
    3. Decision Ledger (permanent record of decisions)
    4. Memory Promotion Queue (what becomes institutional knowledge)
    5. Procedure Evolution (propose improved workflows)
    6. Outcome Tracking (results linked to entities/procedures/decisions)
    7. Audit & Lineage (who/what/when/why for everything)
  Primary collaboration through tasks, not chat.
```

---

## 3. Navigation Structure (Left Panel)

```
HOME         → /desk             Morning briefing. Signals. Today's plan.
CATCH-UP     → /inbox            Alerts, decisions, AI-drafted items.

WORK:
RUNWAY       → /build            Blockers, roadmaps, priorities.
WARM         → /decide           Context prep. Department views.
ACT          → /run              Automations, playbooks, approvals.
REACT        → /react            Live system alerts, incident queue.
REPEAT       → /schedule         Templates, recurring schedules.
REPORT       → /grow             ARR, pipeline, strategic metrics.
OVERDUES     → /tasks            Overdue actions.
HORIZON      → /horizon          Week-in-a-view planner.

ENTITY 360   → /entity360        First-class. Spine ∩ Memory. Insights HERE ONLY.

ASSETS:
YOUR ASSETS  → /memory/personal  Personal + Conversational. Work/Personal toggle.
TEAM ASSETS  → /memory/org       Org memory. Templates. Lineages.

TWIN         → /twin             Full AI hub. Mode B.
GOVERNANCE   → /governance       Shared Task Board + Proposals + Decisions.
INTEGRATIONS → /connectors       Tool connections (Nango).
SETTINGS     → /settings
PROFILE                           Work | Personal toggle.
```

---

## 4. Data Hydration & API Contract

### The Spine Projection Pattern

The frontend NEVER assembles raw data. The Gateway provides **pre-assembled projections**
per route/context. Each store calls ONE endpoint that returns everything it needs.

```typescript
// Pattern: one projection endpoint per workbench view
const morningContext = await $fetch("/api/v1/projections/morning-context", {
  headers: { "x-tenant-id": tenantId },
});

const entity360 = await $fetch(`/api/v1/projections/entity360/${entityId}`, {
  headers: { "x-tenant-id": tenantId },
});

const governanceBoard = await $fetch("/api/v1/projections/governance/board", {
  headers: { "x-tenant-id": tenantId },
});
```

### API Base

```
PRODUCTION:  https://gateway.integratewise.ai
DEV:         http://localhost:8787

All calls include:
  x-tenant-id: string (from auth context)
  x-user-id: string (from auth context)
  Authorization: Bearer <jwt>
```

### Projection Endpoints

```
GET /api/v1/projections/morning-context
  Returns: { signals, agenda, commitments, renewals, proposals_pending }
  Used by: /desk

GET /api/v1/projections/entity360/:entityId
  Returns: { spine, memory, signals, twin_insight }
  Used by: /entity360/:id

GET /api/v1/projections/governance/board
  Returns: { tasks, proposals, decisions_recent, promotions_pending }
  Used by: /governance

GET /api/v1/projections/inbox
  Returns: { items[] } — unified queue (signals + proposals + comms)
  Used by: /inbox

POST /api/v1/governance/proposals/:id/approve
POST /api/v1/governance/proposals/:id/reject
POST /api/v1/governance/proposals/:id/defer
  Used by: ProposalCard actions

POST /api/v1/twin/propose
  Body: { entity_id, action, context }
  Used by: Twin (backend) — not frontend-initiated

POST /api/v1/memory/propose
  Body: { content, category, entity_refs, confidence }
  Used by: Memory promotion UI
```

### Hydration Sequence (What Happens Before Data Exists)

```
BEFORE ONBOARDING:
  Login screen. Google OAuth or email.

AFTER SIGNUP, BEFORE CONNECTORS:
  /desk shows structured skeleton:
    "Connect HubSpot to see account signals here"
    "Connect Calendar to see today's agenda"
  Structure is visible. Data fills in progressively.
  NO blank pages. NO placeholder illustrations.

AFTER FIRST CONNECTOR (creamy sync):
  10 entities appear in seconds (creamy phase)
  /desk starts showing real signals
  Full sync continues in background (hours)
  Progressive: each entity that lands makes /desk richer

FULLY HYDRATED:
  All routes populated with real Spine data from D1.
  Entity 360 shows Spine + Memory + Signals.
  Twin briefing reads from Vectorize.
  Governance board shows live proposals.
```

---

## 5. Auth & Login Flow

### Login Screen

```
ROUTE: /login (unauthenticated only — redirect to /desk if session exists)

ELEMENTS:
  - IntegrateWise logo (minimal, top-left)
  - "Sign in to your workspace"
  - Google OAuth button (primary)
  - Email + password form (secondary)
  - "Don't have an account? Book a demo" link → external

DESIGN:
  - Centered card on dark/neutral background
  - No hero images. No marketing copy. No feature lists.
  - Fast, clean, professional. Like Linear's login.

POST-LOGIN:
  JWT issued by Gateway (from D1 tenant record)
  Redirect to /desk
  MorningContext projection loads immediately
```

### Onboarding (First-time user, post-signup)

```
ROUTE: /onboarding (multi-step, no left nav visible)

STEP 1: Role + Department + Industry selection
  Dropdowns / selection cards. Quick. No explanation needed.

STEP 2: Workspace name + company name
  Text inputs. Auto-slug generation.

STEP 3: Connector Projection
  Shows recommended tools based on Step 1 answers.
  Nango Connect UI opens for each selected tool.
  "Skip for now" always available.

STEP 4: Loading state (creamy sync happening)
  "Setting up your workspace..."
  Shows progress: "Syncing HubSpot contacts... 10 entities loaded"
  Redirects to /desk when first batch lands.

DESIGN:
  - Single card, centered, step indicators at top
  - No left nav during onboarding
  - After completion: left nav appears, user lands on /desk
```

---

## 6. Physical Directory Structure

```
iw-workspace/
├── app.vue                     # Root entry; bootstraps layouts
├── nuxt.config.ts              # Nuxt 3 config (pinia, tailwind, shadcn)
│
├── layouts/
│   ├── default.vue             # AppShell (LeftNav, TopBar, Main, L2Overlay)
│   └── auth.vue                # Minimal layout for /login and /onboarding
│
├── pages/                      # THIN. Route capture + store init + view mount.
│   ├── index.vue               # Redirect to /desk
│   ├── login.vue               # Auth layout, mounts <LoginView />
│   ├── onboarding.vue          # Auth layout, mounts <OnboardingFlow />
│   ├── desk.vue                # Mounts <DeskView />
│   ├── inbox.vue               # Mounts <InboxView />
│   ├── build.vue               # Mounts <BuildView />
│   ├── decide.vue              # Mounts <DecideView />
│   ├── run.vue                 # Mounts <RunView />
│   ├── react.vue               # Mounts <ReactView />
│   ├── schedule.vue            # Mounts <ScheduleView />
│   ├── grow.vue                # Mounts <GrowView />
│   ├── tasks.vue               # Mounts <TasksView />
│   ├── horizon.vue             # Mounts <HorizonView />
│   ├── entity360/
│   │   └── [id].vue            # Init entity360 store with ID, mount <Entity360View />
│   ├── memory/
│   │   ├── personal.vue        # Mounts <PersonalMemoryView />
│   │   └── org.vue             # Mounts <OrgMemoryView />
│   ├── twin.vue                # Mounts <TwinWorkbench /> (Mode B)
│   ├── governance.vue          # Mounts <GovernanceWorkbench />
│   ├── connectors.vue          # Mounts <ConnectorsView />
│   └── settings.vue            # Mounts <SettingsView />
│
├── stores/                     # HEAVY. Business logic, projections, orchestration.
│   ├── auth.ts                 # JWT, tenant, user, session
│   ├── workspace.ts            # Shell state, drawers, overlays, active route
│   ├── morning-context.ts      # /desk projection (signals, agenda, commitments)
│   ├── entity360.ts            # Entity assembly (spine + memory + signals + insight)
│   ├── governance.ts           # Tasks, proposals, decisions, promotions, outcomes
│   ├── signals.ts              # Signal feed, severity, escalation
│   ├── twin.ts                 # Twin state, briefings, proposals, active skills
│   ├── memory.ts               # Personal + org memory browse, promotion
│   ├── connectors.ts           # Connection status, Nango session, catalog
│   └── inbox.ts                # Unified queue (signals + proposals + comms)
│
├── composables/                # Shared logic extracted from stores
│   ├── useApi.ts               # Gateway fetch wrapper (auth headers injected)
│   ├── useProjection.ts        # Generic projection fetcher with cache
│   └── useHealth.ts            # Health score formatting, color, trend
│
├── components/                 # Isolated, composable visual widgets
│   ├── ui/                     # ShadCN primitives (Button, Card, Dialog, Badge)
│   │
│   ├── layout/
│   │   ├── LeftNavigation.vue
│   │   ├── TopContextBar.vue
│   │   ├── L2Overlay.vue       # Slide-over (bottom-to-top, passive)
│   │   └── TwinOverlay.vue     # Mode A — slides up on critical trigger
│   │
│   ├── auth/
│   │   ├── LoginView.vue
│   │   └── OnboardingFlow.vue
│   │
│   ├── desk/
│   │   ├── DeskView.vue
│   │   ├── SignalSummarySection.vue
│   │   ├── AgendaSection.vue
│   │   ├── CommitmentsSection.vue
│   │   ├── RenewalsSection.vue
│   │   └── PendingProposalsSection.vue
│   │
│   ├── entity360/
│   │   ├── Entity360View.vue   # Assembly canvas
│   │   ├── EntityHeader.vue    # Name, health, ARR, tier, trend
│   │   ├── SpinePanel.vue      # Operational facts
│   │   ├── MemoryPanel.vue     # Institutional knowledge (from Vectorize)
│   │   ├── SignalsPanel.vue    # Recent events, time-ordered
│   │   └── TwinInsightPanel.vue # "Here's what I'd recommend"
│   │
│   ├── governance/
│   │   ├── GovernanceWorkbench.vue
│   │   ├── SharedTaskBoard.vue
│   │   ├── TaskCard.vue
│   │   ├── TaskDetails.vue     # Deep view — goal, procedures, context, outcome
│   │   ├── ProposalQueue.vue
│   │   ├── ProposalCard.vue    # Confidence, evidence, approve/reject/defer
│   │   ├── DecisionLedger.vue
│   │   ├── MemoryPromotionQueue.vue
│   │   ├── ProcedureEvolution.vue
│   │   ├── OutcomeTracker.vue
│   │   └── AuditLineage.vue
│   │
│   ├── twin/
│   │   ├── TwinWorkbench.vue   # Mode B full hub
│   │   ├── TwinTasksPanel.vue  # Primary — what Twin is working on
│   │   ├── TwinSkillsPanel.vue
│   │   ├── TwinToolsPanel.vue
│   │   ├── TwinMemoryPanel.vue
│   │   ├── TwinWorkflowsPanel.vue
│   │   └── TwinChatPanel.vue   # Secondary — supporting interaction
│   │
│   ├── memory/
│   │   ├── PersonalMemoryView.vue
│   │   ├── OrgMemoryView.vue
│   │   └── MemoryEntry.vue     # Category badge, source, date, body
│   │
│   ├── inbox/
│   │   ├── InboxView.vue
│   │   └── InboxItem.vue       # Unified: signal | proposal | comm
│   │
│   ├── connectors/
│   │   ├── ConnectorsView.vue
│   │   └── ConnectorCard.vue   # Status, last sync, reconnect
│   │
│   └── shared/                 # Cross-cutting components
│       ├── SignalCard.vue       # entity name + type + urgency dot + time ago
│       ├── EntityRow.vue       # name, health, ARR, last activity, quick actions
│       ├── HealthBadge.vue     # score number + trend arrow + color
│       ├── ProposalInline.vue  # compact approve/reject inline
│       └── SkeletonLoader.vue  # structured placeholder (not spinner)
│
└── types/                      # TypeScript interfaces (mirror backend contracts)
    ├── entity.ts
    ├── signal.ts
    ├── proposal.ts
    ├── memory.ts
    ├── task.ts
    ├── morning-context.ts
    └── governance.ts
```

---

## 7. Data Types (TypeScript Interfaces)

```typescript
// types/entity.ts
export interface Entity {
  id: string;
  name: string;
  healthScore: number; // 0-100
  healthTrend: "up" | "down" | "stable";
  arr: number; // annual recurring revenue in cents
  tier: "enterprise" | "pro" | "starter" | "free";
  renewalDate: string; // ISO date
  openTickets: number;
  lastActivity: string; // ISO date
  csm: string; // assigned CSM name
  domain: string; // company domain
  industry: string;
}

// types/signal.ts
export interface Signal {
  id: string;
  entityId: string;
  entityName: string;
  type:
    | "health_drop"
    | "renewal_approaching"
    | "engagement_drop"
    | "arr_change"
    | "support_escalation"
    | "signal_cluster"
    | "goal_at_risk"
    | "stale_data"
    | "memory_conflict"
    | "context_gap";
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  body: string;
  evidence: string[];
  createdAt: string; // ISO date
}

// types/proposal.ts
export interface Proposal {
  id: string;
  entityId: string;
  entityName: string;
  title: string;
  body: string;
  confidence: number; // 0.0-1.0
  risk: number; // 0.0-1.0
  category: string;
  evidence: string[];
  state: "pending" | "approved" | "rejected" | "deferred" | "executed";
  proposedBy: "twin" | "human" | "system";
  createdAt: string;
}

// types/memory.ts
export interface MemoryEntry {
  id: string;
  category:
    | "doctrine"
    | "decision"
    | "workflow"
    | "policy"
    | "insight"
    | "pattern"
    | "commitment"
    | "learning";
  title: string;
  body: string;
  entityRefs: string[];
  confidence: number;
  governanceState: "staging" | "approved" | "published";
  source: string;
  createdAt: string;
}

// types/task.ts
export interface Task {
  id: string;
  title: string;
  description: string;
  owner: "human" | "twin" | "team";
  status: "pending" | "in_progress" | "verification" | "completed" | "deferred";
  priority: "critical" | "high" | "medium" | "low";
  entityRefs: string[];
  procedures: Procedure[];
  knowledgeRefs: string[];
  outcomes: Outcome[];
  assignee: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Procedure {
  id: string;
  step: number;
  description: string;
  completed: boolean;
}

export interface Outcome {
  id: string;
  result: "successful" | "failed" | "partial" | "escalated" | "deferred";
  notes: string;
  createdAt: string;
}

// types/morning-context.ts
export interface MorningContext {
  signals: Signal[]; // ranked by urgency
  agenda: AgendaItem[]; // time-ordered
  commitments: Commitment[]; // due this week
  renewals: RenewalItem[]; // ≤90 days
  proposalsPending: number; // count
  proposalsPreview: Proposal[]; // top 3
}

export interface AgendaItem {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  attendees: string[];
  entityRef?: string;
  type: "meeting" | "task" | "deadline";
}

export interface Commitment {
  id: string;
  description: string;
  dueDate: string;
  entityRef: string;
  entityName: string;
  status: "on_track" | "at_risk" | "overdue";
}

export interface RenewalItem {
  entityId: string;
  entityName: string;
  renewalDate: string;
  daysRemaining: number;
  healthScore: number;
  arr: number;
}

// types/governance.ts
export interface GovernanceBoard {
  tasks: Task[];
  proposals: Proposal[];
  decisionsRecent: Decision[];
  promotionsPending: MemoryEntry[];
}

export interface Decision {
  id: string;
  title: string;
  body: string;
  approvedBy: string;
  evidence: string[];
  expectedOutcome: string;
  actualOutcome?: string;
  entityRefs: string[];
  createdAt: string;
}
```

---

## 8. Design Language

```
AESTHETIC:
  Dark-capable (system preference aware, default: light with dark toggle)
  Dense but not cluttered — power user tool, not consumer app
  Monochrome base with semantic color ONLY for status:
    Green (80+) / Amber (60-79) / Red (<60) for health
    Blue for informational, Purple for Twin actions
  "Linear meets an ops war room"

SPECIFICS:
  Left panel: narrow (64px collapsed, 240px expanded), icon + label, collapsible
  Typography: Inter or system sans-serif, tabular figures for numbers
  No gradients. No decorative illustrations. No hero images.
  Cards with subtle borders (1px border-neutral-200), not drop shadows
  Status indicators: colored dots (8px), not badges
  Tables over charts where data is operational (charts only for /grow trends)
  Spacing: consistent 16px / 24px / 32px rhythm
  Transitions: 150ms ease-out for overlays, 200ms for panel collapses

DO NOT:
  No "powered by AI" badges
  No chatbot widget in corner
  No notification bell dropdown (signals are in /desk and /react)
  No empty state illustrations (use structured skeleton loaders instead)
  No configuration wizards (system configures from Spine Selector)
  No chart-heavy dashboards (that's not this product)
```

---

## 9. Implementation Rules

```
RULE 1: THIN PAGES, HEAVY STORES
  Pages ONLY: capture route, map params, tell store to load, render view.
  NEVER: fetch data in page, compute derived state in page, manage side effects in page.

RULE 2: PROJECTION-FIRST DATA LOADING
  Stores call ONE Gateway projection endpoint per view.
  Gateway assembles the projection from D1 + Vectorize + KV.
  Frontend never assembles from multiple raw endpoints.

RULE 3: PROGRESSIVE HYDRATION
  Before data: show structured skeleton (not spinner, not blank).
  After first connector: show real data progressively.
  Never show "connect tools to get started" as a full-page blocker.

RULE 4: GOVERNANCE BOUNDARY IN UI
  Any action that modifies Spine or Memory shows a confirmation.
  Proposals always show: confidence score + evidence + entity context.
  Approve/Reject/Defer are always explicit user actions, never auto-triggered.

RULE 5: TWIN IS BACKGROUND, NOT FOREGROUND
  Twin's outputs surface INSIDE other views (Entity360, /desk, Governance board).
  /twin (Mode B) is for deep work sessions — not the default experience.
  Mode A overlay appears ONLY on critical triggers, not on page load.

RULE 6: RESPONSIVE FLUID
  No absolute widths for primary containers.
  Use responsive: w-full md:w-1/3 lg:w-1/4.
  Minimum touch targets: 44×44px.
  Collapse left nav to icon-only below 1024px.
```

---

## 10. Build Sequence (Depth-First, Not Module-First)

```
PHASE 1 — Shell + Auth + State (Week 1)
  ✓ Nuxt 3 + Tailwind + ShadCN setup
  ✓ default.vue layout (LeftNav, TopBar, MainContent, L2Overlay)
  ✓ auth.vue layout (login, onboarding)
  ✓ stores/auth.ts + stores/workspace.ts
  ✓ Login screen + Google OAuth flow
  ✓ Route guards (unauthenticated → /login)
  ✓ Navigation between routes (layout persists)

PHASE 2 — /desk (The Soul, Week 2)
  ✓ stores/morning-context.ts (projection fetch)
  ✓ DeskView.vue with all 5 sections
  ✓ SignalCard, HealthBadge, EntityRow components
  ✓ Skeleton loader states (before data)
  ✓ Tap signal → navigate to /entity360/:id

PHASE 3 — Entity360 (The Brain, Week 3)
  ✓ stores/entity360.ts (projection fetch)
  ✓ Entity360View with SpinePanel + MemoryPanel + SignalsPanel + TwinInsight
  ✓ EntityHeader (health prominent, trend, ARR, tier)
  ✓ Navigation: signal tap → entity360 → back

PHASE 4 — Governance (The Collaboration, Week 4)
  ✓ stores/governance.ts
  ✓ SharedTaskBoard (owner columns: My / Twin / Team)
  ✓ ProposalQueue with approve/reject/defer
  ✓ TaskDetails (deep view with procedures, context, outcomes)
  ✓ DecisionLedger (read-only history)
  ✓ TwinOverlay (Mode A — slide up with proposal)

PHASE 5 — Twin + Memory (Week 5)
  ✓ stores/twin.ts
  ✓ TwinWorkbench (Mode B — panels: Tasks, Skills, Tools, Memory, Workflows)
  ✓ stores/memory.ts
  ✓ PersonalMemoryView + OrgMemoryView
  ✓ MemoryEntry component with category badge

PHASE 6 — Remaining Routes (Week 6)
  ✓ /inbox, /build, /run, /react, /schedule, /grow, /tasks, /horizon
  ✓ /connectors (Nango integration UI)
  ✓ /settings
```

---

## 11. What NOT to Build

```
✗ Configuration screens or onboarding wizards (beyond initial 4-step)
✗ Chart-heavy dashboards (that's not this product)
✗ Chatbot widget in the corner
✗ Notification bell with a dropdown
✗ Empty state illustrations (use skeleton loaders)
✗ "Powered by AI" badges or AI washing
✗ Generic SaaS landing page inside the app
✗ Feature tour / walkthrough modals
✗ Admin panels (admin is a separate surface: ops.integratewise.ai)
✗ Direct database queries from frontend (everything via Gateway projections)
```

---

_The Spine is the source of operational truth._
_Stores are runtime projections of Spine state._
_Components render projections._
_Routes are bookmarks into workbench state._
_Real Twin and Digital Twin. Working together through shared tasks, memory, and governance._
