# apps/web Frontend and App Topology Assessment — 2026-09-19

**Class:** Evidence/readiness report + implementation recommendations
**Describes commit:** `3cb64da5` (feat/capability-registry-authority-v2)
**Date:** 2026-09-19

This document **measures** current state and recommends direction; it does not redefine
canon. Where it disagrees with `00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md` or the frozen
contracts in `docs/canonical/`, the disagreement is a gap to close in code.

---

## Executive assessment

`apps/web` is a broad, actively implemented primary Workbench frontend, but it is not yet a consolidated or production-finished UI. The application has a modern Next.js/React foundation, many role and domain routes, a substantial reusable component inventory, platform data hooks, and meaningful tests; however, the repository's own roadmap leaves the `apps/web` design-system migration open, and the source still contains legacy styling, duplicated primitives, old UI vocabulary, mock-backed endpoints, and multiple competing shell/surface patterns.

The most accurate status is **functional breadth with incomplete convergence**. Product flows and visual building blocks are well underway, while coherence, canonical runtime integration, UX validation, and release hardening remain the main gaps.

## Status matrix

| Area | Status | Evidence and interpretation |
|---|---|---|
| Framework foundation | Strong | Next.js 16, React 19, TypeScript, Tailwind CSS v4, SWR, Clerk, Vercel AI SDK, Vitest, Testing Library, and Playwright are declared in the app. |
| Route and surface coverage | Broad | The App Router contains workspace, personal, communications, sales, platform, administration, projects, clients, integrations, onboarding, customer-zero, and other product surfaces. |
| Shared design language | Contract complete | SpineWorkspace Design Language v1 is frozen and defines one identity, semantic tokens, light/dark modes, density modes, and contextual Twin grammar. |
| Shared component package | Substantial | `@spineworkspace/design-system` exports foundation tokens, core primitives, Spine components, Twin interaction grammar, platform components, and shell elements. |
| `apps/web` migration | Incomplete | The active roadmap explicitly leaves `apps/web` migration unchecked and requires retiring `spine-theme.css` plus removing layer terminology. |
| Visual consistency | Mixed | Global CSS imports the shared design-system stylesheet, but the root layout still imports the legacy spine theme and source audit finds hard-coded colors and old design artifacts. |
| Component consolidation | Incomplete | `apps/web` still maintains a large local `components/ui` library, while direct shared-package imports in app/component source are effectively absent except for the CSS import. |
| Runtime data integration | Partial | Some frontend hooks bridge projections, inbox, memory, and Spine-native tool calls, but mock connector storage and a mock Spine timeline remain in API routes. |
| Testing | Moderate | Tests cover routing, projections, context actions, providers, customer-zero, onboarding, gateway behavior, registry contracts, and selected UI components, but repository roadmap still lists usability, projection correctness, and end-to-end work-loop validation as future work. |
| Production readiness | Not demonstrated | Go-live validation, human Workbench usability validation, runbooks, governance tests, source reconciliation tests, and complete end-to-end fixtures remain unchecked in the roadmap. |

## Frontend implementation

The app is positioned as the primary role-specific Workbench after onboarding. Its declared architecture uses role projections, a Spine-backed business context, governance surfaces, continuity/memory, and a contextual Twin capability, with APIs for MCP execution, Spine operations, and Twin engagement.

The route inventory confirms extensive implementation rather than a minimal scaffold. There are dedicated paths for workspace home, tasks, inbox, approvals, queue, notifications, account detail, personal knowledge and notes, communications channels, clients, pipeline, platform, capabilities, evidence, departments, connectors, administration, authentication, onboarding, and customer-zero workflows.

This breadth also creates architectural ambiguity. The app contains overlapping route families such as `(workspace)`, `/workspace`, `/app`, top-level department routes, `/platform`, and `/admin`, suggesting that donor views, legacy entry points, and current Workbench projections coexist rather than being fully normalized into one canonical navigation/runtime model.

## Design system

The intended design direction is clear and mature. The frozen v1 contract specifies a Salesforce-blue-on-white identity, full dark mode, Inter-based typography, a 4px spacing system, semantic state colors, comfortable and compact densities, and one visual identity across Workbench, Platform, Spine, and Twin surfaces.

