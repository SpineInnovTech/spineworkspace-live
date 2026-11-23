# Implementation Status Matrix — 2026-11-15

**Class:** Alignment (measurement). Never canon. Void after the tree moves; re-stamp on regeneration.
**Describes commit:** `106d59ad83ae0f0ab76067d39735e8ef80e134bd` (`dev`, 2026-11-15)
**Method:** static inspection of source files, route files, tests present in the tree, and accepted ADRs.
**No build, test, deployment or runtime probe was run for this matrix.** "Verified" therefore means the
claim is proven by code + test presence or by a route/registration file — never that a user journey works.
Runtime proof belongs in `docs/TRACEABILITY.md` with evidence under `docs/evidence/`.

Vocabulary: Verified / Partial / Disconnected / Missing / Deprecated / Not Assessed (`43-` §2).

## 1. Platform services

| Capability                                                   | Status                                 | Evidence / reason                                                                                                           | Gap            |
| ------------------------------------------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------- |
| Gateway as sole tier coupling                                | Verified (contract)                    | ADR-2026-11-04-01 contract table verified against `services/gateway/src/lib/jwt.ts`, `cors-policy.ts` on `main@2026-11-04`  | —              |
| One Auth = Neon Auth product login                           | Verified (decision + code paths named) | ADR-2026-11-03-01 (Accepted 2026-11-04)                                                                                     | —              |
| Clerk login path                                             | Deprecated                             | ADR-2026-11-03-01 ("Clerk path retires")                                                                                    | —              |
| One Access profiles and claims                               | Not Assessed                           | `docs/canon/ACCESS_AND_PROFILES.md` read; enforcement not inspected                                                         | —              |
| Integration Manager / Connection Fabric                      | Partial                                | ADR-2026-11-13-03, ADR-2026-11-15-01 ("Source wired; not yet published"); ADR-2026-11-12-01/-02 only on PR #802             | G-44           |
| Nango managed catalog                                        | Deprecated (frozen)                    | ADR-2026-11-15-01                                                                                                           | —              |
| Spine Fabric hub, outbox, invalidation                       | Not Assessed                           | Paths named in ADR-2026-11-13-01                                                                                            | —              |
| Projection Engine composition (domain + role + cross-domain) | Partial                                | `projection-composition.ts` + tests; resolver does not call it                                                              | G-45           |
| Projection coverage legitimacy                               | Verified (contract)                    | `PROJECTION-COVERAGE-CANON.md`; `packages/context-contracts/src/projection-coverage-contract.ts`                            | —              |
| Capability Registry / Resolver                               | Not Assessed                           | `packages/capability/src/resolver.ts` named in ADR-2026-11-13-02                                                            | —              |
| MCP / Spine Network                                          | Not Assessed                           | `33-`, ADR-2026-10-10-01; PR #812 open                                                                                      | —              |
| Twin runtime                                                 | Partial                                | ADR-2026-09-19-01 (Hermes agent as initial Twin runtime); `services/twin-orchestrator`, `services/iw-agent-runtime` present | G-48, G-49     |
| Spine Agent contract                                         | Verified (contract)                    | `packages/types/src/agent-contract.ts` (ADR-2026-11-13-01)                                                                  | —              |
| Governance / Hermes                                          | Not Assessed                           | `services/govern`, `services/hermes` present                                                                                | —              |
| Organizational Memory (`org_memory` D1)                      | Not Assessed                           | ADR-2026-09-16-01                                                                                                           | G-50 (surface) |
| Configuration Fabric (bootstrap, discovery, tenant views)    | Partial                                | ADR-2026-11-05-01; `packages/config-fabric/src/load-configuration-views.ts` present                                         | —              |
| Learning Fabric                                              | Verified (contract)                    | `packages/types/src/learning-fabric.ts` (authorities, prohibited writes, adaptation layers)                                 | —              |
| Auto-Tuning state machine, store, rollout                    | Missing                                | No `TuningChange`/tuning-profile code found (`grep`)                                                                        | G-54           |
| Billing service and entitlements                             | Partial                                | `services/billing/src/*`; resolver entitlement filter                                                                       | G-53           |

## 2. Workbench and Console

