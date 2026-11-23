# SpineWorkspace V1 — Canonical UI/UX Reference Guide

**Class:** CANONICAL REFERENCE — subordinate to `00` and `07`. Does not redefine architecture.
**Status:** CURRENT (2026-11-03)
**Authority:** Founder Canon > `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` > `07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` > `UI-DOCTRINE.md` > this guide
**Purpose:** Give every developer a single, canonical set of interaction references for the unified SpineWorkspace Workbench. Borrow proven patterns without cloning another product.

---

## 1. Principle

For SpineWorkspace V1, developers have a canonical reference software guide alongside the architecture and feature-to-service mapping.

The goal is to borrow proven interaction patterns without turning SpineWorkspace into a clone of another product.

> **One Workbench → Authorized Domain → Application / Canvas → One Twin → Governed Execution.**

The references guide the experience, not the product architecture.

---

## 2. Recommended reference software

Inspect the current product interfaces and documented behaviors before implementing equivalent interaction patterns. Use references for interaction quality, usability, information hierarchy and visual consistency. Do not copy proprietary code, branding, illustrations or exact screen designs.

### UI Bakery — Application Mode

**URL:** https://uibakery.io

Reference for enterprise tables, filters, forms, dashboards, detail panels and compact layouts.

Use when building:
- Structured Application Mode views (tables, boards, timelines)
- Enterprise filters, column controls, bulk actions
- Forms with validation, inline editing, and detail panels
- Dashboards with KPI strips and compact layouts
- Permission-aware action bars

**What to borrow:** density, filter composability, table readability, form clarity, dashboard hierarchy.

### Coda — Canvas Mode

**URL:** https://coda.io

Reference for editable documents, pages, subpages, connected tables, comments, collaborative blocks and autosave.

Use when building:
- Editable Canvas Mode (documents, pages, subpages)
- Connected tables embedded in documents
- Comments, collaborative blocks, and autosave
- Page hierarchy and navigation within Canvas
- Flexible content composition

**What to borrow:** document fluidity, block composition, connected-table ergonomics, collaborative editing cues, autosave feedback.

### Linear — Navigation and Work Management

**URL:** https://linear.app

Reference for keyboard-driven navigation, work queues, status workflows, responsive panels and dense information hierarchy.

Use when building:
- Workbench shell and navigation
- Keyboard-driven command palette and shortcuts
- Work queues, status workflows, and triage
- Responsive panels (list + detail, inbox patterns)
- Dense information hierarchy without clutter

**What to borrow:** navigation speed, keyboard-first interaction, queue management, panel responsiveness, information density.

### Superhuman — Document Experience

**URL:** https://superhuman.com

Reference for polished document editing, collaboration and contextual workflows.

Use when building:
- Document editing and collaboration
- Contextual workflows around documents
- Polished typography and reading experience
- Inline collaboration and sharing

**What to borrow:** editorial polish, collaboration affordances, contextual workflow triggers, reading comfort.

---

## 3. Canonical developer reference mapping

| SpineWorkspace capability            | Reference                                     | Notes |
| ------------------------------------ | --------------------------------------------- | ----- |
| Workbench shell and navigation       | **Linear**                                    | Shell, nav, command palette, queues, panels |
| Structured Application Mode          | **UI Bakery**                                 | Tables, filters, forms, dashboards, detail panels |
| Editable Canvas Mode                 | **Coda**                                      | Documents, pages, subpages, connected tables, blocks |
| Document editing and collaboration   | **Superhuman Docs**                           | Polished editing, collaboration, contextual workflows |
| Entity relationships and context     | SpineWorkspace's own Spine Fabric contracts   | Do not outsource to reference — use Spine contracts |
| Twin and contextual proposals        | SpineWorkspace's own architecture             | Twin is unique — no external clone |
| Governance and approval execution    | Existing Hermes/governance contracts          | Governed execution is proprietary |
| Memory classification and continuity | Existing Spine Fabric and memory architecture | Memory planes are canonical |

**Primary references:** UI Bakery and Coda.
**Supporting references:** Linear and Superhuman provide interaction patterns.

This gives developers a clear visual direction without expanding the product scope or introducing another application framework.

---

## 4. Developer execution prompt

> **Use this block verbatim in every developer execution prompt for Workbench UI work.**

### SpineWorkspace V1 — Canonical UI/UX Reference Guide

Use these products as visual and interaction references while implementing the unified SpineWorkspace Workbench:

- **UI Bakery:** https://uibakery.io — structured enterprise application layouts.
- **Coda:** https://coda.io — document-first Canvas and connected tables.
- **Linear:** https://linear.app — navigation, work management and interaction density.
- **Superhuman:** https://superhuman.com — polished document and collaboration experiences.

Inspect the current product interfaces and documented behaviors before implementing equivalent interaction patterns.

Use references for interaction quality, usability, information hierarchy and visual consistency. Do not copy proprietary code, branding, illustrations or exact screen designs.

The canonical SpineWorkspace design remains:

**One Workbench → Authorized Domain → Application / Canvas → One Twin → Governed Execution.**

Maintain a consistent **ice-blue, blue, navy and white** visual system.

Use the existing `apps/web`, design-system packages, projection contracts, Configuration Fabric and governance services.

Do not create separate applications for Canvas, Application Mode, Twin or individual domains.

Build functional interactions with real backend data. No decorative tables, nonfunctional controls or simulated success states.

For each implemented screen, compare navigation, density, readability, responsiveness, editing, loading states and error handling against the relevant reference software.

The references guide the experience, not the product architecture.

**Completion criterion:** SpineWorkspace feels as coherent and usable as a mature enterprise product while preserving its unique business-context, memory, Twin and governance capabilities.

---

## 5. Visual system

**Palette:** ice-blue, blue, navy and white — consistent across all Workbench surfaces.

- **Ice-blue** — subtle backgrounds, hover states, selection highlights, freshness indicators
- **Blue** — primary accent (#00A1E0 Salesforce blue from design-system tokens), actions, links, active states
- **Navy** — headings, high-contrast text (#0f172a), sidebar structure
- **White** — base background (#ffffff), cards, content surfaces

Secondary status colors remain: green (verified/active), amber (needs review), red (at risk/blocked).

Typography: Archivo (display + body), IBM Plex Mono (data labels) — per `docs/design/VISUAL-DESIGN-SPEC.md`.

Do not introduce warm cream, terracotta, acid-green, or purple gradients as primary themes. The ice-blue/blue/navy/white system is canonical.

---

## 6. Implementation rules

1. **One Workbench, not many apps.** Canvas, Application Mode, Twin and domain views are modes inside `apps/web` — never separate applications. _Amended 2026-11-13 by [`40-THREE-CORE-EXPERIENCES.md`](40-THREE-CORE-EXPERIENCES.md) (ADR-2026-11-13-01): V1 has three experiences on one platform: the Human Workbench, the Twin Workbench (a first-class workspace, not a mode or panel) and the Platform Console._
2. **Real data only.** Every table, filter, form and dashboard binds to a `WorkbenchProjection` from the projection contracts. No decorative tables or simulated success states.
3. **Existing contracts first.** Use `apps/web`, `packages/design-system`, `packages/spine-schema`, projection contracts, Configuration Fabric and governance services. Do not bypass with direct table/API calls.
4. **Reference for quality, not cloning.** Study UI Bakery, Coda, Linear and Superhuman for interaction quality, then implement with SpineWorkspace's own Business Context, KPI, Signal, Work and Twin semantics.
5. **Compare every screen.** For each implemented screen, explicitly compare navigation, density, readability, responsiveness, editing, loading states and error handling against the relevant reference software.
6. **Preserve uniqueness.** Entity relationships, Twin proposals, governance/approval and memory continuity are SpineWorkspace inventions — implement from Spine Fabric contracts, not from reference products.

---

## 7. Related canon

- `docs/canonical/UI-DOCTRINE.md` — Workbench topology, fixed sidebar, projection contract, Work anatomy
- `docs/design/VISUAL-DESIGN-SPEC.md` — visual design spec, tokens, layout structure
- `docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` — full architecture map
- `docs/canonical/CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md` — execution plan
- `docs/canon/SERVICE_AND_CAPABILITY_CATALOG.md` — service ownership and boundaries
- `packages/workbench-config/src/generated/navigation.ts` — active navigation truth

---

## 8. Maintenance

This guide is canonical reference, not aspirational mood-board. When a reference product changes its interaction model materially, update the specific borrowed pattern with evidence — do not silently replace SpineWorkspace semantics.

Authority order: Founder Canon > `00` > `07` > `UI-DOCTRINE.md` > this guide > `VISUAL-DESIGN-SPEC.md` > implementation code > generated reports.
