# Runtime Flows — How SpineWorkspace Actually Works

**Status:** OPERATIONAL MAP — downstream of `docs/canonical/`
**Answers:** _"How does SpineWorkspace actually work, end to end?"_
**Companion:** `docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` (mandatory full map),
`docs/canonical/01-SPINEWORKSPACE-OPERATING-MODEL.md` (full operating model),
`docs/canonical/adr/` (accepted decisions).

---

## 1. The primary product loop

```text
 1. A person or agent enters through One Access (OneAuth).
 2. One Access resolves identity, profile, tenant, workspace, role,
    environment, purpose, and authority → trusted claims.
 3. The user enters SpineWorkspace through an authorized role/workspace
    projection.
 4. Spine assembles authorized business context from canonical records,
    connector projections, operational signals, memory, and policy.
 5. KPIs evaluate the current business state.
 6. Signals detect attention-worthy conditions.
 7. Signals create, update, prioritize, or close Work.
 8. The Workbench renders the L1 Work projection resolved by
    Role × Department × Industry × Workspace Policy and current
    work/entity context.
 9. Twin, skills, agents, workflows, and tools assist inside that Work
    context — they do not become a separate product authority.
10. If external context or action is required, Capability Resolution checks
    the connector, MCP, host, policy, consent, and available authority.
11. If the action is permitted, it executes through the governed route,
    with approval where required (Govern → Hermes).
12. Events and outcomes return through the pipeline/outbox path.
13. Spine reconciles the outcome and refreshes context, KPI, Signal, Work,
    projection, evidence, and continuity.
14. The user or agent resumes from the updated Work state.
```

**The connector rule:** the Workbench receives governed access via One Access,
connector projections, capability resolution, MCP, policy, approvals, and
reconciliation. It never receives raw credentials, raw connections, or
ungoverned data.

## 2. The missing-context flow

Why the Connector Marketplace, OmniRoute, MCP Pool, and host/agent routes
exist:

```text
Work requires information or action
  → Spine evaluates available context
  → required source is missing or insufficient
  → connector / host / MCP availability is checked
  → Marketplace identifies a possible connector or capability
  → One Access checks the user's or agent's authority
  → user approval is requested where required
  → connector or capability is activated/bound
  → data is normalized and hydrated into permitted Spine context
  → projection refreshes
  → Work continues
```

Rules:

- **Never fake missing data.** If a required source is absent, resolve a
  permitted source through the flow above — or return an explicit unresolved
  result.
- No connector, host, or agent may bypass One Access, policy, capability
  governance, or reconciliation.
- Connection ownership stays with the environment that created it
  (host-controlled → managed provider → IW-native; see AGENTS.md
  Capability-First Connectivity Canon).

## 3. The development-agent flow

How the platform builds itself reliably — this is a product flow too:

```text
Developer / agent (Devin, Cursor, MiMo) starts
  → signs in through One Access
  → receives the Development profile
  → environment is local, development, or test
  → Continuity Bridge loads the assigned Development Work
  → agent reads the canon pack (docs/canon/) and repo-local contracts
  → agent inspects code and approved diagnostics
  → agent makes a bounded change inside the named ownership boundary
  → agent runs required checks
  → agent records evidence (docs/evidence/YYYY-MM-DD/)
  → agent creates a checkpoint / handoff
  → change is proposed or committed according to policy
  → release path executes separately under governed approval
```

An agent's session is itself governed Work: it has an owner, an authority
scope, evidence obligations, and a handoff. "I wrote code" is not completion;
completion requires the proof burden of the commit convention (AGENTS.md §
Commit convention) plus a Continuity Bridge checkpoint.

## 4. The governed execution path (external action)

```text
Business Need / Signal / Work / Twin / Host
        → CapabilityIntent
        → Capability Resolver (host → managed → IW-native)
        → Bound Capability
        → Governance (authority, risk, approval)
        → Hermes execution
        → Source Application (remains system of record)
        → Observe / Evidence
        → Reconciliation
        → Spine (context, KPI, Signal, Work, projection refresh)
```

**SEC-02 posture (2026-10-09):** The specialized Twin orchestrator prepares
playbooks only (no raw MCP mutation). Flow C session extraction stages
organizational memory through `memory.propose` (Triage), not direct
`memory.upsert_org` or fabricated approval. Twin `/v1/twin/act` with
`draft_only=false` routes through Govern prepare → Hermes only. Do not
reintroduce ACT-worker or connector invoke shortcuts for consequential work.

## 5. Memory and continuity flow

```text
Runtime events → Triage (only writer to shared memory staging, L1–L3)
  → governance review → publish
  → governed pipeline writers → shared business context (L7–L8)
  → Memory Fabric providers hold recallable COPIES — never authoritative state
  → Continuity Bridge carries Work handoffs, checkpoints, resume context
```

Personal memory and AI continuity never silently become organizational
memory. Degraded context is reported as degraded — never as empty, and never
as authoritative.

**Compounding asset (truth → memory → next truth):** approved memory re-enters
**Orient** in the OODA rhythm and influences the next proposals and truth
records — it does not replace canonical state by itself. Full loop:
[`SPINE_COMPOUNDING_ASSET.md`](SPINE_COMPOUNDING_ASSET.md). Acceptance checklist:
[`../engineering/SPINE_ACCEPTANCE_LOOP.md`](../engineering/SPINE_ACCEPTANCE_LOOP.md).

## 6. Four flows, YAML fabric, and truth–context linking

The primary loop above is correct but **too coarse** for ingestion and
configuration. Use the dedicated map for:

- **Bootstrap + Discovery YAML** (`config/environments`, `config/fabric/**`,
  compiler → `env_config_sha` / `host_discovery_sha` → `EffectiveConfig`)
- **Flow A** structured canonical writes vs **Flow B** unstructured
  blobs/chunks vs **Flow C** brainstorming → triage → promotion
- **Flow D** binding before payload
- **Linking layer** (`source_links`, `evidence_refs`, bridge keys → context
  projection)

See [`FOUR-FLOWS-LINKING-AND-YAML-MAP.md`](FOUR-FLOWS-LINKING-AND-YAML-MAP.md) and the
step-by-step narrative [`STEP-BY-STEP-OPERATING-MAP.md`](STEP-BY-STEP-OPERATING-MAP.md)
(compounding loop, external entry strip, steps 1–12, wire-status snapshot).
Doctrine: [`CONFIGURATION-FABRIC-DOCTRINE.md`](CONFIGURATION-FABRIC-DOCTRINE.md),
contract: [`CONFIGURATION-FABRIC-CONTRACT.md`](CONFIGURATION-FABRIC-CONTRACT.md),
placement/boot: [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md).
