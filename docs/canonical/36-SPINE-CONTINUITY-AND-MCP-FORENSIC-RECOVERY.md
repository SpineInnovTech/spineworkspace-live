# 36 — Spine Continuity & MCP Platform Forensic Recovery and Architecture Synthesis

**Declaration:** I have read the Spine InnovTech constitutional documents.  
**Hierarchy & Authority:** Parent = Spine InnovTech. Product = SpineWorkspace (`spineworkspace.com`).  
**Distribution Policy:** Single external public distribution = **Spine Network MCP** (`iw-spine-network`, 29 ratified tools). Continuity Bridge is an internal subsystem and capability fabric, not an independently distributed marketplace product.

---

## 1. Executive Summary

This document establishes the authoritative forensic resolution and architectural synthesis of the Continuity Bridge, IW Spine Tools, and Spine Network MCP across the May–July 2026 branch history and current `main`.

A recurring question during repository audits has been whether capabilities developed in the Kiro May–July workstreams (`kiro/continuity-bridge-v3.7` and related branches) were "lost" or dropped during consolidation.

**The forensic audit confirms that no Continuity Bridge functionality was lost.**

Three distinct events occurred:
1. **The Kiro v3.7 RC1 Core was directly merged into `main`:** On June 20, 2026, PR #20 (*"v3.7 RC1: External Customer Surface + MCP Universal Routing"*, commit `8d8f34ff8c9d8952e3e0981f265ab9b952017b69`) was reviewed, conflict-resolved, and merged into `main`. This PR brought in the canonical handoff schema, handoff state machine, timeout Durable Object, outcome ingestion, agent communication mesh, L4 Memory Hub, and L7 Approval Center.
2. **The 1,769-file reference branch was intentionally not merged wholesale:** On June 30, 2026, commit `bed7c2d29c13` (*"Complete Analysis of 32 Branches"*, `ALL_BRANCHES_ANALYSIS.md`) recorded the explicit architectural decision: `kiro/continuity-bridge-v3.7` was a large reference branch containing duplicated files, drafts, and local experiments. Rather than polluting `main` with an unmanageable 1,769-file diff, high-value patterns were cherry-picked and consolidated.
3. **Internal MCP hops were eliminated in favor of a unified public facade (ADR-2026-10-08-04 & ADR-2026-10-10-01):** Running a separate standalone `services/continuity-bridge` Cloudflare Worker was deprecated. Under Invariant 9 (*"No compulsory MCP hops internally"*), its capability fabric was consolidated directly into `services/mcp-connector` and `services/continuity`, presenting a unified 29-tool interface (**Spine Network MCP**) to external AI hosts while retaining internal agent mesh primitives behind the MCP Pool.

---

## 2. Who Holds What: Hierarchy of Ownership

Under the Spine InnovTech constitutional doctrine, the division of ownership is strict and immutable:

| Asset | Holder | Governance & Scope |
|---|---|---|
| **Truth & Business Context** | **The User**, in Spine Fabric | Governed operational reality; single source of truth for business context and connection state. |
| **Personal Memory** | **The User** (private) | User-scoped continuity, preferences, and personal context. Never silently becomes business context. |
| **AI Continuity** | **AI Working Memory** | Task- and actor-scoped working hypotheses and reasoning artifacts; promoted only through governed review. |
| **Models, Tools, Agents** | **The Host** (ChatGPT, Claude, Devin, Grok) | External hosts provide their own models, skills, plugins, and execution runtimes. |
| **Live Credentials & Connections** | **The Host / Provider Environment** | Credentials stay in the environment that created them; Spine never stores third-party SaaS credentials. |
| **Binding, Provenance, & Health** | **Spine Fabric** | Records capability references, cryptographic verification receipts, and health signals. |

### Resolution Order for Actions
When an authorized action or capability is invoked, it resolves strictly in order:
$$\text{1. Confirmed Host-Native Capability} \longrightarrow \text{2. Managed Live Provider} \longrightarrow \text{3. SpineWorkspace Adapter}$$

---

## 3. Forensic Traceability Matrix: Kiro May–July 2026 to Present `main`

The table below maps every component from the May–July 2026 Kiro Continuity Bridge workstream directly to its active location and operational role on `main`:

