# IntegrateWise — Product Architecture

> **Scope.** What a person experiences: the surfaces, the objects they work with,
> the co-worker beside them, and how the workspace organizes itself around them.
> The runtime that makes it real is [`PLATFORM.md`](PLATFORM.md); the end-to-end
> flow is [`LOGICAL_VIEW.md`](LOGICAL_VIEW.md); acquisition is
> [`MARKETPLACE.md`](MARKETPLACE.md).
>
> **Authority.** Derived view. Doctrine is
> [`architecture/ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md) — the
> lock wins on any disagreement.

---

## 1. What the product is

> **IntegrateWise is a self-organizing workspace where a person works across all
> their operational data, documents, relationships, decisions and actions without
> moving between the underlying tools.**

### What the user does _not_ buy

Loader Runtime · Projection Engine · MCP Pool · Capability Fabric · Hermes ·
Normalizer · Triage Runtime · Event Bus · Twin Runtime · thirty Cloudflare Workers.

### What the user gets

> **One User Workbench that continuously organizes itself around the work they
> are doing.**

Public framing is therefore never "an AI platform with many agents." It is:
**your work organizes itself around you — across every tool your organization
already uses.**

## 2. The product is three concepts

| #   | Concept            | What it is                                                                                    |
| --- | ------------------ | --------------------------------------------------------------------------------------------- |
| 1   | **Onboarding**     | Setup and activation — connect systems, establish the workspace.                              |
| 2   | **User Workbench** | **One surface.** The role-specific projection of work and context.                            |
| 3   | **Silent Twin**    | The contextual **AI co-worker** inside the Workbench. Silent by default, never authoritative. |

There is no fourth concept. Everything else assembles from these.

## 3. The four controls (the whole control grammar)

| OODA        | Control                   | Meaning             |
| ----------- | ------------------------- | ------------------- |
| **Observe** | **Store in Spine**        | Capture truth       |
| **Orient**  | **Ask your Twin**         | Understand the work |
| **Decide**  | **Assign your Twin**      | Delegate intent     |
| **Act**     | **Approve Twin's Action** | Authorize execution |

> No chat required. No prompt engineering. No explaining context.
> **The Twin never acts without approval. The user always has control.**

## 4. The four first-class workspace objects

This is the heart of the product. All four are **equally first-class** — not a
table product with documents bolted on.

| Object                | Role                                                                                                               | Rule                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| **Tables**            | Structured truth — entities, fields, relationships                                                                 | The source. Never edited as free text.                           |
| **Views**             | Operational lenses over tables — filters, sorting, grouping, layout (table / board / timeline / calendar / canvas) | A view owns no data. Many views, one truth.                      |
| **Pages / Documents** | Narrative and context — blocks, linked entities, **embedded live views**                                           | Can promote decisions and actions into governed Spine mutations. |
| **Canvas**            | Spatial arrangement — nodes, edges, viewport; relationship and planning work                                       | **View projections can be embedded as canvas nodes.**            |

**Views, Pages and Canvas are persistent, named, shareable definitions** — not
transient UI state. A page can embed a view; a canvas can embed a view
projection; both stay live against the Spine.

> This is where document-and-canvas richness enters **without** becoming a
> generic doc editor: every block, view and node remains a projection of Spine
> truth with provenance, and any write goes through the governed path.

## 5. The Twin is a co-worker, not a place

- It is **not** a panel, a layer, or a sidebar destination.
- It is the **contextual, silent AI co-worker behavior inside the Workbench**.
- It opens _against_ something — a selected entity, task, decision, document,
  signal or proposal — and closes again.
- **Silence Law:** it prefers silence over low-value commentary.
- It participates only at **THINK**: it prepares, links, organizes and proposes.
  It does not decide and it does not execute.

### What the Twin does

Reads · connects · remembers · notices · organizes · drafts · tracks.

### What the Twin never does

Sends · changes · decides · runs work on its own.

## 6. Continuity, memory and triage (what the user actually feels)

The user should never have to reconstruct context. That is delivered by three
things they never see named:

| Product experience              | Underneath                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "It remembers where I was."     | **Continuity** — active work context: route, view, entity in focus, work item, role, tenant.                             |
| "It knows what we decided."     | **Memory**, scoped **personal** or **org**. Memory accumulates from work rather than from prompting.                     |
| "It doesn't drown me in noise." | **Triage** — every Twin output is a signal, classified by **relevance and impact** before it can become memory or truth. |

**Memory accumulation → promotion.** Memory builds up operationally, then only
_promotes_ into canonical truth through a governed step with authority. Nothing
the Twin observes becomes organizational truth by ageing or by volume.

## 7. The Workbench is ONE surface

- One surface. **Never** `L1` / `L2` / `L4` / `L7` in anything a user sees.
- Sidebar has exactly two groups:
  - **Operational** — the work of the person's role and department.
  - **Platform** — the modules below.
- Users read "Open Twin", "Open Continuity", "Open Governance" — never "Open L2".

### Platform modules

| Module                    | What the user does there                                                             |
| ------------------------- | ------------------------------------------------------------------------------------ |
| **Integration Manager**   | Connect and manage systems: connectors, connections, sync, webhooks, schemas, health |
| **Configuration Manager** | Tenant schema, depth matrix, policies                                                |
| **Activation Hub**        | Onboarding completion and intelligence activation                                    |
| **Network Graphs**        | See the connected environment — systems, agents, capabilities, relationships         |
| **Governance**            | Approvals, audit, policy gates                                                       |
| **Continuity**            | Memory and context                                                                   |

## 8. What the frontend knows

Exactly six concepts: **Entity · Projection · Capability · Signal · Context · Twin.**

It never sees a Worker, a table name, a queue, or a provider credential.

## 9. Roles and views

12 roles × departmental modules = **132 views** (`packages/workbench-config`).
Each role config declares modules, connected systems, AI capabilities,
operational features, capabilities and Spine projection. Platform modules are
shared by all roles.

**A department Workbench is configuration, not another product.**

## 10. What "self-organizing" means — four levels

| Level          | The system does                                                                                                                                | Reversible?             |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| **Structural** | Chooses and maintains relevant views, field order, grouped sections, related documents, layouts, saved lenses, navigation priority             | Yes — presentation only |
| **Contextual** | On selection, assembles history, related records, communication, evidence, decisions, unfinished work, available capabilities, relevant memory | Yes                     |
| **Execution**  | Identifies what can be done, which provider can do it, whether approval is required, how the result syncs and is verified                      | Proposal only           |
| **Learning**   | Learns which views are used, fields expanded, signals ignored, proposals commonly approved, recurring patterns, connector quality              | Tunes presentation      |

**The boundary:** the Twin may automatically organize _presentation_ (reversible).
It may **never** automatically mutate canonical organizational truth — that
always requires the governed write path and explicit approval.

## 11. Honest state, never synthetic state

The Workbench must never replace missing reality with invented reality. Every
surface carries an explicit readiness state:

`Not connected` → `Connected, awaiting discovery` → `Schema discovered` →
`Initial hydration in progress` → `Partial context` → `Operationally ready` →
`Historical enrichment in progress` → `Degraded`

Demo data is a **deliberate tenant mode with visible provenance** — never a
silent fallback.

## 12. How a user reaches the product

| Surface                     | What it is                                                            |
| --------------------------- | --------------------------------------------------------------------- |
| **Browser Workbench**       | The full product                                                      |
| **IW-Spine-Network Plugin** | MCP-backed app inside an AI host, with a launch path to the Workbench |
| **IW-Spine-Network MCP**    | Remote MCP giving any compatible client the **19 IW Spine Tools**     |

All three talk to **one** governed backend.

## 13. Who the user is — three profiles

| Profile                            | Who                                                                       | Guarantee                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Development**                    | Engineering the platform                                                  | Dev tenant and bindings                                                         |
| **Customer Zero**                  | IntegrateWise operating IntegrateWise — real, isolated, production-shaped | Never a shared test tenant; its data/credentials are never handed to a customer |
| **Customer Production (External)** | External customers running their own Workbenches                          | Tenant-scoped everything; no access to Development or Customer Zero             |

Promotion is one-way: **Development → Customer Zero → Customer Production.**
Customer Zero is a _tenant and runtime profile_, not a separate product.

## 14. Words we do not use

| ❌ Never                               | ✅ Instead                          |
| -------------------------------------- | ----------------------------------- |
| L1 / L2 / L4 / L7 in UI                | one Workbench surface               |
| "Twin panel" / "Twin sidebar"          | Twin is a contextual co-worker      |
| "IW Continuity Bridge" as product name | the product is **IntegrateWise**    |
| "AI platform with many agents"         | a self-organizing workspace         |
| Supabase, OpenWebUI, VPS               | not part of the frozen architecture |
