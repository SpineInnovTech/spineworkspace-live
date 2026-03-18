# Full Wiring Verification Checklist — Live Environment

**Purpose:** Run comprehensive HARDENING_AND_WIRING checklist in live environment to verify all paths work with real Supabase + Cloudflare setup.

**Status:** Documentation framework for live verification. Actual live testing requires environment setup.

---

## 1. Prerequisites for live testing

| Requirement               | Status             | Notes                                                  |
| ------------------------- | ------------------ | ------------------------------------------------------ |
| **Supabase project**      | Ready              | Project `hrrbciljsqxnmuwwnrnt` configured              |
| **Cloudflare account**    | Ready              | Workers, Pages, Queues, Secrets Store                  |
| **Environment variables** | Needs verification | VITE*\*, DATABASE_URL, SUPABASE*\*, OPENROUTER_API_KEY |
| **Service deployments**   | Needs verification | Gateway, BFF, Intelligence, Knowledge, etc. deployed   |
| **Test account**          | Needs setup        | Real user account for end-to-end testing               |

---

## 2. Wiring verification checklist

### 2.1 Authentication & tenant flow

- [ ] Landing page → `/app` → Supabase auth
- [ ] Login/signup → JWT → tenant resolution
- [ ] User metadata `onboarding_complete` routing

### 2.2 Onboarding flow

- [ ] 4-step onboarding → `workspace.initialize`
- [ ] Connector catalog filtering by industry/department
- [ ] Domain selection → correct `activeCtx` in workspace
- [ ] `tenant_spine_config` persisted with correct domains

### 2.3 Gateway routing

- [ ] `/api/v1/workspace/*` → BFF
- [ ] `/api/v1/cognitive/hitl/*` → BFF
- [ ] `/api/v1/connectors/*` → Tenants (catalog) or CONNECTOR (sync)
- [ ] `/api/v1/analytics/*` → BFF

### 2.4 Connector & Flow A

- [ ] OAuth authorize/callback for one connector (HubSpot/Salesforce)
- [ ] `triggerInitialSync` → PIPELINE_QUEUE → Loader → Normalizer → Spine
- [ ] Tenant filtering: `getTenantAllowedDomainKeys`, `getTenantAllowedEntityTypes`
- [ ] Real data in Spine tables (cs.account, sales.opportunity, etc.)

### 2.5 Flow B (Knowledge)

- [ ] Document upload → Knowledge ingest → embeddings
- [ ] `knowledge-ingest` queue → tenant-scoped processing
- [ ] Entity linking to Spine entities

### 2.6 Flow C (Triage)

- [ ] MCP session capture → Knowledge `/v1/triage/session`
- [ ] Triage results in Supabase with `approval_status='pending'`
- [ ] Inbox UI → approve/discard → `PATCH /v1/triage/:id`

### 2.7 Cognitive loop

- [ ] Real account data → Think → proposals with `requires_approval`
- [ ] Proposals → Supabase `actions` (status `pending_approval`)
- [ ] GovernanceView → approve → `hitlAction`
- [ ] Act → connector write-back → re-ingest

### 2.8 Analytics

- [ ] Landing CTA clicks → POST `/api/v1/analytics/events`
- [ ] D1 storage → conversion_events table

### 2.9 Governance & audit

- [ ] All actions logged in `audit_log`
- [ ] Approval history in GovernanceView
- [ ] Evidence panel shows source attribution

---

## 3. Performance & scalability checks

### 3.1 Database performance

- [ ] Supabase queries under 100ms p99
- [ ] Proper indexing on tenant_id, entity_type
- [ ] RLS policies working correctly

### 3.2 Worker performance

- [ ] Gateway routing under 50ms
- [ ] Queue processing under 2s per batch
- [ ] No memory leaks in long-running processes

### 3.3 Queue health

- [ ] All queues have active consumers
- [ ] DLQ handling for failed messages
- [ ] Backpressure handling under load

---

## 4. Security verification

### 4.1 Authentication

- [ ] JWT validation on all protected endpoints
- [ ] Tenant isolation (x-tenant-id header required)
- [ ] No cross-tenant data leakage

### 4.2 Authorization

- [ ] RBAC working in governance workflows
- [ ] Domain-scoped data access
- [ ] Approval tokens required for actions

### 4.3 Data protection

- [ ] Encryption at rest (Supabase)
- [ ] TLS in transit
- [ ] Secrets properly stored (Cloudflare Secrets Store)

---

## 5. Live testing scenarios

### 5.1 New user journey

1. Land on marketing site → click "Get started"
2. Sign up → complete onboarding (select department + connectors)
3. Land in Work view with relevant modules shown
4. Connect one tool → verify initial sync → see data in dashboard

### 5.2 Cognitive loop

1. Real account with data from connector
2. Navigate to account → Entity 360 view
3. Think generates recommendation → appears in GovernanceView
4. Approve recommendation → Act executes → verify audit trail

### 5.3 Flow B & C

1. Upload document → verify entity linking
2. MCP chat session → verify triage workflow
3. Approve triage item → verify in compounding space

---

## 6. Environment setup commands

```bash
# Deploy all services
wrangler deploy -c services/gateway/wrangler.toml
wrangler deploy -c services/workflow/wrangler.toml
wrangler deploy -c services/knowledge/wrangler.toml
# ... etc for all services

# Set secrets
wrangler secret put SUPABASE_URL --name integratewise-gateway
wrangler secret put SUPABASE_SERVICE_ROLE_KEY --name integratewise-gateway
# ... etc for all services

# Test key endpoints
curl https://gateway.integratewise.ai/health
curl https://app.integratewise.ai/health
```

---

## 7. Success criteria

**All checkboxes above checked** = Full wiring verified in live environment.

**Current status:** Framework documented. **Next:** Set up live environment and execute checklist.

---

**Note:** This checklist requires live Cloudflare + Supabase deployment. Code verification is complete; live environment verification is the remaining step.