| Capability                                                                                     | Status                         | Evidence / reason                                                              | Gap                               |
| ---------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------ | --------------------------------- |
| Single Human Workbench runtime (`apps/web`)                                                    | Verified (source)              | `apps/web/app/workspace/*`                                                     | D-03 (location decision), PR #818 |
| Fixed shell nav (68 items)                                                                     | Verified                       | `SHARED_SHELL_NAV`; route files for every group                                | —                                 |
| Today, Org Memory group, Work-state lens (Needs Decision, Escalated)                           | Missing                        | Not in `SHARED_SHELL_NAV` or `WorkStatus`                                      | G-50                              |
| 13 domain shells, 416 views, 65 canvases                                                       | Verified (registration)        | `domain-shell-ia.ts` + `domain-shell-ia.test.ts`                               | —                                 |
| Domain view wiring                                                                             | Partial 228 / Disconnected 188 | Generated registry                                                             | G-45                              |
| Domain view runtime data                                                                       | Not Assessed (416)             | No runtime probe                                                               | —                                 |
| Server-resolved navigation without domain-id branching                                         | Partial                        | 22 literal comparisons in 7 files (G-45 item 5, at `285ead79`)                 | G-45                              |
| Role → shell keys                                                                              | Disconnected (7 of 12)         | `roles.ts` `spineProjection`                                                   | G-46                              |
| Business-domain taxonomy                                                                       | Missing (proposed)             | `45-` §2                                                                       | G-47                              |
| Role contracts                                                                                 | Partial (3 fixtures)           | `projection-composition.test.ts`                                               | G-45                              |
| Role levels, super-roles                                                                       | Missing                        | —                                                                              | G-52                              |
| AI Workbench: 17 Twin facets                                                                   | Verified (registration)        | `CANONICAL_17_FACETS`, `MY_TWIN_FACETS_V2`                                     | —                                 |
| AI Workbench operating areas (Reasoning/OODA, Exceptions)                                      | Missing                        | `44-` §B.3                                                                     | G-49                              |
| One-Twin naming                                                                                | Deprecated naming present      | 20 "… Twin" agent labels in 27 manifests; 13 shell coordinators                | G-48                              |
| Legacy Twin tabs                                                                               | Deprecated                     | `LEGACY_TAB_TO_CANONICAL_FACET`                                                | —                                 |
| Legacy projection ids (`founder`, `cs`, `businessops`, `operations`, `product`, `engineering`) | Deprecated (aliases)           | `DOMAIN_ID_ALIASES`, `PROJECTION_TO_DOMAIN`                                    | —                                 |
| Platform Console (`apps/platform`)                                                             | Verified (source)              | ADR-2026-11-04-02 consolidation note; ADR-2026-11-13-04                        | —                                 |
| `apps/platform-console` / `console.*` host                                                     | Deprecated (documentation)     | `config/runtime-ownership.json`: `unconnected`, "historical Nov 4 declaration" | —                                 |
| Platform Agentic Home                                                                          | Partial                        | `/intelligence/twin` + test; PR #810 open                                      | G-51                              |
| Developer Studio composition, registry inspection, preview-as-role                             | Missing                        | `46-` §2                                                                       | G-51                              |
| View action approval metadata                                                                  | Missing                        | 0 `requiresApproval: true` in all projection manifests                         | G-45                              |

## 3. First-priority workflows

| Workflow                              | Status                   | Evidence                                                            |
| ------------------------------------- | ------------------------ | ------------------------------------------------------------------- |
| Account Success view wiring           | Partial (30 of 33 views) | Generated registry                                                  |
| Account Success end-to-end journey    | Not Assessed             | Requires E2E evidence (`docs/canon/E2E-FIRST-DELIVERY-DOCTRINE.md`) |
| Technical Account Success view wiring | Partial (21 of 32)       | Generated registry                                                  |
| Sales view wiring (reuse proof)       | Partial (22 of 33)       | Generated registry                                                  |
| Renewal-risk vertical                 | Not Assessed             | ADR-2026-09-28-02, `31-`                                            |

## 4. Open pull requests that affect this matrix

| PR                    | Effect if merged                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| #818                  | Removes `packages/workbenches`, marketing and portfolio from `main`; regenerate registry; D-03 |
| #817                  | Spine hub / Learning Fabric freeze work (targets a feature branch)                             |
| #810                  | AI Home chat shell for Platform Twin Home (§2 Agentic Home)                                    |
| #812                  | Spine Network MCP in marketplace catalog                                                       |
| #802 (draft, → `dev`) | ADR-2026-11-12-01/-02 (connection ownership, registry)                                         |
