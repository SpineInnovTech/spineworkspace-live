# Account Success Workbench attachment assessment

## Status

The attached Account Success codebase was reviewed as a domain-composition donor, not as an
authoritative backend or a package to copy wholesale. Its local stores, demo records, scripted
content, database schema, authentication, and server functions were not imported into this Vite
package.

## Gaps confirmed in the prior product

Before this correction, the authenticated product switcher displayed Human Workbench and Twin
Workbench as disabled destinations. The product contained Workbench specifications, marketing
visuals, and a broad Agentic Home, but no reachable first-class authenticated Human or role-aware
Twin Workbench. That was a concrete product defect.

## Donor patterns adopted

The Account Success Human Workbench now has a dedicated navigation manifest and operating surface
covering:

- What matters now
- Inbox and decisions
- Tasks
- Accounts
- Renewals
- Risks and escalations
- Success plans
- Business reviews
- Memory
- Technical account work

The five-second home view preserves these donor principles:

1. urgent work appears before optional workflow;
2. ranking must explain the signals used;
3. figures require source, freshness, and limitation evidence;
4. unavailable is not presented as empty;
5. every work item must expose owner, evidence, next step, and decision stage; and
6. the decision lifecycle distinguishes Proposed, Approved, Handed over, In progress, Done, and
   Verified.

Application Mode and Canvas Mode share the same active-domain boundary. Canvas does not create a
local board when persistence and revision authority are unavailable.

## Twin boundary

Twin Workbench is now a separate first-class product from Agentic Home. Its navigation covers:

- Twin home
- Proposals
- Current context
- Goals
- Continuity

Twin must receive the same active domain, selected account or Work, goals, memory, and evidence as
Human Workbench. It may prepare grounded proposals but cannot widen access, approve itself, execute
an action, or claim an outcome.

The current package shows no scripted Twin response or sample proposal because model routing,
authorized context, memory scope, proposal persistence, Governance, execution, and readback are not
connected.

## Donor implementation not adopted

The following attachment behavior is intentionally not treated as production authority:

- in-memory account and memory stores;
- demo account, renewal, risk, task, or proposal records;
- local database snapshots as a substitute for retained Platform owners;
- local authentication or workspace ownership;
- optimistic writes without deployed Gateway readback;
- scripted “Twin noticed” content;
- locally inferred live/connected status; and
- domain-specific persistence that would fork Spine Fabric, Work, Governance, or Memory.

## Required backend contracts

The first production Account Success projection must provide:

1. verified actor, tenant, workspace, membership, and assigned domain;
2. One Access record, field, relationship, and action scope;
3. account portfolio with owner and source provenance;
4. explainable health inputs and freshness;
5. renewal, risk, escalation, success-plan, milestone, review, and technical-item contracts;
6. Work, proposal, approval, task, and decision-history contracts;
7. durable Canvas revision and conflict behavior;
8. memory scope and promotion approval;
9. Twin context and proposal grounding;
10. provider execution, independent readback, and reconciliation where actions are connected; and
11. tenant-isolation, domain-denial, responsive, accessibility, and authenticated E2E tests.

## Acceptance proof

The first proof remains:

1. a verified Account Success user enters Human Workbench;
2. One Access returns the assigned domain and account scope;
3. Configuration Manager selects an authorized connector and projection route;
4. real account context appears with provenance and freshness;
5. What matters now ranks a real risk, renewal, escalation, or overdue task and explains why;
6. Twin receives the same selected context and prepares a proposal;
7. a human approves or dismisses the exact proposal;
8. approved Work progresses through handover, execution, done, and verification;
9. any external mutation completes through Hermes with provider readback; and
10. Human Workbench, Twin Workbench, and Platform show consistent refreshed context.

Until that proof runs, the source-level Workbench contract is implemented but runtime completion is
not verified.
