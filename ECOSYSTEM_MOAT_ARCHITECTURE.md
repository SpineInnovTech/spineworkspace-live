# Ecosystem Architecture: Moat-Aware Design

## The Core Insight

IntegrateWise's moat is **NOT** the technology stack or UI. The moat is what accumulates over time:

1. **Continuity Memory** — The user's digital twin (deepest moat)
2. **Cross-Tool Entity Graph** — Institutional knowledge mapping
3. **Workflow Intelligence** — OODA loop training on user patterns
4. **Ecosystem Network Effects** — More apps = more data = better AI
5. **HITL Trust** — Brand promise of human-centered AI
6. **Governance Depth** — Compliance and audit infrastructure

**Key principle**: A competitor can copy the UI in 6 months. They cannot copy 2 years of accumulated user memory and entity mappings.

Therefore, the ecosystem architecture must:
- **Maximize continuity sharing** across apps (all apps feed the moat)
- **Enable capability fabric** for tool-to-tool communication
- **Support agent communication** across app boundaries
- **Build institutional knowledge** that grows with ecosystem scale

---

## The Ecosystem as a Moat Multiplication Engine

Instead of 1 monolithic app accumulating data, you have N ecosystem apps all feeding into the **shared continuity layer**.

```
Old Model (Monolithic):
  App (Platform) → Accumulates memory
  Result: One user's context

New Model (Ecosystem):
  Chat App → Feeds memory
  Docs App → Feeds memory
  Blog App → Feeds memory
  Ops App → Feeds memory
  Custom Apps → Feed memory
  ↓
  Shared Continuity Layer (MOAT)
  Result: One user's context × N apps = N× richer context
```

**The magic**: Each app interaction enriches the entity graph and memory for ALL apps. A user's chat patterns inform their docs search. Their approval patterns in ops inform their workflow routing in platform.

---

## The Shared Layers (The Moat Layer)

These layers are **shared** across all ecosystem apps:

```
SHARED ACROSS ALL APPS:
├─ Continuity Layer (The Moat)
│  ├─ User Memory (accumulated interactions)
│  ├─ Entity Graph (cross-tool mappings: Salesforce ↔ Slack ↔ GitHub)
│  ├─ Workflow Patterns (user's OODA tendencies)
│  └─ Context Spine (the SSOT for user state)
│
├─ Identity Layer (Shared)
│  ├─ Clerk auth (single sign-on)
│  ├─ Tenant resolution (which org is this?)
│  └─ RBAC (who can do what?)
│
└─ Governance Layer (Shared)
   ├─ Policies (enforce across all apps)
   ├─ Approval gates (consistent requirements)
   └─ Audit trails (compliance for all apps)
```

**Apps do NOT own continuity data.** They read from it, write to it, but the platform owns it. This is intentional—it prevents data silos and enables cross-app intelligence.

---

## App-Specific vs. Platform-Shared

```
PLATFORM OWNS (Shared Moat):
├─ User memory (all interactions)
├─ Entity graph (cross-tool mappings)
├─ Workflow patterns (OODA training)
├─ Contact relationships
├─ Approval history
└─ Audit logs

APPS OWN (Private):
├─ Chat messages (app-specific)
├─ Doc pages (app-specific)
├─ Blog posts (app-specific)
├─ Internal ops data (app-specific)
└─ Custom app data (app-specific)
```

**Rule**: If it's cross-app useful, it lives in continuity. If it's app-specific, it's private to that app.

---

## Capability Fabric: How Tools Communicate

The **Capability Fabric** is the mechanism for tool-to-tool communication across app boundaries:

### Example: Chat App Needs to Reference a Docs Page

```
User in Chat: "Summarize the onboarding docs for this new hire"

Chat App:
  1. Sends: CapabilityRequest("knowledge.search", query="onboarding")
  2. Receives: [List of docs from docs app]
  3. Sends: CapabilityRequest("intelligence.summarize", docs=[...])
  4. Returns: Summary to user
  5. Writes to continuity: "User referenced onboarding docs"

Result: 
  - Chat gets docs from docs app (without owning the data)
  - Platform learns user cares about onboarding (continuity updates)
  - Future: Platform can suggest onboarding resources proactively
```

### Example: Ops App Needs to Execute a Workflow

