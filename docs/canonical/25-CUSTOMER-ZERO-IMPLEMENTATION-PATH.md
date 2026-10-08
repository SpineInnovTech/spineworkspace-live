# Customer Zero — The Implementation Path

**Status:** Frozen implementation standard — founder canon
**Date:** 20 September 2026
**Authority:** Founder Canon — operationalizes `24-CONTINUITY-RESOURCE-GRAPH.md`

## 1. The frozen principle

> **Do not build SpineWorkspace and then onboard Customer Zero. Build SpineWorkspace by making SpineWorkspace itself Customer Zero. Every core capability must first operate against our real identity, real hosts, real accounts, real connections, real work, real context and real continuity.**

Customer Zero is the reference implementation — not a demo tenant, not a later adoption milestone.

## 2. The wrong pattern vs the right loop

Forbidden:

```text
Create fake organization → fake users → fake Salesforce → fake MCPs
→ fake workflows → demonstrate architecture → later connect SpineWorkspace
```

Required:

```text
SpineWorkspace already exists
 → discover it → map it → normalize it → deduplicate it
 → establish continuity → use it every day
 → find architectural gaps → fix platform
 → Customer Zero gets better → product gets better
```

The first organization discovered is **SpineWorkspace itself**. The first user is us. The first hosts are the hosts we actually use. The first connections are the accounts already connected inside those hosts.

> **Do not connect things merely because they appear on a list. Discover whether they already exist first.**

## 3. The Customer Zero stack

```text
                    SPINEWORKSPACE LLP
                     CUSTOMER ZERO
                          │
                          ▼
                    REAL IDENTITY
                   Descope / Users
                          │
                          ▼
                   SPINEWORKSPACE
                    REAL FRONTEND
                          │
                          ▼
                       SPINE
                iw-customer-zero
                          │
          ┌───────────────┼────────────────┐
          │               │                │
        Work           Context           Memory
        Chats          Evidence          History
        Tasks          Decisions         Artifacts
        Approvals      Sessions          Events
          │               │                │
          └───────────────┼────────────────┘
                          ▼
                 ECOSYSTEM DISCOVERY
                          │
       ┌──────────────────┼──────────────────┐
       │                  │                  │
    AI Hosts        Business Systems     Resources
       │                  │                  │
   ChatGPT             GitHub              MCPs
   Claude              Gmail               Plugins
   Devin               Drive               Skills
   OpenCode            Coda                Agents
   Codex               Attio               Models
   Perplexity          Slack               Workflows
   etc.                etc.                Automations
                          │
                          ▼
                DISCOVER EXISTING STATE → IDENTITY RESOLUTION
                          → DEDUPLICATION → CONTINUITY GRAPH
                          → GOVERN → ROUTE → EXECUTE
                          → OBSERVE → RECONCILE → REMEMBER
```

## 4. Development order — strict sequence

### P0 — Customer Zero Identity

Canonical identity graph:

```text
Organization: SpineWorkspace
  → Workspace: iw-customer-zero
    → Users → Hosts → External Accounts → Connection identities
```

Descope is the SpineWorkspace identity boundary. External authentication remains with its existing owner where appropriate.

### P1 — Host Discovery

Register/discover `Host`, `HostAccount`, `HostSession`, `HostResource`, `HostConnection` for each real host:

```text
What environment is this?      Which SpineWorkspace user owns it?
What account is logged in?     What resources exist?
What providers are connected?  What MCPs / plugins / skills exist?
What workflows / automations?  What models / agents exist?
What sessions / chats are available?
```

Output: the **Customer Zero Host Inventory** (`continuity-graph.json`).

### P2 — Connected Ecosystem Discovery

Normalize the real provider ecosystem. The critical identity is `provider_id` + `external_account_id` — never the MCP id:

```text
github → external account: spineworkspace org → bindings: Devin, Claude, OpenCode, Codex
google → external account A → Gmail / Drive / Calendar → host bindings
```

### P3 — Deduplication Engine

Resolve messy reality without deleting anything:

```text
Input:  GitHub MCP in Claude + GitHub plugin in ChatGPT
        + GitHub native connection in Devin + gh CLI in OpenCode

Output: Provider: GitHub
        External account: spineworkspace
        Access routes: Claude/MCP · ChatGPT/plugin · Devin/native · OpenCode/CLI
```

Physical resources remain; logical identity unifies. Every route is marked:

```text
same-provider · same-account · different-account · duplicate-resource
alternate-route · stale-route · broken-route · unknown-account
```

### P4 — Import Real Work Continuity

Real ongoing development becomes canonical Work — e.g. `WORK: Ecosystem Continuity Implementation` — attaching the architectural decision, related chats across hosts, the Devin session, GitHub issues/branches/PRs, documents, decisions, artifacts, approvals, executions. Opening SpineWorkspace shows the Work's state, decisions, objective, context, chats, agents, repos, PRs, evidence, pending tasks, approvals and execution history. **This is the first proof of the product.**

### P5 — SpineWorkspace as the Customer Zero control surface

