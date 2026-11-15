---
name: cloudflare-agent-tracing
description: Custom-harness agent tracing implementation for spineworkspace-live
  iw-agent-runtime
metadata:
  node_type: memory
  type: project
  originSessionId: sess_2e2e4d48-95da-47e3-9a38-921fd276dbb3
---

**Classification**: Custom harness (NOT Flue / AI SDK) — `ai-sdk-adapter.ts` is diagnostic stub returning `"[stub]"`; inference goes through `gatewayChat()` → `env.AI.run()` (Workers AI binding) or direct REST fallback.

**Files created/changed** in `/Users/nirmal/Github/spineworkspace-live/services/iw-agent-runtime/`:

- `src/tracing.ts` — NEW: `withAgentTurn`, `withChat`, `withToolCall`, `withToolApproval` wrappers around `tracing.enterSpan` from `cloudflare:workers`. Redacts credential-shaped keys, JSON-stringifies payloads (messages + tool args/results), preserves identity attrs (`gen_ai.agent.name/id`, `gen_ai.conversation.id`, `gen_ai.operation.name`).
- `src/runtime.ts` — `AISDKRuntime.invoke()` wrapped in `withAgentTurn`; provider call nested in `withChat`.
- `src/ecosystem/ai-gateway.ts` — Primary `gatewayChat` and `gatewayChatStream` invocations wrapped in `withChat` spans.
- `src/twin-agent.ts` — Four turn entrypoints (`chat`, `getMorningBrief`, `reason`, `dailyReflection`) each wrapped in `withAgentTurn`; private `*Turn` methods hold original logic.
- `wrangler.toml` — Added `[observability]` block with `traces.enabled=true, head_sampling_rate=1`.

**Pre-existing services preserved at 0.1 sampling** (per instructions):

- `services/intelligence/wrangler.toml`
- `services/knowledge/wrangler.toml`
- `services/pipeline/wrangler.toml`
- Root `wrangler.toml`

**New trace configs at 1.0** (full sampling while validating):

- `services/iw-agent-runtime/wrangler.toml`
- `services/twin-orchestrator/wrangler.toml`
- `services/schema-ai/wrangler.toml`
- `services/mcp-connector/wrangler.toml` (added traces to existing logs config)

**Span hierarchy emitted per turn**:

```
invoke_agent (gen_ai.operation.name=invoke_agent, gen_ai.agent.name=twin, gen_ai.conversation.id=<session>)
  └─ chat (gen_ai.operation.name=chat, gen_ai.request.model=@cf/meta/llama-3.3-70b-instruct-fp8-fast)
       └─ [platform spans: AI.run, fetch, KV, D1]
```

**Payload attrs recorded** (per "messages + tool payloads" choice):

- `gen_ai.input.messages`, `gen_ai.output.messages`, `gen_ai.system_instructions`
- `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result` (via `withToolCall`)
- `gen_ai.tool.name`, `iw.approval.decision` (via `withToolApproval`)

**Verification passed**:

- `tsc --noEmit` clean (after upgrading `@cloudflare/workers-types` to `5.20260825.1`)
- `wrangler deploy --dry-run` clean on all 4 new + 3 preserved trace configs
- `vitest run` — 2/2 tests pass

**Why**: Implements Cloudflare agent-setup tracing.md custom-harness contract for the Twin agent runtime. Twin is sole orchestrator (per architecture decision); all agent coordination flows through Twin.

**How to apply**: Deploy the four instrumented services. Run a sampled turn (call `TwinAgent.chat`), verify traces in Cloudflare Observability dashboard. Tune sampling from 1.0 to target rate (e.g., 0.1) once stable.
