# AI models and Twin runtime — audit for the Spine AI Model Control Plane

Date: 2026-11-16 · `dev` at `072d5ffc`, plus the Figma Make reference app · Trace: SPINE-TWIN →
SPINE-AUTH → SPINE-GOV

Step 1 of the founder's implementation order for
[ADR-2026-11-16-05](../../canonical/adr/ADR-2026-11-16-05-one-spine-ai-model-control-plane.md).
Read-only: source, contracts and the public Gateway catalogue. Nothing was changed or deployed.

## Findings by required capability

| Capability                    | What exists                                                                                                                                                                                                                                                                                                                                                      | Gap                                                                                                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Model catalogue and discovery | `@spineworkspace/model-gateway` loads Models.dev twice: `intelligence/route-inventory.ts` (`fetchModelsDevCatalog`, cached by `providers/models-dev-source.ts`, which documents the catalogue as metadata only) and `catalog/models-dev.ts` (`fetchModelsDevPayload`). The Figma Make app runs a third loader with a bundled snapshot.                           | One loader, on the Platform; the 2026-11-05 custody plan already forbids a second one. The catalogue is not published through the Gateway.                  |
| Customer API keys (BYOK)      | None. Provider-credential intake returns HTTP 410 `provider_credential_intake_retired` in `apps/platform` and `apps/web`. `tenant-model-gateway.ts` accepts a `resolveCredential` callback; routes otherwise use platform-held environment keys (`OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` and others) or connected AI hosts.                  | An encrypted, tenant-scoped vault with registration, connectivity test, rotation, revocation and audited use.                                               |
| Model and provider selection  | `connected-model-routes.ts` resolves verified host routes first, by tier (free, fast, balanced, frontier) and an `IntelligenceRequirements` capability floor; platform intelligence needs explicit policy. The Workbench route enforces Rule 6 (host → provider → platform bootstrap → `activation_required`) and R21 (model execution through `model-gateway`). | Capability-aware selection over Models.dev facts (tool calling, structured output, reasoning, context length); per-tenant choices kept as Platform records. |
| Runtime execution             | `services/intelligence` runs Twin work through `model-gateway` (`think/model-execution.ts`, `console/workspace-twin-chat.ts`). `apps/web` also runs its own `/api/ai/chat` route on the Workbench server.                                                                                                                                                        | Every Workbench, wherever it is hosted, invokes models through Gateway operations; the in-repo route is not available to external hosts.                    |
| Permissions and policy        | One Access resolves actor, tenant and role; `model-gateway/src/intelligence/policy.ts` exists.                                                                                                                                                                                                                                                                   | Which roles may use which models for which Twin operations.                                                                                                 |
| Usage and cost                | `model-gateway/src/intelligence/ledger.ts`, usage records in `services/billing`, routing and cost rules in `billing-configuration.json`.                                                                                                                                                                                                                         | Metering per tenant, user, model and route for both commercial modes; Models.dev pricing as reference only.                                                 |
| Platform → AI Models          | The Platform Console page `/intelligence/models` lists the AI routes of the published contract.                                                                                                                                                                                                                                                                  | Provider selection, key connection, connectivity test and model choice.                                                                                     |
| Gateway exposure              | The platform contract (137 operations) and the live catalogue (57) publish no model catalogue, model settings or credential operations. External Workbenches reach models only through Twin operations such as `twin_ask`, which are served.                                                                                                                     | Catalogue, settings and credential operations through the Gateway.                                                                                          |

## Model calls outside `model-gateway`

Rule R21 routes model execution through `model-gateway`. Outside it, 17 source files reference a
provider endpoint directly and 6 call Workers AI directly. They are not yet classified as inference,
embeddings, OAuth configuration or default values; for example, `apps/web/lib/hooks/use-ooda-handlers.ts`
holds only a default endpoint value, with no credential.

- Provider endpoints: `apps/platform/lib/mcp-pool.ts`, `apps/web/lib/hooks/use-ooda-handlers.ts`,
  `packages/api/src/ai.ts`, `packages/connector-utils/src/index.ts`,
  `packages/connectors/src/ai/anthropic.ts`, `packages/connectors/src/ai/openai.ts`,
  `packages/host-platform-connector/src/platforms/chatgpt.ts`,
  `packages/host-platform-connector/src/platforms/claude.ts`, `packages/lib/src/ai-provider.ts`,
  `services/intelligence/src/think/semantic-lookup.ts`,
  `services/iw-agent-runtime/src/ecosystem/ai-gateway.ts`,
  `services/knowledge/src/embedding/service.ts`, `services/knowledge/src/embeddings.ts`,
  `services/knowledge/src/intelligence-adapter.ts`, `services/knowledge/src/search/ai-search-service.ts`,
  `services/pipeline/src/normalizer/index.ts`, `services/tenants/src/oauth-configs.ts`.
- Workers AI: `apps/mcp-servers/src/tools/dispatch.ts`, `services/ai-provider-mcp/src/index.ts`,
  `services/iw-agent-runtime/src/ecosystem/ai-gateway.ts`, `services/mcp-connector/src/spine-mcp-server.ts`,
  `services/schema-ai/src/index.ts`, `services/session-logs/src/memory/embed.ts`.

Each needs a disposition: route inference through the control plane, or record why it is exempt
(for example, embeddings on a Platform-owned binding).

## The Figma Make reference app

- It fetches Models.dev itself (`src/workbench-studio/models.ts`, with a bundled snapshot) and marks a
  provider runnable when a key is present in the app's own environment (`APP_ANTHROPIC_API_KEY`,
  `APP_OPENAI_API_KEY` and others).
- `src/workbench-studio/generate.ts` calls providers directly with that key.
- Its Studio resolves session and membership through its own Payload backend
  (`src/lib/workbench-gateway.ts`), not through the Spine Gateway.

Under ADR-2026-11-16-01 and ADR-2026-11-16-05 that makes it an independent credential and model
authority. Before the acceptance test it must consume the Platform's catalogue, model settings and
credential references through the Gateway, and its app-level provider keys retire.

## Next steps, in the founder's order

1. Audit — this document.
2. Models.dev synchronization: one loader in `model-gateway`; retire the duplicate and the Make app's
   copy; publish the normalized catalogue through the Gateway.
3. BYOK: the vault, Platform → AI Models registration and connectivity test, and credential
   references resolved through `resolveCredential`. The retired intake is replaced by this governed
   flow, not revived.
4. Proof: a Replit- or Lovable-hosted Workbench invokes a model through the Spine Gateway on the
   customer's own key, with usage recorded and readback.

Acceptance: the same user moves from a Figma-hosted Workbench to a Replit- or Lovable-hosted one and
keeps their model choices and BYOK configuration without re-entering keys.
