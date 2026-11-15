# ADR-2026-10-15-01 — Three Adaptive Intelligence Layers

**Status:** ACCEPTED — 2026-10-15  
**Canonical Identity:** Spine InnovLabs / Spine Workspace (`spineworkspace.com`)  
**Scope:** Universal Workspace Architecture & Adaptive Operating Model  

**Directly Implements and Formalizes:**
- [`../35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md`](../35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md)
- [`../00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](../00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md)
- [`../07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md)
- [`../34-SPINE-FABRIC-ADAPTIVE-CONTEXT-INTELLIGENCE-ACIE.md`](../34-SPINE-FABRIC-ADAPTIVE-CONTEXT-INTELLIGENCE-ACIE.md)

---

## Context

Spine Workspace has established canonical specifications for its core components: Spine Fabric (data layer and context authority), Unified Workbench (human interaction surface), Spine Twin (AI counterpart surface), and the Capability Fabric/Hermes (governed execution runtime).

However, an essential architectural distinction was required to prevent the platform from drifting into either a static dashboard collection or a disjointed set of independent AI chat tools:
1. Systems that merely render dynamic UI components based on fixed `if/else` logic are **dynamic**, not **adaptive**.
2. Systems that spawn standalone AI chatbots beside legacy CRM tools create competing versions of truth rather than a governed shared context.
3. Genuine adaptation requires **persistent state, closed-loop feedback, continuous measurement, policy boundaries, and iterative improvement**.

The architecture must formally recognize that Spine Workspace is composed of **three interconnected adaptive systems** operating as one unified business-context workspace.

---

## Decision

1. **Formalize the Three Adaptive Intelligence Layers as Canonical Architecture:**
   - **Adaptive Spine Fabric** — Understands and continuously evolves business context (*"Context that evolves"*). Adapts to the business rather than requiring the business to conform to a rigid application schema.
   - **Adaptive Workbench** — Adapts the working environment to the user, role, industry, goals, and available context (*"A workspace that adapts"*).
   - **Adaptive Spine Twin** — Adapts intelligence, planning, agent coordination, and execution to the user's evolving work (*"Intelligence that works with you"*).

2. **One Unified Workspace Principle:**
   These are not three separate products, microservices, or disconnected tools. They are three adaptive layers of one unified workspace. The central design principle is:
   $$\text{\textbf{One governed business context}} \times \text{\textbf{One adaptive human workspace}} \times \text{\textbf{One adaptive AI counterpart}} \times \text{\textbf{Multiple specialized agents}} \times \text{\textbf{One authorized execution system}}$$

3. **Governed Adaptation Invariants:**
   - **Fabric Invariant:** Adaptive schema mapping and trait derivation must never silently modify authoritative business truth. Proposed mappings land in a staging lifecycle and require governance validation before promotion.
   - **Workbench Invariant:** The user retains custody over workspace layouts. Adaptive prioritization and view composition must never overwrite or destroy explicit user customizations.
   - **Twin Invariant:** The Twin adapts its plan, model choices, and agent delegation when context changes, but cannot adapt its way around authorization policies, human approval gates, or execution budgets.

4. **Closed Adaptive Operating Loop:**
   All execution flows through the canonical eight-stage loop:
   $$\mathbf{Observe} \longrightarrow \mathbf{Understand} \longrightarrow \mathbf{Adapt} \longrightarrow \mathbf{Propose} \longrightarrow \mathbf{Authorize} \longrightarrow \mathbf{Execute} \longrightarrow \mathbf{Reconcile} \longrightarrow \mathbf{Improve}$$

5. **Measurement Over Assumption:**
   Adaptation must be demonstrated and verified across live runtime paths (e.g., capability-first resolution, multi-role projection assembly, and governed 10-step autonomous execution with cryptographic receipts), not inferred from dynamic UI rendering or prompt wrappers alone.

---

## Consequences

- All new capabilities, workbench projections, and AI agents must declare which adaptive layer they serve and how they integrate into the eight-stage feedback loop.
- The Projection Engine and Role-Domain Resolver must continue to support five-dimensional adaptation: $\text{Role} \to \text{Industry} \to \text{Business Context} \to \text{Current Work} \to \text{User Preferences}$.
- Specialized sub-agents (Spine Schema Agent, Adaptive Autotuner, Domain Specialist, Triage Bot, Context Assembly & Discovery) operate strictly under Spine Twin via the Agent Harness; independent user-facing chatbot sidebars remain prohibited (Rule MESH-01/02).
- Verification suites must measure actual before-and-after adaptive behavior, state persistence, and reconciliation evidence.
