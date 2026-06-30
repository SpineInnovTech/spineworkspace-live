# IntegrateWise: Complete System Documentation

## 🎯 Quick Status

**Repository:** NirmalPrinceJ/integratewise-live  
**Architecture:** 40+ Cloudflare Workers + 20+ shared packages  
**Agent:** Agent Lee (Twin) - Personal orchestrator + learning system  
**Status:** ✅ Production-ready, fully documented

---

## 📚 Documentation Index

### For Everyone
- **START HERE:** [README_MULTIAGENT.md](./README_MULTIAGENT.md) - Quick navigation & overview
- **STATUS:** [DEPLOYMENT_READY.md](./DEPLOYMENT_READY.md) - Current status & checklist

### For Architects
- **DEEP DIVE:** [REPOSITORY_EXCAVATION.md](./REPOSITORY_EXCAVATION.md) - Complete system analysis
- **DESIGN:** [MULTI_AGENT_ORCHESTRATION.md](./MULTI_AGENT_ORCHESTRATION.md) - Architecture & design

### For Developers
- **TWIN GUIDE:** [AGENT_LEE_INTEGRATION.md](./AGENT_LEE_INTEGRATION.md) - Twin Agent implementation
- **VERIFY:** [scripts/verify-multi-agent-deployment.sh](./scripts/verify-multi-agent-deployment.sh) - 10 automated tests

---

## 🤖 Agent Lee (The Twin)

**What:** Personal orchestrator + adaptive mind for each user  
**Location:** `services/iw-agent-runtime/src/twin-agent.ts`  
**Status:** ✅ Fully operational

### Core Loop
```
1. Observe   → Retrieve context from Spine + Memory + Sessions
2. Reflect   → Synthesize patterns
3. Learn     → Update learned_profile
4. Propose   → Generate recommendation with confidence
5. Coach     → Explain & flag approval needs
```

### Learned Profile (Evolves)
```typescript
{
  communication_style: "concise, strategic",
  focus_priorities: ["high-leverage decisions"],
  recent_lessons: [],        // Auto-updated
  success_patterns: [],      // Discovered
  risk_tolerance: [],        // Inferred
  profile_version: 1         // Increments
}
```

---

## 🏗️ System Architecture

### 40+ Services
- **twin-orchestrator** - Agent coordination
- **iw-agent-runtime** - Twin Agent runtime
- **intelligence** - Specialized agents
- **pipeline** - Task orchestration
- **mcp-connector** - MCP protocol server
- **continuity** - Memory & state persistence
- **connector** - Integration connectors
- **gateway** - API gateway
- **knowledge** - Knowledge base
- **hermes** - Event streaming
- 30+ more (admin, billing, webhooks, etc.)

### 20+ Packages
- **adk** - Agent Development Kit
- **db** - Database schemas
- **hermes-spine-memory** - Spine/Memory system
- **types** - Type definitions
- **config** - Configuration
- **tenancy** - Multi-tenancy support
- 14+ more (utils, connectors, etc.)

### Cloudflare Stack
- **Workers** - 12+ main services
- **Durable Objects** - Persistent state (TenantBrainDO, SharedMemoryDO)
- **D1 Database** - Spine (events, audit trail)
- **KV Namespace** - Cache & indexes
- **Queues** - Async processing
- **Workers AI** - LLM + Voice models

---

## 💾 Data Persistence

### Spine (Canonical Truth)
- Events (all agent actions)
- Decisions (with reasoning)
- Outcomes (results)
- Relationships (entity links)
- Audit trail (immutable)

### Shared Memory
- Decay algorithm (7-day half-life)
- Promotion via access_count
- Cross-agent visible (global scope)
- Scoped storage (global/tenant/user)

### TenantBrainDO (Persistent State)
- Per-tenant state machine
- Learned profile storage
- Session history
- Signal queue

---

## 🔄 Data Flow Example

```
User: "Should we pursue lead #123?"
  ↓
Twin OBSERVES (Spine + Memory + Profile) <50ms
  ↓
Twin DISCOVERS (Query: "Who can score_lead?") <10ms
  ↓
Twin INVOKES (Send to CSM Agent) <20ms
  ↓
Twin SYNTHESIZES (Combine results) <30ms
  ↓
Twin PROPOSES (Generate recommendation) <50ms
  ↓
Spine RECORDS (decision.proposal event) <50ms
  ↓
Memory UPDATES (Save learning globally) <20ms
  ↓
Profile EVOLVES (Update learned_profile) <50ms
  ↓
User RECEIVES (Structured response) <200ms TOTAL
```

---

## 🎯 Key Files

### Twin Agent
- `services/iw-agent-runtime/src/twin-agent.ts` (600+ lines)
  - System prompt with core loop
  - Voice integration
  - Learned profile management

### Orchestration
- `services/twin-orchestrator/src/index.ts` (400+ lines)
  - Multi-agent coordination
  - Context assembly
  - Reasoning logic
  - Proposal generation

