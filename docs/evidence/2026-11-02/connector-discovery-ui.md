# Connector discovery UI

Status: Proven locally (behavior tests); hosted visual acceptance Pending.
Trace: SPINE-UI → SPINE-ECO.

## Goal and decisions

Make customer integrations discoverable without changing provider authority.
The Connect apps shortcut is near the top of the existing sidebar, visible
without expanding Platform, including in compact mode. Integration Manager
links to app discovery and personal connections even during loading or a
failed connection lookup. Marketplace aliases retain the same route.

The marketplace presents the requested 63 discovery entries across 13
categories, with case-insensitive name/category search and a My connections
view. This list is presentation metadata, not an adapter availability claim.
Only the owner-scoped server registry supplies actionable providers and
connection status. Missing entries say Setup required and expose no action.
Denied/failed registry requests are not replaced by a healthy static catalog.
Personal connection state is discarded on identity/workspace changes using
the existing scoped component lifecycle.

## Local evidence

- Affected Web suites: 82 tests pass across ten files, including registry-only
  entry points, search/filter/empty states, auth failures, personal connections,
  sidebar compact mode, Integration Manager loading/error states and route aliases.
- Web TypeScript: passes (`pnpm --dir apps/web typecheck`).
- Changed-file ESLint: no errors; existing explicit-any warnings remain in
  the sidebar and authorization-panel test fixture. Removed an unused render
  binding from the touched sidebar test; baseline lint reproduced that error.
- Shared contracts and projection-engine builds pass. Design-system and
  workbench-config have no build scripts; Web typecheck consumes their source.
- `pnpm validate:mcp`: passes (90 persisted entries, 170 semantic capabilities).
- `node scripts/project-profiles.mjs --check`: passes.
- `git diff --check`: passes.

## Unproven and operational boundary

No provider registration, credentials, authorization scope, backend intent,
execution contract, data sync, database, project environment or production
deployment is changed. Existing authorization does not imply data import.
The current server provider registry remains Notion-only.

The source disables Git deployment automation. No preview was created as part
of this UI-only task. Authenticated hosted layout, keyboard/mobile visual QA,
provider consent and production acceptance remain Pending. The preview browser
starts signed out; the documented local cookie fixture does not supply a
hosted external-user identity or provider consent. Do not call this live.

The branch guard could not complete in the shallow checkout (`main branch
not found`). The isolated feature branch is based on dev and the PR targets
dev; permanent branches and unrelated open work are not modified.

## Handoff

Review the UI PR, verify an authenticated preview at desktop and mobile widths,
then promote and publish through the existing protected release process.
Provider onboarding is separate: configure additional server registrations
and verify each user grant before exposing a Connect action. Do not convert
catalog entries into authorization or execution evidence.


## Login and shared auth design follow-up

The user requested login fixes and alignment with apps/web's structure and
design patterns. Changes stay inside apps/web: the existing shared auth shell,
app-owned form controls, login loading state and auth-scoped CSS. They do not
create a parallel login implementation or change the provider's password form.

- AuthHeroShell now uses the app's background/sidebar theme tokens and shared
  Card/Button primitives instead of an independent palette and desktop-only
  transparent card. The mobile/desktop layout remains shared by login, signup
  and recovery. Small viewport height units avoid relying on the mobile browser
  chrome height, without imposing a fixed-height form.
- Remove only auth-entry-surface's hard-coded primary-color overrides. Preserve
  workspace-setup-surface styles and auth-specific provider field sizing.
- App-owned signup, verification, email-code and organization-selection controls
  use apps/web/components/ui Input and Button. Preserve labels, pending state,
  password visibility, one-time-code paste/focus, resend cooldown and handlers.
- Login suspense announces loading; its decorative spinner respects reduced
  motion. An identity-unavailable message is a subsection heading, not a second
  page-level heading.
- Five new layout/entry regressions cover shared Card/theme usage, login title,
  safe return destination, signup cross-link and announced loading. Existing
  auth behavior suites still cover verification, organization choice, errors
  and session establishment. Combined affected UI/auth tests: 141 pass across
  16 files. Auth changed-file ESLint and Web typecheck pass.

Boundary: no auth protocol, provider config, session cookie, redirect policy,
credentials or production resource changed. This is not a sitewide visual audit.
Visual desktop/mobile and dark-mode review remain Pending: the earlier preview
creation failed with the GitHub-account connection error documented in PR #773.
No screenshot or hosted acceptance is claimed. Verify /login signed out on the
latest READY preview; use an authorized test identity for marketplace checks.
