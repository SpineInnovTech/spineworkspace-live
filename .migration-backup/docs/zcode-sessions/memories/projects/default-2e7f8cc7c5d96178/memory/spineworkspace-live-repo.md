---
name: spineworkspace-live-repo
description: spineworkspace/spineworkspace-live repo structure, key services, and
  implementation status
metadata:
  node_type: memory
  type: project
  originSessionId: sess_2e2e4d48-95da-47e3-9a38-921fd276dbb3
---

**Repo**: `gh repo clone spineworkspace/spineworkspace-live` → `/Users/nirmal/Github/spineworkspace-live/`

## Key Services (model-calling)

| Service               | Path                          | Observability                     | Inference Path                        |
| --------------------- | ----------------------------- | --------------------------------- | ------------------------------------- |
| **iw-agent-runtime**  | `services/iw-agent-runtime/`  | NEW: traces @ 1.0                 | `gatewayChat` → `env.AI.run()` / REST |
| **intelligence**      | `services/intelligence/`      | EXISTING: traces @ 0.1            | `/v1/chat/completions` hop            |
| **knowledge**         | `services/knowledge/`         | EXISTING: traces @ 0.1            | `env.AI.run()` for embeddings         |
| **twin-orchestrator** | `services/twin-orchestrator/` | NEW: traces @ 1.0                 | service bindings → intelligence       |
| **schema-ai**         | `services/schema-ai/`         | NEW: traces @ 1.0                 | —                                     |
| **mcp-connector**     | `services/mcp-connector/`     | NEW: traces @ 1.0 (added to logs) | —                                     |

## iw-agent-runtime Implementation Details

**Key files**:

- `src/twin-agent.ts` — `TwinAgent extends Agent<Env, TwinState>` (DO), 4 callable turns: `chat`, `getMorningBrief`, `reason`, `dailyReflection`
- `src/tenant-brain-do.ts` — `TenantBrainDO extends DurableObject` — governance state (signals, executions, approvals, alarms)
- `src/runtime.ts` — `AISDKRuntime.invoke()` — turn boundary for non-DO callers
- `src/ecosystem/ai-gateway.ts` — `gatewayChat`/`gatewayChatStream`/`gatewayEmbed` — Workers AI binding + REST fallback
- `src/ecosystem/continuity.ts` — `assembleContinuity`, `continuityContext` — Spine Fabric context assembly
- `src/activation.ts` — `evaluateActivation` — Twin activation gate (R8/R12)
- `src/ai-sdk-adapter.ts` — DIAGNOSTIC STUB only (`generateText`/`streamText` return "[stub]")

**wrangler.toml bindings**: `AI` (remote=true), `D1` (spine-cache), `KV` (CACHE), service bindings (INTELLIGENCE, PIPELINE, CONTINUITY, CONNECTOR, KNOWLEDGE), `DEFAULT_CHAT_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-fast`

**Durable Objects**: `TWIN_AGENT` (TwinAgent), `DISCOVERY_AGENT`, `SCHEMA_AGENT`, `HANDOFF_TIMEOUT`

**Package.json**: `agents@^0.15.0`, `hono@^4.6.0`, `zod@^3.23.0`, `wrangler@4.76.0`, `typescript@^6.0.3`, `@cloudflare/workers-types@5.20260825.1` (upgraded for tracing API)

**Root package.json**: `ai@^7.0.47` (monorepo), `wrangler@4.76.0`

**apps/web**: `ai@5.0.115` + `@ai-sdk/*@^4.x` — BELOW supported range (must ask before upgrade)

## Documentation Wiki

Separate repo: `/Users/nirmal/Github/Spineworkspace-docs-wiki.zip` → extracted at `/tmp/iw-docs-wiki/Spineworkspace-docs-wiki/`

- Mintlify-based, deploys to `docs.spineworkspace.com`
- `docs.json` sidebar config with tabs: Home, Get Started, The Problem, The Solution, Product, Agents & AI, Integrations, Resources, Security & Governance, Company
- **Three-View Abstraction Model**: Level 1 (ONE VIEW - public), Level 2 (OPERATOR VIEWS - partial), Level 3 (HIDDEN SYSTEM - never exposed)
- Internal agents docs: `internal/agents/{spine-agent-network,core-agents,domain-agents}.mdx`
  - `spine-agent-network.mdx` — Twin-centric, 3-level hierarchy (~120+ agents: 5 core + 29+ domain + 5 sub-patterns), context-first handoffs, governed execution
  - `core-agents.mdx` — 5 always-active: Twin, Schema, Coworker, Discovery, Triage. 3-layer arch: Control (Intent/Context/Governance) → Execution (Task/Handoff/Monitor) → Integration (Spine/MCP/Other Agents)
  - `domain-agents.mdx` — 7 categories: Research(4), Browser(4), Coding(4), Software Factory(8), Marketing(4), Content(3), Personal(3) = 30+ specialists
- Architecture index: `architecture/README.mdx` with canonical authority hierarchy (SYSTEM_ARCHITECTURE_CANONICAL.md primary), constitutions, data models, MCP/connector mesh, deployment

**Why**: This is the working repo for all Cloudflare Workers services. The tracing implementation targets the model-calling services above. The wiki documents the intended architecture that the code implements.

**How to apply**: When working on spineworkspace-live, reference this structure. The `iw-agent-runtime` is the primary Twin runtime; `intelligence` is the chat/completions hop; `twin-orchestrator` coordinates via service bindings. Cross-reference wiki's internal agents docs when designing new agents or modifying Twin behavior.
