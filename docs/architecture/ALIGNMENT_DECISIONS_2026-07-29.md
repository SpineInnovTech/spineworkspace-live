# Alignment Decisions — 2026-07-29

> **Status:** Decision record. Resolves standing confusions between the frozen
> architecture and the current code. It does **not** introduce new platform
> concepts — every decision below cites existing frozen vocabulary. When this
> doc and [`ARCHITECTURE_LOCK.md`](ARCHITECTURE_LOCK.md) disagree, the lock wins.
>
> Supersedes: [`../../REPO_STRUCTURE_CLARIFICATION.md`](../../REPO_STRUCTURE_CLARIFICATION.md)
> (its stated repo split no longer matches reality — see D0).

This record captures five decisions and the current-state evidence behind each,
so execution can proceed slice by slice without re-litigating. Each decision is
grounded in the frozen docs; the "Gap" line is what the code does today.

---

## D0 — Repository scope: this is the whole monorepo

**Decision.** `integratewise-live` is the **single monorepo**: product frontend
(`apps/web`), marketing (`apps/marketing`), platform services (`services/*`),
shared packages (`packages/*`), and docs. There is no separate `customerzero`
product repo for the frontend; Customer Zero is a **runtime profile/tenant**, not
a repository.

**Evidence.** `apps/web/src/app/` already contains the full product surface —
`workbench/`, `onboarding/`, `domains/`, `governance/`, `knowledge/`,
`marketplace/`, `customer-zero/`. That is the Workbench + Silent Twin + Onboarding
product, not "platform + marketing + docs only."

**Gap.** [`REPO_STRUCTURE_CLARIFICATION.md`](../../REPO_STRUCTURE_CLARIFICATION.md)
claims this repo "does NOT contain the actual product UI." That is stale. This
record supersedes it.

---

## D1 — Canonical vs Operational Spine is a hard two-store split

**Decision.** Two stores, one truth:

| Store                 | Role                                                                                                                                                           | Backing                      |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| **Canonical Spine**   | The only structured source of truth: approved entity state, versions, relationships, evidence, audit, and **promotion records**.                               | **Neon Postgres / Fortress** |
| **Operational Spine** | Rebuildable projection cache / read model. Hot Entity 360, hydration views, context bundles, receipts, idempotency. **It cannot become a second truth store.** | **D1 / KV**                  |

- **User-facing views read the Operational Spine only.** They never bind directly
  to the canonical store.
- Writes flow to Canonical; the Operational Spine is derived and disposable.

**Evidence (frozen).**

- `CANONICAL_SPINE_SCHEMA_FOUNDATION.md:76` — _"Neon Postgres / Fortress — The only canonical structured source of truth… approved entity state, versions, relationships, evidence, audit and **promotion records**."_
- `CANONICAL_SPINE_SCHEMA_FOUNDATION.md:77` — _"D1/KV / Operational Spine — Rebuildable cache… **It cannot become a second truth store.**"_
- `ARCHITECTURE_DOCUMENTATION_PLAN.md:64` — _Projection = "A derived read model assembled from canonical sources."_

**Gap (code).**

- `apps/web/src/components/l1/domains/spine-projection.ts` states domains _"read the SAME **canonical** Spine entities"_ — should read the **operational** projection.
- `packages/projection-engine/src/types.ts` labels `SpineEntity` as _"Canonical Operational Truth"_ and `SharedWorkbench.entities` as _"Canonical Spine State"_ — the two terms are collapsed into one and must be disambiguated.

**Execution.** (a) Rename/annotate the projection-engine types to separate
`CanonicalSpine*` (write truth) from `OperationalSpine*` / `Projection*` (read
model); (b) point `spine-projection.ts` and `useHydrateProjection` at the
operational read model; (c) make lifecycle-event tables → views a **1:1 mapping
on the operational layer**.

---

## D2 — Canonical vs Operational applies to Agent Memory, with promotion

**Decision.** Agent memory mirrors the spine split:

- **Operational memory** = gateway + KV hot cache + operational DB projection
  cache (short-lived, rebuildable).
- **Canonical memory** = promoted, governed, durable memory recorded in the
  canonical store (promotion records live in Neon per D1).
- **Promotion** (operational → canonical) is a **governed Hermes step**, matching
  the frozen runtime sequence `… Governance → Hermes → Sync → Promotion`. No
  approval token, no promotion (Governance is a hard gate).

**Evidence (frozen).**

- `APP_CATEGORY_ENTITY_DOMAIN_MODEL.md:1250` — _"operational memory scope … gateway + KV cache. Operational DB projection cache active. TTL and invalidation working."_
- Neon holds _"promotion records"_ (`CANONICAL_SPINE_SCHEMA_FOUNDATION.md:76`).
- Runtime sequence ends `Hermes → Sync → Promotion` (AGENTS.md §11).

