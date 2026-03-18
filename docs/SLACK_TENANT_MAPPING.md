# Slack ↔ Tenant Mapping — Implementation Plan

**Purpose:** Document how to store and resolve slack_workspace_id → tenant_id mapping for Slack Workflow Builder and Flow C integration.

**Status:** Documented for when Slack features are prioritized.

---

## 1. Mapping storage options

### Option A: Extend tenant_spine_config (recommended)

```sql
-- Add Slack workspace mapping to existing tenant config
ALTER TABLE tenant_spine_config ADD COLUMN slack_workspace_id TEXT;
ALTER TABLE tenant_spine_config ADD COLUMN slack_bot_token_encrypted TEXT;
ALTER TABLE tenant_spine_config ADD COLUMN slack_settings JSONB DEFAULT '{}'::jsonb;

-- Index for fast workspace → tenant lookup
CREATE INDEX IF NOT EXISTS idx_tenant_spine_config_slack_workspace
  ON tenant_spine_config(slack_workspace_id)
  WHERE slack_workspace_id IS NOT NULL;
```

### Option B: Dedicated slack_tenant_mapping table

```sql
CREATE TABLE IF NOT EXISTS slack_tenant_mapping (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  slack_workspace_id TEXT NOT NULL UNIQUE,
  slack_workspace_domain TEXT,
  bot_token_encrypted TEXT,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_slack_tenant_mapping_workspace ON slack_tenant_mapping(slack_workspace_id);
CREATE INDEX idx_slack_tenant_mapping_tenant ON slack_tenant_mapping(tenant_id);
```

**Recommendation:** Option A (extend tenant_spine_config) for simplicity.

---

## 2. OAuth integration

### 2.1 Slack app installation flow

1. **User connects Slack** in IntegrateWise UI (Integrations Hub)
2. **OAuth redirect** to Slack with workspace-level scope
3. **Callback handler** stores bot token + workspace_id in tenant config
4. **Verification** test API call to confirm bot can read workspace

### 2.2 Required scopes

```
channels:read      — Read channel information
chat:read          — Read messages for session extraction
users:read         — Resolve user info for attribution
chat:write         — Send summaries/notifications (optional)
reactions:read     — Read emoji reactions for triage decisions
```

### 2.3 Bot token storage

```typescript
// Store encrypted in tenant_spine_config
const encrypted = await encryptBotToken(botToken, env.ENCRYPTION_KEY);
await updateTenantConfig(tenantId, {
  slack_workspace_id: workspaceId,
  slack_bot_token_encrypted: encrypted,
  slack_settings: {
    connected_at: new Date().toISOString(),
    scopes: ["channels:read", "chat:read", "users:read"],
    workspace_name: workspaceName,
  },
});
```

---

## 3. Webhook endpoint implementation

### 3.1 Workflow Builder endpoint

```typescript
// POST /webhooks/slack-workflow
export async function handleSlackWorkflow(payload: SlackWorkflowPayload) {
  // 1. Resolve tenant from slack_workspace_id
  // 2. Route to appropriate IntegrateWise API based on workflow step
  // 3. Return structured response for Slack Workflow Builder
}
```

### 3.2 Interactivity endpoint

```typescript
// POST /webhooks/slack/interactivity
export async function handleSlackInteractivity(payload: SlackInteractivityPayload) {
  // 1. Resolve tenant from slack_workspace_id
  // 2. Handle button clicks, emoji reactions
  // 3. Call PATCH /v1/triage/:id or /api/v1/cognitive/hitl/queue
  // 4. Return ephemeral response to user
}
```

---

## 4. Workflow Builder step definitions

### 4.1 Create approval request

```json
{
  "name": "Create IntegrateWise Approval",
  "type": "function",
  "inputs": [
    { "name": "title", "type": "text", "label": "Request Title" },
    { "name": "description", "type": "text", "label": "Description" },
    {
      "name": "urgency",
      "type": "select",
      "label": "Priority",
      "options": ["low", "medium", "high", "urgent"]
    }
  ],
  "outputs": [
    { "name": "status", "type": "text", "label": "Status" },
    { "name": "action_id", "type": "text", "label": "Action ID" }
  ]
}
```

### 4.2 Trigger data sync

```json
{
  "name": "Sync IntegrateWise Data",
  "type": "function",
  "inputs": [
    {
      "name": "connector",
      "type": "select",
      "label": "Data Source",
      "options": ["salesforce", "hubspot", "zendesk"]
    },
    {
      "name": "entity_type",
      "type": "select",
      "label": "Data Type",
      "options": ["account", "contact", "ticket"]
    }
  ],
  "outputs": [
    { "name": "status", "type": "text", "label": "Sync Status" },
    { "name": "records_processed", "type": "text", "label": "Records Synced" }
  ]
}
```

---

## 5. Implementation priorities

| Priority | Feature                    | Implementation effort                                     |
| -------- | -------------------------- | --------------------------------------------------------- |
| **P1**   | Tenant ↔ workspace mapping | Add slack_workspace_id to tenant_spine_config             |
| **P1**   | Workflow Builder endpoints | Basic webhook handlers for create_approval + trigger_sync |
| **P2**   | Emoji reaction handling    | Interactivity webhook for triage decisions                |
| **P3**   | Session extraction         | Conversation summarization → triage workflow              |
| **P3**   | Outbound notifications     | Post triage summaries/alerts to Slack channels            |

---

## 6. Testing & validation

### 6.1 Test Slack workspace setup

1. Create test Slack workspace
2. Install IntegrateWise bot with required scopes
3. Create test Workflow Builder workflows
4. Verify webhook signature validation

### 6.2 Integration testing

1. **Workflow → approval:** Slack workflow creates approval → shows in GovernanceView
2. **Reaction → triage:** Emoji on triage summary → updates triage status
3. **Audit trail:** All Slack-initiated actions logged correctly

---

**Status:** Implementation framework ready. Requires Slack app setup and webhook endpoint development when prioritized.
