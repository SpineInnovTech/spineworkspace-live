# IntegrateWise — Workbench Matrix (Canonical)

**Status**: FROZEN
**Date**: July 17, 2026
**Source**: Founder specification

---

# The Workbench Matrix

| Workbench | Primary Apps | Connected Systems | AI Capabilities | Operational Features |
|-----------|-------------|-------------------|-----------------|---------------------|
| **Founder (Customer Zero)** | Executive Console, Portfolio, Strategy, Org Health | All connected systems | Executive Twin, Cross-domain Intelligence, Predictive Insights | Governance, Continuity, Approvals, KPIs, Command Center |
| **Customer Success** | Accounts, Contacts, Success Plans, Meetings, Risks, Renewals | Salesforce, HubSpot, Gainsight, Slack, Gmail, Calendar | Risk Prediction, Next Best Action, Meeting Intelligence | QBRs, Health Scores, Expansion, Renewals |
| **Sales** | Pipeline, Opportunities, Accounts, Quotes | Salesforce, HubSpot, Outreach, LinkedIn | Deal Intelligence, Forecasting, Opportunity Scoring | Pipeline Reviews, Forecasting, Approvals |
| **Support** | Tickets, Customers, Knowledge Base, Incidents | Zendesk, Freshdesk, Jira, Slack | Case Summaries, Auto Classification, Suggested Resolution | SLA Tracking, Escalations, Incident Response |
| **Project Management** | Projects, Tasks, Sprints, Roadmaps | Jira, Linear, Asana, GitHub | Delivery Intelligence, Sprint Analysis | Resource Planning, Dependencies, Risks |
| **Marketing** | Campaigns, Leads, Content, Analytics | HubSpot, Google Analytics, Meta, LinkedIn | Campaign Intelligence, Attribution, Content Assistant | Campaign Planning, ROI Analysis |
| **Business Operations** | Operations, Processes, Workflows, KPIs | ERP, CRM, HRIS, Finance | Operational Twin, Process Mining | Cross-functional Coordination |
| **Technology** | Repositories, Services, APIs, Infrastructure | GitHub, Cloudflare, Vercel, Kubernetes | Code Intelligence, Architecture Advisor | Deployments, Incidents, Change Management |
| **Human Resources** | Employees, Hiring, Performance | Workday, BambooHR, Greenhouse | Talent Intelligence, Hiring Assistant | Reviews, Onboarding, Compliance |
| **Finance** | Revenue, Expenses, Billing, Forecasting | NetSuite, QuickBooks, Stripe | Financial Intelligence, Variance Analysis | Budgeting, Approvals, Close Process |
| **Legal** | Contracts, Policies, Compliance | DocuSign, Ironclad, Google Drive | Contract Intelligence, Clause Review | Approvals, Compliance Tracking |
| **Personal** | Tasks, Calendar, Notes, Goals | Gmail, Calendar, Notion | Personal Twin, Daily Briefing | Personal Productivity |

---

# Column Definitions

## Primary Apps
The core modules that appear in the Workbench sidebar for this role. These are the **departmental views** — not every module, only the ones relevant to this role.

## Connected Systems
The external tools and platforms that feed data into the Spine for this role. Each connected system maps to a provider in the MCP Pool.

## AI Capabilities
The Twin interventions and intelligence features specific to this role. These are the **cognitive capabilities** that the Twin provides.

## Operational Features
The workflows, processes, and operational tools that this role uses daily. These map to **MCP capabilities** and **governance gates**.

---

# Role → System → Capability Flow

```
Role selects module
    ↓
Workbench requests Spine projection for role
    ↓
Spine returns entity data + relationships
    ↓
Twin evaluates context (role + module + entities)
    ↓
Twin emits intervention (if useful)
    ↓
User sees: State + Capabilities + Twin
    ↓
User invokes capability (Store / Ask / Assign / Approve)
    ↓
MCP Pool routes to provider
    ↓
Provider executes via connected system
    ↓
Outcome returns to Spine
    ↓
Next OODA loop
```

---

# Implementation Reference

## packages/workbench-config/

This package will contain the canonical role→capability mappings:

```typescript
// packages/workbench-config/src/roles/founder.ts
export const founderConfig: RoleConfig = {
  id: "founder",
  label: "Founder (Customer Zero)",
  modules: ["all"],
  connectedSystems: ["all"],
  aiCapabilities: ["executive-twin", "cross-domain-intelligence", "predictive-insights"],
  operationalFeatures: ["governance", "continuity", "approvals", "kpis", "command-center"],
};
```

## services/mcp-pool/

The MCP Pool resolves capabilities based on role context:

```typescript
pool.resolve({
  capability: "entity360.account",
  role: "customer-success",
  context: { accountId: "acc_123" },
});
```

## services/spine/

The Spine returns role-specific projections:

```typescript
spine.getProjection({
  role: "customer-success",
  entity: "account",
  id: "acc_123",
});
```

## apps/web/

The Workbench renders role-specific views:

```typescript
// apps/web/src/components/l1-module-content.tsx
if (module === "Accounts" && role === "customer-success") {
  return <CSEntity360View accountId={id} />;
}
```
