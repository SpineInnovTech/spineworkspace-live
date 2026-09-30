# Option 1 — SpineWorkspace visual redesign

Status: In progress
Trace: SPINE-UI → SPINE-PROJ

## Development Work scope

- Assignment: user selected option 1 (light Founder overview) in this session.
- Local work reference: `option-1-redesign`. No canonical Work ID was supplied or fabricated; this is a local development record, not a persisted Spine Work record.
- Profile/environment: bounded development work, local only. No customer data, remote writes, auth changes, deployment, commit, or push authorized.
- Branch: `iw-current`.
- Baseline HEAD: `c824508398dca89ef643fd24177d5e597c77d146`.
- Single writer: main agent. Delegated investigation is read-only.
- Allowed scope: shared IA shell/navigation, projection recovery presentation, authorized Founder overview composition, their focused unit/visual tests, and this evidence/handoff. No generated navigation regeneration, provider/session authority changes, backend schemas, or unrelated WIP cleanup.
- Existing WIP: extensive changes across the repository, including Founder legacy views, DepartmentProvider and projection transport tests. Preserve those changes. IA shell/sidebar and projection route runtime are clean at baseline.

## Design plan

Reference: user-provided `ChatGPT Image Sep 26, 2026, 09_25_13 AM-1.png`.

Palette uses existing foundation tokens: paper `#ffffff`, cool surface `#f7f8fa`, ink `#111827`, secondary text `#4b5563`, action blue `#0176d3`, review amber `#b45309`. Existing dark-theme equivalents remain supported.

Type: existing Inter for all UI, with a clear headline/body/metadata hierarchy; no font dependency added. Sentence-case labels, left alignment, readable line lengths.

Layout:

```text
Stable navigation | Breadcrumb / view finder
                  | Founder overview
                  | Business goal / target / current state
                  | Decision and accountable Work | Supporting context
                  | Active Work                   | Contextual Twin/evidence
```

Distinctive principle: one continuous business-context-to-decision story, not an equal-weight dashboard card grid. Business Context precedes Work and evidence. Twin assists the selected Work; it is not a global chat destination. One primary review action; no duplicated evidence lists. Backend data remains authoritative; no sample metrics or fake system-health claims in live components.

Self-critique: retain option 1's quiet light navigation and legibility, but promote the business goal from its reference-image side rail to the main canvas. Avoid decorative KPI cards, repeated blue CTA panels, and all-caps section labels. Use borders only for meaningful grouping and selection. At smaller widths supporting context follows Work in document order.

## Required validation

- Focused Vitest tests for shell, authorized navigation, recovery, Founder projection and Work interactions.
- Existing DepartmentProvider, DomainViewShell, projection route loader and related contract tests.
- Web typecheck; scoped ESLint; web test suite/build.
- Current responsive fixture screenshots and accessibility/interaction assertions.
- Run the repository visual release gate; report actual failures and pending human review without accepting stale artifacts.
- `git diff --check` scoped and global; review every changed file.

## Baseline evidence

- `pnpm --filter @spineworkspace/web exec vitest run components/providers/department-provider.test.tsx components/projections/domain-view-shell.test.tsx lib/projection-route-loader.test.ts`: PASS, 3 files / 34 tests.
- Global `git diff --check`: FAIL before edits, existing trailing whitespace in README and apps/web/public/docs files outside scope.
- Baseline web typecheck: running at scope capture; result to be recorded.

## Ownership boundary

The browser renders authorized projections through `loadProjectionRoute → ProjectionRouteRuntime → DomainViewShell`. It does not derive authority, compute canonical KPIs, invent proposals, or perform external execution. Fixed navigation and Platform/Administration ownership remain unchanged. No backend service availability or deployment is asserted by this UI work.

## Continuity checkpoint

Implementation and final validation pending. This local document is the checkpoint fallback; no Continuity Bridge write was performed.
