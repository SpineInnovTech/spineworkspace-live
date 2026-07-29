# Agent Layer & Model/Provider-Agnostic Wiring (2026-07-29)

> **Status:** Design + decision. Diagnoses why the agent layer is disconnected
> and sets the **model-agnostic, provider-agnostic** direction. Reinforces the
> existing rule in `packages/config/src/env.ts` (_"provider name never appears
> in app code"_) — this doc makes the runtime obey it. No new platform concept.
> Companion to [`CAPABILITY_RESOLVER_AND_AGENT_MESH.md`](CAPABILITY_RESOLVER_AND_AGENT_MESH.md)
> and [`BUILT_VS_NEEDED_MAP_2026-07-29.md`](BUILT_VS_NEEDED_MAP_2026-07-29.md).

## 1. Why agents are disconnected (evidence)

| #   | Fault                                              | Evidence                                                                                                                                                                                                                                             |
| --- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Provider-agnostic layer is a stub**              | `iw-agent-runtime/src/ai-sdk-adapter.ts` — `complete()` throws _"AI SDK runtime adapter is not wired in this build"_; provider returns `[stub] no provider wired`. `runtime.ts` (`AISDKRuntime`) injects a provider (good) but only the stub exists. |
| 2   | **Live path hardcodes one provider**               | `ecosystem/ai-gateway.ts` — _"No OpenRouter. No external providers. All inference runs on the CF edge"_; only `@cf/*` models accepted.                                                                                                               |
| 3   | **Config contradicts code (silent override)**      | `wrangler.toml` `DEFAULT_CHAT_MODEL = "openrouter/x-ai/grok-4.1-fast"`, but `gatewayChat` accepts the env model only if it `startsWith("@cf/")`, else falls back to `CF_MODELS.PRIMARY` (Llama). The configured model is silently ignored.           |
| 4   | **`twin-orchestrator` + `agent-registry` unwired** | Bound by neither `services/gateway/wrangler.toml` nor `CORE_SERVICES`. Multi-agent reasoning / proposals / coordination (A2A) unreachable.                                                                                                           |
| 5   | **Activation is a threshold, not a lifecycle**     | `evaluateActivation` is called only inside `twin-agent.ts:188`; nothing registers/activates agents per tenant or for Customer Zero.                                                                                                                  |

Two model paths exist and disagree: the **stubbed** `AISDKRuntime` (`/v1/agent/invoke`)
and the **CF-only** `gatewayChat` (`/v1/twin/:userId/chat`, live via `env.AI`).

## 2. Decision — model-agnostic and provider-agnostic

- **One model-execution interface** for every agent (Twin, intelligence, generic
  runtime). No service hardcodes a provider. `ai-sdk-adapter.ts` is that
  interface; `ecosystem/ai-gateway.ts` becomes **one provider behind it**, not
  the whole world.
- **Model IDs are namespaced `provider/model`** and routed to the right client:
  - `@cf/meta/llama-3.3-70b…` → Cloudflare Workers AI (`env.AI`, no key)
  - `openrouter/x-ai/grok-4.1-fast` → OpenRouter (key binding)
  - `anthropic/claude-…` → Anthropic (key binding)
  - `openai/gpt-…` → OpenAI (key binding)
  - `ollama/…` → local/dev
- **Provider selection is config-driven**, resolved from the env SSOT
  (`packages/config`) and per-tenant runtime config — never a string literal in
  a handler. Provider **names never leak into app code** (existing env.ts rule).
- **Graceful fallback chain**, not a silent override: requested model → tenant
  default → platform default → CF primary, and every hop is logged/returned in
  the response `model` field (as `twin-agent.ts` already records).
- `packages/adk` (_"Agentic Development Kit — capability-first routing, agent
  registry"_) is the natural home for the provider registry + resolver.

## 3. Execution slices

1. **Real provider resolver** — implement `ai-sdk-adapter.ts` as a
   `provider/model` → client router (fetch-based; CF via `env.AI` needs no key,
   others read a secret binding). Remove the stub throw.
2. **Unify the live path** — route `gatewayChat` through the resolver; delete the
   `startsWith("@cf/")` guard and the "No OpenRouter" hardcode so
   `DEFAULT_CHAT_MODEL` is honored whatever its provider.
3. **Fallback + telemetry** — explicit fallback chain; log/return which provider
   and model actually served (no silent substitution).
4. **Wire the orchestrator** — bind `twin-orchestrator` + `agent-registry`
   (deploy lane + gateway/pool graph) so multi-agent + A2A become reachable.
5. **Activation lifecycle** — promote `evaluateActivation` from a per-invocation
   check to a tenant activation step for Customer Zero (register agents, warm
   TenantBrain DO, expose activation state), governance-gated.

## 4. Guardrails

- Provider API keys are **secrets** (Cloudflare Secrets Store bindings), never in
  code or committed env. The resolver reads bindings by capability, not by
  provider name in app logic.
- Agnostic ≠ ungoverned: agent actions with external effects still pass
  `prepare_action` → `approve_action`. Model choice never bypasses governance.
- The public MCP surface stays the 19 IW Spine Tools regardless of which model
  or provider backs the Twin.
