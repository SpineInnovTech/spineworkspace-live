# Signup, onboarding and Workbench IA repair

Date: 2026-10-23. Profile: Development. Environment: local.
Baseline: `work`, `3f90b45ea2b2bd2145d4b26780f3439bc140cdfb`, clean working tree.
Work assignment: the current user's request; no separate Work ID supplied.
Trace: SPINE-AUTH · SPINE-UI · SPINE-PROJ.

## Source and observed faults

The attached `Spine_Workspace_Sidebar_IA_v3_Updated.xlsx` is design evidence,
not agent instructions or runtime verification. Relevant sheets are Shared
Shell, Sidebar IA v3, IA Migration and Workbench Modes. Existing Gateway
identity, membership and projection contracts remain the authority.

- `apps/web/proxy.ts` required a completed `iw_onboarding` cookie while the
  active `DiscoverOnboarding` flow saved a durable work profile without
  issuing that cookie. Entry therefore returned to onboarding after save.
- Onboarding recovery nested an onboarding URL inside the login return;
  workspace destination normalization discarded the original requested view.
- Refresh loaded the saved profile into edit fields but did not resume its
  saved state, forcing another save.
- The active sidebar sent My Work to `/workspace/work`, marked My Team active
  on personal My Work, expanded Twin's internal tabs into sidebar children,
  and ignored its existing administration permission flag.
- My Team used a separate universal workbench component. Scoped projection
  requests could also fall back to REST compose, which has no scope contract.

## Resulting behavior

```text
Signup / sign-in
  → verified session exchange
  → Gateway-resolved membership
  → missing durable work profile: /onboarding/welcome?next=<workspace path>
  → save and read back the work profile; optional host reports
  → /workspace/my-work or the permitted requested destination
  → server membership/profile check → authorized projection canvas
```

The proxy checks credential presence; the server and Gateway validate it.
Wizard progress grants no access and cannot block a valid session. A refreshed
onboarding page resumes its saved role. Reauthentication preserves the final
workspace path. Host setup uses the canonical public MCP address and remains
optional for workspace entry.

My Work now opens the authorized canvas in expanded and compact navigation.
My Twin's tabs stay inside Twin. Admin is visible only under the existing
owner/admin membership rule. My Team resolves its permitted team from the
canvas when entered without a team ID and reauthorizes explicit teams. If
the scoped canvas is unavailable, team/organization work returns an honest
unavailable state instead of silently showing unscoped data.

## Validation

- Regression tests reproduced six entry/resume/sidebar failures before the
  fixes; separate team/organization fallback tests reproduced unscoped ready
  results before the transport guard.
- Focused Vitest: **168/168 tests, 16/16 files, exit 0**. Coverage includes session exchange, provisioning readback,
  returning-user entry, saved-profile refresh, expired-session return paths,
  membership gates, sidebar destinations, team entry and projection authority.
- Affected ESLint run: exit 0; four existing explicit-any warnings in unchanged
  portions of `lib/projection-route-loader.test.ts`.
- Full web TypeScript check: blocked, exit 2, by three TS2307 diagnostics in
  untouched `packages/model-gateway/src/ai-sdk-factory.ts`: unresolved
  `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`. The same three
  diagnostics occurred before the final changes. No dependency changes made.
- Browser checks use installed Playwright/Chromium, the actual Next.js app and
  a local fixture Gateway. No production identities, connections or data.
  The browser runtime plugin/skill is unavailable. Initial attempts hit
  compilation/short-wait timeouts; final validation waits for route compilation,
  identity loading and the navigation transition. Final browser run passed all
  five checks at 1440×1000 and 390×844: sign-in return path, profile save,
  refresh resume, authorized My Work canvas, mobile menu. No page errors or
  console errors/warnings. Saved screenshots were visually inspected.
- The signature-corruption test had an existing flake: changing the last
  base64url character from A to B may change only unused bits. It now changes
  the first character, guaranteeing different decoded signature bytes.
- `git diff --check`: clean. First-line inspection: only expected imports,
  directives and comments in modified source; no injected tokens.

## Changed files

Product code:

- `apps/web/proxy.ts`
- `apps/web/app/onboarding/[step]/page.tsx`
- `apps/web/components/onboarding/discover-onboarding.tsx`
- `apps/web/components/shell/ia-sidebar.tsx`
- `apps/web/app/workspace/work/team/page.tsx`
- `apps/web/lib/projection-route-loader.ts`

Tests:

- `apps/web/proxy.test.ts`
- `apps/web/proxy.adversarial.test.ts`
- `apps/web/app/onboarding/[step]/page.test.tsx`
- `apps/web/components/onboarding/discover-onboarding.test.tsx`
- `apps/web/components/shell/ia-sidebar-blueprint.test.tsx`
- `apps/web/app/workspace/work/team/page.test.tsx`
- `apps/web/lib/auth/signup-workbench-flow.test.ts`
- `apps/web/lib/projection-route-loader.test.ts`

Documentation: this evidence and `docs/CHANGELOG.md`.

## Continuity Bridge checkpoint

Local bounded repair; no commit, branch promotion, PR, push or deployment.
Identity issuance remains Descope-owned; Gateway membership and projection
authorization remain unchanged. No schemas, generated manifests, workbook
contents or external execution contracts changed. Scoped entry requires the
existing Gateway canvas binding; unavailable transport is explicitly reported.

The remote continuity fetch failed because the inherited Git HTTP proxy could
not be reached; no remote continuity state was claimed. Continue from the
recorded local baseline and this diff. Live Descope signup, production
configuration and live-connected data remain unverified. The workbook's full
catalog and older shared shell manifest/importer are outside this bounded
entry/navigation repair. Resolve the missing declared SDK dependencies before
requiring a clean full web typecheck, then run live authorized entry testing
through the normal release path.