**Gap (code).** `packages/hermes-spine-memory/` and `services/hermes/` exist but
the operational→canonical **memory promotion** path is not wired end-to-end as a
governed step.

---

## D3 — Two marketplaces, each activated across three runtime profiles

**Decision.** There are **two distinct public products**, both already listed in
`marketplace/apps/`:

| Product                                          | What it is                                                                                                                                                     |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **IW-Spine-Network Plugin** (Plugin marketplace) | An **MCP-backed app that runs** — a focused embedded control surface + workflow skills + optional templates, with a launch path to the full browser Workbench. |
| **IW-Spine-Network MCP** (MCP marketplace)       | The remote MCP exposing exactly the **19-tool** IW Spine Tools contract, with text/JSON fallback and optional widget UI.                                       |

Each must **activate across three runtime profiles**, kept on isolated infra:

1. **Development** — local/dev tenant.
2. **Customer Zero** — IntegrateWise operating itself; production-shaped, isolated.
3. **Customer Production (external)** — external customer tenants.

Promotion path: **Development → Customer Zero → Customer Production**.

**Evidence (frozen).**

- `IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md:16-17` — Plugin = _"an MCP-backed app…"_, MCP = _"remote MCP exposing the exact IW Spine Tools 19-tool contract."_
- `IMPLEMENTATION_CONTRACT_v1.1.md:119` — _"The public IW Spine Tools MCP exposes exactly these 19 semantic tools."_
- `CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md:76-96` — Development / Customer Zero / Customer Production profiles + isolated infra + promotion path.

**Gap (code).** `services/marketplace-installation/src/index.ts` implements the
installation state machine (`initiated → identity_required → workspace_required →
consent_required → binding → hydrating → active`) but is **profile-agnostic** — it
does not branch Development / Customer Zero / External, and the Plugin-as-app
runtime vs MCP-listing runtime are not separated in activation.

**Execution.** (a) Parameterize marketplace installation by `{product: plugin|mcp,
profile: development|customer-zero|external}`; (b) enforce isolated bindings per
profile (per Deployment rules — test and prod never share KV/Queues/D1/R2/etc.);
(c) stand up the Plugin as a runnable embedded app distinct from the MCP listing.

---

## D4 — Frontend organized by domain/surface, not by L1–L7; one sidebar; no TwinSidebar

**Decision.**

- **Remove the `l1/l2/l4/l7/layers` folder taxonomy** from `apps/web/src/components`.
  Reorganize by **domain / feature / surface** (e.g. `components/domains/<domain>/views/…`).
  L1/L2/L4/L7 remain **internal engineering labels only** — never a UI structure.
- **One sidebar** with **Operational sections + Platform sections** (AGENTS.md §5).
  Consolidate the scattered navs into a single composition driven by
  `lib/projection/nav-builder.ts`.
- **Delete `TwinSidebar`.** The Twin is a **contextual capability**, silent by
  default, surfaced via the Four Buttons — **never a sidebar destination**.

**Evidence (frozen).**

- Architecture Lock / AGENTS.md §5: _"Workbench is ONE surface. No L1/L2/L4/L7 in the UI… Sidebar = Operational sections + Platform sections."_
- AGENTS.md §6 / `TWIN_BEHAVIOR.md`: Twin is a capability, _"not a panel, layer, or sidebar destination."_
- `REPO_STRUCTURE_CLARIFICATION.md:98` flags `TwinSidebar` as a _critical_ violation.

**Gap (code).**

- `components/l1` (215 `.tsx`), `l2`, `l4`, `l7`, `layers/` exist as the primary tree.
- Multiple sidebars: `l1/navigation/global-nav-bar.tsx`, `l1/workspace/feature-bag-sidebar.tsx`, `l1/domains/domain-sidebar.tsx`, `platform/PlatformNav.tsx`, `proactive-capabilities/proactive-capabilities-sidebar.tsx`.
- `components/shells/shared/TwinSidebar.tsx` present — **remove**.

> Routing note: the App Router wiring is already correct — `app/domains/[domain]/[view]/page.tsx`
> is a thin route delegating to a registry-loaded component. This work is about
> **reorganizing/renaming the component tree**, not moving files into `app/`.

---

## Recommended execution order

Everything downstream depends on the read model, so:

1. **D1 — Canonical/Operational spine split** (types + `spine-projection.ts` bind to operational). _Foundation._
2. **D4 — Sidebar consolidation + drop L-layer tree + remove TwinSidebar.** _Highest-visibility cleanup; unblocks a single coherent surface._
3. **D2 — Operational/canonical memory + Hermes promotion.**
4. **D3 — Marketplace activation across two products × three profiles.**
5. **D0** is already settled; fold the correction into the stale clarification doc.

Each slice ships behind the existing gates (typecheck, lint, test, Wrangler
dry-run for any binding change) per the CLAUDE.md change discipline.
