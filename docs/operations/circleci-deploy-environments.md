# CircleCI deployment setup — retired

Retired for `SpineInnovLabs/spineworkspace-live` on 2026-10-09 under the user's explicit
instruction. `.circleci/` and `scripts/circleci/` have been removed. Do not bootstrap
CircleCI environments or synchronize credentials into CircleCI for this repository.
Historical evidence remains in `docs/evidence/`.

Use [Cloudflare Workers Builds](./cloudflare-workers-builds-e2e01.md) and
[the cutover runbook](./cloudflare-native-ci-cutover.md). Source retirement does not
unfollow the remote CircleCI project or disconnect its GitHub integration.
