# IntegrateWise Platform Thesis

**Constitutional Document - Canonical Reference**

This document defines the foundational principles that govern all platform architecture decisions.

---

## Core Principle

**Frontends are disposable projections of arbitrary feature combinations, not products.**

The platform is a composition engine. Every surface—dashboard, mobile app, AI assistant, embedded widget, integration—is dynamically composed from an immutable capability graph. When business needs change, we don't rebuild products. We compose new projections.

---

## The Thesis: Eight Principles

### 1. One Platform, Many Projections

**Every user-facing surface is a projection—an arbitrary composition of capabilities.**

- Workspace dashboard = { overview + execution + intelligence + collaboration }
- Mobile app = { tasks + timeline + notifications }
- AI assistant = { memory + signals + capabilities + approvals }
- Executive dashboard = { metrics + goals + forecast + approvals }
- Brainstorm interface = { ideas + memory + search + collaboration }
- Developer API = { webhooks + schema + logs + documentation }

**Each projection selects only the capabilities it needs. No projection knows about the others.**

Consequence: Adding a new product means defining a new projection shape, not rebuilding the backend.

---

### 2. Frontends are Stateless Renderers

**The frontend receives a DTO. It renders. That's it.**

The frontend has zero business logic. It does not:
- Decide what data to fetch
- Know service topology
- Orchestrate capabilities
- Implement decision logic
- Cache data (except UI state)

The frontend does:
- Accept a projection DTO
- Render semantic sections
- Emit user intents
- Display loading/error states

Consequence: Swap the frontend, plug in the same backend. Everything works.

---

### 3. Projection Context as the Request Contract

**Every request carries complete context. The backend uses it to assemble only what's needed.**

```typescript
ProjectionContext {
  tenant_id              // Who owns the data
  workspace_id           // Which workspace
  user_id                // Who's requesting
  role                   // What can they access (viewer/editor/admin)
  permissions            // What they can change
  device                 // web/mobile/slack/vscode/assistant
  features               // What's enabled for this tenant
  tier                   // Free/pro/enterprise
  projection_type        // workspace/mobile/executive/developer
}
```

The backend filters, limits, and optimizes based on context. Role-based data filtering happens at projection time, not in the frontend.

---

### 4. Semantic Sections, Not Widgets

**Projections are organized by semantic purpose, not technical implementation.**

**Don't do:**
```typescript
{
  health_score_card: {...},
  kpi_cards: {...},
  task_list: {...},
  activity_feed: {...},
}
```

**Do:**
```typescript
{
  overview: {
    health_score,
    metrics,
    kpis,
  },
  execution: {
    tasks,
    workflows,
    queue,
  },
  intelligence: {
    signals,
    insights,
    recommendations,
  },
  collaboration: {
    activity,
    shared_items,
  },
  search: {...},
}
```

Sections are stable. Widgets within them can change. A new feature gets added to a section, not as a new widget.

---

### 5. Tier Structure: Capabilities, Not Subscriptions

**Capabilities are layered by availability, not cost.**

```
Tier 1 (Required): health, metrics, tasks, activity, signals
Tier 2 (Optional): calendar, email, documents, webhooks
Tier 3 (Future): advanced intelligence, compliance, custom workflows
```

A projection declares which tiers it needs. The backend assembles from available capabilities. Customers upgrade by enabling tiers, not by switching plans.

---

### 6. The LOOP: Observe → Understand → Propose → Govern → Execute → Writeback

**All platform operations follow this cycle.**

Every user action flows through the LOOP:

1. **Observe**: Gather all relevant signals from capabilities (memory, history, current state)
2. **Understand**: Use intelligence to comprehend intent, context, constraints
3. **Propose**: Generate courses of action with confidence scores
4. **Govern**: Apply approval gates (role-based, rule-based, AI-based)
5. **Execute**: Perform approved actions atomically
6. **Writeback**: Update memory with outcomes for future decisions

The frontend sends an intent. The LOOP processes it. The frontend receives a projection delta.

---

### 7. Service Topology is an Implementation Detail

**Frontends never know about service names or boundaries.**

Never expose:
- "Call service X at endpoint Y"
- "Wait for availability from Z"
- "Distributed query across A, B, C"

Instead: The projection engine orchestrates. The frontend receives a DTO.

If tomorrow we:
- Merge two services
- Split one service into three
- Swap implementations
- Change persistence layers

The frontend DTOs don't change. The frontend doesn't break.

---

### 8. Composability Over Configuration

**Every capability is an independent, composable unit.**

Each capability:
- Has a clear interface (input/output)
- Implements idempotency
- Provides observability (logs, metrics, traces)
- Can fail safely (circuit breaker, graceful degradation)
- Can be versioned independently
- Can be tested in isolation

Composing capabilities into projections is done through deterministic, testable logic, not configuration files.

---

## Implications for Architecture

### For Backend Engineers

**Your job is to:**
1. Build capabilities (isolated, well-defined, testable)
2. Implement facades that compose capabilities into projections
3. Execute the LOOP (observe → understand → propose → govern → execute → writeback)
4. Maintain semantic consistency (if frontend asks for health_score, it must mean the same thing everywhere)

