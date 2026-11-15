# Shared Platform local review and completion

## Working boundary

The user requested a full review and deep cleanup before spending further on CircleCI or GitHub Actions. Work stays local: no push, new remote workflow, merge, publication, paid inference or provider mutation. HubSpot business flows remain fixtures, and provider credentials stay in Nango. Existing Workbench frontends are consumers; this work concerns the shared Platform.

Baseline source: `0a862631ebaa38345980cefdc6f01a0ac0b2907a` on `dev`, PR #799. The preceding CircleCI run completed successfully at 10:06 UTC during an attempted cancellation; no remote job remains active. GitHub jobs are blocked by an account billing restriction. Neither CI result establishes platform completeness or authenticated live acceptance.

## Coverage and completion evidence

Review each customer and operator destination, its direct API access, source owner and lifecycle. Track these separately: source exists; authoritative read/command is wired; useful UI renders; local browser workflow passes; remote deployment observed; authenticated live workflow verified. A sidebar label, static registry, placeholder or passing build does not satisfy a workflow.

Required behavior includes valid/expired/denied sessions, tenant/workspace boundaries, loading/empty/error/stale states, current grants, duplicate submissions, interrupted operations, durable readback after reload, safe retry and revocation. Use the supplied November plans/audits as requirements and hypotheses, then verify against current source. Preserve their G01–G34 and independent-frontend obligations in the final crosswalk.

The initial navigation inventory has 59 destinations. Twenty-three render `ModuleUnbound`; the remaining 36 have other bodies and still require lifecycle review. Inventory: local session `outputs/platform-route-audit-baseline.json`.

## Work allocation

| Area | Custody | Review and repair scope |
| --- | --- | --- |
| Shell, navigation, shared authority, administration, intelligence, integration of findings | Root | Main-panel coverage, direct-route gates, truthful states, organization/workspace context, shared contracts and safe local verification |
| Authentication, onboarding, integrations | Integration reviewer | False provisioning success, reconnect/revoke/readback, current verified ownership and personal grants |
| Configuration, activation, context | Configuration reviewer | Supported drafts versus actual apply, current prerequisites, personal/shared scope, hydration evidence, continuation and context projections |
| MCP, governance, pipelines, developer handoff | API reviewer | Real lifecycle controls, approval decisions, durable API-key authority, developer contracts, external frontend boundaries |

Shared session, navigation, Gateway registration, dependency locks and migrations remain under root custody. Reviewers may edit only explicitly assigned feature files. No automated external publication occurs.

## Confirmed findings under active investigation

| Finding | Current evidence | Required correction |
| --- | --- | --- |
| False onboarding completion | Legacy Platform onboarding ignores a failed result and renders provisioned; helper invents infrastructure identifiers | Use supported owner flow or retire the duplicate route; success requires actual owner readback |
| API-key escalation and ephemeral authority | Platform API-key route accepts a read-scoped key as integrator; key state is an in-process map | Preserve scope and human/admin boundary; delegate to a durable owner or make unsupported operations fail closed |
| Incomplete primary modules | 23 navigation destinations render only an unbound panel | Trace existing owner contracts, wire useful authorized operations where available, and record actual backend gaps |
| Activation eligibility mismatch | User-owned connections excluded while normal marketplace creation is personal; hydration names only HubSpot | Define authorized eligibility explicitly; do not silently share personal credentials or accept unsupported hydration |
| Configuration form overstates apply support | Draft form offers multiple sections while apply supports workspace.name | Match the executable form to supported lifecycle; retain declarative inspection separately |
| Context source/mapping gap | Board adapter hardcodes unavailable for sources and mappings | Trace existing scoped source/mapping authorities and provide real reads or explicit unmet dependency |

## Order of work

1. Close false-success and privilege-boundary defects with reproducing local tests.
2. Complete the route-to-owner inventory, including old direct URLs and retained adapters.
3. Wire existing owner-backed workflows and repair lifecycle, error and readback gaps.
4. Resolve remaining backend contracts without introducing duplicate registries or writers.
5. Run affected tests, typechecks, builds and browser journeys locally; record unrelated baseline failures separately.
6. Review the combined diff, secrets/authority boundaries and outstanding live requirements before any future remote CI decision.

## Publication status

All new cleanup remains local. The last observed production release was 42775674565; this local pass did not reverify deployed versions. The existing blank-panel, credential-forwarding and native-throttle repair in PR #799 has not been published. Reassess the complete candidate after local review; do not promote an earlier partially reviewed head.


## Local repair checkpoint

The route review and G01–G34 crosswalk are recorded in
[the repair report](../evidence/2026-11-10/platform-deep-clean-review.md).
All changes remain uncommitted and unpublished. This checkpoint is not full
Platform acceptance: 22 navigation destinations still have placeholder panels.

| Check | Result | Limit |
| --- | --- | --- |
| Whole-workspace TypeScript | 116/116 tasks passed | Does not prove runtime behavior |
| Gateway full suite | 1,309 passed; 5 skipped; 11 todo | Fixture source, including real owner/SQLite boundaries |
| Platform full suite | 358 Vitest + 42 Node checks passed; 9 skipped | Hosted configuration DB tests remain unexecuted |
| Tenants full suite | 201 passed | Local SQLite, no hosted D1 mutation |
| Knowledge full suite | 135 passed | Provider/model operations isolated; Gateway contract test is in Gateway |
| Connector / Govern / SDK | 82 / 53 / 70 passed | Fixture provider operations; SDK build passed |
| Context contracts / model gateway | 111 / 169 passed | Bounded contract and model-request behavior |
| Legacy One Access entry | 32 passed; types, lint and production build passed | Mock entry retired; other legacy APIs remain open |
| Integration-management fixtures | 17 passed | Existing webhook fixture behavior preserved |
| Public contract drift | 58 operations passed | Metadata agreement, not live operation availability |
| Whole-workspace lint | Blocked: Web has 216 errors and 1,618 warnings; 18 other tasks pass | No rules disabled or broad frontend cleanup hidden in this repair |

Browser/build evidence and final review are in the repair report. Dependency
reachability and the unadopted auth compatibility candidate are in
[dependency readiness](../evidence/2026-11-10/dependency-readiness.md).

Next work remains backend ownership and lifecycle completion, not a merge or
live frontend cutover: durable configuration; safe first-time connection
coordination and activation; MCP discovery/runtime admission; durable exact-plan
decisions and execution lists; session renewal and independent frontend handoff;
remaining legacy authority paths; source evidence and continuity; then the
remaining Console modules. Each needs its own failure, revocation, readback and
same-Work acceptance evidence.