```
User in Ops Dashboard: "Trigger the monthly review process"

Ops App:
  1. Sends: CapabilityRequest("pipeline.execute", workflow="monthly-review")
  2. Gateway routes to: pipeline service
  3. Pipeline executes and returns: Status + execution log
  4. Ops displays: Status to user
  5. Writes to continuity: "User triggered monthly review"

Result:
  - Ops doesn't own pipeline (just calls it)
  - Platform learns user's workflow timing (continuity updates)
  - Future: Platform can auto-suggest review time
```

### SDK Exposes Capability Fabric

```typescript
// Example: @iw/sdk-lite (Chat SDK)

import { IntegrateWise, CapabilityRequest } from '@iw/sdk-lite';

const iw = new IntegrateWise(options);

// Call any capability exposed by the platform
const docs = await iw.executeCapability({
  type: 'knowledge.search',
  query: 'onboarding',
  tenant_id: userTenantId,
});

// Call intelligence for summarization
const summary = await iw.executeCapability({
  type: 'intelligence.summarize',
  content: docs,
  user_id: userId,
});

// Platform automatically captures this in continuity
// (memory, entity graph, workflow patterns all update)
```

---

## Agent Communication: Cross-App Collaboration

Agents in different apps can collaborate via the capability fabric:

### Example: Multi-App Agent Workflow

```
Platform Agent (knows user's patterns):
  "User needs onboarding docs for new hire"
  
  1. Asks Chat Agent: "Compose welcome message"
  2. Chat Agent calls: CapabilityRequest("intelligence.draft_message")
  3. Calls Docs Agent: "Find onboarding docs for new hire"
  4. Docs Agent calls: CapabilityRequest("knowledge.search")
  5. Calls Ops Agent: "Log new hire in system"
  6. Ops Agent calls: CapabilityRequest("pipeline.execute", workflow="new_hire_onboarding")
  
Result: One user request triggers intelligent actions across 4 apps
Platform learns: User's new hire pattern, docs they reference, ops workflows
Continuity updates: Entity graph adds "new_hire_X", workflow patterns enriched
```

### SDK Exposes Agent Communication

```typescript
// Example: @iw/sdk-full (Platform SDK)

import { IntegrateWise, Agent } from '@iw/sdk-full';

const iw = new IntegrateWise(options);

// Your app's agent
const myAgent = new Agent({
  name: 'docs_agent',
  tools: [
    { name: 'search', fn: searchDocs },
    { name: 'retrieve', fn: retrievePage },
  ],
});

// Register with platform
await iw.registerAgent(myAgent);

// Platform can now call your agent's tools
// Other agents can call your agent's tools
// All interactions feed the continuity moat

// Listen for cross-app agent requests
myAgent.on('toolCall', async (request) => {
  // Another agent asked us to do something
  const result = await myAgent.executeTool(request.toolName, request.args);
  return result;
  // Platform logs: "docs_agent called by platform_agent"
  // Continuity updates with this interaction
});
```

---

## Knowledge Sharing: How Apps Contribute to the Moat

Each app interaction contributes to the shared knowledge base:

### Knowledge Flows

```
Chat App:
  User chats about "quarterly planning"
  → Continuity captures: Topics discussed, decisions made, references
  → Entity graph updates: Links "user" to "quarterly_planning" workflow

Docs App:
  User searches for "quarterly planning template"
  → Continuity captures: Search queries, pages viewed, time spent
  → Entity graph updates: Links "quarterly_planning" to "template_123"

Ops App:
  User schedules "quarterly planning review"
  → Continuity captures: Timing, participants, approval flow
  → Entity graph updates: Links "quarterly_planning" to "review_process"

Platform Core:
  User approves quarterly plan
  → Continuity captures: Decision made, approval chain, final state
  → Entity graph updates: Links all above into one workflow instance

Result: Platform now knows this user's quarterly planning is:
  - Discussed in chat (topics: revenue, strategy, hiring)
  - Uses template from docs
  - Scheduled in ops with specific participants
  - Approved via formal workflow
  
Future: When next quarter approaches, platform can proactively suggest:
  "Time for quarterly planning? Here are last year's docs, participants, and timeline"
```

### Continuity Service: The Knowledge Hub

