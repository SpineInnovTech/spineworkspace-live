# Admitted host and Cloudflare model routing — 2026-10-27

## Decision and scope

The founder corrected the standalone GPT-4.1 probe: connected hosts and their authorized model connections govern model availability; models.dev supplies metadata and AI SDK supplies supported execution. The subsequent clarification permits Cloudflare Workers AI and AI Gateway for designated intelligence tasks. It does not authorize an automatic model fallback from a server API key, a Workers binding, a gateway identifier or onboarding usage.

The earlier HTTP 402 diagnostic is not a product execution test. Its billing/BYOK question is superseded; no credit purchase, credential change or further standalone model probe is required by this work.

## Changes

- Removed fixed-model environment factories from tenant/Cloudflare gateways, provider-key catalog admission from web discovery, and automatic onboarding bootstrap routes. The legacy bootstrap function now returns no routes.
- Admission requires explicit readiness, authorization, server attestation, tenant/actor/connection/execution binding, healthy and fresh evidence, matching workspace where scoped, and sufficient capabilities. Explicit model selection cannot bypass these checks or silently choose a different model. Active-host matching is exact.
- Host execution remains a typed handoff requirement, never completed assistant text or an AI SDK call. Host-connected direct inference resolves credentials for the exact admitted connection; provider-name and environment-key fallback are removed.
- Platform intelligence requires an explicitly supplied route plus a trusted server policy matching tenant, principal, workspace, policy revision, route ID, designated intent and expiry. The server fixes the intent; request metadata cannot elevate it. Host routes retain default precedence.
- Workers AI native transport requires an explicit transport marker and matching configured execution binding. AI Gateway uses AI SDK with an explicit endpoint and driver; neither path silently changes transport or defaults a missing Cloudflare endpoint to OpenAI. Native model IDs come from admitted inventory. Unknown native cost stays unknown.
- Host discovery remains non-executable until actual binding evidence is joined. An adapter-present boolean cannot manufacture consent or an execution binding. models.dev enrichment remains separate from admission.
- Agent reasoning and memory synthesis require injected, authority-bound gateways. A handoff, failed inference or empty result cannot become a completed task or synthesized memory revision. Initial literal memory capture remains staging; D1 failures propagate.
- Web chat now uses the real admission resolver and exposes activation/handoff states. Removed invented inference, tool, memory and receipt traces; the Twin shows trace controls only when actual response evidence exists. Welcome copy no longer claims context was already assembled.

## Verification

- 93 package/adapter/agent/memory tests pass, including SDK HTTP transport captured by an in-memory fetch stub. Native Workers AI and host execution are mocked; no successful live inference is claimed.
- 68 web discovery/chat/Twin tests pass, including real route admission and no synthetic trace on 409/202 responses.
- Model gateway, Cloudflare adapter and web TypeScript checks pass. Contracts and Cloudflare adapter builds pass.
- Intelligence TypeScript retains two existing unused-variable errors in `packages/omni-router/src/engine.ts` (lines 320 and 341); no changed-file type errors remain after building dependencies.
- All 31 architecture checks pass. New tests and routing implementation lint cleanly. Existing lint in touched files decreased from 36 errors to 17; remaining counts are Twin UI 7, universal generator tests 3, agent types 4, memory module 3.
- `git diff --check` passes. Local logs are `/workspace/model-admission-tests.log`, `/workspace/model-web-tests.log`, `/workspace/model-lint-comparison.json`, `/workspace/model-architecture.log` and the corresponding TypeScript/build logs.

## Execution still required before go-live

This change contains incorrect admission; it does not establish a working model connection. The current Gateway host-estate response exposes summaries rather than model inventory and execution bindings. The web route therefore cannot yet dispatch a verified host/provider request. Agent and memory composition also needs to supply the new scoped gateway resolvers; model-dependent execution fails closed until it does. The native Workers binding identity and platform policy must be configured for any actual Cloudflare intelligence route.

Next work is to join verified host model profiles, consent/delegation/revocation and execution bindings into the server inventory, connect scoped credential resolution or the governed host handoff consumer, then prove a real response and independent readback in the existing onboarding journey. Catalog metadata, connection status and unit tests cannot substitute for that proof.

No Worker deployment, live migration, production inference, model billing change or completed end-to-end journey occurred in this patch. Revert this commit to roll back code; there is no resource or schema mutation to undo. Reverting also restores the incorrect fallback behavior.

Path: SPINE-ECO → SPINE-GOV → SPINE-TWIN → SPINE-EXEC → SPINE-MEM.
