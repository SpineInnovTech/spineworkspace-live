# SaaS onboarding continuation and integration boundary

2026-10-27. Local development checkout, based on `f558b5c0e`.

## Product flow

Solution page/subdomain → existing Descope sign-in/sign-up → verified organization membership → concise workspace preferences → host connection → the requested authorized workbench. Returning users with a saved profile retain direct entry. The solution supplies presentation context; it never grants organization membership or execution authority. No repeated role/domain question. Cross-department views remain allowed through existing authorization; expansion remains deferred.

The previous marketing commit supplies the solution doors. This change adds a compact host continuation, preserves the destination across it, and introduces a named organization picker for multiple verified Descope memberships. The picker obtains directory names through `me`/`myTenants`, selects through `selectTenant`, and exchanges only the new JWT. Failed selection is recoverable and never exchanges the previous JWT. Errors/loading are announced and the picker stays mounted during selection.

The connection step uses the Gateway's public ChatGPT custom-connector descriptor and native host OAuth consent. It offers copy/open/refresh controls. A persisted host report, available authorized workbench records, and organization schema readiness remain independent. Existing records do not prove new host ingestion. Missing endpoints, unavailable status and denied projections do not become successful sync. Users may enter a useful empty workbench and connect later. This slice supports the actual ChatGPT descriptor; additional host setup choices belong to the existing separate onboarding patch.

The read-only status BFF forwards the verified credential, checks the requested projection through the governed projection loader, and exposes only status/counts. It never exposes raw business records, principal IDs, workspace IDs or report IDs. The public descriptor fetch is deliberately separate from internal service-binding transport so `gateway.internal` cannot become the user's connection URL.

## Organization safeguards

Personal work-profile updates no longer rename an organization or replace its shared schema. Existing membership/role is reused. New organization IDs hash the exact principal rather than collapsing case/punctuation/long IDs. D1 batch writes the tenant reservation, minimal config, membership and workspace transactionally. An unrelated workspace ID conflict aborts the entire batch. Persisted membership role and workspace are read back. Existing tenant IDs remain valid via membership lookup; no migration or rename occurs.

The Descope Gateway branch resolves persisted membership by verified principal, not another account's email. Multiple unselected D1 memberships remain ambiguous; they cannot silently mint a new organization. Accounts whose organization memberships are absent from the identity directory still require their administrator to reconcile that mapping.

## Integration dependency — not completed

The user supplied the other chat's handoff. Both chats were read and their final commit IDs verified:

- `4473ca51c4e07d94136c6505c40ba7dc7f3d806b`: separate 59-file D1-first organization/schema and host onboarding patch, on the Mac checkout.
- `d3ed23e95c26d06b33c365730ce9c5fc5fefbfae`: 207-file backend/marketing/infrastructure handoff in another cloud workspace.

Neither object exists in this executor or the accessible Git remote; GitHub reports no commit for either SHA, and a direct fetch of the onboarding SHA fails with “not our ref.” The supplied `/workspace/spineworkspace-integration/.../completed-work-handoff.md` is on that other executor, not this filesystem. The available remote `work` ref is an older October 24 marketing commit, not the handoff. No original checkout was reset or replaced.

Do not reconstruct the separate provisioner from its summary. The new UI consumes its documented `/api/onboarding/organization-schema` `base_ready` response. That route is absent until the existing patch is transferred and reconciled. Its absence is shown as awaiting verification. Full new-organization schema generation, immutable organization ownership/version checks, and D1-first replication convergence therefore remain **blocked on integration**, not implemented by the new status screen. The current profile-completion cookie is also not proof of those stages; reconcile it with the separate patch before release.

Integration must preserve this branch's solution mappings, compact flow, principal checks, atomic rollback and shared-schema protection, while adopting the existing patch's organization setup owner and migrations. Reconcile overlapping Gateway and onboarding files, then rerun combined suites.

## Verification

- 117 web unit/integration checks: profile continuation, adversarial role/domain cases, SDK organization selection/retry, requested projection scope, host/report/data distinctions, missing schema response, and returning-user routing.
- 48 Gateway checks, including the actual Gateway entry→provision→projection→work→resume chain, transactional rollback, foreign workspace collision, membership revocation, same-email/different-principal isolation and multiple memberships.
- Web TypeScript and scoped ESLint pass.
- All 31 architecture boundary rules pass; `git diff --check` passes.
- 19 browser checks pass: all 16 configured solution-to-host continuations, desktop/mobile axe checks with zero violations and no horizontal overflow, and report/error recovery. No page errors. Browser evidence is under `/workspace/saas-onboarding-evidence`. It uses controlled response fixtures and local QA identity, not live Descope/host authorization. Final results and screenshots are recorded there.
- `check-evidence.mjs` retains the same 20 pre-existing documentation violations as HEAD (baseline compared); this change adds none.
- Initial browser accessibility check found insufficient secondary text contrast; the affected connection-screen colors were corrected. The final run supersedes that check.

## Remaining go-live order from the supplied handoff

1. Transfer and integrate both commits; verify the combined D1-first organization setup/reuse flow.
2. Wire verified execution membership, consent, delegation and revocation into S5 and existing models.dev → AI SDK admission.
3. Attach an authorized host consumer, execute one Account Success action and independently read its external result.
4. Finish event-driven Neon replication replay, goals tenant-reference protection and binding-version provenance.
5. Complete scheduled execution ownership, returning-user memory continuity, Supermemory/Twin lifecycle, retention and deletion.
6. Validate Admin/Loader/Signals release lanes, missing test resources, migration target and the handoff's 20 pre-existing documentation issues.
7. With the required release authorization, deploy and prove solution → Google/Descope → organization → host → projection → action/readback → return, starting with Account Success and then every domain.

No push, publishing, deployment, DNS change, live migration, host authorization or provider action occurred here. Migration 107 remains unapplied according to the supplied handoff; live database state was not inspected in this task. The stopped private marketing preview was not resumed. There is no end-to-end go-live claim.
