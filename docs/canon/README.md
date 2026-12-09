# docs/canon — Agent-Ready Operating Pack

**Status:** OPERATIONAL MAP — downstream of `docs/canonical/`
**Authority:** Founder Canon > `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` >
ADRs > `docs/canonical/01-SPINEWORKSPACE-OPERATING-MODEL.md` > this pack > generated
reports/audits.
**Purpose:** Give any coding agent — Devin, Cursor, MiMo, CI agents — one short,
executable explanation of the total ecosystem **before** it touches code.

---

## Why this pack exists

Executable software (Workers, schemas, UIs, queues) makes the platform run.
**Operational intelligence software** — this pack — makes humans and agents
understand what to build, what not to break, which service owns a fact, where to
route an action, which profile may use which capability, and how to prove the
result. Without it, an agent sees a large collection of Workers, files, and
endpoints and invents an architecture.

This pack is the consolidation layer. The detailed doctrine remains in
`docs/canonical/` (00 canon, 01 operating model, ADRs, 17 gap register, 18
glossary). Nothing here redefines canon; where this pack and canon disagree,
canon wins and the disagreement is a defect in this pack — file it, do not
"fix" canon by editing these files.

**Evidence vs operational canon:** `docs/canon/` states what contributors **should**
use (normative operating rules, including [`DEVELOPER-ENTRY-POINTS.md`](DEVELOPER-ENTRY-POINTS.md)).
`docs/evidence/` records what was **assessed or proven at a date** — assessments can age
without silently changing repository law.

## Founder Platform Write-up use

Read
[`docs/canonical/FOUNDER-PLATFORM-WRITEUP-2026-09-16.md`](../canonical/FOUNDER-PLATFORM-WRITEUP-2026-09-16.md)
before working across services or making architecture-level changes. It is
the founder's total explanation of the product, platform, runtime, and
ecosystem — the orientation layer for SpineWorkspace, SpineWorkspace
Platform, Human Workbench, AI Workbench, Spine, Work, One Access,
connectors, MCP, governance, execution, verification, continuity, and
evidence.

It is explanatory founder canon, not a replacement for frozen contracts. If
it conflicts with a binding canonical contract or ADR:

1. stop;
2. identify the exact conflict;
3. follow the stated precedence rule;
4. update the gap/decision record before implementing a reinterpretation.

## Required reading order

1. [`../canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](../canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md) —
   constitutional product rule (SpineWorkspace / Spine InnovLabs).
2. [`../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md) —
   **full ASCII map** — YAML boot-first, flows A–D, linking, human entry, execution loop (mandatory).
3. [`../canonical/CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md`](../canonical/CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md) —
   **execution plan** (ADR-2026-10-08-01). Context Assembly is the central runtime. Hygiene commits are not product completion.
4. [`../canonical/UI-UX-REFERENCE-GUIDE.md`](../canonical/UI-UX-REFERENCE-GUIDE.md) —
   **canonical UI/UX reference guide** — UI Bakery (Application Mode), Coda (Canvas Mode), Linear (navigation/work management), Superhuman (document experience); ice-blue/blue/navy/white system; One Workbench → Authorized Domain → Application/Canvas → One Twin → Governed Execution.
4. [`SHARED-BUSINESS-CONTEXT-DIAGRAM.md`](SHARED-BUSINESS-CONTEXT-DIAGRAM.md) —
   canonical diagram labels (**Context**, not "operational truth") for decks and agents.
5. [`ECOSYSTEM_MAP.md`](ECOSYSTEM_MAP.md) — what exists, what each layer owns,
   the authority chain.
6. [`STEP-BY-STEP-OPERATING-MAP.md`](STEP-BY-STEP-OPERATING-MAP.md) — numbered steps 1–12 + wire snapshot.
7. [`RUNTIME_FLOWS.md`](RUNTIME_FLOWS.md) — the product loop, the
   missing-context flow, and the development-agent flow.
8. [`SPINE_COMPOUNDING_ASSET.md`](SPINE_COMPOUNDING_ASSET.md) — how the Spine
   grows with the user; anchors for AI proposals, HITL, workflows, and reconciliation.
9. [`ACCESS_AND_PROFILES.md`](ACCESS_AND_PROFILES.md) — the four access
   profiles, environment matrix, and One Access claims.
10. [`SERVICE_AND_CAPABILITY_CATALOG.md`](SERVICE_AND_CAPABILITY_CATALOG.md) —
   every service/package: owner, boundary, dependencies, profile access, status.
11. [`HOST_DISTRIBUTION_MODEL.md`](HOST_DISTRIBUTION_MODEL.md) — how the
   product ships (Plugin Marketplace), where it runs (on top of
   host-controlled environments), and the repo ownership split.
12. Then repository-local READMEs, ADRs, contracts, and tests for the area you
   are changing.

Then the mandatory behavioral contract:
[`docs/agent-context/AGENT-OPERATING-CONTRACT.md`](../agent-context/AGENT-OPERATING-CONTRACT.md).

## Current founder execution priority

**[E2E-First Delivery Doctrine](E2E-FIRST-DELIVERY-DOCTRINE.md)** (2026-10-09): one verified and founder-accepted generic user journey has priority over routine secret rotation, API-key churn and optional credential/vault cleanup. Keep immediate verified security risks and genuinely blocking credentials contained with the smallest safe fix. This is an operational sequencing directive, not a change to the constitutional identity, governance or security model.