The shared package is also structurally meaningful: it exposes primitives, status components, tables, command bars, entity context, evidence, timelines, work items, KPI components, Twin invocation/proposal/approval/verification grammar, and platform shell components.

The implementation gap is adoption inside `apps/web`. The app imports the package's stylesheet globally, but app and component code still relies primarily on local UI primitives; the audit found only the CSS file directly referring to `@spineworkspace/design-system`, while approximately fifty local primitive files remain under `components/ui`.

## Design debt

The clearest conflict is the simultaneous loading of `globals.css` and the legacy `spine-theme.css` from the root layout. The roadmap explicitly says the latter should be retired after parity, while the file still defines a separate dark warm-copper palette with hard-coded hexadecimal colors that conflicts with the frozen blue-and-white design identity.

Legacy conceptual patterns also remain in the component tree, including an `l1` directory, re-exports from `components/l1`, and Twin-pane terminology. These conflict with the architecture rule that layer names should not appear in the UI and Twin should be contextual interaction grammar rather than a standing pane.

Additional hard-coded semantic colors appear in tenant components, and the root viewport still uses a hard-coded dark theme color. Some tenant branding values may be intentionally dynamic, but they still require an explicit exception policy so product identity tokens and customer-configurable branding do not become intermingled.

## Runtime completeness

The application has real integration scaffolding. The MCP client layer and SWR hooks cover Spine queries, semantic search, memory reads/proposals, inbox listing, connector status, and entity retrieval; selected workbench components have been wired to these hooks.

However, integration is uneven. Connector APIs still use in-memory mock collections, the Spine timeline returns mock events, and its write route includes a TODO for a real Supabase insert; this means visually complete screens can still represent simulated rather than durable platform behavior.

The implementation note itself is marked as stale and warns that older auto-approval logic contradicts current governance doctrine. This is important because frontend copy, status states, and action affordances must be checked against current authority rules, not merely made visually consistent.

## Validation status

The codebase has a credible unit and integration testing base, including tests for dynamic workspace pages, projection transports, canonical operational views, customer-zero flows, context actions, department providers, onboarding state machines, gateway proxying, MCP/Twin routes, and registry contracts.

The remaining gap is experience-level verification. The roadmap still marks projection correctness, human Workbench usability, Twin execution, complete work-loop fixtures, governance, reconciliation, memory promotion, production readiness, and operational runbooks as later work.

Therefore, the current tests support architectural confidence in selected modules but do not establish that the entire frontend is coherent, accessible, responsive, production-integrated, and usable across the full human work loop.

## Recommended sequence

1. **Freeze the canonical shell and route model.** Choose `(workspace)` plus projection runtime as the sole product path, map every top-level donor route to it, and classify remaining routes as redirect, admin-only, development-only, or removable.
2. **Complete package migration.** Replace local `components/ui` imports with `@spineworkspace/design-system` equivalents where available; add missing primitives to the shared package only when genuinely cross-surface.
3. **Remove the second brand system.** Eliminate `spine-theme.css`, legacy warm-copper variables, unapproved hex literals, and redundant app-local global styles after visual parity is established.
4. **Correct Twin and layer semantics.** Replace persistent pane/column treatments with contextual invocation, proposal, approval, and receipt components; rename or remove `l1`/`l2` directories and visible terminology.
5. **Separate live, demo, and mock modes.** Every simulated screen or endpoint should be explicit, environment-gated, and visually labeled; production paths should fail honestly rather than silently substituting mock data.
6. **Run a route-by-route design QA pass.** Check responsive behavior, keyboard navigation, focus order, empty/loading/error states, dark mode, semantic color use, density, typography, and action hierarchy.
7. **Validate one end-to-end golden journey.** Prioritize onboarding to role projection, Spine context assembly, governed Twin proposal, approval, external action, receipt, reconciliation, and continuity update before polishing lower-priority breadth.

## Delivery judgment

The frontend is beyond prototype stage in code volume and architectural ambition, but it should not yet be treated as a single finished product experience. The immediate milestone should be **convergence**, not more screens: one route model, one shell, one component source, one token system, one Twin grammar, and clearly separated live versus simulated behavior.

`apps/web` has strong frontend breadth and a mature design contract, but it is **not yet a unified, production-finished experience**. The right status is: **functionally advanced, visually mixed, runtime-partial, and actively converging**.

