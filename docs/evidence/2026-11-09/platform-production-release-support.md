# Platform Console production release support

Status: **Proven locally**. Production publication and authenticated browser acceptance remain **In progress**.

Trace: SPINE-AUTH → SPINE-ECO → SPINE-UI → SPINE-OPS → SPINE-SEC.

## Reviewed scope

The Console becomes a separate OpenNext Cloudflare Worker. Its only custom domain is `platform.spineworkspace.com`; Web retains sign-in and its other application hosts. Web and Marketing retain their paired publication rule. An exact route snapshot permits only the Platform host transfer in a Platform batch. The operator independently compared all 24 current frontend domains: one intended Web-to-Platform transfer, 23 unchanged hosts.

The source runtime-ownership map declares the new owner. This is a deployment target, not evidence that ownership has already changed. The Console delegates identity and membership to the existing production Gateway. Web and Console use the same existing sign-in signing secret and the parent cookie domain. Configuration persistence is explicitly disabled on Workers because the current Node PostgreSQL pool is not request-safe there. No test identity, database URL, broker reference or customer data is copied into production configuration.

Generic provider authorization is per user, workspace, intent version and environment. The reviewed batch is Loader, Connector, Gateway, Web, Marketing and Platform, in dependency order. Marketplace Installation, Tenants and webhook ingress remain pinned. Personal HubSpot data operations remain disabled; this release does not establish company intake, canonical hydration, governed execution or Work resumption.

## Publication and rollback boundaries

1. Promote the reviewed candidate through the existing branch/CI policy. The new `bootstrap-platform-production.yml` workflow is a manual, protected-production, exact-main-SHA prerequisite. It accepts only an authenticated 404 for the absent Worker, creates an inert 503 Worker with no routes and no preview endpoints, stages the existing shared sign-in secret, and independently records its real version and unchanged Web host. An existing Worker, permission failure, network failure, wrong SHA or exposure drift fails closed. The bootstrap is not an application publication.
2. The normal protected release validates the real bootstrap predecessor before uploading the Console candidate. Its activation gate checks production Gateway/sign-in/cookie bindings, persistence disablement and secret presence. Public Console smoke runs after the exact domain transfer. A failed release restores the recorded Worker versions and original domain ownership. A later Platform-only rollback can safely narrow the full batch receipt to that one host.
3. Protected production environment secrets provide `NANGO_PROD_API_KEY`, `GATEWAY_CONNECTOR_AUTH_SECRET` and `IW_ONBOARDING_SECRET`; the operator confirmed their names and vault-backed setup without exposing values. The unprotected validation job receives no new broker credentials. Connector publication stages its broker/assertion secrets together with candidate code using a private temporary file, verifies the exact candidate version, then activates it. It never calls secret put/bulk on the old active Connector. Temporary files are removed and excluded from artifacts.
4. Legacy Connector tenant-shared session/disconnect handlers reject production requests before broker or database access, including public aliases. Connector rollback deploys the exact predecessor version and compares the recorded secret-name/type inventory with active settings. It never uses Wrangler's force-copy fallback; an unsuccessful restoration reports partial-live failure. Manual Connector rollback requires the original secret inventory receipt.
5. Production connection schema preflight inventories the actual database. Migration 036 adds only an absent `authorization_status` column with default `pending`, preserving all existing data and requiring authoritative reconfirmation. It does not replay migration 014's active default. Reviewed 031/033 tables remain additive; 034 is not used to certify an older canonical projection. No schema mutation was performed by this source increment.
6. The unshipped Gateway capture-authorizer insertion was deferred because its owner/resolver is not implemented. The production signature verification and dispatch block matches independently verified live/main behavior. The deferred access helper remains fail-closed in standalone tests. No allow flag or synthetic permission resolver was introduced. Ingress remains pinned. Loader's unbound production Secrets Store declarations were removed to preserve the live binding inventory. Nango callbacks remain unavailable until the actual webhook signing key and current header contract are separately verified; the API key is not substituted for that key.

## Verification

