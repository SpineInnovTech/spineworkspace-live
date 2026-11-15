# Wedge Deep-Dive: Customer Success Account Renewal Risk

**Canonical Wedge:** Customer Success (CS) Account Renewal Risk  
**Application Context:** Y Combinator Winter 2027 (W27) Package  
**Platform:** Spine Workspace (`spineworkspace.com`)  

---

## 1. Executive Summary

In B2B SaaS, customer churn is rarely caused by a single catastrophic event. It is almost always the cumulative result of **small, cross-functional signals scattered across disparate tools** that no single person or system aggregated in time.

The **Customer Success Account Renewal Risk** workflow is the primary commercial wedge for Spine Workspace. It demonstrates the complete product loop:
$$\text{Data Intake} \longrightarrow \text{KPI Evaluation} \longrightarrow \text{Signal Minting} \longrightarrow \text{Work Assignment} \longrightarrow \text{Twin Synthesis} \longrightarrow \text{Human Approval} \longrightarrow \text{Hermes Execution} \longrightarrow \text{Verification}$$

This end-to-end journey proves how Spine Workspace eliminates context switching, prevents multi-million-dollar churn, and provides safe, governed AI execution across existing enterprise tools.

---

## 2. The Anatomy of an Enterprise Renewal Breakdown

### The Status Quo (Without Spine Workspace)
An enterprise account paying $120,000 ARR is 90 days away from renewal:
1. **Day -90:** The customer's VP of Engineering leaves the company (recorded as a contact update in **Salesforce** by sales, but never flagged to CS).
2. **Day -75:** The customer encounters a blocker with API rate limits, logging 4 urgent tickets in **Zendesk** (support marks them "resolved by design", unaware of the upcoming renewal).
3. **Day -60:** The customer's monthly active users drop by 35% in **Mixpanel/PostHog** (product analytics alerts fire into a noisy Slack channel that nobody monitors).
4. **Day -30:** Stripe logs a credit card charge failure on add-on usage (finance re-tries automatically, but no human is notified).
5. **Day -14:** The CS Manager sends a friendly renewal check-in email. The new VP of Engineering replies: *"We are canceling. Your platform is unstable and our team stopped using it two months ago."*
6. **Result:** $120k ARR lost. The CS team had zero visibility across tools.

---

## 3. The Governed Workflow with Spine Workspace

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               GOVERNED ACCOUNT RENEWAL RISK LIFECYCLE (SPINE WORKSPACE)                │
└────────────────────────────────────────────────────────────────────────────────────────┘

  [1. Ingestion]           [2. Context & KPIs]        [3. Work & Assignment]
  • Stripe Webhook         • Neon Business Context    • Accountable Work Created
  • Zendesk Webhook   ───► • KPI: Account Health  ───► • Bound to CSM "My Work"
  • Salesforce Webhook     • Signal: renewal_risk       (work_id: wrk_renewal_789)
                                                             │
                                                             ▼
  [6. Governed Hermes]     [5. Human Approval Gate]   [4. Twin OODA Synthesis]
  • Mint Approval Token    • Workbench UI Review      • Renewal Forecaster Twin
  • GitHub Issue Created   • One-Click "Approve"  ◄─── • Synthesizes commitments,
  • Slack Lead Alerted     • Requested != Reviewer      past decisions, tickets
  • Salesforce Updated                                 • Prepares Action Plan
            │
            ▼
  [7. Closed-Loop Verification]
  • ActionReceipt Signed
  • /v1/spine/work/verify Reconciles
  • KPI Re-evaluated (Risk → Mitigated)
  • Live Workbench Refreshed
```

### Step 1: Continuous Ingestion Across Permitted Connectors
- Webhooks and sync events stream into the Pipeline Normalizer (`services/pipeline`):
  - **Stripe:** Failed charge event on account `acct_enterprise_corp`.
  - **Zendesk:** 3 escalated P1 tickets logged by engineers at `acct_enterprise_corp`.
  - **Salesforce:** Contact status updated: primary champion marked "Former Employee".
- The Pipeline Normalizer anchors all events to the canonical Account:
  $$\text{event} \xrightarrow{\quad\text{BridgeKeys}\quad} \text{account\_id} = \text{"001ABCDEF123456"}$$

### Step 2: Living Business Context & Signal Evaluation
- The Business Context Spine evaluates real-time KPIs (`packages/spine-schema/src/kpi.ts`):
  - `account_health_score` drops from 88 to 54.
  - `sponsor_stability_index` drops to 0.
- The Signals Engine (`services/signals/src/index.ts`) detects threshold breach and mints an active risk signal:
  $$\text{Signal: } \{\text{type: } \text{"renewal\_risk"}, \text{severity: } \text{"critical"}, \text{account\_id: } \text{"001ABCDEF123456"}\}$$

### Step 3: Accountable Work Creation & Queue Assignment
- Signals automatically generate an accountable Work record (`packages/spine-schema/src/work.ts`):
  - `work_id`: `wrk_renewal_acct_enterprise_corp`
  - `title`: *"Urgent Renewal Intervention: Executive Sponsor Churn & Open P1 Escalations"*
  - `owner`: Assigned to the Customer Success Manager responsible for the account.
  - The Work item instantly surfaces in the CS Manager's **My Work** projection (`apps/web/components/l1`).

### Step 4: Twin OODA Synthesis (Observe-Orient-Decide-Act)
- The CS Manager's paired **Renewal Forecaster Twin** activates:
  - **Observe:** Fetches the full business context bundle (`get_business_context`, `get_history`).
  - **Orient:** Cross-references past sales commitments (`get_commitments`) and approved organizational playbooks (`get_permitted_memory`).
  - **Decide:** Identifies that the API rate limit issue violated a custom SLA negotiated during original sales contracting.
  - **Act (Propose):** Formulates a structured `AgentProposal` with three concrete remediation steps:
    1. Create an urgent engineering ticket in GitHub to increase the account's API quota.
    2. Notify the VP of Engineering via a dedicated internal Slack channel.
    3. Update the renewal probability in Salesforce to 40% (At Risk) to alert RevOps.

### Step 5: Workbench Presentation & Human Approval Gate
- The CS Manager opens the Work item on the Human Workbench.
- The Workbench renders the **Four-Buttons Affordance**:
  - `Store in Spine`
  - `Ask your Twin`
  - `Assign your Twin`
  - `Approve Twin's Action`
