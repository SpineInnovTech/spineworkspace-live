# Platform UI Greenfield Designs

**Status:** Design-first draft for review. No implementation against the existing `apps/platform` screens.
**Declaration:** I have read the Spine InnovTech constitutional documents.
**Parent:** Spine InnovTech Private Limited. **Product:** SpineWorkspace.
**Design system:** `@spineworkspace/design-system`, Foundation `--iw-*` tokens, ice-blue / blue / navy / white palette.

## 0. Design intent

The Platform UI is not a theme pass over the current product. It is a new control-plane experience that makes SpineWorkspace understandable as:

```text
One governed business context
+ separate user, organization, and agentic continuity
+ configuration as a compiled contract
+ access as identity, membership, consent, and grants
+ work as proposals, approvals, execution, verification, and outcomes
```

The design borrows interaction quality, not visual identity, from the canonical references:

- Linear: fast fixed navigation, queue/detail density, keyboard-driven work management.
- UI Bakery: enterprise tables, filters, forms, status columns, operational dashboards.
- Coda / Superhuman Docs: canvas-style explanation, versioned documents, collaborative readiness narratives.
- Superhuman Mail: polished focus states and inline assistance around work, not a detached assistant panel.

## 1. Non-negotiable product rules encoded in the designs

1. **No placeholder truth.** Empty, denied, degraded, stale, and not-yet-connected states each get their own recovery design.
2. **No standing AI panel.** Twin appears only inline through `TwinInvocation`, `TwinContextAssembly`, `TwinProposalCard`, `TwinApprovalCard`, and `TwinVerificationReceipt`.
3. **Configuration states remain separate.** Desired configuration, active compiled configuration, and observed runtime state are separate visual lanes everywhere.
4. **Identity does not equal grants.** One Auth / One Access separates identity, membership, entitlement, consent, grants, connection, auth binding, and capability.
5. **Discovery never grants.** Activation Hub and Integration Manager may propose bindings, but only governed grants activate execution.
6. **Execution is not completion.** Every consequential action flows proposal → approval → Hermes execution → source read-back → verification → reconciliation → outcome receipt.
7. **Memory scopes do not collapse.** User memory, agent memory, org staging, and org published memory are visibly distinct.
8. **Platform machinery is role-gated.** Customer users see Platform Board; operators see Platform Console.

## 2. Global IA and shell

### Navigation model

The fixed sidebar grammar stays canonical, but Platform UI receives a greenfield control-plane subdivision:

```text
Platform
├── Board                         Customer-facing operating view
├── AI Home                       Shared AI Workbench entry by current Work
├── Configuration Fabric
│   ├── Desired
│   ├── Validate
│   ├── Compile
│   ├── Versions
│   ├── Activate
│   └── Readiness
├── One Access
│   ├── Identity
│   ├── Memberships
│   ├── Context selection
│   ├── Consent
│   └── Grants
├── Activation Hub
├── Integration Manager
├── Memory & Continuity
├── Work & Outcomes
└── Console                       Operator-only runtime surface
```

### Shell structure

