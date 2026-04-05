# Unified System: 50+ Connectors + Workspace-First Architecture

> All connectors classified into Flows A/B/C with Workspace updates as PRIMARY

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                         UNIFIED CONNECTOR SYSTEM                                │
│                     50+ Connectors | 15 Categories | 3 Flows                    │
└─────────────────────────────────────────────────────────────────────────────────┘

CONNECTOR CLASSIFICATION (at OAuth time):

┌─────────────────────────────────────────────────────────────────────────────────┐
│ FLOW A: STRUCTURED (35 connectors)                                              │
│ CRM: Salesforce, HubSpot, Pipedrive, Zoho, Freshsales, Close                    │
│ Support: Zendesk, Freshdesk, Front, HelpScout, Kustomer, Intercom, WhatsApp    │
│ Billing: Stripe, Chargebee, Paddle, QuickBooks, Xero, FreshBooks                │
│ Marketing: HubSpot Marketing, Mailchimp, Marketo, Braze, Segment, SendGrid...   │
│ Analytics: Google Analytics, Mixpanel, Amplitude, Heap, Tableau, Metabase       │
│ Project: Jira, Asana, Linear, Monday, ClickUp, Trello                           │
│ Engineering: GitHub, GitLab, Bitbucket                                          │
│ Commerce: Shopify, WooCommerce, BigCommerce                                     │
│ HR: BambooHR                                                                    │
├─────────────────────────────────────────────────────────────────────────────────┤
│ PATH: OAuth → Loader → Pipeline → Spine (direct) → Entity 360                   │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│ FLOW B: UNSTRUCTURED (13 connectors)                                            │
│ Communication: Gmail, Outlook, Slack, Teams, Discord, Zoom, Google Calendar     │
│ Productivity: Notion, Google Drive, Dropbox, OneDrive, Airtable, Calendly       │
├─────────────────────────────────────────────────────────────────────────────────┤
│ PATH: OAuth → Loader → Pipeline → Spine (refs) + Knowledge → Entity 360         │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│ FLOW C: AI/KNOWLEDGE (3 connectors)                                             │
│ AI: AI Chat, MCP, OpenAI                                                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│ PATH: OAuth → D1 Buffer → Triage → Knowledge UI (NEVER direct to Spine)         │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Workspace-First Data Flow

**PRIMARY PRINCIPLE**: The workspace is updated DURING and BETWEEN every stage.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                    DATA FLOW WITH WORKSPACE UPDATES (PRIMARY)                   │
└─────────────────────────────────────────────────────────────────────────────────┘