## Current status

| Area | Assessment |
|---|---|
| Frontend stack | **Strong** — Next.js 16, React 19, TypeScript, Tailwind v4, SWR, Clerk, Vitest, Testing Library, and Playwright. |
| Screen coverage | **Broad** — workspace, tasks, inbox, approvals, communications, clients, sales, platform, administration, connectors, onboarding, and Customer Zero surfaces exist. |
| Design specification | **Complete** — SpineWorkspace Design Language v1 is frozen, including tokens, light/dark themes, density modes, and Twin interaction rules. |
| Shared design system | **Substantial** — reusable Core, Spine, Twin, Platform, and shell components are exported. |
| Design-system adoption | **Incomplete** — `apps/web` imports shared styles but still maintains a large local `components/ui` collection. |
| Visual consistency | **Mixed** — the new blue/white token system and old warm-copper `spine-theme.css` are loaded together. |
| Backend integration | **Partial** — real Spine/MCP hooks exist, but connectors and timeline endpoints still contain mock behavior. |
| Testing | **Moderate** — good module-level coverage, but full UX and end-to-end production validation remain pending. |
| Release readiness | **Not demonstrated** — usability validation, governance testing, reconciliation, runbooks, and complete work-loop tests are still open. |

## Main design debt

- `spine-theme.css` remains active even though the roadmap explicitly requires retiring it.
- The app duplicates many primitives already available from `@spineworkspace/design-system`.
- Legacy `l1` structures and Twin-pane patterns conflict with the frozen "no UI layers" and "Twin is not a persistent panel" rules.
- Multiple route and shell families coexist: `(workspace)`, `/workspace`, `/app`, plus top-level domain and platform routes.
- Hard-coded colors remain in tenant components and legacy styles.
- Some visually complete screens can still be backed by mocks rather than durable platform behavior.

## Recommended priority

1. Establish `(workspace)` and the projection runtime as the single canonical product shell.
2. Inventory every route as canonical, redirect, admin-only, demo-only, or removable.
3. Replace local primitives with shared design-system components.
4. Remove `spine-theme.css` and remaining unapproved hard-coded colors.
5. Replace Twin panes with contextual invocation, proposal, approval, and receipt grammar.
6. Clearly separate live, demo, and mock runtime modes.
7. Validate one golden journey end to end: onboarding → projection → governed action → external effect → receipt → reconciliation.
8. Then run responsive, accessibility, loading, empty, error, and dark-mode QA.

---

# App topology, entry resolution, and the Founder Execution Harness

## App topology

The monorepo has the right raw building blocks, but the app topology is **not clean enough yet to support a single trustworthy login and routing experience**. The main blocker is not another frontend: it is a **canonical entry-and-resume contract** that resolves host, tenant, install source, user state, and intended destination before rendering any product surface.

### Target experience

Use **one identity authority** at `auth.spineworkspace.com`, with all public, marketplace, and direct-login paths entering through a signed return-intent flow. `apps/one-access` is already documented as the canonical successor to both `apps/auth` and `apps/activation`, so it should own this boundary.

| Entry source | Example URL | Required post-auth behavior |
|---|---|---|
| Self-exploration website | `spineworkspace.com/explore` or `spineworkspace.com` | Explore public capabilities, start a workspace, then continue to setup or workspace |
| Direct workspace visit | `acme.spineworkspace.com` | Resolve tenant from hostname, authenticate, resume the user's last valid work context |
| Plugin marketplace install | Marketplace OAuth/install callback | Bind provider installation to tenant, verify scopes, then open the connector activation journey |
| MCP marketplace install | MCP registry/install callback | Register tool/server grant, validate policy and capability contract, then open the relevant platform/workspace context |
| Returning user | `acme.spineworkspace.com` or deep link | Restore tenant, role projection, saved/recent work, pending approvals, and safe deep-link target |

The key rule is: **marketplaces initiate an installation; they do not become separate login systems**. Their callback should create an `InstallIntent`, while One Access performs authentication and tenant membership resolution, and Platform owns connector/MCP governance and lifecycle. This aligns with the repository's stated distinction between the user-facing auth app and the administrative connection, discovery, and marketplace surfaces.

