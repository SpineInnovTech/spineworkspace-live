# 00: Vision & Doctrine

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Executive Summary

IntegrateWise is an **operating system for business intelligence and workflow automation** that sits between AI assistants (ChatGPT, Claude, Perplexia) and systems of record (Salesforce, HubSpot, Jira, Slack). 

It eliminates context switching by bringing all data, signals, and decisions into a unified workspace, where AI agents (Twins) make intelligent recommendations backed by complete operational context.

---

## Mission

To be the **central intelligence layer** for business-critical decisions: the platform that observes every data point, understands every relationship, proposes intelligent actions, and executes with approval.

**Vision Statement**: "The Operating System between AI and Systems of Record"

---

## Four Constitutional Doctrines

These principles are non-negotiable and govern all architectural decisions:

### 1. "Distribution is Ingress"

> Truth you own. AI you rent. Approval in between.

**What it means:**
- Connectors bring data in from external systems (Salesforce, HubSpot, Jira, etc.)
- The **Spine** (IntegrateWise data layer) is the **single source of truth** for your business
- The **Twin** (AI agent) consumes Spine data, never re-queries source systems
- Humans approve proposals before execution

**Why it matters:**
- No "call the API twice" problem — data consistency guaranteed
- Offline-first: Twin works even if source systems are down
- Security: Token refresh, permission checks, re-authentication all centralized
- Speed: Cached data in Spine; no latency to third-party APIs

**Implementation**: Every connector pulls data into Spine via scheduled or event-driven sync. Twin queries Spine, never Salesforce directly.

---

### 2. "The Human Never Briefs the AI Twice"

> Every projection must be operationally complete.

**What it means:**
- When a user opens a workspace, they see **all context needed to decide**
- No "go to Salesforce to look up deal status"
- No "check the Slack thread for decision history"
- **Cross-tool composition**: WordPress + GA4 + HubSpot = one unified "Website" entity
- The Spine ingests signals from all systems; the workspace renders them all

**Why it matters:**
- Eliminates context switching (the #1 productivity killer)
- User always sees the complete picture
- Twin recommendations are based on **complete** data, not partial
- Approval chains are faster (all info visible in one place)

**Implementation**: Every projection (workspace view) fetches data from Spine, not multiple source systems. Signals aggregate information from Connectors into a single view.

---

### 3. "Capabilities First, CRUD Never"

> Signals-driven intelligence. In-workspace execution always.

**What it means:**
- IntegrateWise is **not a CRUD app** (no data entry screens)
- It is a **capability platform**: "Close This Deal," "Respond to Review," "Add to Campaign"
- Capabilities are triggered by signals (revenue at risk, urgent customer issue, etc.)
- Users don't navigate to external tools to execute; they approve actions in the workspace

**Why it matters:**
- No data duplication (user enters deal in Salesforce once; Spine imports it)
- Every action is intentional and auditable
- Approval chains integrate naturally (signal → recommendation → review → execution)
- Twin can chain capabilities contextually

**Implementation**: Capabilities are registered in the Capability Fabric. When a signal fires, Twin proposes one or more capabilities. User approves or modifies in workspace. Execution happens via Connector back to source system.

---

### 4. "Governance is Doctrine-Free"

> Approve by role and context, not rules.

**What it means:**
- No hard-coded rules (no "Approvals > $50k require CFO sign-off")
- Instead, the **Governance Engine** decides approval chains dynamically
  - Based on user role (analyst, manager, director, admin)
  - Based on context (deal size, customer, time of year, etc.)
  - Based on capability (Discount might auto-approve if <5%; Refund always needs manager)
- Operators can override any decision temporarily (with audit trail)
- Twin's confidence calibration feeds into approval threshold (high confidence = auto-approve)

**Why it matters:**
- Real-world rules are contextual, not absolute
- Same person has different authority in different contexts
- Doctrine-free governance scales: add a new rule without redeploying code
- Audit trail captures why every decision was made

**Implementation**: Governance Engine stores approval policies as data, not code. Twin includes confidence score in proposal. Gateway checks (user role + context + confidence) determine if auto-execution or human review.

---

## Non-Goals (What We Don't Do)

- **Not a CRUD app**: No data entry UI (use your Salesforce, HubSpot, etc.)
- **Not a replacement for source systems**: Spine augments, never replaces
- **Not a low-code builder**: We don't have a visual workflow designer
- **Not a real-time database**: Eventual consistency is acceptable; Spine is not your OLTP layer
- **Not a BI tool**: We don't do dashboards or reports (Looker, Tableau do that better)
- **Not a ChatBot**: Twin is strategic, not conversational; it acts, doesn't chat

---

## Audience Map (Who Benefits When)

### Leadership & Investors
- **Benefit**: One unified operating system instead of 10+ disconnected tools
- **Metric**: Cost per decision made + approval velocity + compliance audits passed

### Business Stakeholders (CMO, CFO, VP Sales)
- **Benefit**: Every signal visible, every decision tracked, every rule adaptable
- **Metric**: Revenue at risk caught early + approval cycle time reduced + zero manual errors

### Product & Engineering
- **Benefit**: Ship capabilities faster by leveraging platform (Connectors, Twin, Governance)
- **Metric**: Time to new capability + defect rate + user adoption

### Operations & SRE
- **Benefit**: Observability across all systems + audit trail for compliance
- **Metric**: MTTR + compliance pass rate + tenant isolation strength

### External Developers (Connector/Capability Builders)
- **Benefit**: SDK-driven extension + auto-revenue sharing via Marketplace
- **Metric**: Number of connectors + extensions built + developer satisfaction

---

## Success Criteria

Success for IntegrateWise is:

1. **Operational Completeness**: Users never leave workspace to approve/decide
2. **Signal-Driven Velocity**: Signals trigger capabilities 10x faster than manual workflows
3. **Confidence-Based Execution**: Twin auto-executes low-risk actions (confidence > threshold) with full audit
4. **Connector Ecosystem**: 50+ out-of-the-box connectors (Salesforce, HubSpot, Jira, Slack, etc.)
5. **Zero Manual Errors**: All data changes audited, all approvals tracked, all decisions explainable
6. **Extensibility**: Third-party developers ship connectors and capabilities in days, not months

---

## Next Steps

- Read [01 Platform Architecture](./01-PLATFORM-ARCHITECTURE.md) to understand the reference layers
- Read [02 Operational Spine](./02-OPERATIONAL-SPINE.md) to understand the data model
- Consult the **Audience Map** at the top of [INDEX.md](./INDEX.md) for your role-specific reading path

---

**Version**: 1.0  
**Maintained By**: IntegrateWise Leadership  
**Last Updated**: July 5, 2026
