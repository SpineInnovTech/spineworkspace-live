# Real User Flow: End-to-End Testing Guide

> Complete journey from first connection to verified data in Entity 360

## Phase 1: Pre-Flight (Before User Starts)

### 1.1 Deploy Services

```bash
# 1. Build all packages
pnpm install
pnpm build

# 2. Deploy to Cloudflare (Production)
pnpm --filter @integratewise/tenants deploy
pnpm --filter @integratewise/gateway deploy
pnpm --filter @integratewise/loader deploy
pnpm --filter @integratewise/normalizer deploy
pnpm --filter @integratewise/workflow deploy
pnpm --filter @integratewise/intelligence deploy

# 3. Apply database migrations
pnpm db:migrate
```

### 1.2 Configure OAuth Apps (One-time Setup)

For each connector you want to test:

| Connector | Where to Create OAuth App | Redirect URI |
|-----------|---------------------------|--------------|
| **Zendesk** | Admin → API → OAuth Apps | `https://integratewise.ai/oauth/callback/zendesk` |
| **Salesforce** | Setup → App Manager → New Connected App | `https://integratewise.ai/oauth/callback/salesforce` |
| **HubSpot** | Settings → Integrations → OAuth | `https://integratewise.ai/oauth/callback/hubspot` |
| **Gmail** | Google Cloud Console → APIs & Services → Credentials | `https://integratewise.ai/oauth/callback/gmail` |
| **Slack** | api.slack.com/apps → OAuth & Permissions | `https://integratewise.ai/oauth/callback/slack` |

### 1.3 Add Secrets to Cloudflare

```bash
# Using wrangler
wrangler secret put ZENDESK_CLIENT_ID
wrangler secret put ZENDESK_CLIENT_SECRET
wrangler secret put SALESFORCE_CLIENT_ID
wrangler secret put SALESFORCE_CLIENT_SECRET
# ... etc for each connector
```

---

## Phase 2: User Journey (The Real Flow)

### Step 1: User Onboards & Selects Department

```
┌─────────────────────────────────────────────────────────────────┐
│  USER ACTION: Sign up and complete onboarding                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. User signs up at https://app.integratewise.ai              │
│                                                                  │
│  2. Onboarding asks:                                            │
│     "What best describes your role?"                           │
│     ☐ Customer Success Manager                                  │
│     ☐ Technical Account Manager                                 │
│     ☐ Sales Operations                                          │
│     ☐ Support Manager                                           │
│                                                                  │
│  3. User selects: ☑ Customer Success Manager                    │
│                                                                  │
│  4. System sets:                                                │
│     tenant_spine_config.domains = ["CUSTOMER_SUCCESS"]          │
│     tenant_spine_config.industry = "SaaS" (from input)          │
│                                                                  │
│  5. System derives:                                             │
│     allowedEntityTypes = [                                       │
│       "account", "contact", "ticket",                           │
│       "engagement", "success_plan", "risk"                      │
│     ]                                                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Verify in Database:**
```sql
SELECT tenant_id, domains, industry, allowed_entity_types 
FROM tenant_spine_config 
WHERE tenant_id = 't_xxx';
```

---

### Step 2: User Selects Connectors

```
┌─────────────────────────────────────────────────────────────────┐
│  USER ACTION: "Connect Your Tools"                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Based on your role (Customer Success), we recommend:           │
│                                                                  │
│  CRM & Sales:                                                    │
│  ☐ Salesforce    [Connect]  ☐ HubSpot    [Connect]              │
│                                                                  │
│  Support:                                                        │
│  ☑ Zendesk       [Connect]  ☐ Intercom   [Connect]              │
│  ☐ Freshdesk     [Connect]                                      │
│                                                                  │
│  Communication:                                                  │
│  ☐ Gmail         [Connect]  ☐ Slack      [Connect]              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**User clicks [Connect] on Zendesk**

---

