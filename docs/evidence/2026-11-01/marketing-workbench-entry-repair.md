# Marketing, Neon session and Workbench entry — consolidated source evidence

Date: 2026-11-01. Base: `6bfbfff996dd31cd9206b74e2d12668fc4ee40f5` (`main`, after PR 727). Status: PR 728 initial candidate failed CircleCI; the consolidated follow-up has local verification, while its exact-head gate, publication and live authenticated acceptance remain pending. Job logs were unavailable during the local diagnosis; the failures reproduced below do not establish which check failed first in CircleCI.

## User journey repaired

1. Product and solution entry retains the selected domain through signup/login, including legacy `/auth` shortcuts and known public aliases. Existing signed-in users following a solution-host `/workspace` link receive the registered destination immediately. Generic returns preserve filters and anchors; an explicit valid projection or nested work route takes precedence. Founder/FounderOps use company overview, and Personal uses notes, rather than assuming every projection implements a dashboard.
2. Marketing and the compatibility entry page describe all supported domain doors without the outdated Account Success/Technical Account Success restriction or unrestricted host-reuse claims. Permissions, supported connections, approval and verification limits remain visible.
3. Neon identity without a tenant claim resolves active durable membership before Canvas entry. The Canvas read path does not create membership. Missing, revoked, ambiguous, mismatched or unavailable membership and absent workspace remain denied. The human role comes from the selected active membership, and durable identity binding is checked consistently; an authenticated host retains its host classification.
4. Multiple memberships produce verified active organization choices. Session completion requires an authorized selection. A purpose-separated, signed, httpOnly preference is bound to the verified principal and exact credential; it carries a candidate tenant, never authority. REST, generic Canvas RPC, direct Canvas and affected BFF paths revalidate membership. An unauthorized explicit selection is denied; a revoked inferred preference is discarded and re-resolved. Sign-out clears the preference; account switching and renewal cannot inherit another principal's tenant. Full-document navigation clears prior client/RSC state after a session change.
5. Production MCP-pool reads no longer invent fixture tenant/org IDs or accept unsigned browser organization hints. Multiple signed identity tenant claims no longer silently choose the first tenant. Session exchange rejects malformed shapes, invalid selection headers and cross-origin session-setting requests.

The fixed domain projection remains a presentation request. Shared organizational context, personal continuity and AI continuity remain separate. No projection hint, selection cookie, discovery result or MCP route grants permission. Consequential execution still requires its existing capability, approval, execution and verification path.

## Initial local proof

All commands below ran against the combined source tree in one isolated stage. They use actual repository source at the changed boundaries and explicit test seams for SDK/provider calls; they are not live-user or business-outcome evidence. The runner was Vitest 3.2.4 with actual Next 16.4.1 request/response classes and Node SQLite. Existing repository Workers test stubs were reused where appropriate. Harness files and dependency links are excluded from the change manifest.

| Group | Result | Scope |
| --- | ---: | --- |
| Marketing and entry catalog | 253 passed, 11 suites | All 16 doors, aliases, safe returns, explicit intent precedence, Founder/Personal destinations, canonical copy, environment isolation, disjoint source host sets |
| Combined authentication and transport | 198 passed, 13 suites | Final Web entry helper, new/returning users, signed tenant preference, session exchange, UI choices, full-document continuation, REST/RPC propagation, production MCP BFF, actual SQLite membership SQL, signed Neon claim normalization, direct projection loader |
| Canvas authority | 31 passed, 2 suites | Actual Canvas membership/role/workspace boundary and strict principal matching, including absent tenant claims, forged/revoked/malformed selections and legacy-row collisions |
| Hard-gate contracts | 22 passed | Web/runtime command failures propagate; missing suites fail before Vitest; required new suites are passed explicitly; CircleCI hard-gate shell failures are not swallowed |

The 15 request-authority tests appear in both the authentication and Canvas groups; group totals must not be added as unique tests. The direct projection loader suite is included in the 198 and passed all 51 cases, including the new selected-tenant Canvas propagation regression.

Regression discrimination was established on the source baselines: the original marketing alias/redirect cases failed; the original Web helper failed the returning-user domain cases; the original Canvas boundary rejected identity-only Neon entry; the loose legacy-ID predicate incorrectly accepted an explicit-principal collision. The updated tests reject these failures. Independent entry and selection-security reviews found no remaining actionable issue in their reviewed scope after the canonical destination and signed-selection fixes.

All 55 changed TypeScript/TSX, shell and gate-test source files were syntax checked where applicable; the exact final patch passed whitespace checking. Every existing file's comparison baseline was validated against the Git blob SHA at the base commit. The tenant slice's final 37-file content manifest was independently checked; baseline dependencies, scratch files, debug backups and local test substitutes are excluded.

## PR 728 follow-up proof

The initial PR 728 revision failed CircleCI. Without job diagnostics, the local reproductions identify repairable failures and review findings; they do not establish the first failing CircleCI step. The follow-up stays in the same PR and requires a fresh exact-head gate before publication.

