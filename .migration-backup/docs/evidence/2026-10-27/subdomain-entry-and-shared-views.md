# Subdomain entry, work profiles and contextual Twin UI

## Delivered locally

The apex keeps Home, Platform, Product, Solutions and Features. The Solutions
page is a compact grouped directory. All 15 requested public hosts have full
feature/preview/auth doors; the existing RevOps door remains available (16 total).
Canonical spelling is `support` and hostnames are lowercase. Business Operations,
Ops and Founder Ops remain separate entries. Personal opens the existing Notes
workbench at `/workspace/personal/notes`.

Login/signup destinations preserve the selected domain. Both onboarding entry
routes resolve current explicit intent before a stale previous-domain cookie,
including older `my-work?projection=` links. Onboarding derives the work profile
without a role/domain picker. An unavailable domain shows recovery instead of
silently substituting another role. Recovery links retain the domain. The save
API rejects a role/domain mismatch before forwarding a write.

TAM, Content, Service and Ops now have distinct work-profile roles. These new
roles require an existing effective membership grant; they do not create grants
from a hostname. Member grant/readback and owner/admin TAM denial-before-write
are covered with SQLite-backed Gateway tests. Existing TAM policy still excludes
owner/admin access by default; this change deliberately does not broaden it.
Deploying the new profiles requires the matching web and Gateway changes together.

The Twin surface derives its presentation role from its server-authorized ready
projection, retaining a saved role only when it belongs to that projection. The
fleet, workflow surface and chat UI receive the same role/domain. Sidebar and
Twin facet links retain the projection through the server's verified loader.
BusinessOps, Ops and FounderOps select their existing respective specialists.
The sidebar preserves native domain navigation instead of borrowing FounderOps.

Workbench composition rejects mismatched projection/tenant/workspace/principal/
policy inputs and a mismatched independent Twin result before publishing the
route profile. Architecture rule R30 now checks the actual registry and shell
files and fails when they are missing; the old paths silently skipped the rule.

## Shared views and scope

The founder clarified that shared views may flow in any direction, including
Sales and Campaigns inside Account Success. Existing cross-domain view reuse is
preserved. Expansion of that system is deferred. No domain import ban, duplicated
view migration or claim of universal code isolation is included.

The UI Doctrine records how future work distinguishes domain-specific behavior
from intentional shared changes and checks every affected composition. Existing
TAS references to Account Success views remain intact. Domain-specific adapters
and selected context must not change another domain accidentally.

## Verification

- 396 marketing unit tests across 18 suites pass, including all 16 entries,
  aliases, exact auth destinations, real preview views and routing middleware.
- 201 distinct web tests across 15 suites pass across the full scoped run and
  final affected-suite reruns: onboarding, recovery, aliases, API readback,
  strict role/domain normalization, Twin context, sidebar and composition scope.
- 36 Gateway tests pass, including actual SQLite persistence and unchanged
  permission policies; 16 shared work-profile tests pass.
- Marketing and web TypeScript pass. Scoped ESLint passes with 11 existing
  `no-explicit-any` warnings in shell/composition files and no errors.
- Architecture boundaries and `git diff --check` pass.
- All 22 Chromium browser tests pass, including 16 real Host-header marketing
  journeys, login/signup return
  destinations, keyboard navigation/pricing, reduced motion and inquiry recovery.
  Automated WCAG A/AA checks cover 25 public routes.
- Separate intercepted onboarding browser checks cover all 16 role/domain pairs,
  an old Account Success cookie, zero role controls, save-failure recovery and
  blocked-domain sign-in recovery. Sales onboarding passes desktop/mobile axe
  and overflow checks. No browser page errors were observed in this script.
- Screenshots inspected: Solutions desktop/mobile and Sales onboarding desktop;
  additional captures include BusinessOps, Ops, Personal and access recovery.

Artifacts: `/workspace/domain-entry-evidence/`. The browser submits only to local
intercepted fixtures. Membership behavior is separately verified by Gateway tests.
No live identity-provider login, production data, deployment, DNS changes, database
migration, pushes or external communications were performed. This proves the
entry and presentation contract locally, not full live backend Twin execution.
