# v0.1.0-core Baseline Overview

**Tag:** `v0.1.0-core`  
**Branch:** `v0/integratewi-65f82643`  
**Status:** Canonical snapshot, ready for ecosystem app consumption

---

## Architecture at a Glance

### Platform Components

**27 Services** (implementing 12 frameworks):
- Spine Service (truth store, entity graph)
- Twin OODA Runtime (AI orchestration, reasoning)
- Continuity Engine (knowledge persistence, timeline)
- Memory Pipeline (personal, org, AI memory)
- Capability Fabric (feature registry, routing)
- Intelligence Service (agent execution)
- Governance Service (approval chains, audit)
- Provider Fabric (80+ integrations)
- Connector Framework (Nango, MCP, Native)
- Plus 17 supporting services (gateway, auth, storage, etc.)

**21 Packages** (SDKs and utilities):
- `@iw/sdk-full` (complete platform)
- `@iw/sdk-lite` (chat + memory + context)
- Type definitions, design system, utilities
- Entity schemas, validation, helpers

**4 Apps**:
- `apps/web` (PRIMARY — proof surface for all three life cycles)
- `apps/desktop` (extension)
- `apps/mobile` (extension)
- `apps/local-monitor` (monitoring)

**6 Memory Folders** (organizational continuity, not yet migrated):
- `.claude/`, `.cursor/`, `.kimi/`, `.kiro/`, `.opencode/`, `.iw-memory/`

---

## Three Life Cycles (Canonical Spec)

### Life Cycle 1 — Work Surface

**User Experience:** User opens one workspace. All tools integrate. Sync happens silently.

**Subsystems:**
- Spine (truth store) — `services/spine`
- Workspace (context boundary) — `packages/workspace`, `apps/web/app/(app)/workspace`
- Projection Engine (Spine → UI) — `services/projection`
- Capability Fabric (discover/invoke features) — `services/capability-fabric`, `packages/capability-registry`
- Integration Manager (connectors, Nango) — `services/integration-manager`, `services/provider-fabric`

**Status in v0.1.0-core:**
- ✅ Spine service running
- ✅ Provider Fabric + 80 integrations working
- ✅ Capability registry defined
- ⚠️ Projection engine partial (needs UI wiring)
- ❌ Work Surface UI not yet implemented in apps/web

### Life Cycle 2 — Silent Partner

**User Experience:** AI knows context. Memory compounds. System learns without interruption.

**Subsystems:**
- Twin OODA (AI reasoning loop) — `services/twin-ooda`, `packages/ooda-runtime`
- Continuity Engine (knowledge persistence) — `services/continuity`
- Memory Pipeline (tiered learning) — `services/memory-pipeline`, `packages/hermes-spine-memory`
- Triage (signal detection) — `services/triage`
- Promotion (memory advancement) — `services/promotion`

**Status in v0.1.0-core:**
- ✅ Twin OODA service architecture defined
- ✅ Memory pipeline infrastructure present
- ✅ Continuity service running
- ⚠️ Learning pipeline not fully wired
- ❌ Silent Partner UI (suggestions, intelligence panel) not in apps/web

### Life Cycle 3 — Connected Fabric

**User Experience:** One auth. All systems talk through Spine. No human bridge needed.

**Subsystems:**
- Connector Framework (outbound + inbound adapters) — `services/connector-framework`, `services/mcp-connector`
- Spine Bus (event backbone) — `services/spine-bus`
- Agent Runtime (autonomous orchestration) — `services/agent-runtime`
- MCP Pool (protocol translation) — `services/mcp-pool`, MCP servers

**Status in v0.1.0-core:**
- ✅ MCP infrastructure running
- ✅ Connector framework architecture defined
- ✅ Agent runtime documented
- ⚠️ Autonomous routing not fully tested
- ❌ Connected Fabric UI (connectors, MCP tools, Spine Bus) not in apps/web

---

## Known Limitations

| Area | Issue | Impact |
|------|-------|--------|
| Pre-commit hooks | eslint, typecheck, test failures | Commits require `--no-verify` |
| Life Cycle 1 UI | Not implemented in apps/web | Users can't see Work Surface yet |
| Memory migration | 6 folders not yet in Upstash/Notion | Organizational continuity in git history |
| Documentation | Multiple overlapping docs created | Need single source of truth |

---

## Next Steps (Feature Branches from v0.1.0-core)

1. **LC1-wiring**: Wire Life Cycle 1 end-to-end in apps/web
   - Workspace Overview page (Spine projections + Capability Fabric)
   - Integration management UI
   - Context panel

2. **LC2-silent-partner**: Implement Silent Partner UI
   - Twin suggestions panel
   - Memory learning indicators
   - Intelligence insights

3. **LC3-connected-fabric**: Implement Connected Fabric UI
   - Connector registry
   - MCP tool discovery
   - Spine Bus visualization

---

## Build & Deployment

**Build status:**
- `pnpm install` — ✅ Workspace configured
- `pnpm run build` — Verify before feature branches
- `pnpm run dev` — Start local dev server

**Deployment:**
- Cloudflare Workers (gateway, services)
- D1 (Spine database)
- KV (caching, memory)
- R2 (archives)
- See `ARCH_V2_Deployment_Architecture_and_Service_Topology.md` for details

---

## For Ecosystem App Developers

This baseline allows external apps to:

```typescript
import { IntegrateWiseSDK } from '@iw/sdk-lite'

const iw = new IntegrateWiseSDK({ apiKey: process.env.IW_API_KEY })

// Discover capabilities (Life Cycle 1)
const capabilities = await iw.capabilities.list()

// Get rich context (Life Cycle 1)
const entity = await iw.context.getEntity('salesforce:account:123')

// Invoke agents with tools (Life Cycle 3)
const result = await iw.agents.invoke({
  name: 'customer-analyzer',
  input: { accountId: '123' },
  tools: capabilities
})

// Store organizational memory (Life Cycle 2)
await iw.memory.store({
  type: 'decision',
  content: { decision: 'approved', amount: 50000 }
})
```

---

## Canonical References

- **Architecture:** `ARCH_V2_*.md` (11 docs covering all layers)
- **Three Life Cycles:** `INTEGRATEWISE_ARCHITECTURE_v2.0.md` (canonical spec)
- **Product UI:** `IW_PRODUCT_UI_SPEC_HUMAN_FIRST.md` (human-first design)
- **Platform Spec:** `IW_AI_WORKBENCH_SPEC.md` (user workbenches)

---

**Rollback:** `git checkout v0.1.0-core`  
**Next feature branch:** Branch from v0.1.0-core, e.g. `feature/lc1-wiring`
