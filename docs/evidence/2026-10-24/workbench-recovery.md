# Authenticated Workbench recovery — 24 October 2026

Status: local implementation, production packaging and public-page verification pass. Guarded production publication is pending.

The integration preserves deployed source `41595b843417cf606549a74ecaf1a23a5b8dc763`
and its nine commits ahead of main `3f90b45ea2b2bd2145d4b26780f3439bc140cdfb`.
No history reset or whole historical commit restoration was used. Bounded patches
were integrated from isolated data, Canvas, renderer and publisher worktrees.

## Recovery and ownership

The [reconciliation matrix](workbench-view-reconciliation.json) covers 151 native
views and 13 shared entries, exact renderer/source hashes, adapters, authorization,
modes and status. 145 native entries bind existing renderers. Six Sales entries
(Meetings, Territory, Account Plans, Stakeholders, Risks, Business Context) remain
unavailable. Product/Platform workbook exceptions stay explicit. The 144 paired
re-export wrappers remain intentional compatibility, not duplicate ownership.

Presentation donors: `2d99d9858` (rich domain dashboards), `d4748254f` (mode bar and
continuity layout). Runtime: `ProjectionRouteRuntime → WorkRegionSlots`, existing
verified projection/session/context/capability adapters. No discarded theme,
fixture account, default tenant or second authenticated shell was restored.
`spinemarketing:70b01c65` remains visual/capture reference only.

## Verification

- `node scripts/check-workbench-recovery.mjs`: **322 checks passed** (224 web, 30 shared IA, 68 publisher/policy), covering the bounded blocking dashboard, exact
  renderer, mode, metric, scope, draft, context and publisher preservation suite.
- `apps/web` TypeScript check passes independently of Next's existing skipped
  build-time type validation. Affected lint has zero errors and existing explicit-any
  warnings. First integrated Next production build succeeds.
- Additional affected access regression: 77 tests pass across member/operator,
  tenant Admin, session identity, onboarding, canonical shell and contract tests.
- Preliminary actual-build browser journey passes all eight modes and refresh,
  Customer Success dashboard/Today structure, entity context, scoped local document
  drafts and refresh, 390px mobile navigation, scope/foreign entity denial. Zero
  page errors, outside-network requests or business mutations. This initial run
  used uncommitted local source; committed-source results will be added below.
- Nested mocked shell tests require the managed sandbox's process permission;
  the non-escalated run's EPERM was an environment restriction. The escalated
  gate passed without live publication credentials.

## Explicit service boundaries

Analytics renders supplied business KPIs only. Missing workflows are unavailable.
Canvas uses the verified-session event transport, but current Gateway init/ping
traffic is not evidence of live business change notifications. Only supported
invalidation events refresh the projection; streams never inject authorized rows.
Document edits are local drafts, partitioned by tenant, workspace, principal,
projection, view, entity, Work and authorized scope/team. Source writes use existing
server-reviewed capability plans; acknowledgement never means reconciliation.
A URL Work hint is resolved by existing context fetch, and missing Work roots remain
explicitly unavailable. Host/domain hints do not grant membership or operator access.

## Publication and rollback

Before this recovery, the active versions were freshly verified:

| Worker | Active / recovery rollback version | Deployment | Source |
| --- | --- | --- | --- |
| spineworkspace-web | f87474d0-ce35-4d40-a47b-d5b1d7eadbad | 26ffce1c-1202-435f-bb42-8275c4472869 | 41595b843417cf606549a74ecaf1a23a5b8dc763 |
| spineworkspace-marketing | e47efe06-ed17-4fc2-b00a-40fde59ea48d | 3e1da82b-0278-4783-a489-91679340acef | 41595b843417cf606549a74ecaf1a23a5b8dc763 |

The existing manual GitHub frontend workflow is the sole normal production publisher.
It stages inactive uploads and rechecks source/artifact/config and the expected live
version before activation; receipts retain the previous immutable version. No recovery
publication has occurred yet. Connected GitHub can merge PRs but exposes no workflow
dispatch action; there is currently no authenticated GitHub browser session. This is
an access/capability limit, not a Cloudflare Paid or Worker CPU failure.

Read-only GitHub ruleset inspection found required PRs, resolved threads, zero required
approvals and no required-status-check rule. The legacy protection-detail 403 is the
integration's administration-read limit. CODEOWNERS/CI source alone does not enforce
external required checks. Existing dev/staging/main lane drift must be reconciled while
preserving ancestry; journey-relevant promotion still requires live-verification proof.


