# IntegrateWise — Overall Architecture & Data Flow

> **Date:** June 7, 2026 | **Authority:** Nirmal (Founder) | **Version:** 1.0
> **Status:** LIVE — all services deployed and responding

---

## System Architecture

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                           USER SURFACES                                          │
│                                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────────────────┐   │
│  │ BI Hub      │  │ Acc Success │  │  Ops Board  │  │ Knowledge Store      │   │
│  │ (TanStack)  │  │ (TanStack)  │  │  (Vue3)     │  │ (Book of Projects)   │   │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────────┬───────────┘   │
│         │                │                │                     │               │
│         └────────────────┴────────────────┴─────────────────────┘               │
│                                    │                                             │
│                    VITE_API_BASE_URL = gateway.dev.integratewise.ai              │
│                                                                                  │
│  ┌──────────────────────────────────────────────────────────────────────────┐   │
│  │                    TWIN (Agent Zero + Open WebUI)                         │   │
│  │                    Hostinger | Grok-4.3 | x.ai Voice                      │   │
│  │                    Tools: Agent Zero + Continuity Memory                  │   │
│  │                    Reads via MCP → mcp.integratewise.ai                   │   │
│  └──────────────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│                         CLOUDFLARE EDGE (The Brain)                              │
│                                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐                │
│  │                    GATEWAY                                   │                │
│  │            gateway.dev.integratewise.ai                      │                │
│  │    Auth (D1 JWT) │ Routing │ Rate Limiting │ Zero Trust      │                │
│  └────────┬──────────┬──────────┬──────────┬──────────┬────────┘                │
│           │          │          │          │          │                          │
│     ┌─────▼────┐┌───▼────┐┌───▼─────┐┌──▼────┐┌───▼──────┐                   │
│     │ PIPELINE ││INTELLI-││KNOWLEDGE││ BFF   ││ WEBHOOK  │                    │
│     │          ││GENCE   ││         ││       ││ INGRESS  │                    │
│     │8-stage   ││Think   ││Embedding││Tasks  ││Nango     │                    │
│     │Normalizer││Act     ││Triage   ││Decide ││HubSpot   │                    │
│     │SOLE Spine││Govern  ││Search   ││HITL   ││Stripe    │                    │
│     │writer    ││Signals ││Memory   ││       ││Slack     │                    │
│     └────┬─────┘└────────┘└────┬────┘└───────┘└────┬─────┘                    │
│          │                     │                    │                           │
│  ┌───────▼─────────────────────▼────────────────────▼──────────────────┐       │
│  │                    MCP SERVER (mcp.integratewise.ai)                 │       │
│  │              18 tools | Auth: Bearer + CF Access                     │       │
│  │     memory.* │ spine.* │ book.* │ kb.* │ proposal.*                 │       │
│  └─────────────────────────────────────────────────────────────────────┘       │
│                                                                                  │
│  ┌───────────────────────────────────────────────────────────────┐              │
│  │                    ADK (Capability Resolver)                   │              │
│  │    @integratewise/adk | Capability → Implementation routing   │              │
│  │    Agent Registry | Spine Cache | Tier Gating | Fallback      │              │
│  └───────────────────────────────────────────────────────────────┘              │
│                                                                                  │
│  ┌───────────────────────────────────────────────────────────────┐              │
│  │                    CONNECTOR-SYNC                              │              │
│  │    26 providers | 3 modes (creamy/delta/full)                  │              │
│  │    Schema-driven | Cursor-based | Queue-isolated              │              │
│  └───────────────────────────────────────────────────────────────┘              │
│                                                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                    STORAGE LAYER                                         │    │
│  │                                                                          │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  ┌─────────┐    │    │
│  │  │    D1    │  │    KV    │  │    R2    │  │Vectorize│  │AI Search│    │    │
│  │  │spine_vault│  │hot cache │  │cold store│  │1536-dim │  │bge-base │    │    │
│  │  │(encrypted)│  │60-300s   │  │documents │  │semantic │  │auto-embed│    │    │
│  │  │entities  │  │signals   │  │backups   │  │index    │  │free     │    │    │
│  │  │memory    │  │connector │  │memory raw│  │         │  │         │    │    │
│  │  │tenant    │  │ADK route │  │          │  │         │  │         │    │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └─────────┘  └─────────┘    │    │
│  │                                                                          │    │
│  │  ┌──────────────────────────────────────────┐                            │    │
│  │  │              QUEUES (10)                  │                            │    │
│  │  │  pipeline-process | signals | knowledge  │                            │    │
│  │  │  intelligence-events | accelerator       │                            │    │
│  │  │  intelligence-act | *-dlq (4)            │                            │    │
│  │  └──────────────────────────────────────────┘                            │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
│                                                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                    NANGO (OAuth Token Vault)                             │    │
│  │    200+ providers | Token refresh | Connection UI                        │    │
│  │    Holds ALL tool credentials. Workers never see raw tokens.             │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│                         EXTERNAL TOOLS (Data Sources)                            │
│                                                                                  │
│  HubSpot │ Salesforce │ Jira │ Stripe │ Slack │ Gmail │ GitHub │ ...            │
│                                                                                  │
│  Tool identity dies at the Normalizer. Spine never knows the source.            │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow — Three Channels