### Step 3: OAuth Flow (Real-time)

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│   User   │────▶│  Your App │────▶│  Gateway │────▶│  Zendesk │
│  (Browser)│     │   (UI)    │     │   (API)  │     │   OAuth  │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     │ Click Connect  │                │                │
     │───────────────▶│                │                │
     │                │ GET /v1/connectors/zendesk/authorize
     │                │───────────────▶│                │
     │                │                │ Generate state │
     │                │                │ Store in KV    │
     │                │                │                │
     │                │◄───────────────│ Return auth URL│
     │                │                │                │
     │ Redirect to    │                │                │
     │ Zendesk OAuth  │                │                │
     │◄───────────────│                │                │
     │                │                │                │
     │ User logs in   │                │                │
     │ Authorizes app │                │                │
     │─────────────────────────────────────────────────▶│
     │                │                │                │
     │ Redirect back  │                │                │
     │ with code      │                │                │
     │◄─────────────────────────────────────────────────│
     │                │                │                │
     │ Call callback  │                │                │
     │────────────────▶│                │                │
     │                │ GET /v1/connectors/zendesk/callback?code=xxx
     │                │───────────────▶│                │
     │                │                │ Exchange code  │
     │                │                │ for tokens     │
     │                │                │────────────────▶│
     │                │                │                │
     │                │                │ Store tokens   │
     │                │                │ Update schema  │
     │                │                │ Trigger sync   │
     │                │                │                │
     │                │◄───────────────│ Return success │
     │                │                │                │
     │ Show success   │                │                │
     │ Start sync...  │                │                │
     │◄───────────────│                │                │
     │                │                │                │
```

**Verify OAuth Success:**
```bash
# Check connector status
curl https://gateway.integratewise.ai/v1/connectors/zendesk/status \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "x-tenant-id: t_xxx"

# Expected:
{
  "provider": "zendesk",
  "status": "connected",
  "connected_at": "2024-03-18T10:30:00Z",
  "last_sync_at": null,
  "sync_status": "starting"
}
```

---

### Step 4: Creamy Sync (Immediate)

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Tenants │────▶│ Connector│────▶│  Loader  │────▶│ Pipeline │────▶│   Spine  │
│ Service  │     │   Sync   │     │  Service │     │(8 stages)│     │  (Truth) │
└──────────┘     └──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │                │
     │ triggerInitial │                │                │                │
     │ ConnectorHydration              │                │                │
     │────────────────▶│                │                │                │
     │                │ POST /api/sync │                │                │
     │                │ phase: "creamy"│                │                │
     │                │────────────────▶│                │                │
     │                │                │ Call Zendesk   │                │
     │                │                │ API (10 recs)  │                │
     │                │                │                │                │
     │                │                │ Normalize      │                │
     │                │                │ to Spine shape │                │
     │                │                │────────────────▶│                │
     │                │                │                │ Filter (schema)│
     │                │                │                │ Prune fields   │
     │                │                │                │ Sectorize      │
     │                │                │                │────────────────▶│
     │                │                │                │                │ Write
     │                │                │                │                │ account
     │                │                │                │                │ contact
     │                │                │                │                │ ticket
```

**Verify Creamy Sync:**
```bash
# Check sync status (should show ~10 records)
curl https://gateway.integratewise.ai/api/sync/t_xxx/status \
  -H "Authorization: Bearer $JWT_TOKEN"

# Expected:
{
  "provider": "zendesk",
  "phase": "creamy",
  "status": "completed",
  "records_synced": 10,
  "entities": {
    "ticket": 5,
    "contact": 3,
    "account": 2
  },
  "duration_ms": 2500,
  "completed_at": "2024-03-18T10:30:05Z"
}
```

**Verify in Database:**
```sql
-- Check Spine
SELECT entity_type, COUNT(*) 
FROM spine_entities 
WHERE tenant_id = 't_xxx' AND source = 'zendesk'
GROUP BY entity_type;

-- Expected:
-- entity_type | count
-- ticket      | 5
-- contact     | 3
-- account     | 2
```

---

### Step 5: User Sees Initial Workspace