### Canonical routing model

Adopt a host-aware route resolver before application routing:

```text
Incoming URL / marketplace callback
        ↓
Host classification
  public | auth | tenant | platform | admin
        ↓
Intent extraction
  returnTo | tenantHint | installIntent | deepLink
        ↓
One Access session + membership resolution
        ↓
Tenant + role + entitlement + policy resolution
        ↓
Route to the appropriate projection or control surface
```

Recommended hosts:

- `spineworkspace.com` — product site and self-serve exploration.
- `auth.spineworkspace.com` — sign-in, sign-up, recovery, SSO, invitation acceptance, activation, and redirect broker.
- `{tenant}.spineworkspace.com` — the user's live Workbench, served by the canonical product frontend.
- `platform.spineworkspace.com` — connector, MCP server, capability, governance, and tenant-control-plane operations.
- `admin.spineworkspace.com` — internal SpineWorkspace operator access only, if retained separately.
- `spineworkspace.com` — company/platform narrative, developer ecosystem, and marketplace discovery; it should link into the same One Access intent flow rather than own user sessions. The roadmap already separates SpineWorkspace as the company/platform builder from SpineWorkspace as the product.

A direct tenant URL must never depend on a client-side `localStorage` tenant ID. The current One Access sign-in screen stores a mock token and tenant identifier locally before navigating to `/work`; this is suitable only for a prototype, not cross-subdomain identity or marketplace callbacks.

### Application review

| App | Recommended role | Status / action |
|---|---|---|
| `web` | **Canonical Human Workbench** | Keep as the operational product surface until a deliberate migration is complete; it has the deepest route, projection, integration, and test coverage. |
| `one-access` | **Canonical identity and activation broker** | Keep and harden; it has sign-in, sign-up, connector/discovery/marketplace APIs, but authentication is currently mocked. |
| `platform` | **Canonical control plane** | Keep; it should own connectors, MCP server lifecycle, entitlements, policy, and install management. |
| `marketing` | **Public discovery and self-serve acquisition** | Keep; make it the first-stage "Explore SpineWorkspace" route and hand off to One Access with signed intent. |
| `mcp-servers` | **Runtime gateway, not a customer app** | Keep as infrastructure only; its manifest identifies it as the Spine MCP gateway deployed through Workers tooling. |
| `desktop` | **Later native client / companion** | Keep as an optional host client; do not let it develop a separate identity model. |
| `mobile` | **Later mobile host client** | Keep as an optional host client; use browser/system auth plus secure token handling and the same session contract. |
| `docs` | Documentation product | Keep if it supports public/private documentation; it should not own product authorization. |
| `platform-console` | Candidate duplicate of Platform | Decide whether it is an internal operator console or merge it into `platform`; its name overlaps the canonical control-plane role. |
| `one-access-console` | Candidate duplicate of One Access administration | Fold into `platform` or clearly retain it as `admin.spineworkspace.com`; it still depends on `@spineworkspace/one-access-ui`, which the roadmap says is deprecated. |
| `workspace` | Placeholder / migration target only | Do not deploy as a parallel product: the roadmap calls it a non-product placeholder, while its page itself says product routes remain in `apps/web` pending parity. |
| `auth` | Deprecated | Archive or remove from workspace execution; its README says it has been absorbed into One Access. |
| `activation` | Deprecated | Archive or remove from workspace execution; its README says it has been absorbed into One Access. |
| `connector` | Deprecated | Archive or remove from workspace execution; its README says it has been absorbed into Platform. |
| `portfolio` | **Odd man out** | Remove from the production monorepo or move to an external personal/archive repository; it is a generic v0 creative portfolio with unrelated upstream instructions and a separate demo. |

### Odd men out

The clearest odd man out is `apps/portfolio`; it has no stated relationship to SpineWorkspace, SpineWorkspace, identity, connectors, or the product topology.

The next class of oddity is **active-looking duplicate apps with unclear authority**:

- `apps/workspace` presents itself as a customer-facing product but is explicitly a placeholder while `apps/web` remains the live Workbench.
- `apps/auth`, `apps/activation`, and `apps/connector` remain workspace packages even though their READMEs declare them absorbed.
- `apps/one-access-console` keeps a dependency on a UI package already marked deprecated in the active UI-consolidation roadmap.
- `apps/platform` and `apps/platform-console` need an explicit split: **customer tenant control plane versus internal SpineWorkspace operator plane**, or one should be merged/retired.

