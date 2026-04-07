# Feature Deck — MuleSoft Account Success

> Feature-by-feature breakdown of every capability in the Account Success product.

---

## 1. CSM Hub Features

The daily operating surface for Customer Success Managers.

| Feature          | Description                                                       | Data Sources                |
| ---------------- | ----------------------------------------------------------------- | --------------------------- |
| Account Cards    | Health score, ARR, renewal date, last touch, open tickets         | Salesforce, Zendesk, Stripe |
| Morning Briefing | Auto-generated daily summary of accounts needing attention        | Twin Trigger Engine         |
| Unified Timeline | Chronological stream of all account activity across systems       | All connected sources       |
| Quick Notes      | Log call notes, tag stakeholders, attach to account record        | Internal + Salesforce sync  |
| QBR Prep         | One-click assembly of account story, metrics, and talking points  | Entity 360 API              |
| Escalation Flow  | Structured escalation with evidence, severity, and routing        | Internal workflow engine    |
| Task Queue       | Prioritized action items generated from triggers and manual input | Twin + manual               |
| Contact Map      | Visual org chart of known stakeholders with role and engagement   | Salesforce, LinkedIn, Gong  |

---

## 2. Intelligence Center Features

Portfolio-level analytics for CS Managers and Directors.

| Feature            | Description                                                 | Update Frequency |
| ------------------ | ----------------------------------------------------------- | ---------------- |
| Health Heatmap     | Grid of all accounts colored by health, sized by ARR        | Real-time        |
| Trigger Feed       | Live stream of fired triggers across the portfolio          | Real-time        |
| Segment Comparison | Health trends by segment (Enterprise / Mid-Market / SMB)    | Daily            |
| Cohort Analysis    | Compare onboarding cohorts by time-to-value and retention   | Weekly           |
| CSM Performance    | Response time to triggers, save rate, expansion influence   | Daily            |
| Risk Pipeline      | Accounts progressing through risk stages with dollar values | Real-time        |
| Renewal Calendar   | Visual calendar of upcoming renewals with health overlay    | Daily            |
| Custom Reports     | Drag-and-drop report builder with Entity 360 fields         | On demand        |

---

## 3. Strategic View Features

Executive dashboard for VP CS, CRO, and board reporting.

| Feature               | Description                                        | Audience   |
| --------------------- | -------------------------------------------------- | ---------- |
| NRR Forecast          | Predicted net revenue retention for 1/2/4 quarters | VP CS, CRO |
| Revenue at Risk       | Dollar-weighted accounts with active risk triggers | CRO, CFO   |
| GRR Trend             | Gross retention trend with segment breakdown       | Board      |
| Health Distribution   | % of ARR in Green / Yellow / Red health bands      | VP CS      |
| Executive Escalations | Accounts flagged for VP-level intervention         | VP CS      |
| Board Export          | One-click PDF/PPT export of key metrics            | Board prep |

---

## 4. Entity 360

The assembled read surface for every entity in the system.

- **Single API endpoint:** `GET /api/entity-360/:entityId`
- **Response structure:**

```json
{
  "entity": {
    "id": "ent_abc123",
    "type": "account",
    "name": "Acme Corporation",
    "healthScore": 62,
    "confidence": 0.89
  },
  "profile": { "industry": "Technology", "employees": 450, "arr": 125000 },
  "timeline": [{ "event": "support_ticket", "source": "zendesk", "ts": "..." }],
  "relationships": [{ "type": "contact", "entityId": "ent_def456" }],
  "insights": [{ "trigger": "usage_decline", "severity": "high", "evidence": "..." }],
  "trust": { "sources": ["salesforce", "zendesk", "amplitude"], "lastSync": "..." }
}
```

- **Progressive hydration:** profile loads first (< 100ms), timeline and insights load async.
- **Source attribution:** every field traces back to its origin system and sync timestamp.

---

## 5. Twin Trigger Engine

Reasoning layer that evaluates conditions against Entity 360 snapshots.