```
┌─────────────────────────────────────────────────────────────────┐
│  IntegrateWise Workspace - Customer Success Dashboard            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  TODAY'S PRIORITIES                                         ││
│  │  • 3 tickets need attention (from Zendesk)                 ││
│  │  • 1 renewal coming up in 30 days                          ││
│  │  • 2 accounts with health score < 70                       ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  ACCOUNTS (2 synced from Zendesk)                          ││
│  │  • Acme Corp        [3 tickets]  [Health: 85]             ││
│  │  • TechStart Inc    [2 tickets]  [Health: 62] ⚠️          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  CONNECT MORE TOOLS                                         ││
│  │  ☑ Zendesk (connected)                                     ││
│  │  ☐ Salesforce (recommended)    [Connect]                  ││
│  │  ☐ Gmail (recommended)         [Connect]                  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

### Step 6: User Clicks on Account → Entity 360

```
┌─────────────────────────────────────────────────────────────────┐
│  Account 360: Acme Corp                                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  OVERVIEW (from Zendesk)                                    ││
│  │  • Industry: SaaS                                          ││
│  │  • ARR: $50,000                                            ││
│  │  • Health Score: 85 (Good)                                 ││
│  │  • Renewal Date: 2024-12-01 (257 days)                     ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  TICKETS (3 from Zendesk)                                   ││
│  │  • #1234: API integration issue    [Open] [High]           ││
│  │  • #1235: User onboarding help     [Open] [Medium]         ││
│  │  • #1230: Billing question         [Closed] [Low]          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  CONTACTS (2 from Zendesk)                                  ││
│  │  • John Doe (john@acme.com) - Admin                        ││
│  │  • Jane Smith (jane@acme.com) - User                       ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │  AI INSIGHTS (Think Service)                                ││
│  │  ⚠️ Risk Detected: 2 high-priority tickets open > 3 days    ││
│  │     Suggested Action: Schedule health check call            ││
│  │     [Approve] [Dismiss]                                     ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Verify Entity 360 API:**
```bash
curl https://gateway.integratewise.ai/v1/views/account-360 \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "x-tenant-id: t_xxx" \
  -d '{"account_id": "acc_123"}'

# Should return fused data from Spine + Knowledge
```

---

### Step 7: User Approves AI Action

```
┌─────────────────────────────────────────────────────────────────┐
│  GOVERNANCE: Approve Action                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Proposed Action: Schedule health check call with Acme Corp     │
│  Reason: 2 high-priority tickets open > 3 days                  │
│  Risk Score: 72/100 (Medium)                                    │
│  Evidence:                                                      │
│    • Ticket #1234: API integration issue (3 days open)         │
│    • Ticket #1235: Onboarding help (5 days open)               │
│                                                                  │
│  [✓ Approve and Execute]  [✗ Deny]  [⏸ Defer]                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**User clicks [Approve]**

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│   HITL   │────▶│  Govern  │────▶│   Act    │────▶│ Zendesk  │
│  (User)  │     │  (Check) │     │ (Execute)│     │   API    │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │
     │ Approve        │                │                │
     │───────────────▶│                │                │
     │                │ Validate token │                │
     │                │ Check policy   │                │
     │                │───────────────▶│                │
     │                │                │ Create ticket  │
     │                │                │ in Zendesk     │
     │                │                │────────────────▶│
     │                │                │                │
     │                │                │◄───────────────│
     │                │                │ Ticket created │
     │                │                │ #5678          │
     │                │◄───────────────│                │
     │                │                │                │
     │◄───────────────│ Return success │                │
     │                │                │                │
     │ Show success   │                │                │
     │ Ticket created │                │                │
```

**Verify Action:**
```bash
# Check action record
curl https://gateway.integratewise.ai/v1/actions \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "x-tenant-id: t_xxx"

# Expected:
{
  "id": "act_123",
  "type": "create_ticket",
  "status": "completed",
  "provider": "zendesk",
  "external_id": "5678",
  "approved_by": "u_xxx",
  "approved_at": "2024-03-18T10:35:00Z",
  "executed_at": "2024-03-18T10:35:02Z"
}
```

---

## Phase 3: Full Sync (3 Days Later)

```
┌─────────────────────────────────────────────────────────────────┐
│  AUTOMATED: Delayed Full Sync (Cron Job)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Cron: Every 6 hours                                             │
│  Logic: If creamy completed > 3 days ago AND not full synced    │
│                                                                  │
│  Action:                                                         │
│  POST /api/sync/t_xxx                                            │
│  {                                                               │
│    "provider": "zendesk",                                        │
│    "phase": "full"                                               │
│  }                                                               │
│                                                                  │
│  Result: Sync ALL records (not just 10)                         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Verify Full Sync:**
```sql
-- Check record count grew
SELECT entity_type, COUNT(*) 
FROM spine_entities 
WHERE tenant_id = 't_xxx' AND source = 'zendesk'
GROUP BY entity_type;