```typescript
// What continuity tracks across all apps

interface ContinuityEntry {
  timestamp: Date;
  user_id: string;
  tenant_id: string;
  
  // Where the interaction happened
  app: 'chat' | 'docs' | 'blog' | 'ops' | 'platform';
  
  // What happened
  action: 'search' | 'execute' | 'approve' | 'discuss' | 'create';
  entity_type: 'document' | 'workflow' | 'decision' | 'contact' | 'resource';
  entity_id: string;
  
  // Context for ML
  context: {
    topic?: string;
    sentiment?: 'positive' | 'negative' | 'neutral';
    urgency?: 'low' | 'medium' | 'high';
    outcome?: string;
  };
  
  // For cross-app linking
  related_entities: {
    tool: string; // 'salesforce', 'slack', 'github'
    remote_id: string;
  }[];
}

// Query across all apps
const planning_history = await continuity.query({
  user_id: userId,
  entity_type: 'workflow',
  entity_id: 'quarterly_planning',
  limit: 100,
});

// Returns: All interactions across ALL APPS related to quarterly planning
// Chat discussions, docs viewed, ops scheduling, approvals, etc.
```

---

## SDK Composition Reflects Moat Strategy

Each SDK variant determines **what continuity data an app can access**:

```typescript
// @iw/sdk-minimal (Identity + tenant)
// Can read/write: User identity, tenant context only
const identity = await sdk.getCurrentUser(); // ✓
const continuity = await sdk.getContinuity(); // ✗ Not available

// @iw/sdk-lite (Chat + memory)
// Can read/write: Chat-relevant memory, general continuity
const memory = await sdk.getUserMemory({ scope: 'chat' }); // ✓
const entityGraph = await sdk.getEntityGraph(); // Limited to chat scope

// @iw/sdk-content (Docs + knowledge)
// Can read/write: Docs-relevant memory, knowledge base
const knowledge = await sdk.getKnowledge(); // ✓
const searchHistory = await sdk.getContinuity({ app: 'docs' }); // ✓

// @iw/sdk-full (All capabilities)
// Can read/write: Full continuity, all entity graphs, all workflows
const fullContinuity = await sdk.getContinuity(); // ✓
const allAgents = await sdk.listAgents(); // ✓
const allWorkflows = await sdk.listWorkflows(); // ✓
```

---

## Database Schema: Shared vs. Private

```sql
-- SHARED TABLES (Continuity Layer - The Moat)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  clerk_id VARCHAR,
  created_at TIMESTAMP
);

CREATE TABLE continuity_entries (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users,
  tenant_id UUID,
  app VARCHAR,
  action VARCHAR,
  entity_type VARCHAR,
  entity_id VARCHAR,
  context JSONB,
  created_at TIMESTAMP
);

CREATE TABLE entity_graph (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users,
  tenant_id UUID,
  entity_type VARCHAR,
  entity_id VARCHAR,
  mapped_tools JSONB, -- { "salesforce": "id_123", "slack": "ch_456" }
  created_at TIMESTAMP
);

CREATE TABLE workflow_patterns (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users,
  pattern_type VARCHAR, -- 'approval', 'escalation', 'timing'
  pattern_data JSONB,
  confidence FLOAT,
  created_at TIMESTAMP
);

-- APP-SPECIFIC TABLES (Private)
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users,
  content TEXT,
  created_at TIMESTAMP
);

CREATE TABLE doc_pages (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  title VARCHAR,
  content TEXT,
  created_at TIMESTAMP
);

-- etc. for blog, ops, custom apps
```

---

## Deployment Topology: Shared Services + Isolated Apps

```
Shared Infrastructure (Core Platform Moat):
├─ Identity Service (Clerk, JWT)
├─ Continuity Service (Memory, entity graph, workflow patterns)
├─ Gateway Service (Request routing, capability dispatch)
├─ Intelligence Service (LLM, reasoning, proposals)
└─ Governance Service (Policies, approvals, audit)

Ecosystem Apps (Independent Deployments):
├─ Chat App (Worker 1)
│  ├─ Dependencies: identity, gateway, intelligence, continuity
│  └─ Owns: chat_messages table only
│
├─ Docs App (Worker 2)
│  ├─ Dependencies: identity, gateway, knowledge, continuity
│  └─ Owns: doc_pages, doc_search_index only
│
├─ Ops App (Worker 3)
│  ├─ Dependencies: identity, gateway, pipeline, continuity
│  └─ Owns: ops_events, monitoring_data only
│
└─ Custom Apps (Workers N)
   ├─ Dependencies: identity, gateway, continuity + custom
   └─ Owns: custom app data only
```