```
CHANNEL 1 — VIA CONNECTOR (pull-based, Nango OAuth)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Source Tool (HubSpot, Jira, etc.)
    → Nango handles OAuth + token refresh
    → Connector-sync polls delta (5 min) OR webhook fires
    → SPINE SCHEMA HYDRATION (validate against tenant_spine_config)
    → Loader (8 stages)
    → Normalizer (8 stages) — source identity erased here
    → Pipeline writes to spine_vault (AES-256-GCM encrypted)
    → D1 entity available
    → KV cache invalidated
    → Signal generated if state changed


CHANNEL 2A — VIA MCP (API wrapper, raw data needs normalization)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  External system pushes via MCP protocol
    → Data is raw/unstructured from source
    → Routed to Loader → Normalizer → spine_vault
    → Same pipeline as Channel 1 (MCP is just transport)


CHANNEL 2B — VIA MCP (native speakers, already structured)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Claude / ChatGPT / Agent Zero → mcp.integratewise.ai
    → Auth: CF Access + HMAC token
    → READERS + GOVERNED PROPOSERS:
        Read: D1 Spine (operational truth) + Vectorize/AI Search (memory)
        Write: memory.propose → Triage Bot → governed path ONLY
    → DO NOT go through Loader/Normalizer (already structured)
    → CANNOT write to Spine directly


CHANNEL 3 — KNOWLEDGE INGESTION (documents, not Spine)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Document upload / Gmail context / Slack threads
    → Knowledge service processes
    → context_extractions linked to entities via entity_refs
    → R2 (raw) + AI Search (embedded, free)
    → DOES NOT write to Spine. Enriches Entity 360 only.
```

---

## Data Flow — The Memory Loop

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        THE MEMORY LOOP                                   │
│                                                                          │
│  1. CAPTURE                                                              │
│     Any conversation (Twin session, external LLM, manual input)          │
│     → memory.write_conversational (MCP tool)                             │
│     → conversational_memory table (D1)                                   │
│                                                                          │
│  2. IDENTIFY                                                             │
│     Twin identifies something worth keeping:                             │
│     a decision, pattern, commitment, learning, insight                   │
│                                                                          │
│  3. PROPOSE                                                              │
│     → memory.propose (MCP tool)                                          │
│     → D1 proposals table (Triage Bot queue)                              │
│                                                                          │
│  4. GOVERN                                                               │
│     Triage Bot (CF Workflow) scores:                                     │
│     ≥ 0.85 → auto-approve                                               │
│     0.60–0.84 → HITL (human review)                                     │
│     < 0.60 → reject                                                     │
│                                                                          │
│  5. STORE                                                                │
│     R2 (raw) + AI Search (embedded) + D1 (metadata)                     │
│                                                                          │
│  6. RETRIEVE                                                             │
│     Next session: Twin reads via AI Search (semantic)                    │
│     Entity 360: memory assembled with Spine data                        │
│                                                                          │
│  LOOP CLOSES. Knowledge compounds. Nothing starts cold.                 │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow — The Operational Loop

