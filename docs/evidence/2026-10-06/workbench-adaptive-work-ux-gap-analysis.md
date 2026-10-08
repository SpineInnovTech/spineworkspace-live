# Workbench adaptive Work — UX / architecture gap analysis

**Date:** 2026-10-06  
**Audience:** Founder product + engineering (Customer Zero)  
**Method:** Code trace (`IAAppShell`, `composeWorkMenu`, `loadProjectionRoute`, SSOT domain views) + test inventory  
**Status:** Evidence — not canon; informs P1 lanes **D** (Spine vertical) and **K** (projection/context)

## User intent (locked)

The fixed shell is **Home → My Work (universal primitives) → Communications → Personal → Work (adaptive) → Platform → Administration**. Only the **Work** group changes by **domain projection** (Role × Department × Industry × policy × active entity). Each label (Account 360, CS Today, …) is a **domain view** over the same adaptive spine fabric—not a separate product or static dashboard.

### Account 360 is not day-1 (founder correction, 2026-10-06)

**Account 360 is not the first surface users see and not a launch gate.** It is a **synthesized account story** that emerges only after:

1. **Truth** accumulates from authorized apps, tools, connectors, plugins, MCP, and flows into Spine (normalization, reconciliation, tenant scope).
2. **Context** binds across domains (bridge keys, entity resolution, freshness, coverage).
3. **Intelligence** can explain gaps, conflicts, and what is missing—not invent a full narrative on empty data.

Day-1 / week-1 work starts elsewhere: **My Work** (inbox, tasks, queue, approvals), **CS Today** (or domain “today” lens), **Platform → Connected Ecosystem** (connect, activate, health), and thin **entity slices** (tickets, accounts list, risk signals)—not a pre-filled “360.”

**Maturation model (product, not nav order):**

```text
Visibility (connectors + first writes)
  → Diagnosis (KPIs/signals, partial entity views)
  → Synthesis (Account 360 / Entity 360 when coverage + binding thresholds met)
```

Engineering may still use Account 360 as a **contract reference** for `WorkbenchProjection` shape; it must not be treated as the **user entry** or **proof that Spine is “done.”**

Canonical references: `docs/canonical/UI-DOCTRINE.md`, `packages/workbench-config/src/workbench-shell.ts`, `packages/workbench-config/src/work-packages.ts`.

## Intended runtime flow

```text
Subdomain / department hint → projectionId (e.g. account-success)
→ Gateway resolves profile + permitted views + workMenu (target)
→ User opens Work item → /workspace/work/{projectionId}/{viewPath}
→ loadProjectionRoute → authorized payload
→ Domain view (l1 / domain-views) renders Spine-derived projection
```

## What the live shell uses

| Layer | Source | Notes |
| --- | --- | --- |
| Workspace layout | `apps/web/app/workspace/layout.tsx` → `IAAppShell` | Production path |
| Sidebar | `apps/web/components/shell/ia-sidebar.tsx` | `workNavItems()` + `composeWorkMenu` |
| Route loader | `apps/web/lib/projection-route-loader.ts` | Gateway compose; fail-closed on mismatch |
| Projection contract reference (engineering) | `account-360` | `WorkbenchProjection` shape—not day-1 user entry |
| Day-1 domain entry (package order) | `cs-today` | First item in `ACCOUNT_SUCCESS_PACKAGE`; `pickMinimalDomainViewId` prefers `cs-today` |

## Critical flaws (architect)

### F1 — Dual Work navigation SSOT (tests disagree with production)

| Builder | Location | Behavior |
| --- | --- | --- |
| **Production** | `composeWorkMenu` + `ia-sidebar` | Relocations, role gates, `permittedViews`, planned/Connect badges |
| **Legacy / test SSOT** | `buildWorkSidebarNavItems` (`work-surface-index.ts`) | Flat list of all `DOMAIN_VIEWS_SSOT` modules |

`iw-nav-structure.test.ts` asserts the **full 32-label** Account Success list—including Capabilities, Task Manager, Intelligence Center, Platform Health—under **Work**. `ia-sidebar-work-menu.test.tsx` asserts those **must not** appear in Work (relocated to Platform / My Work / other domains).

**Risk:** Engineers ship against the wrong contract; QA green on IW nav while CSMs see a different sidebar.

**Remediation:** One SSOT test matrix keyed off `composeWorkMenu` + `RELOCATED_WORK_ITEMS`; deprecate or narrow `buildWorkSidebarNavItems` to in-surface tabs only.

### F2 — User label list ≠ composed Work menu

`RELOCATED_WORK_ITEMS` (work-packages) intentionally removes from domain Work:

- Capabilities → Platform / Capability Manager  
- Platform Health → Platform / Observability  
- Task Manager, Tasks Cards → My Work / Tasks  
- Intelligence Center → Insights projection  
- People Team, Product Client/Views, API Portfolio → other domains (context-dependent)

The founder list treats all names as co-equal **Work** siblings. That matches **file inventory** (SSOT modules exist) but not **navigation doctrine** (topology + relocation).

**User-facing gap:** Without education, users expect every name in one list; product intentionally splits control-plane vs domain lenses.

### F3 — Domain packages vs SSOT file count

`ACCOUNT_SUCCESS_PACKAGE` omits several SSOT modules (e.g. `strategic-account-success`, `api-portfolio`, `at-risk`) or marks items **planned** (`cs-decision-log` without `viewId`). SSOT still lists 32 view files; composed menu is smaller and permission-filtered.

**Risk:** “We have the screen” ≠ “CSM sees the nav item” ≠ “gateway permits the view”.

### F4 — Spine fabric not on the critical path for most views

