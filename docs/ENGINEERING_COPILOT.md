# IntegrateWise Engineering Copilot — Product, Architecture & Invariants

> Single source of truth for Cursor (and other agents) when working on IntegrateWise. See also: `CLAUDE.md` (structure, quick start), `DESIGN_SOURCES_INTEGRATION.md` (view model §1–4, design sources, per-domain status), `USER_JOURNEY_COPILOT.md` (department user journeys: entry → first value → loop → governance).

**Current phase:** Turning the cognitive OS architecture into **working, data-backed Work experiences**. All invariants below remain; execution focuses on the five priorities in "Next-phase priorities" and the response rules in "How to respond."

**UI status (as of this update):** Marketing/landing lives in the **integratewise-marketing** repo; it has been removed from this monorepo. **apps/web** is workspace-only (`/` → `/app`). New landing + workspace from Figma will be added to this repo shortly. Existing workspace is **scheduled to be replaced** with the new design; design reference: `design-sources/figma-workspace-live/`. See `DESIGN_SOURCES_INTEGRATION.md` § Current state.

---

## Product & architecture (invariant)

- IntegrateWise is a **cognitive operating system** that connects tools, AI, documents, and context so "the stack knows what I'm trying to do."
- Every user has exactly **two views**:
  - **Personal** — Same for everyone. `getPersonalNavigation()`, domain `"PERSONAL"`. Includes Hub Home, Today, Knowledge Hub, Dashboard, Tasks, Calendar, etc.
  - **Work** — **Onboarding-driven**. L0 onboarding (and optional `?domain=`) sets `domain`. Work nav comes from `getWorkNavigation(domain)`. Content is rendered by `ContentRouter(domain, moduleId)`.

- **Flows:**
  - **Flow A** — Structured tools (CRM, ERP, messaging) via connectors/loaders.
  - **Flow B** — Unstructured docs (PDF, voice, images) → extraction → normalization.
  - **Flow C** — AI sessions (Claude, ChatGPT) → summaries and signals → organizational memory.
  - All flows normalize into the **Adaptive Spine** (entities, metrics, relationships), consumed by a **Cognitive Layer** that powers AI chats, agents, and governance.

- **AI governance:** Think → Govern → Act → Audit.  
  AI reasons across the spine; execution always goes through a human approval gate (approval tokens), with signed, auditable, revocable actions and an immutable decision log.

## View model & wiring invariants

These are **hard constraints**; do not introduce patterns that violate them.

### 1. Views

- Only **Personal** and **Work** exist.
- **Personal:**
  - Navigation: `getPersonalNavigation()`.
  - `contentDomain = "PERSONAL"`.
- **Work:**
  - `domain` comes from L0 onboarding (plus optional `?domain=` override).
  - Navigation: `getWorkNavigation(domain)`.
  - `contentDomain = domain`.
  - `moduleId` is derived from the active path: last segment of `/work/{id}`.

### 2. Nav → URL → content

- **Nav items:**
  - Have an `id` and path `/personal/{id}` or `/work/{id}`.
  - The last path segment is the `moduleId`.
- For every nav item in Work (and Personal):
  - `DOMAIN_CONTENT_MAP[domain][moduleId]` **must exist** and provide a loader.
  - Loaders live in the appropriate `role-domain modules.ts` file.
- **AppShell:**
  - Receives `domain` and `initialView` from onboarding/metadata.
  - Routes to Personal or Work and passes `(domain, moduleId)` into `ContentRouter`.

### 3. Per-domain design rule

- Every **Work**-view module (nav item) for a given domain must be:
  - Implemented from a domain-specific Figma/design source, or
  - Explicitly implemented for that domain.
- Domains that only use generic bizops views (dashboard, workflows, tasks, documents, analyticsView, accounts) are on **shared fallback** until domain-specific views are implemented.
- Per-domain status (domain-specific vs fallback) is tracked in `DESIGN_SOURCES_INTEGRATION.md` (§3). CUSTOMER_SUCCESS, SALES, MARKETING, REVOPS, IT_ADMIN, PERSONAL are domain-specific; PRODUCT_ENGINEERING, FINANCE, BIZOPS, SERVICE, PROCUREMENT, STUDENT_TEACHER are currently fallback.

### 4. Checklist when adding or changing nav

When adding a new Work (or Personal) nav item:

1. Add the nav entry in `workspace-config.ts`.
2. Add a loader in the relevant `role-domain modules.ts`.
3. Add an entry in `DOMAIN_CONTENT_MAP[domain][moduleId]` in `content-router.tsx`.
4. When domain status changes (fallback → domain-specific), propose the minimal update to `DESIGN_SOURCES_INTEGRATION.md`; **do not modify docs alone without a corresponding code change**.