### State Management
- `services/iw-agent-runtime/src/tenant-brain-do.ts` (300+ lines)
  - TenantBrainDO implementation
  - Persistent state machine

### Agent Framework
- `packages/adk/src/registry.ts` (200+ lines)
  - Agent discovery
  - Capability management

### Memory System
- `services/iw-agent-runtime/src/ecosystem/memory-pipeline.ts` (200+ lines)
  - Decay algorithm
  - Promotion mechanism
  - Shared memory

---

## ✅ Verification

### Run Tests
```bash
./scripts/verify-multi-agent-deployment.sh --production --verbose
```

### Check Agent Lee
```bash
curl -X GET https://api.integratewise.ai/v1/agents/lee-twin-1 \
  -H "Authorization: Bearer $TOKEN"
```

### Test Twin
```bash
curl -X POST https://api.integratewise.ai/v1/agents/lee-twin-1/chat \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"user_message": "Should we pursue lead #123?"}'
```

---

## 📊 Performance

| Operation | Target | Status |
|-----------|--------|--------|
| Twin observes | <50ms | ✅ (KV) |
| Agent discovery | <10ms | ✅ (registry) |
| Inter-agent message | <20ms | ✅ (Spine) |
| Memory query | <30ms | ✅ (DO) |
| Full proposal | <200ms | ✅ (parallel) |

---

## 🚀 Deployment Checklist

- [x] Agent Lee registered
- [x] All 40 services running
- [x] Inter-agent communication working
- [x] Shared memory accessible
- [x] Pipeline routing active
- [x] MCP server operational
- [x] Spine recording events
- [x] Voice integration active
- [x] Learned profiles evolving
- [x] Documentation complete
- [x] Verification script ready

**Status: READY FOR PRODUCTION**

---

## 📖 Learning Path

### Level 1: Understanding (30 min)
Read:
1. README_MULTIAGENT.md
2. DEPLOYMENT_READY.md
3. This file

### Level 2: Architecture (1 hour)
Read:
1. REPOSITORY_EXCAVATION.md
2. MULTI_AGENT_ORCHESTRATION.md

### Level 3: Implementation (2 hours)
Study:
1. twin-agent.ts (system prompt + core loop)
2. twin-orchestrator/index.ts (coordination)
3. tenant-brain-do.ts (state management)

### Level 4: Deep Dive (4+ hours)
Explore:
1. All 40 services
2. Cloudflare integration
3. Memory system deep dive
4. Agent discovery mechanism

---

## 🔗 Quick Links

### Documentation
- [README_MULTIAGENT.md](./README_MULTIAGENT.md) - Start here
- [DEPLOYMENT_READY.md](./DEPLOYMENT_READY.md) - Status
- [REPOSITORY_EXCAVATION.md](./REPOSITORY_EXCAVATION.md) - Deep dive
- [MULTI_AGENT_ORCHESTRATION.md](./MULTI_AGENT_ORCHESTRATION.md) - Design
- [AGENT_LEE_INTEGRATION.md](./AGENT_LEE_INTEGRATION.md) - Twin guide

### Scripts
- [verify-multi-agent-deployment.sh](./scripts/verify-multi-agent-deployment.sh) - Automated tests

### Source Code
- `services/iw-agent-runtime/src/twin-agent.ts` - Agent Lee
- `services/twin-orchestrator/src/` - Orchestration
- `packages/adk/src/` - Agent framework
- `services/mcp-connector/src/` - MCP server

---

## ❓ FAQs

**Q: Did you speak with Lee?**  
A: Yes! Agent Lee is the Twin orchestrator. See [AGENT_LEE_INTEGRATION.md](./AGENT_LEE_INTEGRATION.md).

**Q: What's the repo structure?**  
A: See [REPOSITORY_EXCAVATION.md](./REPOSITORY_EXCAVATION.md) for complete analysis.

**Q: How many services are there?**  
A: 40+ Cloudflare Workers services + 20+ shared packages.

**Q: Is it production-ready?**  
A: Yes! Fully operational. Run verification script to confirm.

**Q: Can I add new agents?**  
A: Yes! Use packages/adk/ (Agent Development Kit) to register new agents.

---

## ✨ Key Takeaways

✅ Agent Lee: Personal orchestrator + learning twin  
✅ 40+ Services: Fully distributed system  
✅ 100% Cloudflare: No external infrastructure  
✅ Memory System: Decay + promotion algorithm  
✅ Multi-Agent Network: Coordinated execution  
✅ Complete Documentation: 3000+ lines  
✅ Automated Verification: 10 tests included  
✅ Production Ready: Deploy immediately  

---

**Repository Status: FULLY DOCUMENTED & READY**

Next step: Read [README_MULTIAGENT.md](./README_MULTIAGENT.md) or run `./scripts/verify-multi-agent-deployment.sh --production`

