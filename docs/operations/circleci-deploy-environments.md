> **2026-10-28:** The founder selected protected, on-demand CircleCI releases. Follow [the current release policy](./circleci-daily-release-policy.md); retired CircleCI/Workers Builds instructions below are historical.

> **2026-10-18 policy update:** The current repository includes CircleCI configuration.
> For current scheduled-production policy and activation gates, see
> [CircleCI daily release policy](./circleci-daily-release-policy.md).
> The instructions below describe the historical October 9 cutover and must
> not be used to disable CircleCI under the founder's new release decision.

# CircleCI deployment setup — retired

Retired for `SpineInnovLabs/spineworkspace-live` on 2026-10-09 under the user's explicit
instruction. `.circleci/` and `scripts/circleci/` have been removed. Do not bootstrap
CircleCI environments or synchronize credentials into CircleCI for this repository.
Historical evidence remains in `docs/evidence/`.

Use [Cloudflare Workers Builds](./cloudflare-workers-builds-e2e01.md) and
[the cutover runbook](./cloudflare-native-ci-cutover.md). Source retirement does not
unfollow the remote CircleCI project or disconnect its GitHub integration.