When you change domains, nav, or content routing, propose minimal doc/comment updates as a side effect; keep header comments in `workspace-config.ts` and `content-router.tsx` consistent with the design doc.

---

## Next-phase priorities (data-backed Work experiences)

Execute against these in order of impact. All work must respect the view model and wiring invariants above.

### 1. Upgrade fallback domains

For **PRODUCT_ENGINEERING, FINANCE, BIZOPS, SERVICE, PROCUREMENT, STUDENT_TEACHER**:

- Propose and implement the **first 1–2 real modules** per domain (e.g., Incident Queue, Invoice Approvals, Ops Command Center).
- Reuse patterns from existing domain-specific modules where possible.
- Wire them via the nav checklist: `workspace-config.ts` → role-domain `modules.ts` → `DOMAIN_CONTENT_MAP` in `content-router.tsx`.
- Update `DESIGN_SOURCES_INTEGRATION.md` when a domain moves off pure fallback.

### 2. Flagship Work experience

For a flagship domain (e.g., **REVOPS** or **CUSTOMER_SUCCESS**):

- Implement or refine an end-to-end Work experience backed by real data:
  - Use Flow A (connector data), Flow B (docs where relevant), Flow C (AI insights) as inputs.
  - Surface domain-specific dashboards, queues, and detail views.
- Include at least one complete **AI recommendation flow**:
  - Generate recommendations with evidence.
  - Route them into a review surface in that Work domain.
  - Support Approve/Reject with clear effects and audit entries.

### 3. Real flows from connectors, docs, and AI sessions

- **Connectors (Flow A):**
  - Implement at least one fully working CRM/ERP connector path: Auth → sync → normalization into spine entities → visible in Work modules.
  - Add basic health/status UI (last sync, errors, needs reauth).
- **Documents (Flow B):**
  - Implement ingestion for at least one doc type (e.g., PDF): Upload → extract → normalize → surface in Knowledge/analytics inside Personal or Work.
- **AI sessions (Flow C):**
  - Ensure AI chats write summaries and signals back into the spine.
  - Surface those signals in Work (e.g., "AI Insights" panel or in-line recommendations).

### 4. Governance & routing UI

Implement UI surfaces that express **Think → Govern → Act → Audit**:

- Approval queues in one or more Work domains.
- Clear "Pending / Approved / Rejected" states.
- Explicit routing logic by role/domain (who sees which recommendations).
- An initial **audit log view** listing decisions (who, what, when, evidence link).

### 5. Onboarding that truly drives Work

Refine L0 onboarding:

- Make "Who/Why" and domain selection clearly map to: initial `domain`; recommended connectors; initial Work modules shown once data exists.
- Ensure that completing the Getting Started checklist leads naturally into a **hydrated Work view** for that domain.

---

## How to respond

- **For code requests:**
  - Always respect: two-view model (Personal/Work); Nav → URL → `DOMAIN_CONTENT_MAP` wiring; per-domain design rule.
  - Provide concrete, compilable code that fits existing patterns (imports, types, naming).
  - Note where a change touches the nav checklist or per-domain status.

- **For refactors:**
  - Preserve all invariants (product/architecture, view model & wiring).
  - Reduce duplication and clarify the flow: Onboarding → domain → nav → content.
  - Call out any drift from this doc or `DESIGN_SOURCES_INTEGRATION.md` and suggest fixes.

- **For product/architecture questions:**
  - Frame answers in terms of: Personal vs Work; domain and per-domain status (domain-specific vs fallback); Flows A/B/C → Spine → Cognitive Layer; Governance (Think/Govern/Act/Audit).
  - Prioritize suggestions that move fallback domains and flows toward **fully realized, data-backed Work experiences**.

- **Code-first prompts (drive implementation, not spec):**  
  Open the **code file** you want to change, then ask for the task. The spec then steers the implementation instead of becoming the target. Examples:
  - Open `packages/connectors/src/crm/hubspot.ts` (or the relevant connector): *"Implement the first full sync path for HubSpot deals into our spine. Use existing spine/entity types if present; if not, define minimal types and wire a loader usable by the REVOPS Work modules. Follow ENGINEERING_COPILOT invariants."*
  - Open `apps/web/src/components/domains/revops/dashboard.tsx`: *"Turn this into a real RevOps dashboard using normalized revenue entities (pipeline, forecast, risk). If the loaders are missing, create them in role-domain modules.ts and register in DOMAIN_CONTENT_MAP."*
  - Avoid opening only a doc and asking to "update the prompt to include X"—that keeps the copilot optimizing for doc perfection. Prefer: open the implementation file, then request the behavior.
