# 01 — Frontend Scope and Boundaries

## Objective

Build the complete responsive Product surface for two publication modes:

1. **IW-Spine-Network Plugin** — a focused MCP-backed control surface rendered
   inside a compatible AI host.
2. **IW-Spine-Network MCP** — a remote MCP package with optional focused widgets
   and a launch path to the full standalone browser Workbench.

Both modes consume the same real IntegrateWise Platform contracts and exact
19-tool **IW Spine Tools** public surface.

## In scope

- Plugin marketplace installation, identity hand-off, consent and activation UI
- Host-sandboxed Plugin widgets for context, search, selections, proposals, approvals, progress and Workbench launch
- MCP marketplace connection, authentication, tenant/workspace selection and browser hand-off
- Login and signup pages
- Onboarding and role assignment
- Real activation progress and failure states
- Work-first sidebar
- Workspace and role switching
- Department-specific Work views
- Inbox, Tasks, My Queue, Approvals, Notifications, Recent Work and Favorites
- Activity Feed, Email, Calendar, Meetings, Chat, Calls and Shared Documents
- Personal Notes, Knowledge Base, Brainstorming Sessions, Activity and Finance Manager
- Connector Marketplace, Integration Manager, Activation Hub and Capability Manager
- Customer Zero-only MCP Pool and Platform-operator surfaces
- Contextual Twin signals
- Four Buttons interaction grammar
- Governed proposal-to-approval state transitions
- Responsive desktop, tablet, mobile and host-widget behavior
- Loading, pending, partial, degraded, failed, revoked and unavailable states

## Platform-owned and out of frontend scope

- Identity validation and authoritative tenant/workspace/membership resolution
- Database or schema implementation
- Credential storage or OAuth token exchange authority
- Connector execution and provider API calls
- Internal MCP Pool invocation from ordinary Product surfaces
- Agent or Twin runtime execution
- Source-system mutation
- Canonical Spine writes
- Governance decisions and approval-token minting
- Hermes execution
- Billing execution
- Infrastructure deployment authority

The frontend may initiate these operations through typed public contracts, but
it does not implement or impersonate them.

## Frontend contract

The frontend owns:

- presentation and navigation;
- bounded client interaction state;
- accessibility and responsive behavior;
- truthful loading/error/progress presentation;
- user intent capture;
- proposal review and explicit approval capture;
- host bridge integration for declared Plugin resources/tools;
- browser Workbench rendering from Projection and Discovery contracts.

The frontend does not own entity assembly, canonical state, provider
credentials, policy decisions, execution or durable workflow state.

## Customer Zero rule

Customer Zero is the production reference activation profile. It must exercise
real identity, marketplace installation, tenant resolution, connectors, sync,
projections, capabilities, governance and reconciliation.

External installation applies the same versioned profile to an isolated
customer tenant. It never copies Customer Zero data, credentials, memory,
queues, caches, evidence or audit history.

## No-mock rule

A mock, fake, deterministic demo persona, seeded success response or simulated
installation may not substitute for a missing Platform contract in Customer
Zero or Production.

When the Platform cannot complete an operation, the UI renders the actual
returned state, including:

```text
pending · identity_required · workspace_required · consent_required
binding · hydrating · active · partial · degraded · failed · revoked
unavailable
```

Tests may use isolated real runtime resources and deterministic fixtures as test
inputs, but Product runtime code must not fall back to fabricated success.

## Host and connected-app boundary

When ChatGPT or another AI host renders the Plugin:

- the host remains the conversational and agent controller;
- the Plugin UI is a sandboxed resource, not a DOM patch or browser extension;
- the widget invokes only declared IW server tools through the host bridge;
- it cannot read host cookies, storage, private app registries or credentials;
- applications already connected to the host participate only through permitted host composition, explicit delegated capability binding or a direct IntegrateWise connector.

The frontend never claims automatic inheritance of host-connected applications
or credentials.

## Twin law

Twin may detect patterns, surface relevant context, ask clarifying questions,
explain current work, prepare drafts, prepare bounded workflow proposals and
present evidence.

Twin may not execute autonomously, approve its own proposal, claim a
source-system change occurred, claim canonical truth was stored or change a
record without explicit user approval.

## Provider-neutral law

Components and frontend contracts use Product concepts such as entity,
projection, connection, connector, capability, signal, context, identity, model
and artifact. They do not hard-code provider SDKs or provider-owned data
contracts into Product components.

## Acceptance boundary

The frontend increment is complete when:

- Plugin installation reaches a real tenant-scoped active or truthful failure state;
- the compatible host renders the bounded IW control surface;
- MCP clients receive the exact 19-tool catalog and text/JSON fallback;
- Open Workbench resumes the correct tenant/workspace context;
- role assignments resolve the correct Work views;
- governed actions require explicit approval;
- no fabricated runtime success or browser-authoritative tenant data exists;
- desktop, mobile and host-sandbox navigation pass verification.
