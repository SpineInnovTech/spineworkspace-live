# Flagship Customer Success Path — Live Implementation Plan

**Purpose:** Document the complete end-to-end CUSTOMER_SUCCESS path with real data for milestone validation. This represents the **flagship Work experience** from AGENTS.md next-phase priorities.

**Scope:** One department (CTX_CS) → connector → sync → Spine → Work dashboard → AI recommendation → review → action → audit (complete cognitive loop).

---

## 1. Customer Success domain current state

| Component                | Status         | Implementation                                                                                                                        |
| ------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **CTX_CS nav modules**   | ✅ Implemented | ["Home", "Accounts", "Contacts", "Meetings", "Docs", "Tasks", "Calendar", "Risks", "Expansion", "Analytics", "Workflows", "Projects"] |
| **AccountSuccessShell**  | ✅ Implemented | 6 sections, 18 views; account-success shell with dashboard/readiness from Spine                                                       |
| **cs.\* Spine tables**   | ✅ Schema      | sql-migrations/055_adaptive_spine_12x11_full.sql — cs schema with account, contact, success_plan, etc.                                |
| **Domain data registry** | ✅ Mock data   | apps/web/src/components/domains/account-success/csm-data.ts — comprehensive mock data                                                 |
| **Connector mapping**    | ✅ Defined     | CUSTOMER_SUCCESS entity types: account, contact, success_plan, ticket, engagement, contract, etc.                                     |

---

## 2. Required for flagship path

### 2.1 Live connector (pick one)

| Connector      | Entity types                                                                      | Priority | Notes                                     |
| -------------- | --------------------------------------------------------------------------------- | -------- | ----------------------------------------- |
| **HubSpot**    | account (Company), contact (Contact), engagement (Meeting/Call), ticket (Support) | **High** | Most common CS tool; OAuth ready          |
| **Salesforce** | account (Account), contact (Contact), engagement (Event/Task), ticket (Case)      | **High** | Enterprise standard; OAuth ready          |
| **Zendesk**    | ticket (Ticket), contact (User), account (Organization)                           | Medium   | Support-focused; good for ticket analysis |

**Recommendation:** **HubSpot** — covers accounts, contacts, engagements; most complete CS data.

### 2.2 End-to-end path implementation

| Step | Component             | Implementation required                                                                                                                      |
| ---- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Connector setup**   | HubSpot OAuth working in tenants service; credentials stored per tenant                                                                      |
| 2    | **Initial sync**      | POST /api/v1/connector/sync/hubspot/account (and contact, engagement) → PIPELINE_QUEUE → Loader → Normalizer → cs.account, cs.contact tables |
| 3    | **Spine hydration**   | cs.account rows with real HubSpot data (name, arr, health_score, etc.)                                                                       |
| 4    | **Dashboard data**    | BFF /api/v1/workspace/dashboard?domain=CUSTOMER_SUCCESS → reads cs.account → returns real account list                                       |
| 5    | **Entity 360**        | Account detail view → Spine + Knowledge + Signals fusion for one account                                                                     |
| 6    | **AI recommendation** | Think → processEvent for one account → generates proposal with requires_approval                                                             |
| 7    | **HITL approval**     | GovernanceView shows pending → user approves → action gets approval_token                                                                    |
| 8    | **Action execution**  | Act worker → connector write-back (e.g. update HubSpot account) → re-ingest → Spine updated                                                  |
| 9    | **Audit trail**       | All steps logged in audit_log; evidence panel shows source attribution                                                                       |

### 2.3 Success criteria

- [ ] HubSpot connector syncs real account/contact data to cs.account, cs.contact
- [ ] Customer Success workspace shows real accounts (not mock data)
- [ ] One account → Entity 360 view with real Spine + Knowledge fusion
- [ ] Think generates one realistic recommendation (e.g. "Update account health based on ticket volume")
- [ ] User approves → Act executes → HubSpot gets updated → re-sync shows change in Spine
- [ ] Complete audit trail: sync → Think → approve → act → re-sync logged

---

## 3. Implementation plan

### Phase 1: Connector + sync

1. Verify HubSpot OAuth in tenants service
2. Test POST /api/v1/connector/sync/hubspot/account with real credentials
3. Confirm data lands in cs.account with proper tenant_id scoping

### Phase 2: Dashboard integration

1. Update Customer Success dashboard to read from Spine cs.account (not mock)
2. Verify BFF /api/v1/workspace/dashboard?domain=CUSTOMER_SUCCESS returns real data
3. Account list and detail views show real HubSpot accounts

### Phase 3: Cognitive loop

1. Test Think → Entity 360 for one real account → realistic proposal
2. HITL approval in GovernanceView → approve one recommendation
3. Act → connector write-back to HubSpot → verify change reflects

### Phase 4: Audit and validation

1. Evidence panel shows all source attribution (HubSpot sync, Think analysis, user approval, Act execution)
2. Complete audit trail in audit_log
3. Document the full path as proof of flagship experience

---

## 4. Files to modify

| Area                       | Files                                                         | Changes needed                                                                         |
| -------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **CS Dashboard**           | apps/web/src/components/domains/account-success/dashboard.tsx | Replace mock csm-data with BFF dashboard API call                                      |
| **CS Account views**       | apps/web/src/components/domains/account-success/\*.tsx        | Use real Spine data instead of mock arrays                                             |
| **BFF Customer Success**   | services/workflow/src/index.ts                                | Ensure /api/v1/workspace/dashboard?domain=CUSTOMER_SUCCESS reads cs.account            |
| **Think CS signals**       | services/think/src/engine.ts                                  | Add Customer Success signal rules (account health, ticket volume, engagement patterns) |
| **Connector verification** | Test HubSpot OAuth + sync                                     | Ensure connector/loader/normalizer path works with real credentials                    |

---

## 5. Next steps

After basic flagship path works:

- Expand to other CS entity types (contacts, engagements, success_plans, risks)
- Add more sophisticated Think rules (renewal risk, expansion opportunities, churn signals)
- Verify all 18 AccountSuccessShell views work with real data
- Document as template for other department flagship paths (RevOps, Sales, etc.)

---

**Target:** Complete flagship Customer Success path that demonstrates full IntegrateWise value — from raw HubSpot data to governed AI actions with full audit trail.
