# Architecture alignment and E2E-01 gap assessment

Assessed 2026-10-09 against the supplied reconciled-v4 architecture inventory,
the existing canon, current remote branches, selected implementation paths and
focused tests. This is an engineering assessment, not runtime certification.
It does not establish exhaustive inspection of every service or external account.

## Assessment

The repository has substantial implementation of the intended architecture.
The immediate work is integration, recovery and live verification, with several
specific source gaps. A percentage of architectural completeness would obscure
the distinction between implemented contracts and a working deployed journey.
Production is NO-GO until the fresh-user journey and recovery gates are exercised.

The architecture's authorities remain the same: verified identity and membership;
configuration under governance; Work-rooted projections; capability resolution;
Govern → Hermes; source receipts, verification and reconciliation; and distinct
organizational, personal and AI continuity scopes. Customer Zero must use the same
tenant-generic path as other organizations.

## Reconciliation of the supplied inventory

| Item | Current evidence | Disposition |
| --- | --- | --- |
| Main head | Remote `a9a2c3ab7`, rather than `891254f75` | Refresh inventory |
| Dev head | Remote `d06e7ae95`, rather than `01d2ee7d5` | Refresh inventory |
| Main/dev divergence | 6 commits unique to main; 68 unique to dev | Reconcile release train before promotion |
| MP-08 stack | Its old head is an ancestor of dev and the E2E branch | Already merged; do not reopen |
| ADR-03/04 | Both present on dev, absent on main | Canon landing remains a promotion concern |
| Ranking-origin defect | Exact trusted generators; unknown/missing origin becomes `uncertain` | Source fixed by SEC-01; 19 ranking tests passed |
| Invalidation gaps | Current closure ledger records bounded SQL, relationship fan-out and generation protection | Source closed via #392/#395; live behavior unverified |
| Specialized Twin direct execution | Orchestrator produces a playbook; governed act uses Govern/Hermes | Source closed via #393/#394; 3 focused authority/dispatch tests passed |
| Public MCP surface | 29-tool contract test passes; manifest still contains 19 tools | Publication parity remains open |
| Inventory counts | Tracked tree: 14 app directories, 60 package directories, 44 service directories, 42 service Wrangler TOML manifests | Earlier 55/45/45 counts are stale; counts are not deployed inventory |

## Architecture boundary assessment

| Boundary | Alignment in source | Missing proof or implementation |
| --- | --- | --- |
| Identity → tenant → workspace | Membership-based frontend identity; generic gateway provisioning; forged trust-header stripping; workspace fallback removed on E2E branch | Fresh signup and multi-organization browser proof; selected-workspace authority negatives |
| Config before platform boot | YAML fabric/compiler exists; runtime references present in gateway and context-fetch | Fleet-wide consumer coverage, compiled equivalence, authority switching and rollback; old zero-consumer claim is stale |
| Background discovery/activation | Onboarding discovery/connect/configure steps are skippable; discovery exposes activation evidence conservatively | Prove useful work without connections and a consented connection without invented grants |
| Flow D before ingestion | Binding and capability configuration contracts exist | Live route arming before A/B/C payload acceptance, missing-binding rejection |
| Flow A operational truth | Pipeline and canonical writer paths exist | Fresh tenant registration, outage recovery, exactly-once logical outcomes and provenance readback |
| Flow B evidence | Context/evidence contracts and Work-rooted assembly exist | Real ingestion, evidence-window isolation and authorized projection merge |
| Flow C cognitive candidates | Propose-only quarantine and approval boundaries are source-tested | Candidate → version → governance → approved memory lifecycle on live data |
| Capability → Govern → Hermes | Canonical resolution and governed dispatch implemented | Real consent/grants, denied route behavior, approval-bound execution and provider receipts |
| Execution outcome loop | Workbench execution/reconciliation paths exist | Actual provider operation → readback → governed commit → projection refresh; outage/duplicate handling |
| Provider/model transport | Capability/governance contracts exist; specialized Twin execution is quarantined | Hermes still checks for CONNECTOR before selecting the execution route; review host/managed/native routing. Twin prompts still mandate Coda MCP transport; trace inherited model routing before closing the OmniRoute finding |
| Memory and continuity | Separate scope contracts, entry continuity, trace schema migration and continuity route exist | Cross-host handoff, returning browser session, scope negatives and durable history on live deployment |
| Human/AI Workbenches | Next.js frontend and TEST OpenNext Worker configuration exist | Production web configuration/hosting and complete tenant-generic user journey |
| Delivery and observability | Service-scoped native build helper; inactive prod upload policy; secured telemetry stopgap | Dashboard pipeline wiring, actual versions/bindings, stored traces, alerts/retention, rollback drill and release evidence |

Physical storage must follow its owning contracts. Neon, D1 and edge projections
are placements within the logical Spine authority; a database brand is not a
separate business authority. The manual registration helper's wording should be
reconciled with that canon when its recovery path is corrected.

## Journey scorecard

These twelve rows are a provisional mapping of the agreed E2E journey. The original
saved acceptance table still needs reconciliation before release certification.

