# Host observation delivery, review and returning access

Implemented locally on 2026-10-27, based on dev `a7ca2d67151f2a38c189be56255008b8f9229f1a`.

## Result

A connected host can submit a source observation through the advertised `store_in_spine` tool. The authenticated actor and tenant workspace travel with it to Pipeline. Pipeline durably stages a review candidate and audit record before acknowledging delivery. Approval makes the exact reviewed content available as organizational memory, including account-specific context readback. Submission and approval do not mutate canonical CRM entities or authorize a provider connection.

Both remote MCP and the npm package advertise the host observation fields. The npm Gateway path now reaches membership/workspace resolution instead of the earlier transport proxy, preserves REST result/error framing, and supports native MCP OAuth alongside Descope. Delegated scopes remain exact, including empty scopes. Native app sessions resolve observation permissions from stored membership; bound host identities retain their internal tool scope. The private Gateway assertion is required before forwarding.

MCP rechecks active membership on every semantic request. Public identity headers cannot select roles, workspace, or host ownership. An unbound client's host label is only a reported claim. Personal host observations, credential-shaped nested payloads, excessive nesting, and unresolved workspaces are denied. Organization memory remains tenant-wide; workspace metadata records provenance, not a new workspace-isolation policy.

Flow C is intercepted at queue ingress, including later-stage redelivery, before operational/canonical entity writers. Candidate IDs are deterministic across delivery retries; a changed observation creates another review candidate and cannot replace approved content. Candidate/audit writes use an atomic D1 batch. Existing verified execution-outcome handling retains its separate validation path.

OAuth refresh records now preserve the consenting principal, recheck active membership/client/tenant binding, and cannot expand scopes. Rotation uses a conditional single-consumer update, mismatched clients cannot consume the credential, and legacy refresh records without identity require sign-in again. Authorization-code clients can rotate their existing grants without acquiring machine grants.

The legacy `/api/v1/host-ingestion` HTTP path is retired with 410 in Gateway and Loader. It previously bypassed user membership and signed only a subset of the submitted record. Its historical helper and queued-message consumer remain for compatibility; no stored data was removed. Active delivery uses authenticated MCP and governed review.

## Verification

- 528 passing tests across MCP, Pipeline, Loader host ingress, npm contracts and the local host observation journey; 139 pre-existing skipped tests remain skipped.
- 21 Gateway tests cover onboarding plus semantic facade routing, exact scopes, forged headers, bound hosts, missing private assertion, Descope/native MCP coexistence, and tenant-pin denial. Total distinct passing tests: **549**.
- Real in-memory SQLite and actual service handlers prove MCP → Pipeline queue → pending review → independent reviewer decision → Context Fetch approved readback. The fixture authenticates the submission at its JWT seam and invokes review through an internal service fixture; this is not live human approval or a deployed-host proof.
- The refresh journey uses signed tokens and actual MCP handlers. It proves code exchange → rotation → submission, revoked access denial, client/tenant changes, scope reduction, missing identity and concurrent consumption.
- Gateway, MCP, Pipeline and Loader runtime TypeScript pass. The npm package's supported ESM/declaration build passes.
- All 31 architecture rules, Gateway TEST configuration validation and diff whitespace checks pass. Configuration validation alone does not establish that referenced Cloudflare resources exist.
- Touched-source lint has no introduced violations. Existing violations remain. A pre-existing Work verification test expected one notification although the implementation emits both KPI and goal refresh; reproduced against the base, then corrected to assert both existing contracts.

## Remaining end-to-end blockers, in order

1. Complete isolated TEST resources and bindings. Fresh metadata confirms the operational TEST D1, connector status/idempotency KV and queues exist, but the canonical TEST D1, six additional KV namespaces, TEST Hyperdrive and core TEST workers are absent. Gateway also references stale integration-management and Hermes service names.
2. Reconcile the intended Neon `cz-test` branch (currently archived) and migration target/schema readiness. No production Hyperdrive may substitute for TEST. Migration 107 remains unapplied live.
3. Complete TEST operational schema/resources, deploy the service graph, and fix the frontend CI publisher's stale Pages/output assumptions for the current OpenNext Worker builds. TEST publication does **not** require CircleCI's production `gate`; production promotion remains gated. Pending CI is not the TEST blocker.
4. Wire the authorized host action consumer, actual provider execution, independent source readback and canonical Account Success materialization. Staged observations/approved memory do not prove those capabilities.
5. Connect admitted host model inventory to actual models.dev/AI SDK execution; keep Cloudflare intelligence limited to explicit policy. This change adds no default model, inference fallback or live inference.
6. Prove solution subdomain → Google login → existing/new organization → host connection → first useful data → Workbench → action → readback → returning session. Then verify all domain projections and background full-sync continuity.

No Worker deployment, live schema migration, real provider action, live inference or live user-journey success is claimed by this evidence.
