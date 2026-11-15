# Platform and shared UI consolidation implementation plan

> Implement in this session using the existing PR #816 workstream. The founder directed execution on 15 November 2026; do not ask for another planning approval.

**Goal:** Separate customer Platform, internal Platform Console and Workbench ownership while distributing one compatible design system.

**Architecture:** Keep the existing headless services, identity resolution and guarded application layouts. Add a pure shared-component entry point, explicit application ownership, a server-configured Console handoff, and a reproducible external source distribution. Retain public compatibility exports and legacy operator functions until consumers can migrate.

**Spec:** The founder-approved consolidation direction from the review dated 15 November 2026 and the follow-up instruction to unify and separate the platform, Platform Console and required surfaces.

**Global constraints:** Preserve current live typography/palette, server authorization, tenant boundaries, first-class role-aware Twin Home, existing APIs and unique work in PR #816. No schema mutation, repository deletion or production publishing is part of this source change.

**Review focus:** An invalid Console origin must not produce a link; navigation must not grant operator authority; a pure component import must not load app routing; an exported bundle must include every declared file and provenance hash; compatibility exports must remain available.

## Task 1 — Reconcile the existing candidate

- [x] Three-way reconcile PR #816 against current main, preserving both parents and all unique files.
- [x] Retain the `StatusContrast` API and the candidate's accessible status colors; validate its existing token tests.

## Task 2 — Separate shared components and distribution

**Files:** `packages/design-system/src/primitives.ts`, `src/legacy.ts`, `src/index.ts`, `package.json`, brand image components; `scripts/design-system/export.mjs` and `export.test.mjs`.

- [x] Test the public entry points and dependency closure; demonstrate failure before implementation.
- [x] Keep root/subpath compatibility; expose `/primitives` without app shells, network execution or Next routing.
- [x] Make brand image presentation portable without changing assets or geometry.
- [x] Implement deterministic source distribution with provenance, CSS, assets, fonts and a verified export map. Publishing stays explicit.
- [x] Migrate Platform and internal Console imports to `/primitives`; run their existing suites.

## Task 3 — Separate application entry and operator navigation

**Files:** `apps/platform/lib/operator-console-link.ts`, tests, customer/control layouts and shell labels; internal Console root layout and stylesheet; `config/product-surfaces.json`.

- [x] Test invalid origins, localhost development, base paths and absence of credentials/scope in handoff URLs.
- [x] Resolve the dedicated Console link on the server from `PLATFORM_CONSOLE_URL`; hide the handoff when unconfigured.
- [x] Retain legacy `/control` routes with operator-only navigation and existing authority checks.
- [x] Keep the internal Console's independent operator resolution and tenant support grants.
- [x] Load Console fonts from the same bundled design-system files as customer Platform.

## Task 4 — Enforce ownership and finish the candidate

**Files:** ownership validator and tests, package scripts, app READMEs, architecture/evidence notes.

- [x] Enforce distinct source owners for headless platform, customer Platform, internal Console, Workbench, identity, design system, marketing/docs and prototypes.
- [x] Run boundary/distribution tests, application suites, typechecks and applicable source checks. Record environment failures separately.
- [x] Have the combined change independently reviewed; address material findings and rerun affected checks.
- [x] Update existing PR #816 with a compare-and-swap head update and preservation of current main. Do not merge or publish production.

