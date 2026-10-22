# Spine Workspace: Technical Architecture One-Pager

**Document:** Executive Technical Summary  
**Audience:** Y Combinator Technical Partners & Engineering Diligence  
**Repository:** `SpineInnovLabs/spineworkspace-live` | **Domain:** [spineworkspace.com](https://spineworkspace.com)  

---

## 1. High-Level Topology: The Workbench vs. Host Architecture

Most agent platforms attempt to replace human interfaces with autonomous chat bots. Spine Workspace takes the opposite architectural stance:
$$\text{Human Workbench } (apps/web) = \text{The Central Governed Cockpit}$$
$$\text{External AI Hosts } (ChatGPT, Claude, Cursor, Devin) = \text{Peripheral Connected Tools}$$

```
                           External AI Hosts & Enterprise SaaS
              (ChatGPT, Claude Desktop, Cursor, Devin, Salesforce, GitHub, Slack)
                                       │
                    ┌──────────────────┴──────────────────┐
                    ▼                                     ▼
           Spine Network MCP                       Continuity Bridge
      (29 Ratified Semantic Tools)            (work_id, trace, entity refs)
                    │                                     │
                    └──────────────────┬──────────────────┘
                                       ▼
                       Human Workbench (Next.js 15 / BFF)
                         (Role × Domain Projections in L1)
                                       │
          ┌────────────────────────────┼────────────────────────────┐
          ▼                            ▼                            ▼
    personal_memory              agent_memory                  org_memory
  (D1: Private User)       (D1: Ephemeral Scratchpads)     (D1: Staging → Approved)
          │                            │                            │
          └────────────────────────────┼────────────────────────────┘
                                       ▼
                         Role × Domain Triad (Twin OODA)
                                       │
                                       ▼
                         Hermes Governed Execution Loop
               (Approval Token → Hermes → ActionReceipt → Verify)
```

External hosts never receive raw credentials or full database access. They connect via the **Spine Network MCP** (29 ratified semantic tools) and the **Continuity Bridge**, which passes lightweight, credential-free task envelopes (`work_id`, trace IDs, entity references).

---

## 2. The 3 Physical Stores $\longleftrightarrow$ 5 Logical Scopes Memory Model

To prevent corporate memory pollution, hallucinations, and privacy breaches, Spine Workspace establishes strict separation between physical storage and five logical lifecycle scopes:

| Physical Store | Logical Scope | Subject / Owner Boundary | Guarantees & Lifecycle |
|---|---|---|---|
| **D1 `personal_memory`** | `personal` | Human Operator (`user_id`) | Strictly private. `WHERE tenant_id = ? AND user_id = ?`. Never surfaced to colleagues or included in org vector search. |
| **D1 `agent_memory`** | `conversational` | Active Session (`session_id`) | Ephemeral dialogue state, multi-turn history. 8-hour TTL. |
| **D1 `agent_memory`** | `agent` | AI Twin / Agent (`agent_id`) | Untrusted OODA scratchpads, working hypotheses. Never treated as truth. |
| **D1 `org_memory`** | `org_staging` | Ingestion Queue (`tenant_id`) | **Quarantine Boundary.** Sourced from Triage Bot or AI. Zero auto-promote. |
| **D1 `org_memory`** | `org_published` | Enterprise (`tenant_id`) | Approved organizational truth. Indexed via Cloudflare AI Search / Vectorize. |

### The Zero Auto-Promote Invariant (Rule 23)
$$\text{AI Reasoning / Twin Proposal} \xrightarrow{\quad\text{isAiOrigin(source)}\quad} \text{governance\_state = 'staging'} \xrightarrow[\text{Human Review}]{\quad\text{requested\_by} \neq \text{reviewer\_id}\quad} \text{governance\_state = 'approved'}$$
No AI model—regardless of confidence score—can directly write to `org_published`. Human review and separation of duties are mathematically enforced at the runtime boundary.

---

## 3. Role-to-Twin Capability Triads (Zero Cross-Department Leakage)

Spine Workspace maps each authenticated role to an immutable **Role-to-Twin Triad**:
$$\text{RoleTriad} = \langle \text{Agents (Core 7 + Specialists)}, \text{Skills \& Tools}, \text{Workflow DAGs (40)} \rangle$$

- **Core 7 Platform Agents:** Universal across all roles (`triage-bot`, `spine-twin`, `hermes`, `governed-executor`, `discovery-agent`, `schema-agent`, `adaptive-autotuner`).
- **Domain Specialists:** Strictly gated to authorized roles (e.g., `renewal-forecaster` is exclusive to Customer Success; `deal-sentinel` is exclusive to Sales). Cross-department invocation attempts fail closed.
- **Workflow DAGs:** 40 pre-wired multi-step execution graphs with mandatory human sign-off gates.

---

## 4. Governed Execution Loop & Closed-Loop Verification

Consequential actions never bypass the human-in-the-loop:
1. **OODA Synthesis:** The Twin analyzes operational context and drafts an `AgentProposal`.
2. **Four-Buttons Affordance:** The operator reviews the proposal on the Workbench (`Store in Spine`, `Ask your Twin`, `Assign your Twin`, `Approve Twin's Action`).
3. **Cryptographic Token Minting:** Clicking "Approve" calls `services/govern` to mint a single-use, time-bound cryptographic approval token tied to `work_id`.
4. **Hermes Execution:** `services/hermes` consumes the token and invokes external APIs (GitHub, Salesforce, Slack) via managed connector bindings.
5. **Immutable Audit Receipt:** Hermes signs an immutable `ActionReceipt`.
6. **Closed-Loop Verification:** `/v1/spine/work/verify` reconciles observed external state, advances `kpi_signal_links` to `'verified'`, triggers KPI re-evaluation, and refreshes the live Workbench via SSE/WebSockets.

---

## 5. Technical Stack & Verification Proofs

- **Edge Compute:** Cloudflare Workers (TypeScript, ESM). Sub-millisecond cold starts, globally distributed.
- **Relational Operational Context:** Neon Lakebase Postgres (departmental schemas anchored on `spine.account`).
- **Edge Storage & Memory:** Cloudflare D1 (SQLite at the edge) for operational state, session memory, and org memory; Vectorize for embedding indexing.
- **Architecture Integrity:** 26 automated boundary rules (`pnpm check:architecture`) enforced on every pre-commit and CI build.
- **Test Proofs:** Governed path integration test passes 7/7 (`pnpm run test:workbench-governed-path`); governed execution chain passes 15/15 (`pnpm run test:governed-chain`).
