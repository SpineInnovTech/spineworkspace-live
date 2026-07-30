# IntegrateWise — Logical View (one closed loop)

> **What this is.** The single end-to-end picture: how work **ingests**, gets
> **processed**, is **communicated**, becomes an **action**, and **loops back**
> into the same tools. Every box names the real file or service that implements
> it, so this view can be checked against the code.
>
> **Read order.** The loop begins _outside_ the platform, in a marketplace:
> [`MARKETPLACE.md`](MARKETPLACE.md) (⓪ how it is acquired and activated) →
> this document (①–⑨ the running loop). Companions:
> [`PRODUCT.md`](PRODUCT.md) (what the user sees) and
> [`PLATFORM.md`](PLATFORM.md) (what makes it real).
>
> **Authority.** This is a _derived view for orientation_. Doctrine lives in
> [`architecture/ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md); when
> they disagree, **the lock wins**.

---

## 1. The loop in one diagram

Stage ⓪ is the marketplace funnel — discovery → install → identity → workspace →
consent → binding → hydrating → **active**. Only once a tenant is `active` does
the loop below start turning.

```mermaid
flowchart TB
    MKT["⓪ ACQUIRE — marketplace<br/>IW-Spine-Network Plugin · IW-Spine-Network MCP<br/>install → activate → isolated tenant"]

    subgraph EDGE["① INGEST — every entry point goes through the Gateway"]
        C[Connectors · 23 catalog]
        W[webhook-ingress · signed events]
        M[MCP clients · 19 IW Spine Tools]
        F[folder-watcher · files]
    end

    G{{"Gateway — single front door<br/>authenticates · resolves tenant · applies policy"}}

    subgraph PROC["② PROCESS — pipeline"]
        L[LOAD] --> N[NORMALIZE] --> S[STORE<br/>canonical-writer.ts]
    end

    subgraph STORE["③ STORE — two stores, one truth"]
        CAN[("CANONICAL<br/>Neon Data-Spine<br/>truth · versions · audit · promotion")]
        OPS[("OPERATIONAL<br/>D1 spine-cache · KV · Vectorize<br/>rebuildable projections")]
    end

    P["④ COMPOSE — projection-engine<br/>→ SharedWorkbench"]
    U["⑤ COMMUNICATE — Workbench + MCP<br/>client-config → workspace/discovery"]
    T["⑥ THINK — Silent Twin · intelligence<br/>model-router picks any provider"]
    GOV{{"⑦ GOVERN — hard gate<br/>prepare_action → approve_action"}}
    CAP["⑧ ACT — Capability Fabric<br/>MCP Pool · 55 capabilities"]
    H["⑨ LOOP — signals · hermes<br/>sync · promotion"]

    MKT --> M
    MKT -. "activation hydrates the tenant" .-> P
    C --> G
    W --> G
    M --> G
    F --> G
    G --> L
    S --> CAN
    CAN -- derive --> OPS
    OPS --> P
    P --> U
    U --> T
    T --> GOV
    GOV -- "approval token" --> CAP
    CAP -- "connections.invoke" --> C
    CAP --> H
    H -- "promote operational → canonical" --> CAN
    H -- "new signal / context" --> P

    classDef truth fill:#0b3d2e,stroke:#0b3d2e,color:#fff
    classDef gate fill:#5b1a1a,stroke:#5b1a1a,color:#fff
    class CAN,OPS truth
    class GOV,G gate
```

**The loop closes on itself, reusing the same tools.** The connectors that
_ingest_ are the same connections used to _act_ (`connections.invoke`), and the
19 IW Spine Tools are simultaneously the **read** interface (`get_context`,
`get_changes`) and the **write** interface (`store_in_spine`, `approve_action`).
Nothing needs a second toolset to close the cycle.

---

## 2. The nine stages, with their implementation

| #   | Stage           | What happens                                                                                                                                                                                                                              | Implemented in                                                                                                                                          |
| --- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ⓪   | **ACQUIRE**     | Discovery in a marketplace → install → identity → workspace → consent → binding → hydrating → **active**. Resolves an **isolated** tenant and applies the Customer Zero-proven reference profile. See [`MARKETPLACE.md`](MARKETPLACE.md). | `services/marketplace-installation`, `.claude-plugin/marketplace.json`, `plugins/iw-spine-network/`, `services/mcp-connector/server.json`               |
| ①   | **INGEST**      | Connector syncs, signed webhooks, MCP tool calls, watched files. **No client talks to a Worker, DB or provider directly.**                                                                                                                | `services/connector`, `services/connector-sync`, `services/webhook-ingress`, `services/mcp-connector`, `services/folder-watcher`                        |
| ②   | **PROCESS**     | `LOAD → NORMALIZE → STORE`. Raw records are mapped onto canonical root concepts.                                                                                                                                                          | `services/pipeline` (`normalizer/`, `canonical/canonical-writer.ts`, `canonical/entity-type-map.ts`)                                                    |
| ③   | **STORE**       | Canonical write to Neon; operational projection derived from it. Operational **can never become a second truth store**.                                                                                                                   | Neon `Data-Spine` via `FORTRESS_DATABASE_URL`; D1 `integratewise-spine-cache`, KV, Vectorize                                                            |
| ④   | **COMPOSE**     | One composition output — `SharedWorkbench` — assembled per tenant/actor/role. _No package except the Projection Engine produces it._                                                                                                      | `packages/projection-engine`, `services/spine` (`neon-workbench.ts`)                                                                                    |
| ⑤   | **COMMUNICATE** | Frontend bootstraps, then reads projections; external agents use the 19 tools.                                                                                                                                                            | `GET /api/v1/platform/client-config` → `GET /api/v1/workspace/discovery`; `packages/sdk`; `services/mcp-connector` (`continuity-bridge.ts`)             |
| ⑥   | **THINK**       | The Twin observes continuously and surfaces only on material value. Model choice is provider-agnostic.                                                                                                                                    | `services/iw-agent-runtime` (`twin-agent.ts`, `ecosystem/model-router.ts`), `services/intelligence`, `services/twin-orchestrator`                       |
| ⑦   | **GOVERN**      | `prepare_action` produces an immutable plan; `approve_action` authorizes it. **No approval token → no external mutation.**                                                                                                                | `services/gateway` (`governance.ts`, `hitl-orchestrator.ts`), `dispatchBridgeTool`                                                                      |
| ⑧   | **ACT**         | Approved plans execute through the Capability Fabric — never a direct provider call from a client.                                                                                                                                        | `services/mcp-pool` (registry → resolver → health → routing), `provider-management-mcp` (15), `integration-management-mcp` (28), `task-management` (12) |
| ⑨   | **LOOP**        | Outcomes emit signals; memory is promoted operational → canonical; state re-enters the Spine and the next projection.                                                                                                                     | `services/signals`, `services/hermes`, `packages/hermes-spine-memory`, `MEMORY_PROMOTE` / `SIGNAL_QUEUE`                                                |

---

## 3. The frozen runtime sequence, mapped to the loop

```
Configuration → Integration → Pipeline → Adaptive Spine → Workbench Composition
→ Continuity Bridge → User Workbench → Twin → Capability → Governance
→ Hermes → Sync → Promotion
```

| Frozen term                              | Loop stage    |
| ---------------------------------------- | ------------- |
| Configuration, Integration               | ① INGEST      |
| Pipeline                                 | ② PROCESS     |
| Adaptive Spine                           | ③ STORE       |
| Workbench Composition, Continuity Bridge | ④ COMPOSE     |
| User Workbench                           | ⑤ COMMUNICATE |
| Twin                                     | ⑥ THINK       |
| Governance                               | ⑦ GOVERN      |
| Capability                               | ⑧ ACT         |
| Hermes, Sync, Promotion                  | ⑨ LOOP        |

The OODA control grammar sits on top: **Store in Spine** (Observe → ②③),
**Ask your Twin** (Orient → ⑥), **Assign your Twin** (Decide → ⑥⑦),
**Approve Twin's Action** (Act → ⑦⑧).

---

## 4. The four invariants the loop must never break

1. **One front door.** All traffic enters through the Gateway; internal services
   are not public endpoints.
2. **One truth.** Neon is canonical. D1/KV/Vectorize are rebuildable projections.
   User-facing views read the **operational** projection, never canonical directly.
3. **One gate.** Governance is hard. The Twin never acts without approval.
4. **One public contract.** Externally, exactly the **19 IW Spine Tools**. The
   55-capability MCP Pool is **Customer Zero / Platform only** and is never
   published.

## 5. Two things that are easy to confuse (and why)

| Looks like one thing | Actually two                                                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| "23 tools"           | **19 public tools** (the MCP contract) vs **23 connectors** (20 operational + 3 cognitive in `marketplace/index.json`). Different axes. |
| "the MCP"            | **IW-Spine-Network** (public, 19 tools, for users) vs the **MCP Pool** (internal, 55 capabilities, Customer Zero only).                 |

---

## 6. Reality check

This document describes the intended loop. For **which parts are actually wired
today** — including the stages that are still blocked and why — see
[`architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md`](architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md).
Stage ⑨ (signals, hermes promotion) is the least-wired link in the chain.
