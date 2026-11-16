# ADR-2026-11-16-04: Discovery Agent first — existing applications join through the ecosystem

**Status:** Accepted
**Date:** 2026-11-16
**Decider:** Founder (direction given 2026-11-16)
**Relates to:** [canon 38](../38-HOST-CONNECTED-WORKBENCH-AND-MEMORY-CANON.md) §5.1 (Discovery
Agent; Rule 7, discovery is not eligibility), [`docs/canon/DISCOVERY-FABRIC-D1.md`](../../canon/DISCOVERY-FABRIC-D1.md),
[ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md) decisions
1, 7 and 9, [ADR-2026-11-16-02](ADR-2026-11-16-02-workbench-delivery-through-one-deployment-bridge.md),
[ADR-2026-11-16-03](ADR-2026-11-16-03-plans-and-subscriptions-one-billing-contract.md)

**Amended (2026-11-16) by [ADR-2026-11-16-06](ADR-2026-11-16-06-one-company-one-product-ecosystem-one-platform.md):**
decision 1's single delivery priority is superseded: work runs in parallel tracks ordered by real
dependencies (ADR-2026-11-16-06 decision 8). Decisions 2 to 6 and the first slice stand; the slice
is exercised by the Integration Manager track and the first Customer Success end-to-end proof.

## Context

- The product promise is to bring business context and approval controls into the applications a
  team already uses, as well as into SpineWorkspace. The Discovery Agent is how the Platform learns
  which tools a tenant has connected and which access is missing.
- Discovery exists in four places today, and nothing yet carries a discovered application from
  found to working:

  | Piece                                                                                                                       | What it does                                                                                                                                                                                                           | State                                                                                                                                                                                                          |
  | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Runtime Discovery Agent (`services/iw-agent-runtime/src/agents/discovery-agent.ts`: `init`, `scan`, `search`, `getSummary`) | Finds the tenant's already-connected ecosystem: activated `tenant_integrations` checked against the permit envelope in `tenant_spine_config.connected_connectors`. The install catalogue feeds only the `missing` lane | In `spineworkspace-agent-runtime`, a Platform release target; live status not verified                                                                                                                         |
  | Discovery Fabric D1 (`packages/discovery-fabric`, `runDiscoveryAgent()`)                                                    | Inspects a host installation and writes a PROPOSED host profile candidate, then stops before consent, activation, binding, Govern and Hermes                                                                           | Binding canon for D1; no runtime consumer                                                                                                                                                                      |
  | Host estate inventory (canon 38 §5.1)                                                                                       | Eight host surfaces. The discovered estate goes to `platform.host_environment_inventory`; only policy-approved assets promote to `spine.connection_binding`                                                            | Table defined in `scripts/sql/cz_host_estate_inventory.sql`                                                                                                                                                    |
  | Gateway operations                                                                                                          | `workspace_discovery` (authorized navigation and capabilities), `workbench_connected_ecosystem`, `mcp_inventory_discover` (bounded `tools/list` of an operator-approved endpoint, never `tools/call`)                  | `workspace_discovery` and `workbench_connected_ecosystem` served in production; `mcp_inventory_discover` is in the repository contract but not in the live catalogue (57 of 137 operations live on 2026-11-16) |

- Production lags the repository: on 2026-11-16 the live Gateway catalogue lists 57 operations
  against 137 in the repository contract, and the governed Platform release path (CircleCI, with
  `release-production.yml` as its fallback) is waiting on credits.

## Decision

1. **The Discovery Agent is the delivery priority.** Its end-to-end path comes first. The Replit
   pairing proof (ADR-2026-11-16-02) follows, then plans and subscriptions (ADR-2026-11-16-03).
2. **It is the primary path for existing applications.** A customer's existing SaaS tools, AI
   hosts, MCP servers and already-built applications are found through the ecosystem by the
   Discovery Agent, not registered by hand one at a time. Frontends built for Spine still announce
   themselves through the Beacon contract; both arrive in one inventory.
3. **Making an application work is a governed path, never automatic:** found → proposed →
   consented → bound → activated → verified.
   - Discovery writes only the discovered estate and proposals. Discovery is not eligibility
     (Rule 7).
   - Consent comes from someone with authority over the connection, and connection ownership stays
     with the environment that controls it.
   - Binding and activation go through the Platform's Integration Manager, Activation and capability
     resolution. Execution goes through Govern and Hermes with readback.
   - SpineWorkspace never takes ownership of external accounts, credentials or source records. It
     keeps governed references to permitted access.
4. **One Discovery Agent.** The runtime agent and the D1 orchestrator become one capability with one
   inventory, one candidate model and one consent path, exposed through the Gateway. No second
   discovery service is created, and no frontend holds discovery authority.
5. **Discovery stays subordinate to Business Context.** It answers which permitted sources can
   supply the context current work needs. What it finds is inventory, not business truth.
6. **Findings meet people where they work.** Connected tools, missing access and proposed
   connections are visible in the Platform Console and the Workbench, and through the Gateway to any
   paired frontend or existing application (ADR-2026-11-16-01 decision 9).

## First slice (proposed)

One tenant's already-connected application goes from found to verified use, including the
missing-access lane. For example, the closed-won-to-onboarding handoff between a CRM and an issue
tracker: the agent reports both tools or the missing access, the owner consents, the binding
activates, and one governed run creates exactly one onboarding task, verified by readback and a
replay.

## What does not change

- Rule 7 and the Capability-First Connectivity Canon.
- The Gateway stays the only entry. MCP is a capability transport; the Projection API is the
  Workbench data plane.
- No production DNS change, publication or database migration happens without a separate, explicit
  approval.

## Not decided here

- Which host surfaces come first: connected SaaS accounts, AI hosts or MCP servers.
- Where the unified inventory lives, and how the D1 proposal store maps onto
  `platform.host_environment_inventory`.
- Where consent is given: the Platform Console's Connected Ecosystem, the Workbench, or the source
  tool.
- Scan cadence, rate limits and tenant opt-out.
- Which release path ships the Discovery Agent's Platform changes while CircleCI and GitHub Actions
  are waiting on credits (also open in ADR-2026-11-16-02).

Boundary: decision record only. No discovery code, route, schema, consent flow or deployment
changed.