**Key principle**: All apps write to shared continuity. This makes the moat stronger with each app added.

---

## The Moat Grows With Each App

```
Day 1: Platform alone
  → Accumulates user memory, entity graph
  → Moat value: Medium (user locked in)

Week 1: + Chat app
  → Chat interactions feed continuity
  → Entity graph enriched with chat topics
  → Moat value: 1.5× (chat patterns + platform patterns)

Week 2: + Docs app
  → Doc searches feed continuity
  → Entity graph enriched with knowledge links
  → Moat value: 2× (chat + docs + platform context)

Week 4: + Custom apps
  → Custom app interactions feed continuity
  → Entity graph enriched with domain-specific mappings
  → Moat value: N× (N apps all feeding the moat)

Year 1: Ecosystem of 5-10 apps
  → User's complete work context captured
  → Entity graph covers all their tools
  → Workflow patterns learned across all apps
  → Switching cost: Infinite (can't rebuild 2 years of context elsewhere)
```

---

## Implementation Phases (Moat-Focused)

### Phase 1: Shared Continuity Foundation (Week 1-2)
- Implement continuity service (memory, entity graph, workflow patterns)
- Create shared continuity tables (D1)
- Build continuity client library
- **Success criteria**: All interactions logged to continuity regardless of app

### Phase 2: Capability Fabric (Week 2-3)
- Build capability request/response protocol
- Implement in gateway service
- Create SDK methods for executeCapability()
- **Success criteria**: Apps can call each other's capabilities, logged to continuity

### Phase 3: SDK Integration (Week 3-4)
- Update all SDKs to include continuity access
- Build continuity query methods
- Implement knowledge sharing API
- **Success criteria**: Apps can read/write continuity appropriate to their scope

### Phase 4: Agent Communication (Week 4-5)
- Implement agent registry in platform
- Build agent-to-agent communication protocol
- Create cross-app agent orchestration
- **Success criteria**: Agents can collaborate across app boundaries

### Phase 5: Ecosystem Growth (Week 5+)
- Restore Account Success, OS, chat, docs apps
- Each app wired to write to continuity
- Deploy apps independently
- **Success criteria**: Each app enriches the shared moat

---

## Why This Architecture Defends the Moat

### Against: Direct Competitors
**Their problem**: They start with empty continuity
- We start with: User's 2-year interaction history
- They get: Generic advice
- We get: Personalized advice

**Switching cost**:
- Recreate our entity graph: 6 months work per user
- Retrain OODA patterns: 6 months of interactions
- Recover context: Impossible without access to history

### Against: Point Solutions
**Their problem**: They only see one app's data
- We see: Cross-app patterns
- They suggest: App-specific actions
- We suggest: Company-wide workflows

**Network effect**:
- More apps on IW → better continuity → better suggestions
- Users add more apps → more data → stronger moat

### Against: Larger Players
**Their problem**: They have scale but no user depth
- They have: Millions of users
- We have: Each user's complete context
- They can: Build new features
- We can: Predict needs before users articulate them

---

## Key Design Rules (To Protect the Moat)

1. **Continuity is Sacred**: All interactions feed continuity. No exceptions.
2. **Apps Don't Own Context**: Context lives in platform, apps borrow it.
3. **Cross-App Visibility**: Apps are aware of each other (agent communication).
4. **Privacy-First**: User data never leaks between tenants.
5. **Audit Everything**: HIPAA-ready logging of all interactions.

---

## Conclusion: Ecosystem as Moat Multiplier

The ecosystem isn't just "multiple apps." It's a **moat multiplication engine**.

- **Monolithic**: 1 app → 1 context stream → 1× moat value
- **Ecosystem**: N apps → N context streams → N× moat value

Each app added makes the platform exponentially harder to leave because:
1. More context is accumulated
2. Entity graph is richer
3. Workflow patterns are more accurate
4. Switching cost approaches infinity

This is why ecosystem design must prioritize **shared continuity and capability fabric** over app isolation. The apps are the vehicle. The continuity layer is the moat.
