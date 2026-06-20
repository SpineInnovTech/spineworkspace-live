# MCP Universal Routing — Agent-to-Agent Communication Substrate
## Requirements

## Introduction

IntegrateWise provides the continuity substrate where agents communicate, tools connect, and memory persists. The architecture has three distinct connectivity paths, all converging on the Spine:

### Path 1: Connectors (Nango + API Wrappers)
```
External Tool → Nango Connector OR API Wrapper
    → Loader → Normalizer → Spine (D1 canonical truth)
```

All connector-based integrations (HubSpot, Jira, Coda, Mintlify, etc.) and all API wrappers follow the same path: through the Loader and Normalizer before entering the Spine. This ensures every piece of data is stripped of tool-specific structure and stored as canonical business entities.

### Path 2: MCP-to-MCP (Direct MCP Calls)
```
AI Client (Notion/Claude) → MCP → MCP (real MCP protocol)
```

When a connection is between two real MCP-capable systems, direct MCP calls are made. No transformation needed — MCP is already a standard protocol.

### Path 3: ADK Agent Communication (via Spine)
```
Agent A → Spine Cache + Registry + Log Table → Agent B
```

This is where agent-to-agent communication becomes possible. The ADK provides:
- **Spine Cache** — shared context that all agents can read
- **Registry (Routing Table)** — which agent handles which capability
- **Log Table** — communication history, enables sequencing and replay

This makes it possible for:
- Notion Agent ↔ Cloudflare Agent
- Cloudflare Agent ↔ Hostinger Agent
- Any Agent ↔ Any Agent

The Spine is the shared memory substrate that enables this.

---

## Architecture Summary

```
┌─────────────────────────────────────────────────────────────┐
│                    CONNECTIVITY LAYER                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Connectors (Nango)          API Wrappers         MCP-to-MCP │
│  ┌─────────────────┐   ┌──────────────────┐   ┌───────────┐│
│  │ HubSpot         │   │ REST APIs        │   │ Direct    ││
│  │ Jira            │   │ GraphQL          │   │ MCP calls ││
│  │ Coda            │   │ Webhooks         │   │ (real MCP)││
│  │ Mintlify        │   │ Custom endpoints │   │           ││
│  │ Slack           │   │                  │   │           ││
│  │ 26+ providers   │   │                  │   │           ││
│  └────────┬────────┘   └────────┬─────────┘   └─────┬─────┘│
│           │                     │                    │       │
│           └──────────┬──────────┘                    │       │
│                      ▼                               │       │
│              ┌───────────────┐                       │       │
│              │ Loader        │                       │       │
│              │ → Normalizer  │                       │       │
│              │ → Spine Write │                       │       │
│              └───────┬───────┘                       │       │
│                      │                               │       │
├──────────────────────┼───────────────────────────────┼───────┤
│                      ▼                               ▼       │
│              ┌─────────────────────────────────────────┐     │
│              │            SPINE (D1 + KV + R2)         │     │
│              │  ┌──────────┐ ┌──────────┐ ┌────────┐  │     │
│              │  │ Canonical│ │ Spine    │ │Registry│  │     │
│              │  │ Entities │ │ Cache    │ │(Routes)│  │     │
│              │  └──────────┘ └──────────┘ └────────┘  │     │
│              │  ┌──────────┐ ┌──────────┐             │     │
│              │  │ Log Table│ │ Memory   │             │     │
│              │  │ (Comms)  │ │ (Org/Per)│             │     │
│              │  └──────────┘ └──────────┘             │     │
│              └───────────────────┬─────────────────────┘     │
│                                  │                            │
├──────────────────────────────────┼────────────────────────────┤
│                                  ▼                            │
│              ┌─────────────────────────────────────────┐     │
│              │         ADK (Agent Runtime)              │     │
│              │                                         │     │
│              │  ┌──────────┐  ┌──────────┐  ┌───────┐ │     │
│              │  │ Notion   │  │Cloudflare│  │Hostin-│ │     │
│              │  │ Agent    │──│ Agent    │──│ger Ag │ │     │
│              │  └──────────┘  └──────────┘  └───────┘ │     │
│              │        ↕              ↕           ↕     │     │
│              │  ┌──────────────────────────────────┐   │     │
│              │  │ Spine Cache + Registry + Log     │   │     │
│              │  │ (shared context for agent comms) │   │     │
│              │  └──────────────────────────────────┘   │     │
│              └─────────────────────────────────────────┘     │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│                     GOVERNANCE LAYER (L7)                     │
│              All writes → Governance → Approval → Execute    │
└──────────────────────────────────────────────────────────────┘
```

