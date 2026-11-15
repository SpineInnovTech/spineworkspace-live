# All-domain marketing, SaaS entry and release continuation

Status: **Proven locally** for the frontend checks below. No publication or live
business-outcome certification is claimed.

## Founder scope and continuity

All 13 canonical domain solutions remain in scope, alongside Business Operations,
Personal and Ops compatibility doors. No first/final proving domain or YC demo is
fixed. The founder may choose any domain. This instruction is recorded in root
AGENTS.md, the project brain, the marketing plan and persistent project memory.

Continue the [marketing plan](../../plans/2026-10-27-marketing-magic-ui-plan.md) and
[phased Cloudflare platform plan](../../plans/2026-10-27-cloudflare-platform-integration-plan.md).
The separate Schema AI Wrangler draft is excluded from this work.

## Product changes

- Shared Magic UI typography, bento sections, restrained motion, navigation and
  responsive layouts across Home, Product, Platform, Features, Solutions and every
  domain door. Existing pricing arithmetic and domain-specific destinations remain.
- Actual reviewed Workbench screenshots replace fictional panels. The gallery has
  keyboard tabs, native fullscreen dialog, focus restoration and a mobile pan hint.
  Domains lacking a reviewed image show their actual view catalog; no wrong-domain
  image or fabricated data substitutes for missing media.
- Standard Get started / Log in entry replaces evaluation-gated signup. Known
  solution context goes directly to signup; generic entry offers all existing doors.
  Optional contact/evaluation remains available with input/error recovery.
- Product tour and product language replace illustrative/example framing. Capture
  provenance remains internal, and sample imagery is not called a live outcome.
- Onboarding no longer silently defaults generic users to Account Success. A known
  entry or saved domain continues automatically; a sole authorized domain is selected
  automatically; multiple authorized domains get a compact choice. Verified membership,
  server-issued role options and persisted setup remain authoritative.
- Real OpenAI, Anthropic and GitHub SVG assets are locally served, with source URLs and
  hashes recorded in the asset inventory. Logos do not imply an active connection.

## Validation

| Check | Result |
| --- | --- |
| Marketing unit tests | 404 passed, 20 files |
| Web onboarding/auth/entry tests | 91 passed, five suites |
| Marketing and Web TypeScript | Passed |
| Marketing browser checks | 47 distinct cases passed: complete run 46 passed/one obsolete CTA assertion, then corrected case passed |
| Visual inventory | 45 captures: Home, Solutions and all 13 canonical domains at 390, 768 and 1440px; HTTP200, one H1, no outer overflow or page exceptions |
| Keyboard gallery and dialog | End/Home tabs, opening, Escape and focus return passed |
| Accessibility | Existing browser suite's public-page and all-domain WCAG A/AA checks passed |
| Marketing OpenNext | TEST and production builds passed with isolated pinned dependencies |
| Production Worker dry run | Passed; 589 static assets; no upload |
| Release planner, publisher, smoke contracts and route recovery | 51 local checks passed |
| Deployment policy and strict architecture boundaries | Passed |
| Governed execution chain | Passed: 15 Turbo tasks; existing skipped live/integration tests remain |
| Configuration Fabric checks | Passed, including 20 tests; compilation output restored after local verification |

The two original multi-page browser timeouts were caused by accumulated cold-route
navigation time within one 30-second test budget. Each route now has its own test;
the assertions pass. An obsolete border selector checked no elements and was removed:
actual border quality is covered by screenshot review, not a false automated claim.

Raw logs and screenshots are retained locally under `/workspace/marketing-*.log`
and `/workspace/artifacts/marketing-all-domains/`. They are development/production-build
preview evidence, not live deployment receipts. The current screenshot environment at
localhost3420 is fixture-backed; fresh persisted-demo captures require normal Descope
identity and demo membership. No auth bypass or demo reseed was performed.

## Release wiring and observed blockers

The protected CircleCI production planner now includes marketing. For a combined
frontend cutover it publishes marketing before Web removes the old solution routes.
The browser smoke covers every canonical domain and configured additional door,
including exact login/signup origin, domain and return path. It expressly reports
`authenticated_journey: false`.

The release snapshots existing custom-domain owners, rejects unrelated origins/DNS
collisions, checks post-deployment ownership and routing flags, and restores original
owners/new-domain absence after failed publication. Restoration attempts every host
before reporting aggregate errors. Rollback also verifies exact Worker versions.
An explicit single-frontend rollback requires its original single-target route snapshot;
combined releases require coordinated recovery. Code-only rollback
is insufficient after a cutover. Multi-service receipt version pairing is corrected.
All production writers share the same CircleCI serialization group.

Configuration Fabric intentionally regenerates one tracked Gateway bundle with the
current commit provenance. The release permits only that generated file to differ,
checks both embedded lane SHAs and records its digest (provenance, not an independent determinism proof); other changed inputs fail closed.

Observed live state on 27 October:

- Production marketing and Web Workers exist. Apex/www belong to marketing; 15
  solution doors still belong to the older Web Worker. RevOps has no custom-domain
  attachment or exact DNS record. No ownership was changed during this check.
- TEST marketing and Web Workers are absent. A first-publication bootstrap is still
  required; no previous-version rollback is invented for a missing Worker.
- The existing PR675 CircleCI gate is successful at its earlier committed head.
  Infisical MCP provides the existing CircleCI credential in memory, but this execution
  environment's proxy rejects CONNECT to circleci.com (HTTP403) before the API receives
  the request. Credential validity and a manual release dispatch remain unverified.
- The production executor still requires reviewed TEST release evidence. A reference
  alone is not authenticated journey proof. Trusted CI receipt provenance, selected-domain
  authentication/action/readback and returning-user continuity remain outstanding.
- The governed-chain gate now passes after repairing isolated pinned test dependencies
  and making both schema fixture compilers independent of the working directory. The
  nine MCP refresh and twelve Pipeline outbox tests then pass. No SQL was applied.
  The documentation evidence checker still reports existing traceability/status and
  missing historical evidence issues; this change adds no new checker violations.
- Migration107 remains unapplied live. No product, Worker or database publication was
  performed by this frontend continuation.

## Next concrete release work

1. Complete explicit TEST frontend bootstrap and run the committed builds through the
   existing CircleCI release lane once its API/UI is reachable.
2. Integrate and prove the normal authorized journey for a founder-selected domain;
   keep all 13 domain entry/regression checks mandatory.
3. Preserve trusted TEST receipts and resolve the historical documentation gate issues.
4. Promote through dev → staging → main, perform the recorded routing cutover, verify
   live entry and retain version/domain rollback receipts. Publishing is already authorized.