## The three adaptive intelligence layers (ADR-2026-10-15-01)

Spine Workspace is formally organized around three interconnected adaptive systems:
1. **Adaptive Spine Fabric** — Understands and continuously evolves business context (*"Context that evolves"*).
2. **Adaptive Workbench** — Adapts the working environment to the user, role, industry, goals, and available context (*"A workspace that adapts"*).
3. **Adaptive Spine Twin** — Adapts intelligence, planning, agent coordination, and execution to the user's evolving work (*"Intelligence that works with you"*).

> **One governed business context. One adaptive human workspace. One adaptive AI counterpart. Multiple specialized agents. One authorized execution system.**
> See [`../canonical/35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md`](../canonical/35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md).

## The final architecture principle

```text
Spine InnovLabs is the parent company.
SpineWorkspace is the product (`spineworkspace.com`).
Spine is the business-context and Work authority.
One Access (OneAuth) is the identity and authorization authority.
MCP Gateway (`mcp.spineworkspace.com`) is the controlled agent/tool entry point.
MCP Pool is the capability discovery and routing fabric.
Continuity is the Work/session continuity layer inside SpineWorkspace.
Connector Marketplace is the discovery and activation surface.
OmniRoute routes governed access to the connected ecosystem.
Infrastructure makes those contracts operational.

No individual service, connector, host, agent, or marketplace bypasses
Spine context, One Access, capability governance, approval, audit, or
reconciliation.
```

## Dated knowledge-transfer packs

- [`../knowledge-transfer/2026-12-09/`](../knowledge-transfer/2026-12-09/) — Dec 9 KT pack index (`README.md` + `CURRENT_STATE.md`). Bodies marked `MISSING` must not be invented; replace stubs when the founder package is available.

## Other files in this directory

- [`REPO-LAYOUT-CONFIG-MAP.md`](REPO-LAYOUT-CONFIG-MAP.md) —
  monorepo roots vs `config/` / `configs/` / `infrastructure/config`, `apps/` ↔
  services, DNS/path/gateway route layers, and runtime flow alignment.
- [`DEVELOPER-ENTRY-POINTS.md`](DEVELOPER-ENTRY-POINTS.md) —
  thin hook surface for routine changes (config, projections, capabilities, govern);
  pairs with gap **G-23** and architecture discipline evidence (2026-10-07).
- [`CONFIGURATION-FABRIC-CONTRACT.md`](CONFIGURATION-FABRIC-CONTRACT.md) —
  declarative manifests, Configuration Compiler pipeline, kind registry, migration
  discipline (ADR-2026-10-06-01); **tenant view lane** for org/user composition
  (ADR-2026-11-05-01).
- [`CONFIGURATION-FABRIC-DOCTRINE.md`](CONFIGURATION-FABRIC-DOCTRINE.md) —
  three lanes, one compiler: Bootstrap, Discovery, Tenant Views; authority boundaries.
- [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) —
  where YAML lives, boot order, override precedence, tenant bind.
- [`CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md`](CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md) —
  Phase 0, F0–F8, equivalence migration, first milestone, release identity.
- [`CONFIGURATION-FABRIC-ALIGNMENT.md`](CONFIGURATION-FABRIC-ALIGNMENT.md) —
  repo audit vs Fabric phases.
- [`FABRIC-STORAGE-COMPLETION-MATRIX.md`](FABRIC-STORAGE-COMPLETION-MATRIX.md) —
  **whole-platform** fabric + storage program map (parallel workstreams A–K;
  completion rubric; Discovery is not the sole roadmap).
- [`FABRIC-STORAGE-CODE-ALIGNMENT.md`](FABRIC-STORAGE-CODE-ALIGNMENT.md) —
  code anchors, wiring gaps, storage bindings; refresh via `pnpm run fabric:alignment-audit`.
- [`DISCOVERY-FABRIC-D0.md`](DISCOVERY-FABRIC-D0.md) — Discovery Fabric D0
  contracts (installation-scoped candidates, adapter interface, `host_discovery_sha`;
  stops at PROPOSED).
- [`01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md`](01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md)
  — canon-adjacent contract: Spine Core vs Memory Fabric vs Agent Home vs
  Fortress ownership, L1–L8 memory planes.
- [`GATEWAY_DEPLOYMENT.md`](GATEWAY_DEPLOYMENT.md) — Gateway is a long-lived
  trust boundary. Application and service builds consume it; only a deliberate
  Gateway change may produce a new Gateway deployment.
- [`../canonical/UI-UX-REFERENCE-GUIDE.md`](../canonical/UI-UX-REFERENCE-GUIDE.md) — **canonical UI/UX reference guide** — UI Bakery, Coda, Linear, Superhuman mapping; ice-blue/blue/navy/white system; One Workbench → Authorized Domain → Application/Canvas → One Twin → Governed Execution.

## Maintenance rule

These documents describe the **target operating model plus measured status**.
Status cells cite the Phase-1 runtime inventory and the `17-` gap register —
they are evidence, not aspirations. When reality changes, update the status
cell with a pointer to the new evidence; do not silently edit ownership or
authority claims (those require an ADR).
