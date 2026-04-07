# IntegrateWise Product Family

> Complete product family overview: Account Success, BizOps Suite, and Platform capabilities.

---

## Product Family Map

```
IntegrateWise Platform
├── Account Success (Wedge 1 — MuleSoft CS)
│   ├── CSM Hub
│   ├── Intelligence Center
│   └── Strategic View
├── BizOps Suite (Wedge 2 — Founder/Ops)
│   ├── Founder Cockpit
│   ├── CEO View
│   ├── COO View
│   └── CIO/CTO View
└── Platform
    ├── Entity 360 API
    ├── Twin Trigger Engine
    ├── Identity Resolution
    ├── Govern Module
    ├── Connector Framework
    └── Trust Layer
```

---

## Account Success — Wedge 1

Target: CS teams at B2B SaaS companies (50–5,000 accounts).

### CSM Hub

- **User:** Individual CSM
- **Job:** Manage 40–80 accounts without drowning in tabs
- **Key features:** Account cards, morning briefing, unified timeline, QBR prep, escalation flow
- **Value metric:** Hours saved per day on data gathering (target: 2.5+ hours)

### Intelligence Center

- **User:** CS Manager / Director
- **Job:** Understand portfolio health and direct team effort
- **Key features:** Health heatmap, trigger feed, segment analysis, CSM performance, renewal calendar
- **Value metric:** Churn prediction accuracy improvement (target: 2x)

### Strategic View

- **User:** VP CS / CRO
- **Job:** Forecast retention, report to board, intervene on critical accounts
- **Key features:** NRR forecast, revenue at risk, board export, executive escalations
- **Value metric:** NRR improvement (target: 3–5 points)

---

## BizOps Suite — Wedge 2

Target: Founders and operators at 10–200 person companies.

### Founder Cockpit

- **User:** Founder / CEO of early-stage company
- **Job:** Single dashboard for the entire business — no more 12-tab morning routine
- **Key features:** ARR tracker, burn/runway calculator, pipeline summary, team pulse, morning brief
- **Connectors used:** Stripe, Salesforce/HubSpot, QuickBooks, Slack, GitHub, Linear

### CEO View

- **User:** CEO of scaling company (50–200 people)
- **Job:** Revenue trajectory, key account health, board readiness
- **Key features:** Revenue waterfall, account health summary, hiring pipeline, cash position
- **Twin insight example:** "Top 3 accounts by ARR show declining engagement — schedule exec check-ins"

### COO View

- **User:** COO / Head of Operations
- **Job:** Operational efficiency across CS, support, onboarding
- **Key features:** Process cycle times, bottleneck detection, team utilization, SLA tracking
- **Twin insight example:** "Onboarding time increased 22% — bottleneck is technical setup stage"

### CIO/CTO View

- **User:** CIO / CTO / Head of Engineering
- **Job:** Integration health, data quality, system reliability
- **Key features:** Connector sync status, pipeline throughput, error rates, confidence distributions
- **Twin insight example:** "Salesforce connector has 12% field mapping failures — review normalizer"

---

## Platform Capabilities

### Entity 360 API

The single read surface for all entity data. Assembles profile, timeline, relationships, insights, and trust metadata from Spine into one API response. Progressive hydration ensures fast first paint.

| Aspect        | Detail                                   |
| ------------- | ---------------------------------------- |
| Endpoint      | `GET /api/entity-360/:entityId`          |
| Response time | < 200ms (p95)                            |
| Hydration     | Profile first, timeline + insights async |
| Caching       | Edge-cached at Cloudflare, 60s TTL       |

### Twin Trigger Engine

Reasoning layer that evaluates 14 trigger types against Entity 360 snapshots. Produces insights with severity, evidence, and recommended actions. Never writes to Spine — reads Entity 360, writes to insight store.

| Aspect        | Detail                                          |
| ------------- | ----------------------------------------------- |
| Trigger types | 14 built-in, custom triggers on Enterprise tier |
| Evaluation    | On entity change event (not polling)            |
| Latency       | < 500ms from entity write to insight            |
| Output        | Insight object with severity, evidence, action  |

### Identity Resolution

Cross-system entity matching combining deterministic rules, probabilistic scoring, and human-in-the-loop review. Produces a unified entity graph with confidence scores.

| Method                             | Match Rate     | Confidence      |
| ---------------------------------- | -------------- | --------------- |
| Deterministic (email, ID)          | 72% of matches | 0.95–1.0        |
| Probabilistic (name, firmographic) | 23% of matches | 0.6–0.94        |
| HITL (manual review)               | 5% of matches  | Set by reviewer |

### Govern Module

Approval workflows for destructive or high-impact actions. Gates entity merges, bulk deletes, schema changes, and connector disconnects behind configurable approval chains.

### Connector Framework

Standardized connector interface: OAuth setup, field mapping, sync scheduling, error handling, and DLQ. Each connector implements `fetch()`, `normalize()`, and `mapFields()`. New connectors can be built in < 1 day using the framework.

### Trust Layer

Every data point carries source attribution, sync timestamp, and confidence score. Conflict resolution is configurable per field. Full audit trail with before/after snapshots for every change.
