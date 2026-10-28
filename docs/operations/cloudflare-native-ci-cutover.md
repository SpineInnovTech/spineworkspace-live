> **2026-10-28:** The founder selected protected, on-demand CircleCI releases. Follow [the current release policy](./circleci-daily-release-policy.md); retired CircleCI/Workers Builds instructions below are historical.

> **2026-10-18 policy update:** The current repository includes CircleCI configuration.
> For current scheduled-production policy and activation gates, see
> [CircleCI daily release policy](./circleci-daily-release-policy.md).
> The instructions below describe the historical October 9 cutover and must
> not be used to disable CircleCI under the founder's new release decision.

# Cloudflare native CI cutover

Trace: SPINE-OPS → E2E-01

The user instructed removal of CircleCI bindings and direct Cloudflare integration
on 2026-10-09. Repository CircleCI configuration and helper scripts are removed.
This supersedes the earlier wait condition for this repository; no other repository
or shared organization integration is included.

## Native connections

Use [the binding specification](../../config/deployments/cloudflare-workers-builds.json)
for eight connections: gateway, context-fetch, pipeline and web in TEST/prod.
Set repository root `.`, Node 22 and pnpm 10.4.1. Configure branch, build command,
deploy command and included paths exactly as specified. This is a checked inventory,
not a Cloudflare import format. Supply provider credentials through secure settings,
using Infisical as the credential source. Do not copy token values into commands.

Run `pnpm run check:cloudflare-build-bindings`. Backend builds invoke this check
after dependency installation. Production commands upload inactive versions only (including OpenNext Web);
the canonical guarded release process still controls activation.

With authenticated provider access, inspect existing Worker build connections first
and update those connections rather than create duplicate Workers. Confirm the account,
repository integration, branch and settings, then run TEST builds and record their IDs,
logs, deployed version IDs, bindings and health checks. Web TEST build execution and
browser signup must be proven separately. A dedicated production web Wrangler environment is
specified; Workers Builds must use OpenNext `upload --env prod`, never `deploy`,
so building `main` cannot activate live web traffic. Complete E2E-01 and a rollback drill before production activation.

## Remove external CircleCI wiring

Unfollow/disable only this repository's CircleCI project. Inspect GitHub repository
webhooks and installed-app access; remove CircleCI access for this repository only,
without affecting shared installations or other repositories. Remove CircleCI-specific
required checks through authenticated repository administration once replacement
checks are verified. Do not delete, print or rotate unrelated secrets.

These external steps have not been executed: this session has no Cloudflare tools,
Wrangler is unauthenticated, and GitHub webhook administration returns HTTP 403.
Source deletion alone cannot disconnect the remote project or bind Workers Builds.

## Recovery

Before live changes, record current build settings and last healthy Worker version IDs.
If a TEST deployment fails, stop subsequent publication and restore the recorded healthy
version through the existing guarded rollback process. Production uploads leave the
active version unchanged. For source rollback, revert the CI retirement commit through
a feature PR; do not reenable remote CircleCI automatically. No secret cleanup or
rotation is part of this change.
