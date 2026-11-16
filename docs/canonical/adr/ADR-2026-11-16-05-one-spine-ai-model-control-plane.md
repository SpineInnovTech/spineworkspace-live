# ADR-2026-11-16-05: One Spine AI Model Control Plane — frontends anywhere, models from anywhere, keys owned by the customer

**Status:** Accepted
**Date:** 2026-11-16
**Decider:** Founder (direction given 2026-11-16)
**Relates to:** [ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md)
(decisions 1, 7 and 9), [ADR-2026-11-16-02](ADR-2026-11-16-02-workbench-delivery-through-one-deployment-bridge.md),
[ADR-2026-11-16-03](ADR-2026-11-16-03-plans-and-subscriptions-one-billing-contract.md),
[ADR-2026-11-16-04](ADR-2026-11-16-04-discovery-agent-first-for-existing-applications.md),
[`docs/plans/2026-11-05-intelligence-contract-custody.md`](../../plans/2026-11-05-intelligence-contract-custody.md)
**Evidence:** [AI models and Twin runtime audit](../../evidence/2026-11-16/ai-model-control-plane-audit.md)

## Context

- A Workbench may be hosted by Lovable, Replit, Figma Make, v0 or a custom application
  (ADR-2026-11-16-01). Its model settings, Twin continuity and governance must survive a change of
  host.
- Models.dev is a model metadata catalogue: capabilities, providers, context limits and pricing. It
  is not an inference gateway or a key-management service.
- The audit found most of a control plane already in `@spineworkspace/model-gateway`: Models.dev
  loading, host-first route resolution by tier and capability floor, a tenant model gateway with a
  pluggable credential resolver, and an execution ledger. `services/intelligence` runs Twin work
  through it. Missing: customer keys (credential intake was retired with HTTP 410), Gateway
  operations for the catalogue, settings and credentials, a single Models.dev loader, and one route
  for every model call. The Figma Make reference app holds provider keys in its own environment.

## Decision

1. **Founder principle, verbatim:**

   > All SpineWorkspace Workbenches, regardless of deployment environment, must consume a shared
   > Spine AI Model Control Plane. Models.dev supplies normalized model metadata and discovery.
   > BYOK credentials, model selection, routing, authorization, usage accounting and governed
   > execution remain centralized in Spine Intelligence Platform. No frontend deployment
   > environment becomes an independent authority for customer AI credentials or model policies.

   In short: frontend anywhere, models from anywhere, keys owned by the customer, execution
   governed by Spine.

2. **One control plane, built on what exists.** `@spineworkspace/model-gateway`, with Twin execution
   in `services/intelligence`, becomes the Spine AI Model Control Plane: Models.dev catalogue,
   BYOK vault, model routing, usage and cost metering, provider adapters, policy and audit. No
   second model gateway is created. Rule R21 applies to every model call; a direct provider or
   Workers AI call elsewhere is routed through the control plane or recorded as exempt.
3. **Models.dev is metadata, never authority.** One Platform loader synchronizes the catalogue; a
   catalogue entry never makes a route executable, and only a tenant-authorized, credentialed route
   does. Models.dev pricing is reference metadata, not billing data. Frontends receive the
   normalized catalogue through the Gateway and keep no loader of their own.
4. **Customer keys live in the BYOK vault.** A tenant administrator opens Platform → AI Models,
   selects a provider, connects a key, tests connectivity and chooses models for authorized Twin
   operations. Keys are encrypted, tenant-scoped and referenced only by credential reference, with
   rotation, revocation and audited use. A key never reaches a browser, a frontend's configuration
   in Lovable, Replit, Figma Make or v0, a GitHub repository, a log or a connection manifest.
5. **Routing is capability-aware.** A model is chosen by declared capability (tool calling,
   structured output, reasoning, context length, modality) and by policy, never by assuming parity.
   The existing precedence holds: connected host, then provider routes including BYOK, then
   Spine-managed routes, then `activation_required`.
6. **Execution is governed by Spine.** Model invocation runs in the Twin runtime or an authorized
   model runtime, with context projection, tool permissions and approval. One Access decides who
   may use which model for which operation.
7. **Settings follow the user, not the host.** Model choices and BYOK configuration are Platform
   records tied to the tenant, the user and the role. Every paired Workbench reads them through the
   Gateway, so moving to another host loses nothing.
8. **Two commercial modes.** Spine-managed AI: the plan includes defined AI usage allowances,
   metered against it. BYOK: the customer pays Spine for the Platform, Workbench, governance and
   orchestration and pays the chosen provider directly for model use. Subscription billing follows
   ADR-2026-11-16-03; usage is metered in both modes, and BYOK usage is shown, not billed by Spine.

## Implementation order (founder)

1. Audit the existing AI model and Twin runtime code. Done: see the evidence.
2. Synchronize the Models.dev catalogue through one loader.
3. Implement secure BYOK credential registration.
4. Prove a real model invocation from a Replit- or Lovable-hosted Workbench through the Spine
   Gateway.

**Acceptance test:** the same user switches from a Figma-hosted Workbench to a Replit- or
Lovable-hosted Workbench and keeps their authorized model choices and BYOK configuration without
re-entering their keys.

Steps 2 and 3 are Platform work and do not depend on where a Workbench is hosted. Step 4 and the
acceptance test need a paired external Workbench, so they meet the Replit pairing proof
(ADR-2026-11-16-02). The Discovery Agent stays first (ADR-2026-11-16-04).

## What does not change

- The Gateway stays the only entry; One Auth and One Access stay the only identity and authorization
  authorities.
- Host-connected models (an AI host connected through Spine Network MCP) keep their precedence.
- No production DNS change, publication or database migration happens without a separate, explicit
  approval.

## Not decided here

- The vault's technology and key-encryption scheme.
- Which service serves the catalogue, settings and credential operations.
- Whether keys are tenant-wide only, or also personal per user.
- Spine-managed allowance sizes and overage handling.
- Whether model traffic passes through a provider-side gateway for caching and observability.

Boundary: decision record and audit only. No model route, credential store, Gateway operation,
frontend or deployment changed.
