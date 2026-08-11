# AGENTS.md

> **Pointer doc.** This file orients agents and contributors. It is NOT the spec.
> The canonical specification lives in [`docs/architecture/ARCHITECTURE_LOCK.md`](docs/architecture/ARCHITECTURE_LOCK.md).
> When this file and the frozen docs disagree, the frozen docs win.

**Status**: FROZEN — Architecture Lock v1.1 clarification recorded
**Last Updated**: 2026-07-28

---

## 1. Canonical Source of Truth

All architecture is frozen under [`docs/architecture/`](docs/architecture/). Read these before editing code:

| Doc                                                                                                                                        | Purpose                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | --- |
| [`ARCHITECTURE_LOCK.md`](docs/architecture/ARCHITECTURE_LOCK.md)                                                                           | **Canonical spec.** 12 kernel terms, OODA Grammar, Frozen Laws, Runtime Sequence, corrected Flow A/B/C/D responsibilities, Gateway, Capability Fabric, Adaptive Spine, Workbench. |
| [`CANONICAL_REPO_TOPOLOGY.md`](docs/architecture/CANONICAL_REPO_TOPOLOGY.md)                                                               | **Canonical repository boundary law.** 8 apps (4 primary surfaces + 4 companions), package/service boundaries, and storage migration split.                                       |
| [`PLATFORM_CONTROL_SURFACE_MAPPING.md`](docs/architecture/PLATFORM_CONTROL_SURFACE_MAPPING.md)                                             | **Platform frontend ↔ backend canonical mapping.** 12 platform surfaces, service ownership, read/write paths, and governance gates.                                               |
| [`IMPLEMENTATION_CONTRACT_v1.1.md`](docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md)                                                     | **Canonical implementation alignment.** Clerk identity, Neon truth, D1/KV bounds, Projection Engine, public 19-tool MCP, and governed execution path.                             |
| [`CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md`](docs/architecture/CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md)                       | **Consolidated derived implementation standard.** Environment split, final runtime responsibility chain, marketplace, frontend/API and release gates.                             |
| [`SOURCE_PACK_RECONCILIATION_2026-07-28.md`](docs/architecture/SOURCE_PACK_RECONCILIATION_2026-07-28.md)                                   | Attachment/source classification, conflict resolutions and deliberate exclusions.                                                                                                 |
| [`IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](docs/architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)     | Derived publication contract for the IW-Spine-Network Plugin, MCP listing, embedded host UI, browser Workbench and capability-discovery boundary.                                 |
| [`CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`](docs/architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md) | Customer Zero-first implementation, two Product repositories, two audience profiles, four runtime profiles and external promotion gates.                                          |
| [`CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md`](docs/architecture/CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md)                                 | Code briefing for shared-SaaS onboarding, host-controlled Plugin UI, operational/agent memory and governed Platform synchronization.                                              |
| [`BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md`](docs/architecture/BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md)                       | Code briefing for the full browser Workbench, MCP-to-browser handoff, frontend operational state and Customer Zero/external profiles.                                             |
| [`PLATFORM_LOCK_v1.0.md`](docs/architecture/PLATFORM_LOCK_v1.0.md)                                                                         | Platform Lock v1.0 declaration — what is frozen and the implementation order.                                                                                                     |
| [`FOUR_BUTTONS.md`](docs/architecture/FOUR_BUTTONS.md)                                                                                     | The Four Buttons (OODA control grammar) — definitions, placement, pipeline participation.                                                                                         |
| [`TWIN_BEHAVIOR.md`](docs/architecture/TWIN_BEHAVIOR.md)                                                                                   | Twin runtime behavior — silence law, surfacing rules, capability boundaries.                                                                                                      |
| [`WORKBENCH_MATRIX.md`](docs/architecture/WORKBENCH_MATRIX.md)                                                                             | 12 roles × departmental modules = 132 views.                                                                                                                                      |
| [`WORKBENCH_ROLE_CAPABILITY_MAP.md`](docs/architecture/WORKBENCH_ROLE_CAPABILITY_MAP.md)                                                   | Role → module → capability mapping.                                                                                                                                               |
| [`CANONICAL_ARCHITECTURE.md`](docs/architecture/CANONICAL_ARCHITECTURE.md)                                                                 | End-to-end canonical architecture reference.                                                                                                                                      |
| [`MASTER_EXECUTION_PLAN.md`](docs/architecture/MASTER_EXECUTION_PLAN.md)                                                                   | 10 execution phases, four planes, definition of done.                                                                                                                             |
|                                                                                                                                            | [`source/`](docs/architecture/source/)                                                                                                                                            | Excavated source documents (data flow, code map, service offers). |     |

## 1a. Microfrontends (three invokable surfaces)

Three host-neutral, composable microfrontends — other surfaces invoke them:

| #   | Package                              | Role                                                  | Docs                                                       |
| --- | ------------------------------------ | ----------------------------------------------------- | ---------------------------------------------------------- |
| 1   | `@integratewise/auth-connectors-mfe` | Universal identity, grants, discovery, connector tray | [`MICROFRONTENDS.md`](docs/architecture/MICROFRONTENDS.md) |
| 2   | `@integratewise/auth-onboarding-mfe` | Login / signup / onboarding flow                      | [`MICROFRONTENDS.md`](docs/architecture/MICROFRONTENDS.md) |
| 3   | `@integratewise/platform-mfe`        | Platform Control Board — all kernel features          | [`MICROFRONTENDS.md`](docs/architecture/MICROFRONTENDS.md) |

Host is detected during onboarding, not selected at runtime. Connector tray = projections from connected host.

### OneAuth → Total Continuity (core product vision)

**One connection per host. Entire ecosystem discovers. No N×M re-connections.**

When ChatGPT is connected to 50 apps and Claude is connected to 50 apps, the user
does NOT need to reconnect all 100 apps. OneAuth establishes identity once per host.
The Discovery Engine discovers all connected apps from the host. Connectors are
projections, not re-connections. Agent-to-agent communication happens through the Spine.

See [`MICROFRONTENDS.md §OneAuth → Total Continuity`](docs/architecture/MICROFRONTENDS.md#oneauth--total-continuity)
and [`INTEGRATEWISE_ARCHITECTURE.md §2.6`](docs/architecture/INTEGRATEWISE_ARCHITECTURE.md#26-oneauth--total-continuity).

---

## 2. The 12 Kernel Terms

Irreducible vocabulary. Everything else is downstream.

`WORK` · `CONTEXT` · `SPINE` · `CONTINUITY` · `WORKBENCH` · `TWIN` · `CAPABILITY` · `GOVERNANCE` · `HERMES` · `SYNC` · `BRIDGE` · `OUTCOME`

Full definitions: [`ARCHITECTURE_LOCK.md §I`](docs/architecture/ARCHITECTURE_LOCK.md).

---

## 3. The Four Buttons (OODA Grammar)

The only OODA control grammar for truth capture, Twin reasoning, delegation, and governed execution. Full spec: [`FOUR_BUTTONS.md`](docs/architecture/FOUR_BUTTONS.md).

| OODA        | Button                    | Meaning             |
| ----------- | ------------------------- | ------------------- |
| **Observe** | **Store in Spine**        | Capture truth       |
| **Orient**  | **Ask your Twin**         | Understand the work |
| **Decide**  | **Assign your Twin**      | Delegate intent     |
| **Act**     | **Approve Twin's Action** | Authorize execution |

> The Twin NEVER acts without approval. The user ALWAYS has control.
> No chat required. No prompt required. No context explaining required.

---

## 4. Product = Three Concepts Only

1. **Onboarding** — initial setup and activation.
2. **User Workbench** — the role-specific projection of work and context.
3. **Silent Twin** — non-authoritative cognitive participant that surfaces contextually.

---

## 5. Workbench Is ONE Surface

- **One surface.** No L1/L2/L4/L7 in the UI.
- Sidebar = **Operational** sections + **Platform** sections.
- `L1`/`L2`/`L4`/`L7` are **internal engineering labels only** — never user-facing. User sees "Open Twin", "Open Continuity", "Open Governance" — never "Open L2", "Switch to L4".
- Full layout and role projections: [`ARCHITECTURE_LOCK.md §V`](docs/architecture/ARCHITECTURE_LOCK.md).

---

## 6. Twin Is Silent by Default

- Twin is a **capability of the Workbench**, not a panel, layer, or sidebar destination.
- Twin observes the pipeline continuously and surfaces only when there is material value, or when the user explicitly engages via the Four Buttons.
- Twin participates only at **THINK** in the pipeline.
- Silence Law: Twin prefers silence over low-value commentary.

Full behavior: [`TWIN_BEHAVIOR.md`](docs/architecture/TWIN_BEHAVIOR.md).

---

## 7. Platform Modules

The Platform section of the Workbench sidebar. Each is a real module wired to the platform — **not an architectural layer and not the Twin.**

| Module                    | Purpose                                        |
| ------------------------- | ---------------------------------------------- |
| **Integration Manager**   | Connectors, sync, webhooks, schemas            |
| **Configuration Manager** | Tenant schema, depth matrix, policies          |
| **Activation Hub**        | Onboarding completion, intelligence activation |
| **Network Graphs**        | Spine entity relationship graph                |
| **Governance**            | Approvals, audit, policy gates                 |
| **Continuity**            | Memory, context                                |

---

## 8. Pipeline (Frozen)

```
LOAD → NORMALIZE → STORE → THINK → APPROVE → ACT → REPEAT
                         ↑                 ↑
                    Store in Spine    Approve Twin's Action
                    Ask your Twin     Assign your Twin
```

---

## 9. Capability Fabric

| MCP                            | Capabilities                                                        | Service                                |
| ------------------------------ | ------------------------------------------------------------------- | -------------------------------------- |
| **MCP Pool**                   | 55 registered (registry → resolver → health → routing → versioning) | `services/mcp-pool/`                   |
| **Provider Management MCP**    | 15 (`provider.*`, `apps.*`, `connections.*`, `oauth.*`)             | `services/provider-management-mcp/`    |
| **Integration Management MCP** | 28 (`connectors.*`, `sync.*`, `webhooks.*`, `schemas.*`)            | `services/integration-management-mcp/` |
| **Task Management MCP**        | 12 (`tasks.*`)                                                      | `services/task-management/`            |

**Adaptive Spine** — 7 canonical entity types: `Connection`, `Connector`, `SyncJob`, `Webhook`, `Schema`, `Capability`, `TimelineEvent`. Package: [`packages/spine-entities/`](packages/spine-entities/).

---

## 10. Role Configs

Canonical role configurations live in [`packages/workbench-config/`](packages/workbench-config/).

- 12 roles × departmental modules = **132 views**.
- Each `RoleConfig` defines: modules, connected systems, AI capabilities, operational features, MCP capabilities, Spine projection.
- Platform modules are shared by all roles via `PLATFORM_MODULES`.
- See [`packages/workbench-config/src/roles.ts`](packages/workbench-config/src/roles.ts) and [`docs/architecture/WORKBENCH_MATRIX.md`](docs/architecture/WORKBENCH_MATRIX.md).

---

## 11. Runtime Sequence (Frozen)

```
Configuration → Integration → Pipeline → Adaptive Spine → Workbench Composition
→ Continuity Bridge → User Workbench → Twin → Capability → Governance
→ Hermes → Sync → Promotion
```

The frontend knows only six concepts: `Entity · Projection · Capability · Signal · Context · Twin`.

---

## 12. Hard Rules

- **Spine is SSOT.** Memory informs truth; memory is not truth.
- **Governance is a hard gate.** No approval token = no execution.
- **Twin never acts without approval.**
- **No AI or agent has direct access to the Neon canonical database.** Agents read from the Spine cache (D1) and emit write intent to the governed Pipeline. The only operational DB paths run through the Pipeline/Triage layer.
- **Do not introduce new platform concepts.** Platform Lock v1.0 is frozen — new work assembles from existing contracts.
- **L1/L2/L4/L7 never appear in user-facing UI.** Engineering docs may use them; product/UI never does.
- TypeScript/Node only. No Python in the product path.

---

## 13. Stale Concepts — Do Not Propagate

The following appear in legacy files (`.cursorrules`, older docs) and are **superseded** by the frozen architecture:

- ❌ "IW Continuity Bridge" as the product name → ✅ Product is **IntegrateWise** (Workbench + Silent Twin).
- ❌ L1/L2/L4/L7 as UI layers → ✅ Workbench is one surface; layers are internal engineering labels only.
- ❌ Twin as a panel/sidebar destination → ✅ Twin is silent, surfaces contextually via Four Buttons.
- ❌ References to Supabase, OpenWebUI, VPS in the product path → not part of the frozen architecture.
- ❌ Ad-hoc `@modes` referencing L1/L2/L4/L7 → use the frozen kernel terms instead.

---

## 14. When in Doubt

1. Read [`docs/architecture/ARCHITECTURE_LOCK.md`](docs/architecture/ARCHITECTURE_LOCK.md).
2. If still unclear, read [`TWIN_BEHAVIOR.md`](docs/architecture/TWIN_BEHAVIOR.md) and [`FOUR_BUTTONS.md`](docs/architecture/FOUR_BUTTONS.md).
3. Halt and ask. Do not assume. Do not invent new platform concepts.