| Stage | Current status | Required closure |
| --- | --- | --- |
| Landing/signup | TEST page 200; identity interaction unproven; production login 402 | Accessible production surface; fresh inbox signup and verified session |
| Onboarding | Generic backend entry/provisioning and tests present | Browser creates an independent organization, workspace and role; no seeded cookies |
| Host discovery/consent | Source paths and TEST secret bindings present | Deployed bindings; real authorized host grant; discovery handles absent/denied routes |
| Workspace/My Work | Scope fix committed on feature branch; TEST frontend project mismatch corrected locally | Correct role/navigation, real workspace selection, honest empty state and useful Work |
| Business context | Tenant registration/manual canonical write added on feature branch | Durable pending-write recovery; canonical and edge records agree after failure/retry |
| Twin proposal | Work context and capability resolver present | Legacy action rules take precedence over evidence action; review grounding and missing-context authority semantics |
| Governance/approval | Governed path source-tested | Approval belongs to the same tenant, actor, action and parameters; stale/replayed approval rejected |
| Execution | Source execution adapters exist | One actual permitted provider operation; denial and authentication failure terminate correctly |
| Verification/reconciliation | Source loop present | Provider receipt and readback produce one authorized canonical result and refreshed projection |
| Returning user | Entry/continuity source and backend tests present | Logout/login restores the same authorized Work and history in a real browser |
| Isolation | Header/workspace integration checks pass locally | Second tenant and non-owner negatives across records, caches, memory and execution |
| Traces | Trace migration and route fix on feature branch | Applied TEST schema; persisted linked trace/correlation evidence for every stage |

## Ordered remediation backlog

Sizing is relative engineering scope, not a calendar commitment: S is one contained
configuration/contract change; M spans a workflow and its owning storage/services;
L requires several services or external live certification. Access waits are separate.

| Order / ID | Deliverable and owning files | Size | Closure evidence |
| --- | --- | --- | --- |
| 1 / ACCESS | Apply secure Infisical requirements; verify the actual vault and Cloudflare/Neon account through `scripts/validate/check-infisical-access.mjs` and provider tools | S + external access | Read-only authorized metadata; no credential values in artifacts |
| 2 / IDENTITY | Align `apps/web/wrangler.jsonc` TEST vars with `config/environments/test.yaml`, gateway and browser build | S | Configuration parity; fresh identity exchange on deployed TEST |
| 3 / RELEASE | Reconcile main/dev divergence; review `scripts/cloudflare-workers-build.sh` settings, nine gateway binding warnings and pending trace migration | M + external deployment | Native TEST build/version/bindings; correct database branch; recorded rollback |
| 4 / PERSISTENCE | Repair manual Work recovery in `services/gateway/src/canonical-registration.ts`, its gateway ingress and owning durable pipeline path | M | Failure after edge write survives restart; retry deduplicates; canonical readback agrees |
| 5 / PROPOSAL | Review legacy `deriveAction` precedence and context capability filtering in `services/gateway/src/twin-proposal.ts` | M | Evidence explains proposal; missing/denied context is disclosed; resolver/governance remains authoritative |
| 5a / ROUTING | Review `services/hermes/src/index.ts`, Intelligence agent model dispatch and specialized Twin transport prompts | M | Route-specific dependencies; authorization failure terminal; configured model router; optional transport without a compulsory MCP hop |
| 6 / WEB | Define production web environment/build from canon; restore or replace the currently paused application surface through the approved Cloudflare route | M/L + hosting access | Correct signup/workspace domains, identity and service bindings; browser entry succeeds |
| 7 / JOURNEY | Exercise the twelve journey stages through browser + backend on a fresh authorized tenant and host | L | Stage scorecard, traces, operation receipt/readback, returning session and second-tenant negatives |
| 8 / PARITY | Reconcile 19-tool manifest with the 29 ratified definitions and publish via the existing release policy | M + publication | Manifest/list-tools/scope parity and actual deployed/package version |
| 9 / FLEET | Complete EffectiveConfig rollout and cross-host continuity within existing authorities | L | Equivalence, switch/rollback, handoff negatives and no duplicate memory authority |
| 10 / CERTIFY | Resolve the 34 baseline gateway type errors; inspect skipped suites; close observability/retention gaps; prove rollback; promote staging/main/prod | L | Required checks green, E2E-01 evidence accepted, production smoke/rollback verified |

The proposal-context review is not a proven execution bypass: downstream canonical
resolution exists. Confirm the intended proposal semantics before altering authority.
The inherited agent/model dispatch was not traced completely in this assessment;
the old OmniRoute bypass claim remains a verification item rather than a certified
current defect. Hermes' unconditional dependency check is visible in source, but
whether a specific alternative route is wrongly blocked needs a route-level test.
Likewise, a grep match for Customer Zero is not evidence of a runtime fallback; the
examined session resolver uses verified membership and leaves a new user's tenant unset.

## Evidence and limits

Fresh focused checks: ranking 19 passed; MCP scope/29-tool contract 6 passed;
specialized Twin authority/governed dispatch 3 passed. Earlier native builds in this
session: gateway 597 passed / 5 skipped, context-fetch 100 passed, pipeline 247 passed
/ 139 skipped; all three dry-runs succeeded. Gateway typecheck still has 34 baseline
errors. Skipped tests are not release evidence.

Fresh anonymous probes: production login 402, TEST signup 200, TEST gateway health
200. Earlier real-browser signup was blocked on identity asset loading. No fresh
authorized signup, provider action, schema migration, deployed version inventory or
production certification was possible with current access.

Status of the two preceding work items: `43c0cacc7` and `8c8a4da09` are committed and
pushed to the feature branch. They are not merged, deployed, exercised or certified.
The identity configuration correction accompanying this assessment is local source
only until reviewed, committed and deployed.
