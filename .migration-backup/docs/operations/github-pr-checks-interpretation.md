> **2026-10-28:** The founder selected protected, on-demand CircleCI releases. Follow [the current release policy](./circleci-daily-release-policy.md); retired CircleCI/Workers Builds instructions below are historical.

# Interpreting GitHub PR checks (SpineWorkspace)

Trace: SPINE-OPS

Cloudflare Workers Builds is the selected build and deployment provider. Repository
CircleCI configuration and helper scripts were retired on 2026-10-09.

| Check family | Meaning |
| --- | --- |
| Cloudflare Workers Builds | Service-scoped build/deployment evidence when the live repository connections have been configured and the jobs actually run |
| Legacy CircleCI checks | Retired; a pending or missing check does not establish build success |
| GitHub Actions validation | Supplemental source/policy checks; `startup_failure` with zero jobs proves no application checks |
| Vercel / Netlify | Legacy integrations; hosting errors do not prove native deployment |
| Cursor agents (neutral) | No execution; no code verdict |

Release qualification must use actual Cloudflare build IDs, checks, logs, tested Worker
versions, health checks, and scoped tests. A GitHub Actions `startup_failure`
(with zero jobs) is a tooling failure, not a product test verdict; it cannot be
used as a substitute for a native build nor as evidence of passing tests.

Keep dev → staging → main, targeted tests, policy checks, and the E2E-01 live gate
for journey changes. Remove only CircleCI-specific required checks once replacement
checks are verified. Repository configuration does not alter protected-branch settings.
See [the cutover runbook](./cloudflare-native-ci-cutover.md) for external access gaps.
