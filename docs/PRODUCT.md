# IntegrateWise — Product (what the user experiences)

> **Scope.** The product surface only: what a person sees, touches and decides.
> Nothing about Workers, stores or bindings — that is [`PLATFORM.md`](PLATFORM.md).
> The flow between them is [`LOGICAL_VIEW.md`](LOGICAL_VIEW.md).
>
> **Authority.** Derived view for orientation. Doctrine is
> [`architecture/ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md) — if
> they disagree, the lock wins.

---

## 1. The product is three things. Not more.

| #   | Concept            | What it is                                                                               |
| --- | ------------------ | ---------------------------------------------------------------------------------------- |
| 1   | **Onboarding**     | Initial setup and activation — connect systems, establish the workspace.                 |
| 2   | **User Workbench** | **One surface.** The role-specific projection of your work and context.                  |
| 3   | **Silent Twin**    | A non-authoritative cognitive participant that surfaces contextually. Silent by default. |

There is no fourth concept. New work assembles from these.

## 2. The four controls (the entire control grammar)

| OODA        | Control                   | Meaning             |
| ----------- | ------------------------- | ------------------- |
| **Observe** | **Store in Spine**        | Capture truth       |
| **Orient**  | **Ask your Twin**         | Understand the work |
| **Decide**  | **Assign your Twin**      | Delegate intent     |
| **Act**     | **Approve Twin's Action** | Authorize execution |

> No chat required. No prompt engineering. No explaining your context.
> **The Twin never acts without approval. The user always has control.**

## 3. The Workbench is ONE surface

- One surface — **never** `L1` / `L2` / `L4` / `L7` in anything a user sees.
  Those are internal engineering labels only.
- The sidebar has exactly two groups:
  - **Operational** — the work of your role and department.
  - **Platform** — Integration Manager, Configuration Manager, Activation Hub,
    Network Graphs, Governance, Continuity.
- Users read "Open Twin", "Open Continuity", "Open Governance" — never
  "Open L2" or "Switch to L4".

## 4. The Twin is a capability, not a place

- It is **not** a panel, a layer, or a sidebar destination.
- It observes continuously and speaks only when there is material value, or when
  you engage it through the four controls.
- **Silence Law:** the Twin prefers silence over low-value commentary.
- It participates only at the **THINK** step — it proposes, it does not decide.

## 5. What the frontend knows

Exactly six concepts: **Entity · Projection · Capability · Signal · Context · Twin.**

It never sees a Worker, a database, a queue, or a provider credential. Everything
arrives as a projection through one door.

## 6. Roles and views

12 roles × departmental modules = **132 views**, defined in
`packages/workbench-config`. Each role config declares its modules, connected
systems, AI capabilities, operational features, capabilities and Spine
projection. Platform modules are shared by every role.

## 7. How a user reaches the product

| Surface                     | What it is                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Browser Workbench**       | The full product.                                                                                                                           |
| **IW-Spine-Network Plugin** | An MCP-backed app embedded in an AI host (e.g. a plugin directory), with a focused control surface and a launch path to the full Workbench. |
| **IW-Spine-Network MCP**    | The remote MCP giving any compatible client the **19 IW Spine Tools**.                                                                      |

All three talk to **one** governed backend. One backend, many frontends.

## 8. Who the user is (three profiles)

| Profile                 | Who                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------- |
| **Development**         | Engineering the platform.                                                           |
| **Customer Zero**       | IntegrateWise operating IntegrateWise — a real, isolated, production-shaped tenant. |
| **Customer Production** | External customers running their own Workbenches.                                   |

Promotion always flows **Development → Customer Zero → Customer Production**.
Customer Zero is a _tenant and runtime profile_ — not a separate product, and not
a shared test tenant.

## 9. Words we do not use

| ❌ Never                                   | ✅ Instead                          |
| ------------------------------------------ | ----------------------------------- |
| L1 / L2 / L4 / L7 in UI                    | one Workbench surface               |
| "Twin panel" / "Twin sidebar"              | Twin is a contextual capability     |
| "IW Continuity Bridge" as the product name | the product is **IntegrateWise**    |
| Supabase, OpenWebUI, VPS                   | not part of the frozen architecture |
