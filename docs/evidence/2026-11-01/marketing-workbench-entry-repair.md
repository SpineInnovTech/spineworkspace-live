# Marketing, Neon session and Workbench entry — consolidated source evidence

Date: 2026-11-01. Base: `6bfbfff996dd31cd9206b74e2d12668fc4ee40f5` (`main`, after PR 727). Status: locally verified source candidate; exact candidate CI, publication and live authenticated acceptance remain pending.

## User journey repaired

1. Product and solution entry retains the selected domain through signup/login, including legacy `/auth` shortcuts and known public aliases. Existing signed-in users following a solution-host `/workspace` link receive the registered destination immediately. Generic returns preserve filters and anchors; an explicit valid projection or nested work route takes precedence. Founder/FounderOps use company overview, and Personal uses notes, rather than assuming every projection implements a dashboard.
2. Marketing and the compatibility entry page describe all supported domain doors without the outdated Account Success/Technical Account Success restriction or unrestricted host-reuse claims. Permissions, supported connections, approval and verification limits remain visible.
3. Neon identity without a tenant claim resolves active durable membership before Canvas entry. The Canvas read path does not create membership. Missing, revoked, ambiguous, mismatched or unavailable membership and absent workspace remain denied. The role comes from the selected active membership; a legacy row ID cannot match a principal when that row explicitly belongs to someone else.
4. Multiple memberships produce verified active organization choices. Session completion requires an authorized selection. A purpose-separated, signed, httpOnly preference is bound to the verified principal and exact credential; it carries a candidate tenant, never authority. REST, generic Canvas RPC, direct Canvas and affected BFF paths revalidate membership. An unauthorized explicit selection is denied; a revoked inferred preference is discarded and re-resolved. Sign-out clears the preference; account switching and renewal cannot inherit another principal's tenant. Full-document navigation clears prior client/RSC state after a session change.
5. Production MCP-pool reads no longer invent fixture tenant/org IDs or accept unsigned browser organization hints. Multiple signed identity tenant claims no longer silently choose the first tenant. Session exchange rejects malformed shapes, invalid selection headers and cross-origin session-setting requests.

The fixed domain projection remains a presentation request. Shared organizational context, personal continuity and AI continuity remain separate. No projection hint, selection cookie, discovery result or MCP route grants permission. Consequential execution still requires its existing capability, approval, execution and verification path.

## Local proof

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

## Checks still required

- Full repository typecheck/build and the exact new CircleCI candidate gate have not run locally. The base commit's green gate is not approval of this candidate.
- The full Gateway-index `auth-me-membership` integration suite could not collect in the partial local checkout. After applying the repository's Workers runtime alias, the next missing dependency was the Gateway resilience module. This is an isolated-harness setup limit; no result is claimed for that suite.
- The full Spine Canvas RPC integration and Canvas scope suites require the real repository dependency graph. They remain mandatory CI checks, along with the new membership, request-authority, tenant-selection, Web transport and Neon-token suites. CI scripts now check required Gateway/Web suite files exist so an unmatched Vitest filter cannot silently skip the boundary.
- HTTP routing/source tests do not prove fresh-user provisioning, successful live workbench loading, returning-user continuity, host reuse, approved execution or independent outcome verification. Those require the post-publication user journey.

The earlier [marketing-only source slice](../2026-10-31/marketing-entry-regressions.md) records its narrower initial tests; this consolidated record includes the subsequent existing-session and Founder/Personal corrections.

## Source and live baseline

The observed GitHub branch collection contained 11 branches, with `main` at the base SHA and no `dev` or `staging` branch. The candidate preserves that main lineage; no missing branch was fabricated and the older open PR 705/branch was untouched. The base [CircleCI gate](https://app.circleci.com/workflow/b50b5274-e67d-45e2-85e1-27a5508b138b/job/41c1172a-04e6-4d47-95f2-bf1aad949661) was green.

Parent-agent read-only production observations at this handoff:

- Production still rendered old phone authentication and old solution pages. No deployment occurred during this repair batch.
- Cloudflare's wildcard Worker route list was empty. Desired source routes are disjoint: Marketing owns 18 public hosts, Web owns 6 app hosts. This does not imply the current live custom-domain ownership has already been transferred.
- Neon Auth main (`br-shiny-cake-aw351ziq`) had email signup and OTP enabled with app, apex, www and auth trusted origins. No Neon/provider configuration was changed by this batch.
- Canonical Postgres Hyperdrive `41b0649f6f274b589bccc9d2e6690637` targeted `ep-polished-meadow`, branch `br-empty-dream-aw2o2h90`, database `neondb`; Auth remained on main. Information-schema-only checks found the `platform.tenants` column/default shape compatible with the registration INSERT, and the required D1 tenant/membership/workspace columns plus unique `(tenant_id, principal_id)` constraint. No business records were read or written by that schema preflight. It establishes shape/target, not live provisioning.

## Publication and rollback boundary

This source batch adds no schema migration, dependency change or new secret. The signed preference reuses the configured onboarding signing secret with a separate purpose. Publish the coordinated Web/Gateway/Marketing candidate only through the existing protected CircleCI release sequence, with exact commit, plan, RUNNING/FAILED/SUCCESS markers, Worker versions, route-owner checks, release receipt and rollback capture. The CircleCI sign-in handoff was still incomplete at this source handoff; no direct publishing fallback was used.

After publication, verify generic and domain entry, email signup/OTP, single- and multiple-membership selection, authorized workbench load, logout/account switching and returning-user continuation. Then verify a supported live-connected context → Twin proposal → human approval → execution → independent outcome read-back journey. Rollback is the coordinated prior source/Worker release through the same guarded route; no data rollback is required by these changes.

Product path: SPINE-AUTH → SPINE-UI → SPINE-CAP → SPINE-VERIFY → SPINE-OPS.