Use `PageHeader`, `Panel`, `Banner`, `HealthBadge`, `LifecycleBadge`, `GrantBadge`, `MatrixStateBadge`, `KPIGrid`, `CoreTable`, `WorkList`, `EvidenceList`, and `EventTimeline` from the SpineWorkspace design system.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Header: breadcrumb · tenant/workspace · config sha · command search · user │
├───────────────┬───────────────────────────────────────┬────────────────────┤
│ Fixed nav     │ Primary canvas                         │ Context rail        │
│ role-gated    │ selected surface                       │ evidence/readiness  │
├───────────────┴───────────────────────────────────────┴────────────────────┤
│ Receipt strip: authority · freshness · trace · active config · last verify │
└────────────────────────────────────────────────────────────────────────────┘
```

### Design-system usage

- Page background: `bg-background` with subtle `bg-card` panels.
- Titles: `font-display text-balance`.
- Dense operational text: `font-sans`.
- Config shas, trace ids, receipt ids, timings: `font-mono`.
- Status meanings: success = verified / healthy, warning = needs attention, destructive = blocked / denied, info = in progress.
- Avoid hex values in implementation; use semantic classes and `--iw-*` tokens.

## 3. Surface D-01 — Platform Board, customer view

### Purpose

Give workspace owners and admins a trustworthy daily view of what the platform knows, what is ready, what needs consent, and which work outcomes are verified.

### Layout

```text
Platform Board
├── Readiness summary             KPIGrid: active config, connected estate, open approvals, verified outcomes
├── My operating context          EntityCard: tenant, workspace, authority, projection, active config
├── Needs attention               WorkList: blocked grants, stale sources, failed verification, pending activation
├── Connected ecosystem           Matrix: source × state × grant × freshness × available capability
├── Recent verified outcomes      EventTimeline + TwinVerificationReceipt summaries
└── Safe next steps               Contextual permitted actions only
```

### Key states

- Healthy: `HealthBadge status="healthy"`, verified outcomes and no blocking grants.
- Needs attention: warning banner with a single next permitted action.
- Access denied: destructive banner; explain missing membership or grant without exposing raw records.
- Empty: no fake metrics; show setup provenance and the first permitted activation step.

### Data contract expectations

Board cards must be populated from authorized projections / context bundles, not raw connector tables. Every status tile carries `EvidenceRef` with source, timestamp, confidence, and active config revision.

## 4. Surface D-02 — Platform Console, operator view

### Purpose

An operator cockpit for runtime health, failures, traces, policy decisions, and readiness across tenants without becoming a customer data browser.

### Layout

```text
Platform Console
├── Operator summary              Service health, failed compiles, auth denials, verification backlog
├── Runtime planes                Configuration · One Access · Gateway · Context · Governance · Hermes
├── Incident queue                CoreTable with severity, tenant boundary, service, trace, owner, state
├── Trace detail                  EventTimeline of request → authority → config → action → verification
├── Policy and grant anomalies    GrantBadge / MatrixStateBadge matrix
└── Runbook canvas                Read-only Coda-like procedure with linked evidence and receipts
```

### Operator boundaries

- Default view shows metadata, traces, and state; customer content is redacted unless a privileged break-glass grant exists.
- Every drilldown shows tenant, workspace, purpose, trace id, authority envelope, and config sha.
- Operator actions use `TwinApprovalCard` only when AI proposes remediation; never one-click destructive fixes.

## 5. Surface D-03 — Shared AI Home / AI Workbench

### Purpose

AI Home is not a chat product. It is the AI operating surface over current Work, bounded context, agent state, proposals, approvals, and receipts.

### Layout

```text
AI Home
├── Current Work focus            WorkItem selected from shared Work state
├── Context assembly              TwinContextAssembly with sources, gaps, freshness, exclusions
├── Agent state                   CoreTable: agent, allocation, memory scope, capability envelope, last receipt
├── Proposals                     TwinProposalCard list, tied to Work ids
├── Approvals                     TwinApprovalCard for consequential actions
└── Receipts                      TwinVerificationReceipt timeline
```

### Twin grammar

- Entry appears inline as `TwinInvocation` inside a selected Work card or Work detail.
- The design never includes a persistent chat rail, floating assistant, or global AI button.
- Proposal cards must name rationale, source evidence, proposed work, and what remains human-owned.

## 6. Surface D-04 — Configuration Fabric

### Purpose

Make configuration understandable as a lifecycle from desired manifests to validated, compiled, activated, and observed readiness, while preserving state separation.

### Required visual model

```text
Desired configuration       Active compiled configuration       Observed runtime state
(config/fabric manifests)   (EffectiveConfig + sha)             (services and probes)
```

### Screens

#### D-04A Desired

- Manifest explorer with domain, environment, owner, secret refs, and policy scope.
- Diff panel: previous desired vs proposed desired.
- `LifecycleBadge status="draft" | "in-review" | "approved"`.
- No service readiness claims in this screen.

#### D-04B Validate

- Validation result grouped by schema, refs, interpolation, invariants, grants, and forbidden overrides.
- Errors are blocking; warnings are reviewable.
- Recovery controls: jump to manifest, create proposal, request review.

#### D-04C Compile

- Compile job detail: input refs, compiler version, config sha, omitted secrets, invariant receipt.
- Output is a read-only compiled contract canvas.
- Failed compile stops platform boot and receives a destructive banner.

#### D-04D Versions

- Version timeline with desired sha, compiled sha, activated by, activation window, rollback candidate.
- Compare mode is side-by-side and uses mono ids.

#### D-04E Activate

- Activation checklist: authority, approval, blast radius, tenant/workspace scope, services to reload.
- Consequential activation uses `TwinApprovalCard` / approval equivalent, never a plain primary button only.

#### D-04F Observe readiness

- Observed state separated by service and route.
- Readiness matrix: desired exists, active compiled, service loaded, route armed, probe observed, last verified.
- This screen may say observed runtime is stale even when active config is valid.

## 7. Surface D-05 — One Auth / One Access

### Purpose

Clarify who the principal is, what memberships and contexts they can select, what they consented to, and which grants are active.

### Screens

```text
One Access
├── Identity authority set         IdP, issuer, subject, confidence, session state
├── Membership resolver            tenant, workspace, role, profile, permitted projections
├── Context selection              active tenant/workspace/work/profile, no static fallback
├── Consent ledger                 provider, scope, actor, credential owner, expiry, revocation
└── Grants matrix                  capability × source × policy × consent × route × grant state
```

### Design details

- Identity cards use `EntityCard` and `FieldGroup`.
- Membership changes show before/after projection impact.
- Grants use `GrantBadge` and `MatrixStateBadge` with exact statuses: active, pending approval, denied, revoked, expired, restricted.
- Email is display metadata only; durable identity key is issuer + subject.

## 8. Surface D-06 — Activation Hub

### Purpose

Show what is discovered, what is eligible, what requires consent, and what is ready to bind. It is a background readiness surface, not an onboarding gate before My Work.

### Layout

```text
Activation Hub
├── Discovered estate              Host, provider principal, route, observed capability
├── Eligibility map                Policy, entitlement, authority, grant requirement
├── Proposed bindings              Discovery proposals, never grants
├── Consent and owner tasks        Human-owned actions
└── Binding receipts               Flow D armed, source freshness, last successful probe
```

### State language

- Discovered: observed but not eligible.
- Eligible: policy permits requesting a binding.
- Consent required: waiting on user/admin consent.
- Grant pending: governance review needed.
- Bound: Flow D armed.
- Degraded: binding exists but probe/readiness has issues.

## 9. Surface D-07 — Integration Manager / connectors

### Purpose

Manage external systems as source authorities and capability routes without implying SpineWorkspace owns their raw records or credentials.

### Layout

```text
Integration Manager
├── Source catalog                 Salesforce, GitHub, Slack, Stripe, Jira, custom MCP, etc.
├── Connection routes              host, principal, auth binding, route state
├── Capability coverage            available actions, read scopes, write scopes, verification support
├── Freshness and evidence         last sync, source read-back, artifact references
└── Connector diagnostics          OAuth, webhook, probe, normalization, governance errors
```

### Design rules

- Separate `ConnectionRoute`, `AuthBinding`, and `Capability` in the UI.
- One connection row can expand to several capabilities.
- Never show raw secret values; show secret refs and vault/source labels only.

## 10. Surface D-08 — Unified memory

### Purpose

Make the three physical planes and five logical scopes visible enough to prevent accidental authority collapse.

### Layout

```text
Memory & Continuity
├── Personal memory                user-owned private continuity
├── Conversational memory          session/thread context
├── Agent memory                   Twin/agent working hypotheses and traces
├── Org staging                    candidates awaiting review
└── Org published                  governed organizational truth
```

### Interaction model

- Filter by scope, owner, Work, entity, source, governance state, and freshness.
- Promotion queue cards show signals, threshold, requested by, reviewer requirement, and separation-of-duties status.
- AI-origin items always appear as staging until reviewed.
- Org published entries include evidence, approval receipt, and lineage.

## 11. Surface D-09 — Work, proposals, approvals, execution, verified outcomes

### Purpose

Make the canonical loop visible and actionable.

### Layout

```text
Work & Outcomes
├── Work queue                     WorkList with allocation: human, twin, agent, system, shared
├── Work detail                    context, accountable owner, due, signals, impacted entities
├── Prepared proposal              TwinProposalCard with rationale and evidence
├── Approval gate                  TwinApprovalCard with authority, constraints, risk, evidence
├── Execution monitor              Hermes trace, provider status, retry policy
├── Verification receipt           TwinVerificationReceipt executed → verified → reconciled / failed
└── Outcome ledger                 decision, source read-back, memory update, next Work
```

### Key empty/error states

- No current Work: explain projection and show permitted routes to create or receive Work.
- Context unavailable: show missing source and fallback state; never invent context.
- Approval denied: preserve proposal and denial reason, do not execute.
- Execution succeeded but verification failed: show provider success separately from failed outcome.

## 12. Cross-surface components

| Need | Component pattern |
| --- | --- |
| Page title and route context | `PageHeader` |
| Runtime or policy notice | `Banner` |
| Screen grouping | `Panel` |
| Customer / tenant / source entity | `EntityCard`, `EntityHeader`, `FieldGroup` |
| Operational facts | `Field`, mono for ids and shas |
| Health and lifecycle | `HealthBadge`, `LifecycleBadge`, `StatusBadge` |
| Grants and capability cells | `GrantBadge`, `MatrixStateBadge` |
| Work queue | `WorkList`, `WorkItem` with explicit allocation |
| Evidence | `EvidenceList`, `EvidenceRef` |
| Trace and outcome history | `EventTimeline`, `EventItem` |
| Twin assistance | five Twin grammar components only |

## 13. Responsive behavior

- Desktop: fixed sidebar + main canvas + right context rail.
- Tablet: sidebar collapses to icon rail; context rail becomes a top tab in the canvas.
- Mobile: navigation becomes a route picker; tables become grouped cards; destructive/operator actions remain gated.
- Keyboard: command search opens navigation, Work lookup, trace lookup, config sha lookup, and source lookup.

## 14. Review checklist before implementation

1. Does each screen use the SpineWorkspace design system components and semantic tokens?
2. Does every consequential claim show evidence, freshness, and authority?
3. Are desired, active, and observed configuration never merged?
4. Are identity, membership, consent, grants, auth bindings, routes, and capabilities separate?
5. Does Twin enter only through contextual Work grammar?
6. Does every action show proposal, approval, execution, verification, and outcome when applicable?
7. Do empty, denied, stale, degraded, and blocked states have truthful recovery controls?
8. Does the customer Platform Board avoid operator-only machinery?
9. Does the operator Console avoid browsing customer truth without authority?
10. Is no surface based on existing `apps/platform` placeholder routes or hardcoded metrics?

## 15. Proposed design implementation sequence after approval

1. Build static design prototypes for Platform Board and Platform Console using design-system components and non-persistent preview fixtures.
2. Build Configuration Fabric prototypes with desired / active / observed separation.
3. Build One Access and Activation Hub prototypes.
4. Build Integration Manager and Memory & Continuity prototypes.
5. Build Work & Outcomes and inline AI Home grammar.
6. Only after design review, wire screens to authorized projections and live backend contracts.
