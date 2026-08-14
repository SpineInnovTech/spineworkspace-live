# AGENTS.md

> **Pointer doc.** This file orients agents and contributors. It is NOT the spec.
> The canonical architecture lives in [`docs/architecture/INTEGRATEWISE_ARCHITECTURE.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE.md).
> When this pointer and the canonical architecture disagree, the canonical architecture wins.

**Status**: Pointer — subordinate to IntegrateWise Architecture v2.1
**Last Updated**: 2026-08-11

---

## 1. Architecture Authority

Read the canonical architecture before editing code. Retained implementation specifications are subordinate to it.

| Doc                                                                                                                                    | Purpose                                                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`INTEGRATEWISE_ARCHITECTURE.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE.md)                                                     | **Canonical architecture.** Frozen laws, runtime ownership, product surfaces, current reality, and document disposition. |
| [`SPEC_AMENDMENTS_v1.md`](docs/architecture/SPEC_AMENDMENTS_v1.md)                                                                     | **Canonical amendment.** Required implementation corrections that supersede conflicting earlier statements.              |
| [`FRONTEND_PLATFORM_API_AND_DISCOVERY_SPEC.md`](docs/architecture/FRONTEND_PLATFORM_API_AND_DISCOVERY_SPEC.md)                         | Retained implementation detail for Gateway-owned frontend APIs and discovery.                                            |
| [`RUNTIME_SUBSTRATE_AND_SURFACE_CONTRACT.md`](docs/architecture/RUNTIME_SUBSTRATE_AND_SURFACE_CONTRACT.md)                             | Retained implementation detail for runtime guarantees and semantic surface contracts.                                    |
| [`IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](docs/architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md) | Retained implementation detail for the public Plugin and MCP distribution contract.                                      |
| [`WORKBENCH_ROLE_CAPABILITY_MAP.md`](docs/architecture/WORKBENCH_ROLE_CAPABILITY_MAP.md)                                               | Retained role → module → capability mapping.                                                                             |
| [`HOST_AWARE_CONTINUITY_RUNTIME_SPEC.md`](docs/architecture/HOST_AWARE_CONTINUITY_RUNTIME_SPEC.md)                                     | Retained implementation detail for host-aware routing, connection binding, and agent contracts.                          |
| [`CODEBASE_EXCAVATION.md`](docs/architecture/CODEBASE_EXCAVATION.md)                                                                   | Retained drift baseline; repository evidence rather than future-state authority.                                         |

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

Full definitions: [`INTEGRATEWISE_ARCHITECTURE.md §3`](docs/architecture/INTEGRATEWISE_ARCHITECTURE.md#3-the-kernel-vocabulary).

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
- **Operational domains are industry-agnostic.** Hostnames identify durable business functions. Industry is authenticated Spine-derived context inside a projection, never a separate application, navigation taxonomy, database, or authority path.
- Sidebar = **Operational** sections + **Platform** sections.
- `L1`/`L2`/`L4`/`L7` are **internal engineering labels only** — never user-facing. User sees "Open Twin", "Open Continuity", "Open Governance" — never "Open L2", "Switch to L4".
- Full layout and role projections: [`INTEGRATEWISE_ARCHITECTURE.md §11.2`](docs/architecture/INTEGRATEWISE_ARCHITECTURE.md#112-one-surface).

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

1. Read [`docs/architecture/INTEGRATEWISE_ARCHITECTURE.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE.md).
2. If still unclear, read [`TWIN_BEHAVIOR.md`](docs/architecture/TWIN_BEHAVIOR.md) and [`FOUR_BUTTONS.md`](docs/architecture/FOUR_BUTTONS.md).
3. Halt and ask. Do not assume. Do not invent new platform concepts.

## AI Tooling

All AI agent work in this repository uses the **OmniRoute** gateway through its canonical private Tailscale endpoint.

- **OpenAI-compatible API base**: `https://omniroute-9ffbbde6.tail244b0b.ts.net/v1`
- **Anthropic-compatible origin**: `https://omniroute-9ffbbde6.tail244b0b.ts.net`
- **API format**: OpenAI-compatible (`/v1/responses`, `/v1/chat/completions`)
- **Auth env var**: `OMNIROUTE_API_KEY`

Join the machine to its configured Tailscale control plane before using the private endpoint:

```bash
tailscale up --accept-routes
```

Do not pass the OmniRoute API URL to `tailscale up --login-server`. That flag selects a
Tailscale-compatible coordination server; `https://omniroute-9ffbbde6.tail244b0b.ts.net/v1`
is the model API served over the tailnet, not a coordination server.

When writing code or `.env` files that call an LLM or AI API, use:

```env
OPENAI_BASE_URL=https://omniroute-9ffbbde6.tail244b0b.ts.net/v1
ANTHROPIC_BASE_URL=https://omniroute-9ffbbde6.tail244b0b.ts.net
```

Do **not** substitute ephemeral `trycloudflare.com` quick-tunnel URLs.