These are more dangerous than merely untidy folders because they invite divergent auth flows, visual systems, deployment domains, and stale developer assumptions.

### Critical gap: Identity-to-Work Continuity Resolver

The largest missing capability is an **Identity-to-Work Continuity Resolver**.

It should be a shared server-side contract that produces:

```ts
type EntryResolution = {
  actor: { userId: string; sessionId: string }
  tenant: { id: string; slug: string; host: string }
  membership: { roleIds: string[]; authority: string[] }
  source: "web" | "tenant-url" | "plugin-marketplace" | "mcp-marketplace" | "invite"
  intent: {
    returnTo?: string
    installId?: string
    connectorId?: string
    mcpServerId?: string
    deepLink?: string
  }
  next: "explore" | "onboarding" | "activate-install" | "resume-work" | "request-access"
}
```

This resolver becomes the single answer to: **who is this, which organization are they entering, how did they arrive, what are they allowed to do, and where should they continue?** It prevents the frontend from guessing tenant state and allows the same secure lifecycle across website conversion, tenant subdomains, plugin installation, MCP installation, invitations, desktop, mobile, and ordinary returning work. The current auth endpoint does not yet provide this: it returns a fixed development tenant/user and a mock JWT.

### The X factor: context-preserving entry

The X factor is not "login with more providers." It is **context-preserving entry**.

Most products authenticate a person and drop them into a generic dashboard. SpineWorkspace can authenticate a person and resume the **exact operational thread**: the tenant, role projection, last work state, related entities, pending approvals, connected-tool install context, and safe next action. That directly reinforces the repository's north-star loop of Spine context, role projection, governed work, external execution, reconciliation, and continuity.

A high-leverage first release would be **"Return to Work"**:

- Public visitors can explore a realistic but isolated capability walkthrough.
- New sign-ups create or join a tenant through One Access.
- Marketplace installers return to an activation screen tied to the exact connector or MCP server they selected.
- Returning users land on **Today**, showing work that needs attention, unresolved approvals, recent entities, degraded integrations, and the next safe action.
- Every resume event records source, intent, tenant, policy decision, and destination for auditability.

That converts identity from a gate into the first projection of the user's business context — the point at which the continuity architecture becomes tangible to customers.

### Execution order

1. Publish an app-ownership manifest declaring canonical, transitional, deprecated, infrastructure, internal-only, and archive apps.
2. Remove `portfolio` from the production workspace; exclude deprecated apps from CI/build/deployment targets.
3. Define the host map and central signed `returnTo` / `InstallIntent` schema.
4. Replace One Access mock authentication, fixed tenant values, local token storage, and client-side redirect assumptions with secure session cookies, verified tenant membership, and server-side resolution.
5. Make `apps/web` the only customer Workbench until its planned migration is complete; do not ship `apps/workspace` as a competing experience.
6. Consolidate Marketplace installation management in `apps/platform`, with One Access only brokering identity and return routing.
7. Build the Return-to-Work projection as the first cross-channel experience and use it as the acceptance test for every host client.

---

# Founder Execution Harness (Customer Zero for the founder)

The X-factor for the founder personally is a **persistent, repo-native execution environment** that makes every capable agent work like it already knows the system: a **Personal Execution Spine** — project instructions + live work state + MCP tools + verification loop.

## What it changes

Instead of repeatedly doing this:

> Explain the project → find the right files → restate decisions → choose a model → ask for implementation → verify → remember what changed

You should be able to say:

> "Continue the highest-leverage unfinished work."

Then the system should:

1. Load the active project, branch, roadmap item, architecture rules, and latest verified state.
2. Identify the smallest **runtime-proof slice** that unlocks progress.
3. Route implementation to the long-running coding worker.
4. Route architecture review, testing, UI review, and verification to specialist agents/models.
5. Return only decisions, blockers, evidence, and a ready next step.

That is the compounding speed advantage: **zero re-onboarding, minimal context switching, and continuous execution.**

## The Founder Control Loop