```
  ENTITY 360 ASSEMBLED
    D1 (Spine — operational truth, encrypted vault)
    + AI Search (Memory — semantic retrieval)
    + D1 (Signals — time-ordered)
           │
      TWIN REASONS (Agent Zero + Grok-4.3)
      Generates insight. Proposes action. Speaks first.
           │
      ┌────┴────┐
    PATH A    PATH B
    Auto-     Human approves
    execute   in Governance Workbench
      │         │
      └────┬────┘
           │
    OPS EXECUTED
    Act service → target tool (via Nango token)
           │
    SPINE UPDATED
    Tool webhook → ingress → Normalizer → spine_vault
           │
    MEMORY UPDATED (if learning generated)
    memory.propose → Triage Bot → R2 → AI Search → D1
           │
    NEXT ENTITY 360 REFLECTS CHANGES
    Loop never breaks. Both paths close.
```

---

## Data Flow — Connection Sequence (New User)

```
  1. SIGNUP          → D1 tenant + user created (edge JWT issued)
  2. ONBOARDING      → Context questions → Spine Selector → tenant_spine_config
  3. CONNECT TOOL    → Nango OAuth flow → connection established
  4. CREAMY LAYER    → 5 records fetched immediately → Loader → Normalizer → Vault
  5. DASHBOARD       → Real data from D1 (user sees something in <10 seconds)
  6. FULL BACKFILL   → Background (Mode 3, agent swarm, isolated queue)
  7. ONGOING SYNC    → Webhooks + 5-min delta cron (Mode 2)
  8. TWIN ACTIVATES  → Reads from Spine + Memory via MCP
```

---

## Data Flow — Returning User

```
  1. LOGIN           → Gateway validates JWT → x-tenant-id injected
  2. /desk           → MorningContext: signals + entities + commitments from D1
  3. TWIN BRIEFS     → Speaks first: "Morning. Three things today..."
  4. SIGNALS FIRE    → Health drop / renewal / escalation → Twin proposes
  5. USER ACTS       → Approve/reject in Governance Workbench
  6. EXECUTION       → Act service → tool updated → webhook → Spine updated
  7. MEMORY COMPOUNDS→ session → promote → org_memory → next session smarter
```

---

## Security Boundary Map

```
  PUBLIC (internet-accessible):
    gateway.dev.integratewise.ai/health
    gateway.dev.integratewise.ai/v1/* (JWT required)
    mcp.integratewise.ai (CF Access + HMAC required)

  INTERNAL ONLY (service bindings, not internet-routable):
    pipeline (SERVICE_SECRET gate)
    intelligence
    knowledge
    connector
    bff
    webhook-ingress (signature verification)

  ENCRYPTED AT REST:
    spine_vault (AES-256-GCM, opaque structure)
    SPINE_ENCRYPTION_KEY in CF Secrets Store

  TOKEN MANAGEMENT:
    ALL tool tokens in Nango (never in Workers)
    Infrastructure secrets in CF Secrets Store
    User auth: D1 edge JWT (RS256, 24h expiry)
    MCP auth: CF Access service token + HMAC (15-min TTL)
```

---

## Live URLs

```
  gateway.dev.integratewise.ai       ✅ ALIVE (all services healthy)
  pipeline.dev.integratewise.ai      ✅ ALIVE (secured, SERVICE_SECRET)
  mcp.integratewise.ai               ✅ ALIVE (18 tools, auth required)
  integratewise-knowledge             ✅ ALIVE (Workers AI embeddings)
  integratewise-intelligence          ✅ ALIVE
  integratewise-mcp-connector         ✅ ALIVE
  bff/workflow                        ✅ ALIVE
  webhook-ingress                     ✅ ALIVE
  continuity                          ✅ ALIVE (new)
  Twin (Open WebUI)                   ✅ ALIVE (Hostinger, Grok-4.3)
```

---

## The Spine Abstraction Principle

```
  BEFORE IntegrateWise:
    Claude → HubSpot (direct, stateless, no memory)
    ChatGPT → HubSpot (direct, stateless, no memory)
    3 agents × 10 tools = 30 connections. No shared truth.

  AFTER IntegrateWise:
    All tools → Spine (one normalized truth, once)
    Claude → Spine via MCP (never touches HubSpot)
    ChatGPT → Spine via MCP (never touches HubSpot)
    10 tools × 1 Spine = 10 connections total. Forever.
    All agents see same truth. Memory persists across all.

  ONCE A TOOL IS CONNECTED:
    No AI agent ever reads from that tool directly again.
    Spine IS the tool, normalized.
    Agents don't know which tool data came from.
    All credentials live in Nango, accessed only by connector layer.

  "Connect once. Your AI speaks first."
```