**You don't:**
- Build UI-specific logic
- Make frontend-specific optimizations
- Couple to frontend technology choices
- Expose implementation details

### For Frontend Engineers

**Your job is to:**
1. Accept projection DTOs
2. Render semantic sections
3. Emit user intents
4. Display states (loading, error, empty)

**You don't:**
- Orchestrate backend calls
- Know service topology
- Implement business logic
- Cache domain data

### For Product Managers

**You can:**
- Define new projections (new feature combinations)
- Rearrange capabilities (new semantic sections)
- Gate capabilities by role/tier
- Compose entirely new products in hours

**You can't (by design):**
- Add features that require backend changes (they're already capabilities)
- Have tech debt prevent new projections (facade layer abstracts it)
- Have frontend/backend teams block each other (clear contract via DTO)

---

## Verification Checklist

Every implementation must satisfy:

- [ ] Frontend receives exactly one DTO per request
- [ ] Frontend contains zero business logic
- [ ] Service names don't appear in frontend code
- [ ] Projection sections are semantic (not widget names)
- [ ] Context is carried through the entire request
- [ ] Approval gates are present before state change
- [ ] Capabilities are individually testable
- [ ] DTOs are versioned and backward compatible
- [ ] Each tier has well-defined capabilities
- [ ] LOOP is fully implemented (O→U→P→G→E→W)

---

## Anti-Patterns (What We Don't Do)

1. **"Frontend calls three services to assemble a feature"** ❌
   - Backend creates a facade that composes them

2. **"Let's add a config file for which features to show"** ❌
   - Backend implements capability gating in the facade

3. **"We need a separate API for mobile"** ❌
   - Same projection, different context (device='mobile')

4. **"Let's cache this in the frontend"** ❌
   - Projection is the cache

5. **"Widgets should know about each other"** ❌
   - They're isolated sections of the projection

6. **"Users can select which widgets they see"** ❌
   - Projections are server-defined based on role/tier

7. **"Business logic can live in the frontend"** ❌
   - All logic lives in facades and capabilities

---

## The Platform Stack (Implementation)

```
Layer 1: Capabilities (Core Logic)
  ├─ Adaptive Spine (health, metrics, reasoning)
  ├─ Workspace Service (entities, tasks, workflows)
  ├─ Connector Platform (email, calendar, drive, etc)
  ├─ Intelligence Service (signals, insights, recommendations)
  ├─ Memory Service (long-term context, learning)
  ├─ Governance Service (approvals, rules, compliance)
  └─ Workflow Runtime (execute approved actions)

Layer 2: Projection Facades (Business Assembly)
  ├─ Workspace Facade → WorkspaceProjection
  ├─ MobileApp Facade → MobileProjection
  ├─ Executive Facade → ExecutiveProjection
  ├─ Developer Facade → DeveloperProjection
  ├─ Assistant Facade → AssistantProjection
  └─ [New Product] Facade → [Custom]Projection

Layer 3: Gateway (HTTP Boundary)
  ├─ POST /projection → Load any projection
  ├─ POST /capability/:id → Call specific capability
  └─ WebSocket /live → Projection streaming

Layer 4: Frontends (Stateless Renderers)
  ├─ Web Dashboard
  ├─ Mobile App
  ├─ AI Assistant
  ├─ Slack Bot
  ├─ VSCode Extension
  └─ Any Arbitrary Composition
```

---

## How This Thesis Prevents Architectural Mistakes

**Scenario 1: "We need a new dashboard for customer success"**

Traditional approach:
- Hire frontend engineer
- Hire backend engineer
- Implement new features
- Months of coupling work

Thesis approach:
- Define new facade (combines existing capabilities)
- Define new projection shape
- New dashboard reads same backend
- Days of work

**Scenario 2: "Mobile is too slow"**

Traditional approach:
- Optimize mobile-specific endpoints
- Add caching layer
- Separate mobile backend
- Coupling increases

Thesis approach:
- Pass device context
- Facade optimizes for mobile (smaller payloads, pre-computed)
- Same backend, optimized projection
- Coupling stays zero

**Scenario 3: "We need to restrict what executives can see"**

Traditional approach:
- Add access control throughout backend
- Add filters in every endpoint
- Test every path
- Fragile and error-prone

Thesis approach:
- Set role in context
- Facade filters at projection time
- Single place to verify
- Safe and maintainable

---

## Success Criteria

The platform is successful when:

1. **New projections can be defined without backend changes** ✓
2. **Frontends contain zero business logic** ✓
3. **Service topology changes don't break frontends** ✓
4. **Capabilities are independently deployable** ✓
5. **Any role combination can be gate at projection time** ✓
6. **The LOOP is observable end-to-end** ✓
7. **DTOs are the single source of truth** ✓
8. **Architects can reason about the system holistically** ✓

---

## References

- CANONICAL_ARCHITECTURE.md - How the thesis is implemented
- CANONICAL_STATE.md - Current reality vs. thesis
- PHASE_1_COMPLETE.md - Dashboard (first projection)
- PHASE_2A_COMPLETE.md - Facade layer (business assembly)

---

**Last Updated:** Phase 2a complete
**Maintainer:** Platform Architecture
**Status:** Frozen and canonical