| Layer | Job | Outcome |
|---|---|---|
| **One active work ledger** | Captures objectives, decisions, assumptions, blockers, owners, proof, and next action | No lost threads or repeated explaining |
| **Context packets** | Produces a task-specific brief from repo, docs, architecture locks, recent changes, and open work | Agents start informed rather than rediscovering |
| **Model/agent router** | Selects the cheapest capable worker: implementer, reviewer, debugger, test runner, designer | Faster work without depending on one model or vendor |
| **Execution queue** | Keeps a ranked pipeline of small, complete, verifiable tasks | Always know what should happen next |
| **Evidence gate** | Requires build, test, runtime proof, screenshots/receipts, and change summary before work is "done" | Less fake progress and less cleanup later |
| **Resume engine** | Restores current work across Perplexity, Claude, Devin, local IDE, and future desktop/mobile hosts | Every tool can continue the same mission |

## The leverage stack

| Layer | Implement now | Why it speeds things up |
|---|---|---|
| **Project constitution** | `AGENTS.md` plus agent instructions | Every agent inherits architecture, product principles, UI rules, commands, boundaries, and definition of done |
| **Active Work Card** | A durable Markdown/JSON record for one currently active objective | A session can resume without reconstructing context |
| **Capability MCP layer** | GitHub, Playwright/browser DevTools, Figma, Sentry, docs, database, and deployment access | Agents act against real systems instead of giving disconnected advice |
| **Context compiler** | Generates a compact, task-specific packet from code, decisions, work card, and evidence | Sends only the right context into each task and reduces wasted tokens |
| **Specialist workflow** | Planner → implementer → reviewer → browser verifier | Separates thinking, code changes, and proof instead of accepting first-pass output |
| **Evidence ledger** | Store build result, tests, screenshots, URLs, PR/commit, changed files, and unresolved risks | "Done" becomes verifiable, not conversational |

## Do not build an agent platform first

Avoid starting with a multi-tenant agent marketplace, a broad orchestration UI, or a giant memory system.

Start with one executable contract:

> **"Continue the highest-leverage verified next slice of SpineWorkspace."**

A correct response from the system should be one of only four outcomes:

- **Completed:** Here is the evidence and the resulting state.
- **Blocked:** Here is the exact blocker and the smallest decision needed.
- **Decision required:** Here are 2–3 options, their trade-offs, and a recommendation.
- **Next slice ready:** Here is the smallest task that meaningfully advances the outcome.

## The "complete whatever I want" mechanism

For every request — product feature, UI change, connector, architecture decision, marketing page, bug, deployment — the system needs one universal contract:

```text
Intent
→ Plan
→ Context packet
→ Execute
→ Verify
→ Evidence
→ Memory update
→ Next action
```

If something enters this loop, it becomes trackable, resumable, delegable, and finishable. If it stays in chat, notes, or your head, it remains expensive unfinished cognition.

## The first artifact

Create these before another major feature:

```text
.spineworkspace/
  active-work.md
  decisions.md
  evidence/
  context/
AGENTS.md
.codex/
  config.toml
  skills/
  prompts/
docs/
  architecture/
  product-laws.md
  frontend-contract.md
  verification-contract.md
```

`active-work.md` should be deliberately small:

```md
# Active Work

## Outcome
[The user-visible capability that must become true.]

## Current slice
[One bounded implementation or verification task.]

## Non-negotiables
[Architecture, UX, data, security, and authority constraints.]

## Required evidence
[Commands, tests, browser flow, screenshot, deployment check, receipt.]

## Current state
[Proposed | Active | Blocked | Review | Verified | Done]

## Decision needed
[None, or one specific founder decision.]

## Next action
[Exactly one highest-leverage action.]
```

## What to build next

Build **one internal `/today` or Founder Command Center view** before expanding customer-facing flows:

- "Continue last verified work"
- "Top three leverage tasks"
- "Waiting for my decision"
- "Blocked tasks and why"
- "Agent runs in progress"
- "Proof received today"
- "Quick capture: turn this thought into a governed work item"

The core principle: speed does **not** come from having the most agents. It comes from making agents **stateful, tool-capable, constrained, and evidence-driven**. Once this reliably moves the founder from intent to verified shipped change, it becomes both a private force multiplier and the most authentic Customer Zero foundation for SpineWorkspace.