---

## Requirements

### Requirement 1 — Connector Path: All Connectors Through Loader/Normalizer

**User Story:** As the substrate, I want all connector integrations (Nango providers AND API wrappers) to follow the same ingestion path, so that the Spine always contains normalized, canonical entities regardless of source.

#### Acceptance Criteria
1. THE SYSTEM SHALL route all Nango connector data through: Connector → Loader → Normalizer → Spine.
2. THE SYSTEM SHALL route all API wrapper data through the same path: API Wrapper → Loader → Normalizer → Spine.
3. THE SYSTEM SHALL strip tool-specific schemas during normalization (HubSpot deal → opportunity, Jira issue → task, Coda page → document).
4. THE SYSTEM SHALL preserve lineage (source_event_id, provider, raw_payload_ref in R2) for every normalized entity.
5. THE SYSTEM SHALL NOT allow any connector to write directly to the Spine bypassing the Loader/Normalizer.

### Requirement 2 — MCP-to-MCP: Direct Protocol Communication

**User Story:** As an AI client using real MCP, I want direct MCP-to-MCP communication when both endpoints support the protocol, so that there's no unnecessary transformation overhead.

#### Acceptance Criteria
1. WHERE both source and target support MCP protocol natively, THE SYSTEM SHALL allow direct MCP calls without Loader/Normalizer transformation.
2. THE SYSTEM SHALL still log MCP-to-MCP calls in the communication Log Table for audit and replay.
3. THE SYSTEM SHALL still enforce authentication (OAuth2 JWT) on all MCP calls.
4. THE SYSTEM SHALL register MCP-capable endpoints in the Registry (routing table) so agents can discover them.

### Requirement 3 — ADK Agent Communication via Spine

**User Story:** As an agent in the ADK, I want to communicate with other agents through the Spine's shared context, so that any agent can coordinate with any other agent regardless of their runtime location.

#### Acceptance Criteria
1. THE SYSTEM SHALL maintain a **Spine Cache** (KV) that all ADK agents can read/write for shared operational context.
2. THE SYSTEM SHALL maintain a **Registry (Routing Table)** in D1 mapping: agent_id → capabilities → endpoint → status.
3. THE SYSTEM SHALL maintain a **Log Table** (D1) recording: sender_agent, receiver_agent, message_type, payload_ref, timestamp, status.
4. THE SYSTEM SHALL enable Notion Agent to communicate with Cloudflare Agent via the shared Spine context.
5. THE SYSTEM SHALL enable Cloudflare Agent to communicate with Hostinger Agent via the same mechanism.
6. THE SYSTEM SHALL enable any-to-any agent communication through: Agent A → write to Spine Cache/Log → Agent B reads from Spine Cache/Log.
7. THE SYSTEM SHALL support both synchronous (request-response via Log Table) and asynchronous (fire-and-forget via Spine Cache) communication patterns.

### Requirement 4 — Registry (Agent Routing Table)

**User Story:** As an agent, I want to discover which other agents exist and what capabilities they offer, so that I can route requests to the right agent.

#### Acceptance Criteria
1. THE SYSTEM SHALL maintain an `agent_registry` table in D1 with: agent_id, agent_name, capabilities (JSON array), endpoint, runtime (cloudflare/hostinger/external), status (active/paused/offline), updated_at.
2. THE SYSTEM SHALL allow agents to register themselves on startup.
3. THE SYSTEM SHALL allow agents to query the registry by capability (e.g., "who handles coda_write?").
4. THE SYSTEM SHALL health-check registered agents and mark offline agents as unavailable.
5. THE SYSTEM SHALL scope the registry per tenant (each tenant has their own agent constellation).