| Trigger Type             | Condition                                   | Severity | Example Output                                         |
| ------------------------ | ------------------------------------------- | -------- | ------------------------------------------------------ |
| Usage Decline            | Usage drops > 30% over 30 days              | High     | "Acme usage down 42% — last active user count: 12 → 7" |
| Support Spike            | 3+ P1 tickets in 7 days                     | High     | "Beta Corp filed 4 P1 tickets this week"               |
| Champion Left            | Key contact no longer at company            | Critical | "VP of Ops departed Gamma Inc per LinkedIn"            |
| Renewal Risk             | Renewal < 60 days + health < 50             | Critical | "Delta Corp renews in 38 days, health score 41"        |
| Expansion Signal         | Seat utilization > 85%                      | Medium   | "Epsilon hit 92% seat utilization"                     |
| Onboarding Stall         | No value milestone in 30 days post-close    | High     | "Zeta Corp closed 35 days ago, no first integration"   |
| Billing Anomaly          | Payment failed or downgrade requested       | High     | "Eta Corp payment failed 2x this month"                |
| Engagement Drop          | No login by any user in 14 days             | Medium   | "Theta Corp — zero logins in 18 days"                  |
| NPS Detractor            | NPS response ≤ 6                            | Medium   | "Iota Corp submitted NPS score of 4"                   |
| Executive Sponsor Change | New C-level contact added                   | Low      | "New CTO added to Kappa Corp"                          |
| Multi-Thread Risk        | Only 1 active contact at account            | Medium   | "Lambda Corp has single-threaded relationship"         |
| Contract Mismatch        | Usage pattern doesn't match tier            | Low      | "Mu Corp on Enterprise but using Starter features"     |
| Competitive Signal       | Competitor mentioned in support/calls       | High     | "Competitor X mentioned in Nu Corp Gong call"          |
| Positive Momentum        | Health improving + usage up + engagement up | Low      | "Omicron Corp trending positive across all signals"    |

---

## 6. Identity Resolution

Cross-system entity matching and deduplication.

- **Deterministic rules:** email match, domain match, external ID match (Salesforce ID ↔ Zendesk org ID).
- **Probabilistic scoring:** name similarity (Jaro-Winkler), firmographic overlap, behavioral patterns.
- **HITL review queue:** ambiguous matches (confidence 0.5–0.8) surface for human decision.
- **Duplicate Resolution UI:** side-by-side field comparison, one-click merge, full undo capability.
- **Match confidence:** every resolved identity carries a confidence score (0–1) visible in Entity 360.

---

## 7. Trust Layer

Data quality and governance across the platform.

| Component           | Function                                                             |
| ------------------- | -------------------------------------------------------------------- |
| Source Attribution  | Every field tagged with origin system and sync timestamp             |
| Confidence Scoring  | 0–1 score per field based on source reliability and recency          |
| Conflict Resolution | Configurable: latest-wins, highest-confidence-wins, or manual        |
| Audit Trail         | Full history of every data change with before/after values           |
| Govern Module       | Approval workflows for destructive actions (merge, delete, override) |

---

## 8. Connector Ecosystem

51 connectors across 7 categories, each with OAuth setup and field mapping.

| Category      | Connectors                                                                             | Sync Frequency |
| ------------- | -------------------------------------------------------------------------------------- | -------------- |
| CRM           | Salesforce, HubSpot, Pipedrive, Dynamics 365, Close, Copper, Freshsales, Zoho          | 15 min         |
| Support       | Zendesk, Intercom, Freshdesk, ServiceNow, Help Scout, Front, Kustomer                  | 5 min          |
| Billing       | Stripe, Chargebee, Recurly, Zuora, Paddle, FastSpring                                  | 15 min         |
| Product       | Amplitude, Mixpanel, Pendo, Heap, PostHog, Segment, LaunchDarkly, Fullstory, LogRocket | 30 min         |
| Communication | Slack, Teams, Gmail, Gong, Chorus, Outreach, SalesLoft, Calendly                       | 15 min         |
| Dev/Ops       | Jira, GitHub, PagerDuty, Datadog, Linear, Shortcut, Notion                             | 30 min         |
| Custom        | Webhook, CSV Upload, REST API, GraphQL, SFTP, Database Direct                          | On demand      |