| Kiro May–July Component | Commit & Date | Active Location on `main` | Status & Architectural Role |
|---|---|---|---|
| **Canonical Handoff Schema** | `7dd5450bb` (2026-06-20) | [`packages/types/src/handoff.ts`](file:///Users/nirmal/Github/spineworkspace-live/packages/types/src/handoff.ts) | **ACTIVE**: `HandoffPackageSchema`, `GovernanceStampSchema`, `EvidenceRefSchema`, `HANDOFF_STATES` (13 states), and `ALLOWED_TRANSITIONS`. |
| **Handoff Adapters & Idempotency** | `7dd5450bb` (2026-06-20) | [`packages/handoff-adapters/src/`](file:///Users/nirmal/Github/spineworkspace-live/packages/handoff-adapters/src/) | **ACTIVE**: `JsonAdapter`, idempotency key generation, and handoff serialization contracts. |
| **Handoff State Machine** | `a9121a073` (2026-06-20) | [`services/intelligence/src/handoff/state-machine.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/intelligence/src/handoff/state-machine.ts) | **ACTIVE**: `transitionTo()` with cryptographic audit logging to D1 `handoff_state_log`. |
| **Handoff Timeout Durable Object** | `e500bfeb1` (2026-06-20) | [`services/intelligence/src/handoff/timeout-do.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/intelligence/src/handoff/timeout-do.ts) | **ACTIVE**: Cloudflare Durable Object `HandoffTimeoutDO` monitoring in-flight executions and firing timeout events. |
| **Outcome Ingestion API** | `e500bfeb1` (2026-06-20) | [`services/intelligence/src/handoff/outcome-ingestion.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/intelligence/src/handoff/outcome-ingestion.ts) | **ACTIVE**: Ingests execution receipts, transitions state machine, and triggers memory promotion queue. |
| **Continuity Run Handoff Bridge** | `8d8f34ff8` (2026-06-20) | [`services/intelligence/src/handoff/handoff-to-continuity-run.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/intelligence/src/handoff/handoff-to-continuity-run.ts) | **ACTIVE**: Bridges completed handoff packages to durable Continuity Runs in `services/continuity`. |
| **Multi-Agent Communication Mesh** | `48568c2cc` (2026-06-20) | [`services/mcp-connector/src/agent/`](file:///Users/nirmal/Github/spineworkspace-live/services/mcp-connector/src/agent/) | **ACTIVE**: `agent.register`, `agent.send`, `agent.inbox` in [`communication.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/mcp-connector/src/agent/communication.ts) and [`registry.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/mcp-connector/src/agent/registry.ts). Kept as internal MCP Pool primitives. |
| **Connector Routing Tools** | `48568c2cc` (2026-06-20) | [`services/mcp-connector/src/agent/mcp-tools.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/mcp-connector/src/agent/mcp-tools.ts) | **ACTIVE**: `connector.list`, `connector.read` (Spine-first, connector-on-miss), and `connector.write` (proposes governed handoff package). |
| **Context Boundary Operations** | `8d8f34ff8` (2026-06-20) | [`services/mcp-connector/src/context-boundary.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/mcp-connector/src/context-boundary.ts) | **ACTIVE**: `project_context`, `relay_state`, `handoff_agent`, `delegate_action` internal capability tools. |
| **Active Context Checkpointing** | `90d5478e8` (2026-10-16) | [`services/mcp-connector/src/active-context.ts`](file:///Users/nirmal/Github/spineworkspace-live/services/mcp-connector/src/active-context.ts) | **ACTIVE**: `upsertActiveContext()` / `getActiveContext()` in D1 `active_work_context` with 8-hour TTL. |
| **L4 Memory Hub UI** | `b4e3246ca` (2026-06-20) | [`apps/web/src/components/l4/`](file:///Users/nirmal/Github/spineworkspace-live/apps/web/src/components/l4/) | **ACTIVE**: `MemoryHub`, `MemoryGovernanceStatus`, `MemoryProposeForm`, `MemorySearch`, `MemoryVisibilityControls`. |
| **L7 Approval Center UI** | `fb3f0e1ea` (2026-06-20) | [`apps/web/src/components/l7/`](file:///Users/nirmal/Github/spineworkspace-live/apps/web/src/components/l7/) | **ACTIVE**: `ApprovalCenter`, `AuditTrail`, `GovernanceStamp`, `PendingQueue`, `ProposalDetail`. |
| **Verification Thesis Battery** | `6d42e0c4f` (2026-06-20) | [`tests/thesis/`](file:///Users/nirmal/Github/spineworkspace-live/tests/thesis/) | **ACTIVE**: `cross-ai-continuity.test.ts`, `execution-portability.test.ts`, `normalization-independence.test.ts`, `workbench-continuity.test.ts`. |

---

## 4. Architectural Facade Consolidation: Why One Spine Network MCP

In June 2026, the codebase contained exploratory prototypes suggesting multiple standalone MCP servers: `iw-continuity-bridge`, `iw-spine-tools`, and `iw-mcppool`.

On October 8, 2026, **ADR-2026-10-08-04** and **ADR-2026-10-10-01** eliminated this fragmentation:
1. **Ten Frozen Invariants (Invariant 1 & 9):**
   - *Invariant 1:* IW Spine Tools and IW Continuity Bridge form **one logical user/host entry**, governed by One Access.
   - *Invariant 9:* **No compulsory MCP hops internally.** MCP is an external client transport protocol, not an internal IPC requirement. Inter-worker communication uses high-speed Cloudflare Service Bindings.
2. **Single Public Marketplace Facade:**
   - External AI hosts connect to **one public MCP endpoint**: `https://mcp.spineworkspace.com` (serving the 29 ratified semantic tools of `iw-spine-network`).
   - The Continuity Bridge is an internal subsystem and capability fabric operating *behind* this endpoint. It provides context assembly, active work checkpointing, and governed handoffs without exposing internal agent plumbing directly to public clients.
3. **Internal Agent Mesh Separation:**
   - Agent orchestration primitives (`agent.register`, `agent.send`, `agent.inbox`, `connector.read`, `connector.write`) are internal capability tools managed by MCP Pool and service bindings. They are intentionally excluded from the public 29-tool list to maintain clean separation between host-facing semantic tools and internal agent mesh routing.

---

## 5. Real Client Configuration & Interoperability Guide

### 5.1 Claude Desktop Integration

Claude Desktop communicates with Spine Network MCP via stdio using the packaged bridge client or the published npm package:

**Configuration File:**  
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`  
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "spineworkspace": {
      "command": "node",
      "args": [
        "/Users/nirmal/Github/spineworkspace-live/scripts/spineworkspace-mcp-bridge.mjs"
      ],
      "env": {
        "SPINEWORKSPACE_MCP_URL": "https://mcp.spineworkspace.com",
        "SPINEWORKSPACE_TENANT_ID": "iw-customer-zero",
        "SPINEWORKSPACE_CLIENT_ID": "claude-desktop-iw",
        "SPINEWORKSPACE_SCOPE": "mcp:tools mcp:resources memory:read memory:write tenant:read"
      }
    }
  }
}
```

*Alternatively, via the published npm binary:*
```json
{
  "mcpServers": {
    "spineworkspace": {
      "command": "npx",
      "args": [
        "-y",
        "iw-spine-network@1.1.0",
        "--gatewayUrl",
        "https://gateway.spineworkspace.com"
      ],
      "env": {
        "SPINEWORKSPACE_TENANT_ID": "iw-customer-zero"
      }
    }
  }
}
```

### 5.2 ChatGPT Custom GPT & Enterprise Connector Integration

ChatGPT connects to Spine Workspace through the Gateway custom connector interface or direct MCP URL:

1. **Connector Configuration in ChatGPT Enterprise Settings:**
   - **Name:** Spine Workspace
   - **Custom Connector URL:** `https://gateway.spineworkspace.com/mcp` (or `https://mcp.spineworkspace.com/mcp` for direct marketplace channel)
   - **Authentication:** OAuth 2.0
   - **Authorization URL:** `https://mcp.spineworkspace.com/oauth/authorize`
   - **Token URL:** `https://mcp.spineworkspace.com/oauth/token`
   - **Client ID:** Registered tenant client ID (e.g., `chatgpt-iw`)
   - **Scope:** `mcp:tools mcp:resources memory:read memory:write tenant:read`

2. **Interactive OAuth 2.0 Flow:**
   - User adds the Spine Workspace connector in ChatGPT.
   - ChatGPT opens browser authorization window to `https://mcp.spineworkspace.com/oauth/authorize`.
   - One Auth authenticates user session via Descope / Cloudflare Access.
   - User confirms consent for permitted roles and scopes.
   - Spine Gateway mints an authorization code and redirects back to ChatGPT's redirect URI.
   - ChatGPT exchanges authorization code via `POST /oauth/token` for an RS256 Bearer JWT.

---

## 6. Real Cross-Host Handover Execution Trace

The certified end-to-end continuous transaction flows across independent AI hosts through the governed pipeline:

```mermaid
sequenceDiagram
    autonumber
    participant HostA as Host A (ChatGPT)
    participant MCP as Spine Network MCP Gateway
    participant D1 as D1 active_work_context
    participant Neon as Neon Postgres (Spine)
    participant HostB as Host B (Claude Desktop)
    participant Human as Human Approver (Workbench)
    participant Hermes as Hermes Execution Engine
    participant SaaS as External Provider (GitHub)

    Note over HostA,MCP: 1. Host A Checkpoint
    HostA->>MCP: CallTool(store_in_spine, {work_id, context})
    MCP->>D1: upsertActiveContext(tenant_id, user_id, work_id)
    MCP->>Neon: INSERT INTO spine.work_records (work_id, status='active')
    
    Note over HostB,MCP: 2. Host B Independent Resumption
    HostB->>MCP: CallTool(get_my_continuity) [Independent Token]
    MCP->>D1: SELECT FROM active_work_context WHERE user_id=?
    MCP-->>HostB: { active_work_id, entity_context, permitted_memory }

    Note over HostB,Human: 3. Action Preparation & Human Approval
    HostB->>MCP: CallTool(prepare_action, {work_id, target: 'github.issue.comment'})
    MCP-->>HostB: { plan_id, status: 'pending_approval' }
    Human->>MCP: POST /api/capability/approve (HMAC Signed)
    MCP-->>Human: { approval_token, status: 'approved' }

    Note over HostB,SaaS: 4. Governed Execution & SaaS Effect
    HostB->>Hermes: POST /api/capability/execute {approval_token, plan_id}
    Hermes->>Hermes: Invalidate approval_token (Single-Use Replay Protection)
    Hermes->>SaaS: POST /repos/.../issues/65/comments
    SaaS-->>Hermes: HTTP 201 Created {comment_id, html_url}

    Note over Hermes,Neon: 5. Multi-Store Reconciliation & Observation
    Hermes->>SaaS: GET /repos/.../issues/65/comments/{id} (Independent Readback)
    Hermes->>Neon: UPDATE spine.work_records SET status='completed', reconciliation_state='reconciled'
    Hermes->>D1: INSERT INTO spine_execution_records (receipt, provider_readback)
    Hermes-->>Human: Workbench Projections Updated (Live Event Outbox)
```

### Verification & Conformance Evidence
1. **Scripted Verification Battery (`scripts/smoke/verify-cross-host-continuity-transaction.mjs`):**
   - 9 of 9 steps PASS against deployed Neon Postgres, remote D1, deployed MCP, and live GitHub REST API.
   - Proof: [`docs/evidence/2026-10-16/cross-host-continuity/README.md`](file:///Users/nirmal/Github/spineworkspace-live/docs/evidence/2026-10-16/cross-host-continuity/README.md).
2. **Tool Registry Parity:**
   - All 29 ratified tools are declared and tested in `server.json`, runtime `tools/list`, and `iw-spine-network@1.1.0`.
   - Stale counts ("19 tools", "24 tools") and legacy standalone bridge artifacts have been eliminated.
3. **Governance Hardening:**
   - Fallback secrets purged; remote Govern failures fail-closed; single-use approval token invalidation enforced (HTTP 409 on replay); multi-store reconciliation guarantees persistence to Neon Postgres before committing execution state.

---

## 7. Conclusion

The Continuity Bridge was never lost; it was recovered, consolidated, and promoted to its proper architectural place. Under the Spine InnovTech constitutional doctrine:
- The **Continuity Bridge** is the internal connectivity and context assembly fabric connecting tools, platforms, and AI hosts.
- The **Spine Network MCP** is the single public external distribution through which all external AI hosts connect under One Auth.
- **Truth remains with the user in Spine Fabric; AI reasoning remains rented across hosts.**