- The complete declared Marketing command, `vitest run middleware.test.ts lib/*.test.ts`, passed **463/463 tests across all 20 suites**. The earlier 11-suite run had missed an unchanged adversarial assertion that expected a recognized Sales selection to be discarded. That case now requires the registered Sales destination. No case was dropped. All referenced original image fixtures were restored and their Git blob hashes verified; the run used actual Next 16.4.1 and one shared React/React DOM 19.3.1 instance with Vitest 3.2.4. Local aliases resolved actual repository packages.
- The integrated follow-up authentication, session, transport, onboarding, Canvas membership and shared SQL run passed **126/126 across 13 suites**. Actual SQLite exercised the final shared membership predicate through the package export. Ambiguous identity context cannot accidentally start provisioning. Selected organization profile setup revalidates active membership and retains token tenant boundaries. A new three-case integration runs the actual post-login helper, signed preference, transport, onboarding BFF, auth handler and SQL together, including successful profile read-back and denial without writes. Provider verification and Worker request context remain explicit fixtures.
- Session input validation retains its length and control-character restrictions without a control-character regular expression. The session suite passed **28/28**, including additional malformed-input boundaries; these cases are included in the 126 total. A local equivalence check covered every UTF-16 code unit plus length and shape boundaries.
- Hard-gate contract tests passed **24/24**. Selected-organization onboarding and shared membership SQL now appear explicitly in the Web/runtime hard gates, with missing-file checks and failure-propagation regressions. The expanded authenticated-host regression remains in the existing mandatory Gateway suite. Verified host identity remains separate from human membership roles, and legacy identity compatibility does not broaden membership authority.
- The auxiliary review configuration now omits its unsupported version field. Independent whole-document validation against CodeRabbit's official schema returned no errors and preserved every other setting. This is separate from the CircleCI failure diagnosis.
- Policy/evidence unit tests passed **18/18**, the exact governed URL checker passed, and all 295 changelog evidence references resolved against the candidate/base tree. The three changed documentation files passed the existing secret patterns. This was a bounded documentation delta check, not a rescan of all historical evidence. Private provider and workflow identifiers were removed from this record in accordance with the evidence redaction rules.

These follow-up groups overlap earlier tests and each other; their counts are not additive. The follow-up source introduces no application dependency change or schema migration. The full Gateway-index auth, Canvas and authenticated-host suites remain required in repository CI and are not claimed as locally passed. The strict TypeScript results obtained during diagnosis covered two independent modules only, not the project or all changed files.

## Checks still required

- Full repository typecheck/build have not run locally. The first PR 728 CircleCI candidate failed; the exact revised candidate gate is required. Neither the base green gate nor local follow-up results approve publication.
- The full Gateway-index `auth-me-membership` integration suite could not collect in the partial local checkout. After applying the repository's Workers runtime alias, the next missing dependency was the Gateway resilience module. This is an isolated-harness setup limit; no result is claimed for that suite.
- The full Spine Canvas RPC integration and Canvas scope suites require the real repository dependency graph. They remain mandatory CI checks, along with the new membership, request-authority, tenant-selection, Web transport and Neon-token suites. CI scripts now check required Gateway/Web suite files exist so an unmatched Vitest filter cannot silently skip the boundary.
- HTTP routing/source tests do not prove fresh-user provisioning, successful live workbench loading, returning-user continuity, host reuse, approved execution or independent outcome verification. Those require the post-publication user journey.

The earlier [marketing-only source slice](../2026-10-31/marketing-entry-regressions.md) records its narrower initial tests; this consolidated record includes the subsequent existing-session and Founder/Personal corrections.

## Source and live baseline

The observed GitHub branch collection contained 11 branches, with `main` at the base SHA and no `dev` or `staging` branch. The candidate preserves that main lineage; no missing branch was fabricated and the older open PR 705/branch was untouched. The base CircleCI gate was green; that result does not cover this candidate.

Parent-agent read-only production observations at this handoff:

- Production still rendered old phone authentication and old solution pages. No deployment occurred during this repair batch.
- Cloudflare's wildcard Worker route list was empty. Desired source routes are disjoint: Marketing owns 18 public hosts, Web owns 6 app hosts. This does not imply the current live custom-domain ownership has already been transferred.
- Managed Neon Auth had email signup and OTP enabled with the intended app and public entry origins trusted. No Neon/provider configuration was changed by this batch.
- Canonical business storage and managed authentication used distinct database branches. Information-schema-only checks found the tenant registration columns/defaults and operational membership/workspace shape compatible with the source, including the required membership uniqueness constraint. No business records were read or written by that schema preflight. It establishes shape/target, not live provisioning.

## Publication and rollback boundary

This source batch adds no schema migration, dependency change or new secret. The signed preference reuses the configured onboarding signing secret with a separate purpose. Publish the coordinated Web/Gateway/Marketing candidate only through the existing protected CircleCI release sequence, with exact commit, plan, RUNNING/FAILED/SUCCESS markers, Worker versions, route-owner checks, release receipt and rollback capture. The CircleCI sign-in handoff was still incomplete at this source handoff; no direct publishing fallback was used. Read-only release inspection found no competing Workers Builds publisher for the five target Workers.

After publication, verify generic and domain entry, email signup/OTP, single- and multiple-membership selection, authorized workbench load, logout/account switching and returning-user continuation. Then verify a supported live-connected context → Twin proposal → human approval → execution → independent outcome read-back journey. Rollback is the coordinated prior source/Worker release through the same guarded route; no data rollback is required by these changes.

Product path: SPINE-AUTH → SPINE-UI → SPINE-CAP → SPINE-VERIFY → SPINE-OPS.
