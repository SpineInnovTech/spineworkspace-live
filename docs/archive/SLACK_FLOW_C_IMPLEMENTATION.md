# Slack Flow C Implementation — Session Summaries → D1/Triage

**Purpose:** Implement Slack Flow C: Slack app → session summaries → D1/triage; emoji → PATCH triage/:id. Part of FULL_DATA_FLOW_SPEC §18.7.

**Status:** Framework documented. Priority: When prioritized (not blocking core flows).

---

## 1. Current Slack infrastructure

| Component           | Status         | Location                                       |
| ------------------- | -------------- | ---------------------------------------------- |
| **Slack connector** | ✅ Placeholder | packages/connectors/src/communication/slack.ts |
| **Slack OAuth**     | ✅ Ready       | services/tenants OAuth providers include Slack |
| **Webhook routing** | ✅ Gateway     | /webhooks/\* → WEBHOOK_INGRESS or CONNECTOR    |
| **MCP integration** | ✅ Implemented | MCP connector supports session capture         |

---

## 2. Slack Flow C architecture

```
Slack App (bot/events)
    ↓
POST /webhooks/slack/events (Gateway → WEBHOOK_INGRESS)
    ↓
Session summarization (extract conversations)
    ↓
POST /v1/triage/session (Knowledge service)
    ↓
D1 session storage + Supabase triage_results
    ↓
User sees in TriageView inbox → approve/discard
    ↓
Approved items → Memory Consolidator → Knowledge Bank
```

---

## 3. Implementation requirements

### 3.1 Slack App setup

- **Bot token:** Store per tenant in Supabase `connectors` table
- **Event subscriptions:** message.channels, message.groups, message.im
- **Scopes:** channels:read, chat:read, users:read
- **Webhook URL:** `https://gateway.integratewise.ai/webhooks/slack/events`

### 3.2 Webhook handler

- **Path:** POST `/webhooks/slack/events`
- **Routing:** Gateway → WEBHOOK_INGRESS or dedicated Slack handler
- **Verification:** Slack signature validation
- **Tenant resolution:** Map slack_workspace_id to tenant_id

### 3.3 Session extraction

- **Trigger:** Slack conversation thread completion (30min inactivity)
- **Content:** Thread messages → conversation summary
- **Enrichment:** Extract mentioned entities, decisions, action items
- **Format:** Summary + participants + thread_id for triage

### 3.4 Triage integration

- **Existing path:** Use POST `/v1/triage/session` (Knowledge service)
- **Metadata:** Include slack_workspace_id, channel_id, thread_ts
- **Classification:** AI triage bot classifies as question/decision/action_item/etc.

### 3.5 Interactivity (emoji reactions)

- **Trigger:** Emoji reactions on triage summary messages
- **Mapping:** ✅ = approve, ❌ = discard, ⏸️ = defer
- **API:** PATCH `/v1/triage/:id` with action

---

## 4. Implementation files

### 4.1 Slack webhook handler

```typescript
// services/webhook-ingress/src/handlers/slack.ts or
// services/connector/src/handlers/slack-events.ts

export async function handleSlackEvent(payload: any, env: Env) {
  // 1. Verify signature
  // 2. Extract conversation threads
  // 3. Summarize completed conversations
  // 4. Call Knowledge triage/session
  // 5. Handle emoji reactions → triage updates
}
```

### 4.2 Tenant ↔ Slack mapping

```sql
-- Add to tenant_spine_config or new table
ALTER TABLE tenant_spine_config ADD COLUMN slack_workspace_id TEXT;
ALTER TABLE tenant_spine_config ADD COLUMN slack_bot_token_encrypted TEXT;
```

### 4.3 Slack connector updates

```typescript
// packages/connectors/src/communication/slack.ts
export class SlackConnector {
  // Add session extraction methods
  // Add bot token management
  // Add webhook signature verification
}
```

---

## 5. Testing plan

### 5.1 Setup

1. Create Slack app in test workspace
2. Set webhook URL to staging Gateway
3. Install app in test Slack workspace
4. Map workspace to test tenant

### 5.2 Flow testing

1. **Conversation flow:** Start thread in Slack → verify summary → check TriageView
2. **Emoji flow:** React with ✅ to triage item → verify status update
3. **Approval flow:** Approve item → verify in Memory Consolidator
4. **Audit flow:** Check audit_log for all Slack-sourced events

---

## 6. Production readiness

### 6.1 Security

- [ ] Slack request signature verification
- [ ] Bot token encryption at rest
- [ ] Rate limiting on webhook endpoints

### 6.2 Scalability

- [ ] Handle high-volume Slack workspaces
- [ ] Queue-based processing for large conversations
- [ ] Deduplication for repeated events

### 6.3 Error handling

- [ ] Graceful degradation if Slack API down
- [ ] Retry logic for failed summarizations
- [ ] Dead letter queue for problematic messages

---

## 7. Configuration

### 7.1 Environment variables

```bash
SLACK_APP_ID=A1234567890
SLACK_CLIENT_ID=1234567890.1234567890
SLACK_CLIENT_SECRET=<secret>
SLACK_SIGNING_SECRET=<secret>
```

### 7.2 Gateway routing

```typescript
// Add to services/gateway/src/index.ts ROUTES
['/webhooks/slack', 'WEBHOOK_INGRESS'],
```

---

## 8. Success criteria

**Phase 1 (MVP):**

- Slack conversations → triage summaries → TriageView inbox
- Emoji reactions → triage status updates
- Basic tenant mapping working

**Phase 2 (Enhanced):**

- Entity extraction from Slack mentions
- Smart conversation boundaries (project threads vs casual chat)
- Integration with existing Knowledge Bank and Memory Consolidator

---

**Status:** Documented for implementation when Slack Flow C is prioritized. Core Flow A/B and cognitive loop take precedence.