### Requirement 5 — Communication Log Table

**User Story:** As the substrate, I want every agent-to-agent communication logged, so that the system has full observability over agent coordination and can replay/debug interactions.

#### Acceptance Criteria
1. THE SYSTEM SHALL maintain an `agent_communication_log` table in D1 with: id, sender_agent_id, receiver_agent_id, message_type, payload (JSON), correlation_id, status (sent/delivered/processed/failed), created_at, processed_at.
2. THE SYSTEM SHALL index the log by correlation_id for tracing multi-step agent workflows.
3. THE SYSTEM SHALL allow agents to query their own message history (inbox/outbox pattern).
4. THE SYSTEM SHALL retain logs for audit (minimum 30 days, configurable per tenant).
5. THE SYSTEM SHALL emit signals when agent communication fails (for Twin/L2 to surface).

### Requirement 6 — Spine Cache for Agent Context Sharing

**User Story:** As an agent, I want a fast shared cache where I can publish context that other agents can read immediately, so that agent coordination doesn't require waiting for full Spine D1 writes.

#### Acceptance Criteria
1. THE SYSTEM SHALL maintain an agent context cache in KV with key pattern: `agent_ctx:{tenant_id}:{agent_id}:{context_key}`.
2. THE SYSTEM SHALL support TTL-based expiry (default 5 minutes, configurable per context type).
3. THE SYSTEM SHALL allow any agent to read any other agent's published context (within same tenant).
4. THE SYSTEM SHALL NOT require governance for context cache reads/writes (this is operational, not truth promotion).
5. THE SYSTEM SHALL use Spine Cache as the "working memory" for agent coordination, distinct from org_memory (governed long-term memory).

### Requirement 7 — Coda Connector Provider

**User Story:** As a user, I want Coda connected as a provider following the standard connector path, so that Coda data enters the Spine as normalized entities accessible to all agents and AI clients.

#### Acceptance Criteria
1. THE SYSTEM SHALL support Coda as a Nango connector provider with OAuth 2.0.
2. THE SYSTEM SHALL normalize Coda entities: page → document, table → dataset, row → record.
3. THE SYSTEM SHALL ingest Coda data through: Connector → Loader → Normalizer → Spine.
4. THE SYSTEM SHALL support write operations through: Governance → Handoff → Connector → Coda API.

### Requirement 8 — Mintlify Connector Provider

**User Story:** As a user, I want Mintlify connected as a provider following the standard connector path, so that documentation is accessible as normalized entities.

#### Acceptance Criteria
1. THE SYSTEM SHALL support Mintlify as a connector provider.
2. THE SYSTEM SHALL normalize Mintlify entities: page → document, section → document_section.
3. THE SYSTEM SHALL ingest Mintlify data through: Connector → Loader → Normalizer → Spine.
4. THE SYSTEM SHALL support write operations through: Governance → Handoff → Connector → Mintlify API.

---

## Key Architectural Distinction

| Path | When to use | Transformation | Governance |
|------|-------------|---------------|------------|
| **Connector** (Nango + API Wrappers) | Tool doesn't speak MCP | Full: Loader → Normalizer → Spine | Writes: Yes. Reads: No (read-through) |
| **MCP-to-MCP** | Both endpoints speak MCP | None (native protocol) | Writes: Yes. Reads: Logged only |
| **Agent-to-Agent** (via Spine) | Agents coordinating | Via Spine Cache + Log | Operational: No. Actions: Yes (via Handoff) |

---

## References

- continuity-bridge-foundation spec — Spine architecture
- external-customer-surface-completion spec — Handoff + Governance
- Thesis 2 (Normalization Independence) — Loader/Normalizer strips tool schemas
- Thesis 3 (Execution Portability) — any agent proposes, any runtime executes
- AGENTS.md DECISION 22-24