## Committed source and public preview validation

Recovery source `4933adf26ae75ad1a84ced65d16554e3ecca3cc8` built successfully.
The [committed-build browser report](workbench-recovery-browser.json) records all eight
modes, verified Work binding, entity selection, draft refresh/isolation, mobile behavior
and denied scopes with zero page errors, outside requests or business mutations.

Forty-six current desktop/mobile captures cover thirteen destinations and shared modes.
Each asset records route, exact source SHA/build ID, date, dimensions, alt text and
fictional-fixture hash; app data/authentication never import capture fixtures. The
public gallery now includes Documents, Graph, Analytics and the existing Twin surface.
Final visual inspection found the Graph's entity-type hint hid authorized neighbors;
removing that filter is covered by a cross-type relationship regression. Only the
related Canvas/Table/Documents/Graph captures need refresh after that final build.
Unchanged captures retain their accurate original source provenance.

Shared contract declarations must build before frontend compilation; release/native
build paths now prepare only the existing contracts package. A failed dependency build
cannot reach OpenNext or publication. No broad workspace build or new backend was added.

The final integration branch is named `fix/recover-existing-workbench`, preserving the
old `work` branch's deployed ancestry. The existing dev lane predates main. The user's
explicit reconciliation instruction permits using this already-existing feature→dev PR
as the narrow repair to the guard's pre-PR ordering check: the final feature must contain
both fresh main and dev tips. That merge restores the invariant without a reset, force
push or GitHub rules bypass. Ordinary dev→staging promotion follows; staging→main still
requires current live-verification evidence and is not waived by local fixture checks.


Final preservation gate: **326 passed** (225 web, 30 shared IA, 71 publisher/policy).
The affected Graph neighbor/relationship tests pass. Shared contracts build succeeds;
web and marketing types and affected lint pass. Marketing has 82 passing tests when
combining the unaffected suite with the completed current-catalog check.

The corrected runtime build is `2e9d4778e2fea86a58613f6ab611766cbfb949ac`.
Only Canvas/Table/Documents/Graph preview pairs were refreshed from that build; all
other captures retain source `4933adf26ae75ad1a84ced65d16554e3ecca3cc8`. Both copies
of the 46-entry manifest are identical. Each responsive pair shares its exact source,
build ID and fixture hash. A malformed fictional relationship fixture was rejected
by the existing envelope validator and corrected in the isolated fixture; no production
validation was weakened. Capture setup/selector failures did not reach publication.


## Final local production verification

Final packaged source: `6bf1d5593b4c63182b4fa723993f650eca14b220`.
Both Next production builds, OpenNext production packages and Wrangler production
binding dry runs pass. [Artifact/config fingerprints](workbench-recovery-packages.json)
record the source, build IDs and immutable local bundle hashes; these are validation
artifacts, not deployment receipts. The normal workflow rebuilds its exact merged SHA.

[Public browser evidence](workbench-recovery-public-browser.json) passes all **22 apex
pages and 13 domain roots**, 34 responsive gallery checks, 44 served asset SHA checks,
all nine gallery selections, keyboard navigation/zoom/focus controls, menu bounds,
Spine social metadata and pricing interactions. All 35 automated accessibility scans
have zero violations; no JavaScript errors, outside requests or writes occurred.
Previously recorded production Worker versions remain the rollback/expected-version
baseline; re-read them at activation. No production recovery deployment has occurred.

PR: https://github.com/SpineInnovTech/spineworkspace-live/pull/665.
The feature contains current main and dev and preserves deployed `41595b843` ancestry.
CircleCI gate is pending; GitHub check-runs/workflow runs currently return no entries.
CodeRabbit's initial success was a draft-review skip, not review proof. Promotion and
publication must not describe those states as green verification. Secure GitHub sign-in
is requested only because the connected GitHub tools expose no workflow dispatch and
TinyFish requires confirmation for its profile with no recorded GitHub sign-in.

Pre-existing packaging warnings remain: Next's middleware convention deprecation,
its Edge process.cwd import warning, and the generated auth dependency's -0 comparison
warning. They did not fail build/package/dry-run checks; no new backend or identity
contract was introduced to work around them.