USER clicks "Connect Zendesk"
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 1: OAUTH                                                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  System: 1. Generate auth URL                                                   │
│          2. Show popup to user                                                  │
│          3. ↓↓↓ WORKSPACE UPDATE ↓↓↓                                            │
│             {                                                                   │
│               type: "connector.connecting",                                     │
│               provider: "zendesk",                                              │
│               ui: { toast: true, refresh: ["connectors-list"] }                 │
│               data: { message: "Connecting to Zendesk..." }                     │
│             }                                                                   │
│                                                                                 │
│  User sees: 🔄 "Connecting to Zendesk..." toast                                 │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼ (User completes OAuth in popup)
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 2: OAUTH CALLBACK + CLASSIFICATION                                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  System: 1. Exchange code → tokens                                              │
│          2. CLASSIFY: zendesk → category: "support", flow: "A"                 │
│          3. Store connector + flow classification                              │
│          4. ↓↓↓ WORKSPACE UPDATE ↓↓↓                                            │
│             {                                                                   │
│               type: "connector.connected",                                      │
│               provider: "zendesk",                                              │
│               flow: "A",                                                        │
│               ui: {                                                             │
│                 toast: true,                                                    │
│                 badge: true,                                                    │
│                 refresh: ["connectors-list", "workspace-status"]               │
│               },                                                                │
│               data: {                                                           │
│                 message: "Zendesk connected! Starting data import...",         │
│                 flowName: "Structured Data Flow"                                │
│               }                                                                 │
│             }                                                                   │
│                                                                                 │
│  User sees: ✅ "Zendesk connected! Starting data import..."                     │
│             (Connector list updates to show "Connected")                        │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 3: CREAMY SYNC (Flow A: Loader → Pipeline → Spine)                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  System: 1. Call Zendesk API (10 records)                                      │
│          2. For each record:                                                    │
│             a. Transform to Spine format                                        │
│             b. Run Pipeline (8 stages)                                          │
│             c. Write to Spine                                                   │
│             d. ↓↓↓ WORKSPACE UPDATE ↓↓↓                                         │
│                {                                                                │
│                  type: "entity.created",                                        │
│                  entityType: "ticket",                                          │
│                  entityId: "t_123",                                             │
│                  data: { subject: "API Issue", status: "open" },                │
│                  ui: { refresh: ["ticket-list", "dashboard"] }                  │
│                }                                                                │
│          3. Progress updates every N records:                                   │
│             {                                                                   │
│               type: "sync.progress",                                            │
│               progress: { current: 5, total: 10, percentage: 50 },              │
│               ui: { toast: true }                                               │
│             }                                                                   │
│                                                                                 │
│  User sees: 📥 "Imported 5 of 10 tickets from Zendesk" (toast)                  │
│             📥 "New ticket: API Issue" (appears in list)                        │
│             📥 "New ticket: Billing Question" (appears in list)                 │
│                                                                                 │
│  Dashboard updates in real-time with new data!                                  │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 4: ENTITY 360 FUSION                                                      │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  System: 1. Query Spine for account + related entities                          │
│          2. Query Knowledge for context (Flow B only)                           │
│          3. Build fused view                                                    │
│          4. Cache in D1                                                         │
│          5. ↓↓↓ WORKSPACE UPDATE ↓↓↓                                            │
│             {                                                                   │
│               type: "entity360.ready",                                          │
│               entityType: "account",                                            │
│               entityId: "acc_123",                                              │
│               data: { entityName: "Acme Corp" },                                │
│               ui: {                                                             │
│                 toast: true,                                                    │
│                 refresh: ["entity360-acc_123"]                                  │
│               }                                                                 │
│             }                                                                   │
│                                                                                 │
│  User sees: ✨ "Acme Corp 360 view is ready"                                     │
│             (Can now click account to see full view)                            │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 5: THINK (AI Analysis)                                                    │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  System: 1. Read Entity 360                                                     │
│          2. Analyze patterns                                                    │
│          3. Generate insights                                                   │
│          4. ↓↓↓ WORKSPACE UPDATE ↓↓↓                                            │
│             {                                                                   │
│               type: "insight.generated",                                        │
│               data: {                                                           │
│                 insightType: "churn_risk",                                      │
│                 severity: "high",                                               │
│                 message: "2 high-priority tickets open > 3 days"               │
│               },                                                                │
│               ui: {                                                             │
│                 toast: true,                                                    │
│                 badge: true,                                                    │
│                 refresh: ["insights-panel", "risk-register"]                    │
│               }                                                                 │
│             }                                                                   │
│                                                                                 │
│  User sees: ⚠️ "Churn risk detected: 2 high-priority tickets open > 3 days"     │
│             (Insight appears in dashboard)                                      │
│                                                                                 │
│          5. Propose action:                                                     │
│             {                                                                   │
│               type: "action.proposed",                                          │
│               data: {                                                           │
│                 actionId: "act_123",                                            │
│                 title: "Schedule health check call",                            │
│                 description: "Customer has 2 open critical tickets"             │
│               },                                                                │
│               ui: {                                                             │
│                 toast: true,                                                    │
│                 badge: true,                                                    │
│                 refresh: ["actions-queue", "notifications"]                     │
│               }                                                                 │
│             }                                                                   │
│                                                                                 │
│  User sees: 🔔 "Action proposed: Schedule health check call"                    │
│             [Approve] [Dismiss] buttons                                         │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
         │
         ▼ (User clicks Approve)
┌─────────────────────────────────────────────────────────────────────────────────┐
│ STAGE 6: GOVERN + ACT + WORKSPACE UPDATE                                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  System: 1. Validate approval token                                             │
│          2. Execute action (create ticket in Zendesk)                          │
│          3. Write action result                                                 │
│          4. Trigger re-sync (new ticket comes back via webhook)                │
│          5. ↓↓↓ WORKSPACE UPDATE ↓↓↓                                            │
│             {                                                                   │
│               type: "action.executed",                                          │
│               data: {                                                           │
│                 actionId: "act_123",                                            │
│                 externalId: "zendesk_ticket_5678",                              │
│                 status: "success"                                               │
│               },                                                                │
│               ui: { toast: true, refresh: ["actions-queue"] }                   │
│             }                                                                   │
│                                                                                 │
│  User sees: ✅ "Action executed: Ticket #5678 created in Zendesk"               │
│                                                                                 │
│  (New ticket appears in Zendesk UI AND in our workspace via webhook)           │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Connector Summary

### By Flow

| Flow | Count | Connectors |
|------|-------|-----------|
| **A - Structured** | 35 | All CRM, Support, Billing, Marketing, Analytics, Project, Engineering, Commerce |
| **B - Context** | 13 | Gmail, Outlook, Slack, Teams, Discord, Zoom, Calendar, Notion, Drive, Dropbox, OneDrive, Airtable, Calendly |
| **C - AI** | 3 | AI Chat, MCP, OpenAI |
| **TOTAL** | **51** | |