`useProjectionPayload` appears on **Account 360** (canonical path). Many domain views hydrate via `useHydrateProjection`, L2 hooks, or local fixtures (`csm-intelligence-data`, deprecated L2 approval cards)—not a single authorized `WorkbenchProjection` contract.

**User impact:** Clicking Account 360 vs CS Today feels like two different products (one fails closed without gateway; one may show demo/L2 data).

Aligns with fabric audit: **K** projection/context **P**, **D** Spine vertical **not live-proven**.

### F5 — Only two domain Work packages

`WORK_PACKAGES`: `account-success`, `sales` (mostly planned). Other departments rely on `permittedViews` fallback—unordered, no package semantics, no connector `needs_connector` UX.

**User impact:** Switching department/industry does not reliably swap the Work list to a curated domain operating environment.

### F6 — Platform naming drift

UI doctrine: **Connected Ecosystem** (not Connector Marketplace). `sidebar-nav.ts` still exposes **Connector Marketplace** href. Administration nested under Platform in tests; doctrine separates Administration—verify shell rendering matches founder copy.

### F7 — Gateway `workMenu` authority

Sidebar prefers `profile.workMenu` from gateway; client recomposes if missing. Older gateways → client-only composition; relocation/role rules may drift from server.

## Senior test engineer — user-journey gaps

| ID | Journey | Expected (user) | Current risk | Suggested proof |
| --- | --- | --- | --- | --- |
| J1 | CSM opens CS Today | Today’s accounts/signals from Spine for tenant | L2/entity hooks; not projection-route parity | Customer Zero: same tenant data on CS Today + Account 360 for one account |
| J2 | CSM opens Account 360 | Full account story, KPIs, work, evidence | Empty “projection unavailable” without gateway/session | Visual gate + live gateway compose |
| J3 | CSM seeks Capabilities | Platform capability manager | Item absent from Work (relocation) | Nav test + deep link from Business Context |
| J4 | Member vs owner | No Company Growth | `composeWorkMenu` role filter | Sidebar test (exists) + E2E |
| J5 | Sales rep on sales host | Pipeline/Deals when CRM connected | `needs_connector` badge | Connect Salesforce → item activates |
| J6 | Switch account-success → sales host | Work list wholesale swap | Package coverage thin for sales | Host hint + menu diff snapshot |
| J7 | Platform operator | MCP Pool without seeing 32 CS views | Role-gated Platform | Persona matrix |
| J8 | Personal Notes | Not merged into Business Context | Boundary test | Memory promotion triage only |
| J9 | Approvals in CS Today | Governed actions | Deprecated L2 components in cs-today-view | Replace with governed path or hide |
| J10 | 32 views click-through | No dead links | `planned` inactive vs 404 | Route equivalence suite extend beyond Account 360 |

Existing assets: `tests/visual/suites/route-equivalence.ui.ts` (Account 360), `ia-sidebar-work-menu.test.tsx`, `iw-nav-structure.test.ts` (**conflicting**).

## Relation to P1 fabric lanes

| Lane | Workbench tie-in |
| --- | --- |
| **A** Config | EffectiveConfig should drive which views/connectors appear in `workMenu` |
| **C** Capability | “Capabilities” view and governed actions resolve through resolver |
| **D** Spine | One vertical (account + health + risk) powers Account 360 **and** CS Today tables |
| **G** Knowledge | Personal KB vs Platform Knowledge vs account insights provenance |
| **K** Projection | Single browser contract; gateway `workMenu` + `loadProjectionRoute` for all “golden” views |

## Recommended program (sequenced)

1. **Nav SSOT reconciliation** — tests + docs aligned to `composeWorkMenu` / UI-DOCTRINE relocations.  
2. **Gateway workMenu** — server composes menu; client only renders.  
3. **Golden path vertical (D+K)** — Connector → normalize → **CS Today / At Risk / list views** first; Account 360 **unlocks** when binding/coverage rules pass (progressive empty → partial → synthesized story).  
4. **Expand WORK_PACKAGES** — revops, support, TAS with same relocation rules.  
5. **Persona E2E matrix** — CSM, sales, platform owner on mock gateway + Customer Zero Neon readback.

## Branch guard note (2026-10-06)

`scripts/branch-guard.sh pre-branch` blocked new feature branches due to open PRs (#332, #319, #317, …). Proposed P1 branches (cut from `dev` after guard clears):

- `feat/config-effective-config-consumer` (lane A)  
- `feat/capability-connector-resolver` (lane C)  
- `feat/spine-account-vertical-journey` (lane D)  
- `feat/knowledge-vertical-citation` (lane G)  

Proof: `pnpm run fabric:alignment-audit` on `dev` @ `b4f66ffdd`.

## Hermes / memory cross-reference (`~/.hermes`)

**Path:** `/Users/nirmal/.hermes` → Dropbox `SpineWorkspace/Memory/Tool-Memories/hermes` (local agent runtime; not org Spine).

| Artifact | Relevance to Workbench |
| --- | --- |
| `skills/workbench-l1-pattern/SKILL.md` | L1 views use Spine projections; no mocks in product path |
| `docs/web-legacy/ip/HERMES_CONTINUITY_CONSTITUTION.md` (repo) | Conversation ≠ operational truth; Govern → Hermes for execution |
| `docs/canon/01_CONTEXT_MEMORY_GOVERNANCE_EXECUTION_CONTRACT.md` | L1–L8 memory vs Spine; triage promotion |
| `SpineInnovLabs - Memory/AGENTS.md` (vault) | No direct `org_memory` writes from agents |

**ADR follow-up (same session):** `ADR-2026-10-06-02-entity-360-synthesis-maturation.md`, `ENTITY-360-SYNTHESIS-MATURATION.md`, `EntitySynthesisReadiness` on `WorkbenchContext`.
