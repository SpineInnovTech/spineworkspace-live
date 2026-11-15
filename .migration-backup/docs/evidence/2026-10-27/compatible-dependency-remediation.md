# Compatible production dependency remediation

Date: 2026-10-27. Initial validation candidate: `e24f2de02eb3901012bd238063c80216bbf5c678` plus the dependency patch. This is a dependency repair, not a production release declaration.

## Change and reason

The production dependency audit includes affected Next, Sharp, Fast URI and NanoID resolutions. Next 16 consumers move to 16.4.1; One Access remains on Next 15 and moves to 15.5.28. Sharp moves to 0.35.5, Fast URI 3 to 3.1.9, and NanoID 5 to 5.1.16. NanoID 3 and the AI SDK, Agents, MCP SDK, Zod, React and Wrangler families remain unchanged. The Next 16 override also updates the existing automatically installed design-system peer while preserving its public `next:>=14` contract.

The patch changes fourteen package manifests and the pinned pnpm lockfile. Independent parsed-lock review accounts for 49 removed and 49 added package-version records within these families and native binaries. Two browser-data edges move to versions already present in the lock. No unrelated package-version family is upgraded.

## Validation

Node 22.19.0 and pnpm 10.4.1 were used. Frozen installation passed with lifecycle scripts disabled, followed by explicit native rebuilds and a Sharp PNG roundtrip. Web authority (337 tests plus full types), runtime boundaries (161 tests plus six service types), seven governed packages (1,053 tests, 139 existing skips), Marketing (404 tests plus types), and Platform/Platform Console (24 tests) passed on the initial candidate. Nine additional app typechecks and the shared UI typecheck passed.

Web and Marketing production OpenNext builds, One Access production build, and five explicit production Worker dry-runs passed. The affected backend sourcemaps contain the updated Fast URI and NanoID versions. Web skips types within its build, so its separate full typecheck remains required. Builds for eight additional apps remain unverified.

Web browser acceptance passed 90/90 across the five nested suites; Marketing supplemental browser validation passed 40/40. Both used one worker and zero retries. Coverage includes all 13 canonical domain entries, representative desktop/mobile captures, keyboard access, product images, and 25-route mobile accessibility checks. Actual Web, Marketing and mock processes had all seven database/Cloudflare/Govern/Pipeline authority variables explicitly empty. Authentication, provider transport and canonical persistence are fixtures. Marketing used a local-only GET guard; actual form submission and live identity are outside that supplemental proof. Web development emitted stream-abort diagnostics during navigation without an assertion failure; this is not a clean production-runtime-log claim.

Logs, audit delta, independent lock review, process isolation and browser evidence are retained under `/workspace/artifacts/production-readiness/`, prefixed `dependency-remediation-` and `dependency-marketing-browser/`. Interrupted build attempts were not counted; completed final builds and browser runs are recorded separately. Generated build output and the Next development-generated AGENTS heading edit are excluded.

## Audit and remaining boundary

The production audit covers the same 2,475 dependency resolutions before and after: critical 15 → 0, high 49 → 33, moderate 38 → 35, low 8 → 6. Fourteen advisory-range records were removed and none added. These are resolution findings, not unique exploitable routes or reconciliation of GitHub default-branch alerts. Development-only vulnerabilities are outside this audit.

Remaining MCP SDK/Agents, Zod and other high findings still require coordinated remediation or justified disposition. Existing AI SDK/provider, Agents/Zod, React typing and compiler/Worker peer warnings are not repaired here. Model admission, real provider outcomes, TEST deployment substrate, full live/visual acceptance and protected promotion remain release gates. No live publication, schema change or customer action was performed by this dependency repair.

## Rollout and rollback

Merge into dev, validate the combined source revision, then promote only through the existing protected release lane. Retain immutable prior Worker versions and frontend artifacts. If a compatibility regression occurs, restore the previously verified release artifacts while remediating the regression; do not silently discard the dependency findings or describe rollback as a security clearance.
