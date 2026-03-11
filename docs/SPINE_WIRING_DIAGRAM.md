# Spine-Centered System Wiring Diagram

```
╔═══════════════════════════════════════════════════════════════════════════════════════════════╗
║                           INTEGRATEWISE OS — SPINE AS FOUNDATION                              ║
╚═══════════════════════════════════════════════════════════════════════════════════════════════╝

┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 0: ONBOARDING → SPINE SEED                                                            │
│ (First 60 seconds — no empty dashboards)                                                   │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

User completes onboarding (Who/Why/Domain selection)
         │
         ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Domain Detector │───→│ Schema Builder  │───→│  Seed Injected  │
│                 │    │ (Create tables) │    │ (Goals, fields) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                                               │
         │          ┌────────────────────────────────────┘
         │          ▼
         │   ┌─────────────┐
         └──→│   SPINE     │ ←── Initial tenant schema created
             │  (Empty)    │     with domain-specific tables
             └─────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 1: Spine Schema Based Connector → Loader (8 stages) → Normalizer → SPINE → Spine UI   │
│ (Continuous data ingestion from external tools)                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
│HubSpot  │ │Salesforce│ │Stripe   │ │Slack    │ │Gmail    │ │Jira     │
│CRM      │ │CRM       │ │Payments │ │Comms    │ │Email    │ │Tickets  │
└────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘
     │           │           │           │           │           │
     └───────────┴───────────┴─────┬─────┴───────────┴───────────┘
                                   │
                                   ▼
                    ┌──────────────────────────┐
                    │    WEBHOOK INGRESS       │
                    │  (Signature verified)    │
                    └────────────┬─────────────┘
                                 │
                                 ▼
                    ┌──────────────────────────┐
                    │ SPINE SCHEMA BASED       │
                    │ LOADER (8-Stage Pipeline)│
                    │                          │
                    │  1. Analyze ──→ Detect entity type         │
                    │  2. Classify ──→ PII detection, domain      │
                    │  3. Filter ──→ Deduplication (S3)           │
                    │  4. Refine ──→ Field normalization          │
                    │  5. Extract ──→ Relationships, embeddings   │
                    │  6. Validate ──→ Schema, business rules     │
                    │  7. Sanity ──→ Anomaly detection            │
                    │  8. Sectorize ──→ Route to domain table     │
                    └────────────┬─────────────┘
                                 │
                    ┌────────────┴─────────────┐
                    │   Uses iw_canonical_fields│
                    │   to map:                 │
                    │   Salesforce.Amount ──→   │
                    │   sales_deals.arr         │
                    └────────────┬─────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              S P I N E                                      │
│                                                                             │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌───────────┐ │
│  │  Domain    │ │   Sales    │ │  Finance   │ │Engineering │ │   Legal   │ │
│  │  Accounts  │ │   Deals    │ │  Invoices  │ │  Sprints   │ │ Contracts │ │
│  ├────────────┤ ├────────────┤ ├────────────┤ ├────────────┤ ├───────────┤ │
│  │ health     │ │ arr        │ │ amount     │ │ velocity   │ │ value     │ │
│  │ arr        │ │ stage      │ │ aging      │ │ burndown   │ │ expiry    │ │
│  │ renewal    │ │ close_date │ │ dso        │ │ quality    │ │ status    │ │
│  │ risk_level │ │ forecast   │ │ rev_rec    │ │ incidents  │ │ clauses   │ │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘ └───────────┘ │
│                                                                             │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌───────────┐ │
│  │ Marketing  │ │   Support  │ │    HR      │ │  Projects  │ │Personal   │ │
│  │ Campaigns  │ │  Tickets   │ │ Employees  │ │Milestones  │ │  Goals    │ │
│  ├────────────┤ ├────────────┤ ├────────────┤ ├────────────┤ ├───────────┤ │
│  │ mql_count  │ │ severity   │ │ comp_band  │ │ progress   │ │ progress  │ │
│  │ pipeline   │ │ sla_met    │ │ perf_rating│ │ budget     │ │ energy    │ │
│  │ roi        │ │ csat       │ │ flight_risk│ │ variance   │ │ wins      │ │
│  │ attribution│ │ handle_time│ │ engagement │ │ rag_status │ │ insights  │ │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘ └───────────┘ │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                 iw_cross_links (Entity Graph)                       │   │
│  │                                                                     │   │
│  │   Deal ──contract──→ Contract ──invoice──→ Invoice ──payment──→ Cash│   │
│  │     │                    │                                           │   │
│  │     └────account──────→ Account ──project──→ Project ──milestone─→ │   │
│  │                          │                                          │   │
│  │                          └────ticket─────→ Ticket ──article──────→ │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │              context_extractions (Docs/Emails/Chats)                │   │
│  │                                                                     │   │
│  │   "CEO email about API issues" ──links──→ Account: FinanceFlow      │   │
│  │   "QBR notes" ──links──→ Account + creates engagement_log entry     │   │
│  │   "Invoice dispute" ──links──→ Invoice + creates risk flag          │   │
│  │                                                                     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 2: SPINE → INTELLIGENCE LAYER (L2)                                                    │
│ (Think, Govern, HITL, Act, Adjust — the cognitive loop)                                    │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              ENTITY 360 (Aggregated View)                                   │
│  ┌─────────────────────────────────────────────────────────────────────────────────────┐   │
│  │  For Account: FinanceFlow Solutions                                                  │   │
│  │  ─────────────────────────────────────                                               │   │
│  │  • Spine: health=54, arr=$200K, renewal=30 days                                     │   │
│  │  • Context: CEO email (API issues), Missed QBR, 2 escalations                       │   │
│  │  • Sales: Pipeline=$150K expansion at risk                                          │   │
│  │  • Support: 5 open tickets, avg CSAT 3.2 (declining)                                │   │
│  │  • Finance: Invoice INV-003 overdue 45 days                                         │   │
│  │  • Legal: Contract up for renewal, no DPA signed                                    │   │
│  │  • Projects: Implementation delayed 2 weeks                                         │   │
│  └─────────────────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────┐
│      THINK      │ ──→ "Multiple risk signals detected: health decline, 
│                 │      payment delays, contract expiry, project delays"
│  Signal Fusion  │
│  + AI Analysis  │ ──→ Generates: action_proposal
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│     GOVERN      │ ──→ "Requires VP approval (risk_level=HIGH, arr>$100K)"
│                 │
│   Policy Check  │ ──→ calls /v1/check → returns: requires_approval=TRUE
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   HITL QUEUE    │ ──→ Creates: actions table entry
│                 │     status: pending_approval
│  Supabase + DO  │     title: "Executive Escalation: FinanceFlow Rescue"
└────────┬────────┘
         │
         │    User clicks "Approve" in UI
         ▼
┌─────────────────┐
│      ACT        │ ──→ Executes:
│                 │     1. Schedule exec call (Calendar API)
│  Execute Tools  │     2. Create high-priority tickets (Zendesk)
│                 │     3. Send prep deck (Email)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  REPEAT (Loop)  │ ──→ Re-ingest results to Spine:
│                 │     - Update account: last_escalation_date
│  Update Spine   │     - Create engagement_log: "Exec escalation initiated"
│                 │     - Update risk_register: mitigation_started
└────────┬────────┘
         │
         └────────────────────────────────────────────────────────┐
                                                                  │
         ┌────────────────────────────────────────────────────────┘
         ▼
┌─────────────────┐
│     ADJUST      │ ──→ If user DENIES proposal:
│                 │     - Log to decision_memory (why rejected)
│  Learn/Reject   │     - Update AI model (don't suggest similar)
│                 │     - Notify THINK (adjust future recommendations)
└─────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 3: INTELLIGENCE → WORKSPACE UI                                                        │
│ (Value in 60s — no empty dashboards)                                                       │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐
│  SignalStreamDO │ ──→ Real-time WebSocket to UI
│  Durable Object │     "New insight generated for FinanceFlow"
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                           WORKSPACE UI (Domain-Specific)                                    │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  CSM DASHBOARD                              SALES DASHBOARD                             │
│  ┌────────────┐ ┌────────────┐              ┌────────────┐ ┌────────────┐              │
│  │ Health     │ │ Renewals   │              │ Pipeline   │ │ Forecast   │              │
│  │ Score: 54  │ │ 30 days    │              │ $1.2M      │ │ 87% to Q   │              │
│  │ ▼ -12pts   │ │ 🔴 At Risk │              │ ▲ +$150K   │ │            │              │
│  └────────────┘ └────────────┘              └────────────┘ └────────────┘              │
│                                                                                         │
│  ┌─────────────────────────────────────┐    ┌─────────────────────────────────────┐    │
│  │ 🔴 FinanceFlow: Rescue Recommended  │    │ 💰 TechServe: Expansion $180K      │    │
│  │    CEO escalation needed            │    │    Stage: Negotiation               │    │
│  │    [Approve Action] [View Details]  │    │    [Update Stage] [View Timeline]   │    │
│  └─────────────────────────────────────┘    └─────────────────────────────────────┘    │
│                                                                                         │
│  FINANCE DASHBOARD                          EXECUTIVE DASHBOARD                         │
│  ┌────────────┐ ┌────────────┐              ┌────────────┐ ┌────────────┐              │
│  │ DSO: 42    │ │ Aging      │              │ ARR: $8.2M │ │ NRR: 112%  │              │
│  │ days       │ │ $450K 90+  │              │ ▲ 24% YoY  │ │ ▲ +5pts    │              │
│  │ ▼ Good     │ │ 🔴 Action  │              │            │ │            │              │
│  └────────────┘ └────────────┘              └────────────┘ └────────────┘              │
│                                                                                         │
│  ┌─────────────────────────────────────┐    ┌─────────────────────────────────────┐    │
│  │ 📊 Cash Flow Projection (90 days)   │    │ 🎯 Company Goals Progress           │    │
│  │    Runway: 14 months                │    │    Q1 Revenue: 87% ▓▓▓▓▓▓▓░        │    │
│  │    [View Details] [Export]          │    │    CSAT: 4.2/5 ▓▓▓▓▓▓▓▓░          │    │
│  └─────────────────────────────────────┘    └─────────────────────────────────────┘    │
│                                                                                         │
│  PERSONAL DASHBOARD                         PROJECT DASHBOARD                           │
│  ┌────────────┐ ┌────────────┐              ┌────────────┐ ┌────────────┐              │
│  │ Today's    │ │ Deep Work  │              │ Active     │ │ At Risk    │              │
│  │ Focus      │ │ 2.5 hrs    │              │ Projects: 5│ │ Milestones:│              │
│  │ ▓▓▓▓▓░░░   │ │ today      │              │            │ │ 2          │              │
│  └────────────┘ └────────────┘              └────────────┘ └────────────┘              │
│                                                                                         │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ THE COMPLETE LOOP (One Example Flow)                                                        │
└─────────────────────────────────────────────────────────────────────────────────────────────┘

User writes daily note:
"FinanceFlow CEO unhappy about API latency, considering competitor. 
Need to escalate. Also invoice is disputed."
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Context Extractor (Flow B/C)                                               │
│  • Extract entities: FinanceFlow (account), CEO (contact)                   │
│  • Extract intent: RISK, ESCALATION, PAYMENT_ISSUE                          │
│  • Extract topics: API latency, competitor threat, invoice dispute          │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Update Spine (Multiple Tables)                                             │
│                                                                             │
│  1. context_extractions ──→ new entry with linked entities                  │
│  2. csm_account_master ──→ health_score: 54 → 42, renewal_risk: HIGH       │
│  3. cs_platform_health ──→ API latency metric flagged                      │
│  4. cs_risk_register ──→ new risk: "Competitive threat"                    │
│  5. fin_invoices ──→ invoice status: DISPUTED                              │
│  6. domain_engagements ──→ "CEO call - concerns"                            │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Intelligence Layer                                                         │
│                                                                             │
│  THINK: "Multiple signals converging: health↓, payment delayed,             │
│          contract expiry 30 days, competitor threat"                        │
│                                                                             │
│  → Generates action_proposal:                                               │
│    "Executive Escalation + Emergency QBR + API Performance Review"          │
│                                                                             │
│  GOVERN: "Requires VP approval (HIGH risk, $200K ARR)"                      │
│                                                                             │
│  HITL: Adds to actions table → appears in UI queue                          │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  Spine UI (Real-time Update)                                                │
│                                                                             │
│  • FinanceFlow card turns RED                                               │
│  • "At Risk" badge appears                                                  │
│  • "2 critical issues" indicator                                            │
│  • Recommended action: "Executive Escalation"                               │
│  • One-click [Approve & Execute]                                            │
│                                                                             │
│  User clicks approve ──→ ACT executes ──→ Spine updated ──→ Loop continues │
└─────────────────────────────────────────────────────────────────────────────┘

╔═══════════════════════════════════════════════════════════════════════════════════════════════╗
║                           ADAPTIVE SPINE GROWTH MODEL                                         ║
╚═══════════════════════════════════════════════════════════════════════════════════════════════╝

Initial State (Onboarding Complete):
┌─────────────────────────────────────────┐
│  Basic Spine                            │
│  - accounts (minimal fields)            │
│  - contacts                             │
│  - goals (framework only)               │
└─────────────────────────────────────────┘

Week 2 (Salesforce Connected):
┌─────────────────────────────────────────┐
│  + Sales Depth                          │
│  - opportunities (full MEDDPICC)        │
│  - territories, forecasts, quotas       │
│  - Pipeline now visible in UI           │
└─────────────────────────────────────────┘

Week 4 (Zendesk Connected):
┌─────────────────────────────────────────┐
│  + Support Depth                        │
│  - tickets with SLA tracking            │
│  - CSAT scores                          │
│  - Support metrics appear               │
└─────────────────────────────────────────┘

Week 6 (QuickBooks Connected):
┌─────────────────────────────────────────┐
│  + Finance Depth                        │
│  - invoices with line items             │
│  - aging buckets, DSO                   │
│  - Cash flow visible                    │
└─────────────────────────────────────────┘

Week 8 (AI Chats Accumulated):
┌─────────────────────────────────────────┐
│  + Intelligence Context                 │
│  - extracted decisions                  │
│  - memory store                         │
│  - AI recommendations improve           │
└─────────────────────────────────────────┘

Result: Spine grows ADAPTIVELY with business needs

╔═══════════════════════════════════════════════════════════════════════════════════════════════╗
║                           KEY PRINCIPLES                                                      ║
╚═══════════════════════════════════════════════════════════════════════════════════════════════╝

1. SPINE FIRST
   Everything flows through the Spine. No domain is an island.

2. DEPTH MATTERS
   Shallow spine = shallow intelligence. Rich spine = rich insights.

3. CONTEXT IS KING
   Documents, emails, chats → extracted → linked to Spine entities.

4. CROSS-DOMAIN LINKS
   A deal links to a contract links to an invoice. Always.

5. GOALS DRIVE EVERYTHING
   Every record links to strategic goals. Progress is automatic.

6. ADAPTIVE GROWTH
   Spine depth increases as connectors are added. No wasted schema.

7. 60s VALUE
   User sees real data, not empty dashboards, within 60 seconds.

8. SPINE-ONLY WIRING
   All wiring is derived from the Spine. Spine Schema Based Loader field maps, Normalizer entity types,
   Intelligence queries, and Spine UI domain/module list reference only Spine schema
   (tables, columns, domains). No parallel configs — if it's not in the Spine, it's not wired.

╔═══════════════════════════════════════════════════════════════════════════════════════════════╗
║                           THE SPINE IS THE FOUNDATION                                         ║
╚═══════════════════════════════════════════════════════════════════════════════════════════════╝
```