-- Should show many more records than creamy
-- entity_type | count
-- ticket      | 156
-- contact     | 43
-- account     | 12
```

---

## Phase 4: Delta Sync (Ongoing)

```
┌─────────────────────────────────────────────────────────────────┐
│  AUTOMATED: Delta Sync (Every 6 hours)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Logic:                                                          │
│  since = last_sync_timestamp                                    │
│                                                                  │
│  Action:                                                         │
│  GET https://zendesk.com/api/v2/tickets.json?updated_since=xxx  │
│                                                                  │
│  Result: Only changed records since last sync                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Verification Checklist

### OAuth Connection
- [ ] User clicks "Connect" → sees OAuth popup
- [ ] User authorizes → redirected back to app
- [ ] App shows "Connected" status
- [ ] Database shows connector with `status: "connected"`

### Creamy Sync (First 10 records)
- [ ] Sync starts automatically after OAuth
- [ ] Completes within 5 seconds
- [ ] Shows ~10 records synced
- [ ] Database has records with `source: "zendesk"`
- [ ] Records appear in Workspace immediately

### Entity 360
- [ ] Click account → shows 360 view
- [ ] Shows tickets from Zendesk
- [ ] Shows contacts from Zendesk
- [ ] Shows AI insights from Think

### Action Execution
- [ ] AI proposes action
- [ ] User approves in HITL
- [ ] Act executes successfully
- [ ] External system (Zendesk) shows created ticket
- [ ] Action logged with correlation ID

### Full Sync (3 days later)
- [ ] Cron triggers automatically
- [ ] All records synced (not just 10)
- [ ] No duplicates (idempotency works)
- [ ] Incremental sync continues every 6 hours

### Error Handling
- [ ] Disconnect Zendesk → shows "Reconnect" button
- [ ] Invalid OAuth → clear error message
- [ ] Sync fails → retry with backoff → DLQ if persistent
- [ ] Webhook verification fails → 401 response

---

## Debug Commands

```bash
# 1. Check connector status
curl https://gateway.integratewise.ai/v1/connectors/zendesk/status \
  -H "Authorization: Bearer $JWT" \
  -H "x-tenant-id: $TENANT_ID"

# 2. Check sync status
curl https://gateway.integratewise.ai/api/sync/$TENANT_ID/status \
  -H "Authorization: Bearer $JWT"

# 3. Check Spine records
curl https://gateway.integratewise.ai/v1/spine/entities?type=ticket \
  -H "Authorization: Bearer $JWT" \
  -H "x-tenant-id: $TENANT_ID"

# 4. Check Entity 360
curl https://gateway.integratewise.ai/v1/views/account-360 \
  -H "Authorization: Bearer $JWT" \
  -H "x-tenant-id: $TENANT_ID" \
  -d "{\"account_id\": \"$ACCOUNT_ID\"}"

# 5. Check Think signals
curl https://gateway.integratewise.ai/v1/think/signals/$ENTITY_ID \
  -H "Authorization: Bearer $JWT" \
  -H "x-tenant-id: $TENANT_ID"

# 6. Check HITL queue
curl https://gateway.integratewise.ai/v1/hitl/queue \
  -H "Authorization: Bearer $JWT" \
  -H "x-tenant-id: $TENANT_ID"

# 7. Check logs (via CLI)
wrangler tail --format=pretty

# 8. Check DLQ
curl https://gateway.integratewise.ai/v1/admin/dlq \
  -H "Authorization: Bearer $ADMIN_JWT"
```

---

## Troubleshooting

### OAuth Fails
```bash
# Check secrets are set
wrangler secret list

# Check redirect URI matches exactly
# Must match: https://integratewise.ai/oauth/callback/zendesk
```

### Sync Stuck
```bash
# Check if connector has tokens
SELECT provider, status, metadata->>'access_token' IS NOT NULL as has_token
FROM connectors 
WHERE tenant_id = 't_xxx';

# Check sync queue
SELECT * FROM sync_jobs 
WHERE tenant_id = 't_xxx' 
ORDER BY created_at DESC LIMIT 5;
```

### No Data in Entity 360
```bash
# Check normalizer filter logs
# Look for: "Filtered — entity_type X not in tenant Spine config"

# Check tenant schema
SELECT domains, allowed_entity_types 
FROM tenant_spine_config 
WHERE tenant_id = 't_xxx';
```

---

Ready to test! Start with **Step 1: User Onboards** and work through each verification checkpoint.