- **Home** — what am I working on, what changed, what needs attention, what is blocked, what did my agents do
- **My Work** — Ecosystem Continuity, Projection Engine, Connector Runtime, …
- **Work Detail** — state, objective, context, evidence, chats, memory, agents, connected systems, executions, tasks, approvals, artifacts
- **Admin → Ecosystem** — hosts, systems, accounts, connections, MCPs, plugins, skills, agents, models, workflows, automations, authentication, health, **duplicates, unresolved identities** — where Customer Zero itself is debugged

### P6 — Continuity between real hosts

The central thesis, proven end-to-end:

```text
ChatGPT  → architecture decision → Spine records Work/Decision/Context/Evidence
Devin    → receives the Work's projection (objective, decisions, constraints,
           repo state, relevant context, required capability) — never the
           entire conversation → implements → commits/PRs → evidence returns
Claude/Codex → review the same Work — same continuity, different host
```

### P7 — Workflows and automations

Only after discovery works: fingerprint every existing automation (owner, behavior, trigger, provider account, capability, Work, equivalents). **Register first** — then classify `KEEP IN HOST · FEDERATE · REPLACE · PROMOTE TO IW WORKFLOW · DEPRECATE`. Never auto-migrate; never create a second pile of duplicate automation.

### P8 — Governed execution on real data

```text
Stage 1: DISCOVER · READ · INDEX · LINK · PROJECT
Stage 2: PROPOSE            (Twin proposes, nothing executes)
Stage 3: APPROVE → EXECUTE  (real controlled writes)
Stage 4: OBSERVE → RECONCILE → UPDATE SPINE
```

**Real data, real identities, real connections, real work — separated from uncontrolled real writes.** Customer Zero is real; writes are governed. This is where the governance model proves itself.

## 5. Definition of Done — Customer Zero V1

```text
[ 1] Log into SpineWorkspace with real identity.
[ 2] Spine knows the user belongs to SpineWorkspace / iw-customer-zero.
[ 3] It shows the AI/agent environments actually used.
[ 4] It discovers resources available in those environments.
[ 5] It discovers the real business systems/accounts already connected.
[ 6] Same provider + same account connections are logically unified.
[ 7] Different accounts remain separate.
[ 8] Existing MCPs/plugins/native integrations remain where they are.
[ 9] Real Work is represented in Spine.
[10] Chats/sessions across different hosts attach to the same Work.
[11] Context follows the Work, not the chat application.
[12] Memory follows governed continuity.
[13] Skills/workflows/automations are discoverable.
[14] SpineWorkspace projects all of this coherently.
[15] A capability request resolves to an existing route first.
[16] A new connection is proposed only when no valid route exists.
[17] Consequential writes require governance/approval.
[18] Execution produces evidence.
[19] Observe/Reconcile verifies the outcome.
[20] Another host can continue the Work without restarting from zero.
```

If these twenty conditions work for SpineWorkspace itself, Customer Zero has proven the product architecture.

## 6. Implementation status — First Live Proof (20 September 2026)

The narrowest end-to-end slice of this path has run live on production. Scope:
one host (Devin), the providers needed to prove the loop, no reconnections, no
credential migration.

```text
Devin host key (Infisical) → Descope access-key exchange
  → session resolves tenant iw-customer-zero (dct claim)
  → GET /api/v1/workbench/connected-ecosystem → HTTP 200
  → estate: 57 providers · 391 auth bindings · 2 verified
    · routes 379 observed / 6 reachable / 25 expired
  → SpineWorkspace /platform/ecosystem → Estate tab renders the graph
  → Work work:customer-zero-ecosystem-continuity bound to
    providers / accounts / routes / bindings (activeWorkContext: active)
  → governed action: GitHub PR #196 read through Devin's existing
    credential (state: MERGED) → evidence entity persisted + linked
```

Persisted plane: production D1 (`spineworkspace-spine-cache`) —
`spine_entities` + `spine_entity_links`, source `ecosystem-resolver`
(~868 graph entities, ~1,398 links). Read path:
`connected-ecosystem.ts` → Next proxy `app/api/workbench/connected-ecosystem`
→ `useConnectedEcosystem()` → `l1/bizops/integrations-view.tsx` Estate panel.

DoD evidence held:

- Devin authenticates as a real host principal (access key → session JWT).
- Existing provider connections discovered (12 MCP + 25 OAuth-store grants).
- Core accounts identity-resolved (`github:user:174088690`,
  `vercel:user:nX4T8TJYiQNFMuChxrdXMw9T`, `vercel:team:spine-workspace-2a626284`,
  `descope:project:P3HJyxnAdfub8F7R5kDaaYWyJWTW`).
- No provider credential migrated; no new connection created.

Honest gaps remaining against §5:

- Browser sessions still authenticate through the mock auth context; the
  connected-ecosystem proxy uses a server-side host credential. A real
  Descope user session in the browser is the next milestone (DoD 1–2).
- Estate render is verified over HTTP + SSR; visual QA pending.
- Cross-host Work continuation (DoD 20), IdP entitlement probes, and the
  other hosts' estates remain out of scope for this proof.