---

---

## The Four Layers — Complete Product Map

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│  L1 — WORKSPACE (integratewise-live/apps/web)                               │
│  Where you WORK. All routes. One surface. Forest + Paper.                    │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │ LEFT NAV          │  MAIN CANVAS                                       │  │
│  │                   │                                                    │  │
│  │ 12 DEPARTMENTS:   │  Each domain has its own views:                    │  │
│  │                   │                                                    │  │
│  │ Customer Success  │  43 views: dashboard, accounts, at-risk, renewals, │  │
│  │                   │  health, risk-matrix, success-plans, engagements,  │  │
│  │                   │  meetings, tasks, strategic-objectives, value-     │  │
│  │                   │  streams, capabilities, api-portfolio, platform,   │  │
│  │                   │  initiatives, people-team, stakeholder-outcomes,   │  │
│  │                   │  contacts, documents, insights, intelligence,      │  │
│  │                   │  kanban, cs-today, executive-dashboard...          │  │
│  │                   │                                                    │  │
│  │ BizOps            │  29 views: dashboard, strategic-hub, founder-ops,  │  │
│  │                   │  crm, marketing, operations-center, analytics,     │  │
│  │                   │  CEO/COO/CIO views, knowledge, legal, HR,         │  │
│  │                   │  partnerships, workflows, tasks, clients...        │  │
│  │                   │                                                    │  │
│  │ Sales             │  2 views: dashboard, salesops-views                │  │
│  │                   │                                                    │  │
│  │ RevOps            │  4 views: dashboard, decision-log, pending-review  │  │
│  │                   │                                                    │  │
│  │ Marketing         │  7 views: dashboard, campaigns, email-studio,      │  │
│  │                   │  attribution, social, forms                        │  │
│  │                   │                                                    │  │
│  │ Product & Eng     │  13 views: dashboard, sprints, features, bugs,     │  │
│  │                   │  releases, roadmap, analytics, feedback, tasks     │  │
│  │                   │                                                    │  │
│  │ Finance           │  5 views: dashboard, revenue, expenses, invoices   │  │
│  │                   │                                                    │  │
│  │ Service           │  9 views: dashboard, tickets, SLA, customers,      │  │
│  │                   │  knowledge, satisfaction, analytics                │  │
│  │                   │                                                    │  │
│  │ Procurement       │  3 views: dashboard, renewals                      │  │
│  │                   │                                                    │  │
│  │ IT Admin          │  2 views: dashboard, it-admin-views                │  │
│  │                   │                                                    │  │
│  │ Education         │  3 views: dashboard, at-risk, student-teacher      │  │
│  │                   │                                                    │  │
│  │ Personal          │  11 views: dashboard, hub-home, hub-today,         │  │
│  │                   │  founder-today, founder-decisions, founder-         │  │
│  │                   │  projects, knowledge-hub, bookmarks, whats-new     │  │
│  │                   │                                                    │  │
│  │ ─────────         │  ─────────────────────────────────────────────     │  │
│  │ TOTAL: 131 VIEWS  │  Across 12 departments. All built.                 │  │
│  │                   │  No mock data. Real Spine data via gateway.         │  │
│  │ ─────────         │                                                    │  │
│  │ CONNECTORS        │  /connectors   Nango Connect                       │  │
│  │ SETTINGS          │  /settings     Tenant config                       │  │
│  │ BRIDGE            │  /bridge       IW Bridge dashboard                 │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  Domain driven by: tenant_spine_config.domain_key (12 × 11 industry matrix) │
│  Views driven by: workspace-config.ts workNavigation per domain              │
│  Data: gateway.dev.integratewise.ai → D1 spine_vault (encrypted)            │
│  Auth: CF Access (Google/GitHub) → Gateway JWT                               │
│  Design: Forest + Paper tokens (--iw-forest, --iw-paper, --iw-gold)         │
│                                                                              │
│  VIEW ALLOCATION (per user):                                                 │
│    Every user gets exactly TWO views:                                        │
│      PERSONAL — hub-home, today, bookmarks, knowledge, decisions             │
│      WORK     — their ONE department's views only                            │
│                                                                              │
│    CSM         → Personal + Customer Success (43 views)                      │
│    Sales Rep   → Personal + Sales (2 views)                                  │
│    Marketer    → Personal + Marketing (7 views)                              │
│    Engineer    → Personal + Product & Eng (13 views)                         │
│    Finance     → Personal + Finance (5 views)                                │
│    Ops Lead    → Personal + Service/IT (9-2 views)                           │
│    Founder     → Personal + BizOps (29 views — sees everything)              │
│                                                                              │
│    NOT everyone sees 131 views. Only Personal + their department.            │
│    Driven by: tenant_users.role + tenant_users.department                    │
│    Resolved at login → workspace-config loads ONE domain config.             │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│  L2 — DRAWER (same app, passive overlay)                                     │
│  The Twin's AWARENESS manifesting. Not a page. A service.                    │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │                                                                        │  │
│  │  WHAT TRIGGERS IT:                                                     │  │
│  │    Signal arrives → checked against user's awareness profile            │  │
│  │    signal.type IN profile.signal_entitlements?                          │  │
│  │    signal.confidence > profile.threshold?                               │  │
│  │    Both YES → overlay manifests with entitled panels                   │  │
│  │    Either NO → user is never interrupted                               │  │
│  │                                                                        │  │
│  │  WHAT APPEARS (depends on awareness profile):                          │  │
│  │    panels: profile.panel_entitlements (spine, context, or both)         │  │
│  │    signal: the triggering signal title + severity                       │  │
│  │    action: [Open Twin ↗] to go deeper, [Dismiss] to close             │  │
│  │                                                                        │  │
│  │  WHO SEES WHAT:                                                        │  │
│  │    Founder (threshold 0.65) — sees weak signals, all panels            │  │
│  │    Manager (threshold 0.75) — sees medium+ signals, both panels        │  │
│  │    Member  (threshold 0.85) — sees strong signals, context only        │  │
│  │    Viewer  (threshold 0.95) — almost never interrupted                 │  │
│  │                                                                        │  │
│  │  SIGNAL ENTITLEMENTS BY DEPARTMENT:                                    │  │
│  │    CS:      renewal_risk, health_drop, escalation, engagement_drop     │  │
│  │    Sales:   pipeline_risk, deal_stalled, competitor, executive_change   │  │
│  │    Founder: revenue_risk, strategic_escalation, hiring_risk, cash      │  │
│  │    Eng:     incident, deploy_failure, sprint_risk                      │  │
│  │                                                                        │  │
│  │  PROVISIONED AT USER CREATION:                                         │  │
│  │    User → Role → Department → Awareness Profile → stored in D1/KV     │  │
│  │    cognitive-triggers.tsx reads profile, evaluates signals at runtime   │  │
│  │                                                                        │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  L2 is NOT provisioned as a page. NOT "enable L2" or "open L2."             │
│  It is the Twin manifesting inside whatever workbench the user is using.     │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│  L3 — OPEN WEBUI + AGENT ZERO (twin.integratewise.ai / Hostinger)           │
│  Where you THINK. The Twin's full surface. Voice-first.                      │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │ LEFT PANEL       │ CENTER CANVAS              │ RIGHT RAIL             │  │
│  │                  │                            │                        │  │
│  │ MODEL            │ REASONING STREAM           │ AGENT ZERO             │  │
│  │ • grok-4.3 ●    │                            │                        │  │
│  │                  │ [CONTEXT LOAD]             │ TASK TREE              │  │
│  │ CONTEXT          │ Loaded Entity 360 for     │ ✓ Load Spine    12ms   │  │
│  │ • Acme Corp      │ Acme Corp. 847 entities,  │ ✓ Query memory  84ms   │  │
│  │ • Health: 64 ↓   │ 12 memory entries.        │ ● Generate...  running │  │
│  │ • ARR: $240K     │                            │ ○ Submit       pending │  │
│  │                  │ [REASONING]                │                        │  │
│  │ MEMORY           │ Health dropped 18 pts.     │ TOOL CALLS             │  │
│  │ • Skills ●       │ Pattern: same as Delphi   │ spine.entity.get  ✓    │  │
│  │ • Knowledge 847  │ Q3 2024. Resolved by      │ memory.search    ✓    │  │
│  │ • Lineage 23     │ executive outreach in 7d. │ signal.list      ✓    │  │
│  │ • Doctrine ●     │ Confidence: 0.87          │                        │  │
│  │ • Conv 12 turns  │                            │ MEMORY READS           │  │
│  │ • Evolve 4       │ [PROPOSAL]                │ "Delphi pattern" 0.91  │  │
│  │                  │ Schedule executive check-  │ "Proactive"     0.87  │  │
│  │ SKILLS           │ in with Acme this week.   │                        │  │
│  │ • Health analysis│ [Approve] [Edit] [Defer]  │                        │  │
│  │ • Renewal risk   │                            │                        │  │
│  │ • Exec briefing  │ ─────────────────────     │                        │  │
│  │                  │ [Instruct Twin...]         │                        │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  Runtime: Agent Zero + Open WebUI                                            │
│  Model: Grok-4.3 (default) — swappable to any LLM                          │
│  Voice: x.ai (Kokoro TTS + Whisper STT)                                     │
│  Data: reads from Spine via MCP (mcp.integratewise.ai)                      │
│  Memory: 6 layers assembled at session start                                 │
│  Tools: spine.*, memory.*, book.* (18 MCP tools)                            │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│  L4 — CODA (external tool, projection surface)                              │
│  Where you KNOW. The library. Tree + Node + Graph.                           │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │ DEPARTMENTS          │  ORG MEMORY (functional view)                   │  │
│  │                      │                                                 │  │
│  │ ● Strategy           │  HOW WE THINK          HOW WE DECIDE           │  │
│  │ ● Product            │  ┌────────────────┐    ┌────────────────┐      │  │
│  │ ● Marketing          │  │ Doctrine (12)  │    │ Decisions (34) │      │  │
│  │ ● Sales              │  │ Patterns (7)   │    │ Commitments(15)│      │  │
│  │ ● Customer Success   │  │ Insights (21)  │    │ Policies (5)   │      │  │
│  │ ● Operations         │  └────────────────┘    └────────────────┘      │  │
│  │ ● Finance            │                                                 │  │
│  │ ● AI & Platform      │  HOW WE WORK           HOW WE LEARN            │  │
│  │ ● People             │  ┌────────────────┐    ┌────────────────┐      │  │
│  │ ● Data               │  │ Workflows (8)  │    │ Learnings (43) │      │  │
│  │ ● Legal              │  │ Playbooks      │    │ Episodes       │      │  │
│  │ ● Security           │  │ Procedures     │    │ Post-mortems   │      │  │
│  │ ● Partnerships       │  └────────────────┘    └────────────────┘      │  │
│  │ ● Innovation         │                                                 │  │
│  │                      │  ─────────────────────────────────────────      │  │
│  │ GRAPH RELATIONS      │                                                 │  │
│  │ depends_on →         │  RECENT NODES                                   │  │
│  │ influences →         │  ● "No Archive" (doctrine, Jun 5)              │  │
│  │ leads_to →           │  ● "Unified memory" (decision, Jun 5)          │  │
│  │                      │  ● "ADK = registry" (decision, Jun 4)          │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  Tool: Coda (MCP integration: coda.sync_ops_plan)                           │
│  Sync: D1 org_memory → Coda tables (via sync-org-memory.ts)                 │
│  View: Departments → Functional quadrants → Nodes with graph relations      │
│  Truth: Spine. Coda is the window. If Coda disappears, nothing lost.         │
│  No archive. Everything active or superseded (with lineage).                 │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘


ALL FOUR LAYERS:
  Read from the same Spine (D1 encrypted vault)
  Use the same gateway (gateway.dev.integratewise.ai)
  Share one Memory (org_memory, conversational, personal)
  Authenticated by the same JWT
  Connected via MCP (mcp.integratewise.ai)

  L1 = where you WORK
  L2 = what INTERRUPTS you (awareness-driven)
  L3 = where you THINK (Twin runtime)
  L4 = where you KNOW (library projection)
```

---

_One Twin. One Spine. One Memory. One Protocol (MCP). One Loop._
_Normalize once, render anywhere. The system never starts cold._