- The CS Manager inspects the generated plan, verifies the drafted communications, and clicks **"Approve Action"**.
- The Web BFF verifies the actor's session and calls the Governance Engine (`services/govern`), minting a single-use, time-bound cryptographic approval token tied to `work_id`.

### Step 6: Governed Hermes Execution
- The Hermes Execution Runtime (`services/hermes`) receives the approval token and dispatches authorized actions:
  - Dispatches `github.issue.create@1` to create an engineering escalation issue.
  - Dispatches `slack.message.send@1` to notify the account executive and engineering team lead.
  - Dispatches `crm.account.update@3` to update Salesforce contract risk fields.
- Hermes signs an immutable, cryptographically verifiable `ActionReceipt`:
  $$\text{Receipt} = \langle \text{execution\_id}, \text{trace\_id}, \text{work\_id}, \text{approved\_by}, \text{status: "complete"}, \text{timestamp} \rangle$$

### Step 7: Closed-Loop Verification & Live Refresh
- Hermes dispatches to the verification endpoint (`/v1/spine/work/verify`):
  - Inspects external state to confirm the GitHub issue is live and the Salesforce record updated.
  - Advances `kpi_signal_links` state from `'unverified'` to `'verified'`.
  - Triggers immediate KPI re-evaluation: `account_health_score` updates to reflecting active intervention.
  - Emits a WebSocket/SSE event to the browser: the CS Manager's Workbench dynamically updates to show the risk mitigated and next milestones scheduled.

---

## 4. Quantifiable ROI & Business Impact

| Metric | Traditional CS Workflow | With Spine Workspace | Impact |
|---|---|---|---|
| **Time to Detect Renewal Risk** | 30–60 days post-incident | **< 60 seconds** | 99% faster detection |
| **Context Assembly Time** | 4–6 hours across 5 tools | **Instantaneous** (Pre-assembled by Twin) | 100% manual overhead eliminated |
| **Execution Coordination** | 3–5 days (meetings, Slack pings) | **< 2 minutes** (1-click approved execution) | 95% faster cycle time |
| **Enterprise Churn Reduction** | Baseline churn rate | **15–25% reduction in avoidable churn** | Direct ARR preservation |
| **Auditability & Compliance** | Unrecorded email/chat threads | **Cryptographic Action Receipts** | 100% compliance audit trail |

---

## 5. Architectural Code Traceability

Every stage of this workflow is grounded in working, tested code in the repository:

1. **KPI Definitions & Schemas:** [`packages/spine-schema/src/kpi.ts`](file:///Users/nirmal/Github/spineworkspace-live/packages/spine-schema/src/kpi.ts) & [`packages/spine-schema/src/work.ts`](file:///Users/nirmal/Github/spineworkspace-live/packages/spine-schema/src/work.ts)
2. **Signal Evaluation Engine:** [`services/signals/src/index.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/signals/src/index.ts)
3. **Role-to-Twin Pairing Contract:** [`packages/contracts/src/platform/role-twin-pairing.ts`](file:///Users/nirmal/Github/spineworkspace-live/packages/contracts/src/platform/role-twin-pairing.ts)
4. **Governed Execution & Approval:** [`services/govern/src/index.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/govern/src/index.ts)
5. **Hermes Action Execution:** [`services/hermes/src/index.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/hermes/src/index.ts)
6. **Closed-Loop Verification:** [`services/pipeline/src/index.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/pipeline/src/index.ts#L2789) (`/v1/spine/work/verify`)
7. **End-to-End Governed Path Test:** [`services/gateway/src/workbench-governed-path.proof.integration.test.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/gateway/src/workbench-governed-path.proof.integration.test.ts)
