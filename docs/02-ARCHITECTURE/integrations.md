# Integrations Architecture

## Purpose

Integrations connect external systems to the Adaptive Spine.

IntegrateWise does not replace customer systems. IntegrateWise:
- Connects
- Observes
- Normalizes
- Governs
- Projects
- Learns

The source system remains the system of record. The Spine becomes the system of operational continuity.

## Integration Layers

### Layer 1 — Connectors

Responsible for authentication and data access via Nango credential wall.

Categories:
- CRM: Salesforce, HubSpot, Freshsales, Zoho CRM
- Customer Success: Gainsight, ChurnZero, Vitally, Planhat
- Support: Zendesk, Freshdesk, Intercom
- Collaboration: Slack, Teams, Discord
- Project Management: Jira, Linear, Asana, ClickUp
- Knowledge: Notion, Confluence, BookStack, Affine
- Finance: Stripe, Razorpay, Zoho Books, QuickBooks
- Engineering: GitHub, GitLab, Bitbucket
- Communication: Gmail, Outlook, Twilio, WhatsApp
- Storage: Google Drive, OneDrive, Dropbox, SharePoint

### Layer 2 — Normalization

Eight-stage cognitive pipeline transforms source-specific schemas into canonical entities.

```
Salesforce Account → Account
HubSpot Company   → Account
Freshworks Customer → Account
```

18 core traits. 7 canonical resource types. Object identity by nature, not label.

### Layer 3 — Entity360 Assembly

Builds complete operational context from:
- Structured Truth (D1 domain partitions)
- Context (cross_data + link_data)
- Memory (org_memory via Continuity)
- Intelligence Signals (signal_cache)
- Goals (decide_data)
- Relationships (entity_cache graph)

### Layer 4 — Governance

All actions pass through the governance gate. No connector writes directly.

```
Proposal → Approval → Handoff Package → Execution → Outcome
```

### Layer 5 — Memory

Approved outcomes become memory. Memory Types:
- Conversational (session context)
- Personal (user behavioral patterns)
- Organizational (governed institutional knowledge)

## Integration Lifecycle

```
Connect → Observe → Normalize → Assemble → Govern → Execute → Learn → Memory → Spine
```

The Repeat Loop: Observe → Understand → Think → Propose → Approve → Dispatch → Outcome → Memory → Spine → Adapt → Observe Again.

## Connector Doctrine

IntegrateWise is not a connector platform. Connectors are the entry point. The value is:

**Data → Context → Continuity → Governance → Intelligence.**

Connectors feed the Spine. The Spine powers the Twin. The Twin operates through governed workbenches.

## Technical Implementation

- Connector service: `services/connector/` (Nango integration, token refresh)
- Connector sync: `services/connector-sync/` (Delta pollers, queue consumer)
- Pipeline: `services/pipeline/` (8-stage normalizer → Spine writer)
- Entity360: `services/pipeline/src/spine/entity360-assembler.ts` (D1-only, no Supabase)
- MCP tools: `services/mcp-connector/` (18 governed tools)

All Cloudflare-native per DECISION 22. No Supabase in the connector path.