- Pinned Node 22.19: full Platform suite **273 passed**, including real isolated PostgreSQL lifecycle checks; native Twin **42 passed**, zero skips. Platform typecheck passed.
- Isolated OpenNext **1.20.14** production build and Wrangler deployment dry-run passed. The scratch build used a physical dependency copy so the adapter patched its traced dependencies; an initial symlink-only scratch attempt failed at native Sharp bundling and was discarded without a source workaround.
- The built artifact ran in local workerd. `/overview`, `/integrate` and `/integrate/marketplace` returned 200, rendered the sign-in gate and the exact production Web handoff. The integration provider API returned 401 without a session. Chromium verified all three rendered entry pages with zero browser exceptions. This verifies the artifact's unauthenticated entry, not real production membership or consent.
- Full Gateway **1,248 passed**, five skipped and 11 todo; Gateway typecheck passed. Signed webhook compatibility and independent deferred-authority tests are included.
- Full Connector **70 passed** and typecheck passed. Four actual-router regressions prove both legacy aliases refuse production broker access even when a key is present.
- Loader callback/bound-sync fixtures **24 passed**. No live callback acceptance is claimed.
- Release/bootstrap/route/version/schema/security regression suite **178 passed** on the final source, including the manual Connector rollback receipt check. Production shell syntax and no-push publication policy passed.
- CircleCI exposed a legacy Loader alias mismatch: `production` retained the eight unbound Secrets Store declarations removed from `prod`. Both aliases now preserve the same reviewed binding inventory; the existing equality regression remains unchanged. The regular CI gate also includes the new bootstrap, candidate-secret and credential-source suites. Its complete contract command passed **250 tests** locally on Node 22.19.0 after the repair. Fresh remote CI is still required.
- Required broad `npm run lint` was attempted and failed on unchanged design-system `react-hooks/exhaustive-deps` rule configuration and existing model-gateway lint errors. Required broad `npm run typecheck` was attempted and failed on the unchanged agent-registry missing `process` type. Affected service/app checks above passed; these baseline failures are not reported as green.

## Final CI repair — 2026-11-10

The obsolete Marketing route assertions now account for the dedicated Console owner: Web has five hosts, Marketing eighteen, and Platform one. They require 24 unique hosts and exclusive ownership of the Platform hostname. The full Marketing suite passed **510 tests**.

The protected release now admits exactly two compiler-owned output changes: the Gateway embedded bundle and the Console projection. It validates both test/prod lanes against the exact checkout SHA, shared provenance and the sanitized Console projection before any release mutation. A third tracked/untracked change, stale lane, mismatched projection or symbolic-link artifact fails closed. Both artifact hashes are included in the release receipt; runtime configuration values are not copied into it. **43** artifact regressions passed, and the expanded regular CI release-contract command passed **293 tests** on Node 22.19.0. GitHub and CircleCI use identical contract commands.

The unfinished local batch was rerun: Web authority typecheck and **1,401 tests** passed; runtime identity/continuity checks passed including **80** actual isolated local PostgreSQL/SQLite tests with no skips. Signals typecheck also passed. These fixture checks did not call production providers or mutate production storage.

Local shell-seam fixtures initially read this machine's Bash startup settings, replacing the fixture PATH and recursively invoking real validation. That owned test process was stopped. The six test files now use no-profile/no-rc shells and bounded timeouts; production commands and asserted failure statuses are unchanged. Evidence and gate-parity checks passed **264 tests** without a runtime monkeypatch; the evidence document contract also passed. The macOS temporary path is resolved before running the copied CLI fixture so its direct-entry check compares the same physical path.

Required broad lint/typecheck were attempted again. Lint stops at the unchanged Portfolio ESLint dependency error (`expand is not a function`); typecheck stops at agent-registry's existing missing `process` type. Affected checks above pass. These broad signals remain separate from the mandatory release gates and are not described as green.

## Credential containment

An extensionless tracked provider config contained a credential literal. It now references the existing environment secret, and a regression includes this previously missed source surface without printing credential values. The operator separately replaced the exact exposed key, verified vault readback and replacement success, and confirmed the old key returned 401 at 2026-11-09T16:27:21Z with its provider record absent. No history rewrite or unrelated credential rotation was performed.

## Remaining acceptance

Exact-SHA CI, protected bootstrap, production schema/binding/version/domain readbacks and authenticated cross-host sign-in remain required. Then verify the actual per-user provider catalogue, consent return, independently confirmed account status and scoped removal. Metadata checks cannot prove that two secret values agree or that a user has granted consent. Full Platform business activation, canonical writes, HubSpot company operations and same-Work execution are outside this bounded publication proof.