### By Category

| Category | Count | Flow |
|----------|-------|------|
| CRM | 6 | A |
| Support | 9 | A |
| Billing | 6 | A |
| Marketing | 8 | A |
| Analytics | 6 | A |
| Communication | 7 | B |
| Productivity | 7 | B |
| Project | 6 | A |
| Engineering | 3 | A |
| Commerce | 3 | A |
| AI | 3 | C |
| HR | 1 | A |

## Removed CS-Specific Wiring

### Deprecated (do not use):
- ❌ `success-schema.ts` - CS-specific entity types (success_plan, risk_register, etc.)
- ❌ `RoleLens` - "account_success" vs "tam" (now generic)
- ❌ `CSFactFamily` - CS-specific fact families
- ❌ `CSSectionId` - CS-specific UI sections

### Replacement:
- ✅ `unified-connector-registry.ts` - Generic connector definitions
- ✅ `adaptive-schema.ts` - Department-agnostic schema
- ✅ `workspace-updater.ts` - Real-time workspace updates

## Workspace State During Flow

```typescript
// As data flows, workspace state updates:

interface WorkspaceState {
  connectors: [
    { provider: "zendesk", status: "connecting", recordCount: 0 },
    // → OAuth callback
    { provider: "zendesk", status: "connected", recordCount: 0 },
    // → Creamy sync starts
    { provider: "zendesk", status: "syncing", recordCount: 5 },
    // → More records
    { provider: "zendesk", status: "syncing", recordCount: 10 },
    // → Complete
    { provider: "zendesk", status: "connected", recordCount: 10 },
  ],
  
  recentEntities: [
    // Created during sync
    { type: "ticket", name: "API Issue", action: "created", time: "10:30:05" },
    { type: "contact", name: "John Doe", action: "created", time: "10:30:06" },
    { type: "account", name: "Acme Corp", action: "created", time: "10:30:07" },
  ],
  
  insights: [
    // Generated by Think
    { type: "churn_risk", severity: "high", time: "10:35:00" },
  ],
  
  actions: [
    // Proposed by Think
    { id: "act_123", title: "Schedule health check", status: "pending" },
  ],
  
  readiness: {
    percentage: 25, // Based on connected connectors
    isReady: false,
    missing: ["crm", "billing"],
  },
}
```

## API for Workspace Updates

```typescript
// Server: Send update
await workspaceChannel.broadcast({
  type: "entity.created",
  tenantId: "t_123",
  entityType: "ticket",
  entityId: "t_456",
  data: { subject: "API Issue" },
  ui: {
    toast: false,      // Don't spam
    badge: true,       // Update badge
    refresh: ["ticket-list"],  // Refresh this view
  },
});

// Client: Subscribe
workspaceChannel.subscribe("ws_123", (update) => {
  if (update.ui.toast) {
    showToast(update.data.message);
  }
  if (update.ui.refresh.includes("ticket-list")) {
    refreshTicketList();
  }
  if (update.ui.highlight) {
    highlightEntity(update.entityId);
  }
});
```

## Testing the Real Flow

```bash
# 1. Package everything
./scripts/package-release.sh 2024.03.18

# 2. Deploy
pnpm deploy:all

# 3. Test OAuth + real-time updates
./scripts/test-real-oauth.sh zendesk test_tenant

# 4. Watch workspace updates in real-time
wrangler tail --format=pretty | grep "workspace.update"
```

## Migration Guide

### From old CS-specific code:

```typescript
// ❌ OLD (CS-specific)
import { CSCanonicalEntityType, CSFactFamily } from "./success-schema";

const entity: CSCanonicalEntityType = "success_plan";
const family: CSFactFamily = "renewals_expansion";

// ✅ NEW (Generic)
import { UNIFIED_CONNECTOR_REGISTRY, classifyConnector } from "./unified-connector-registry";

const connector = UNIFIED_CONNECTOR_REGISTRY["zendesk"];
const flow = classifyConnector("zendesk"); // "A"
const entityTypes = connector.entityTypes; // ["ticket", "contact", "account"]
```

## Summary

- ✅ **51 Connectors** classified into Flows A/B/C
- ✅ **15 Categories** (CRM, Support, Billing, Marketing, etc.)
- ✅ **Workspace updates** are PRIMARY (during every stage)
- ✅ **Real-time** user feedback as data flows
- ✅ **Generic** (not CS-specific)
- ✅ **Ready for testing** with real OAuth
