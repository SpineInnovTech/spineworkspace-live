# Deploy markers

Standard for every Cloudflare Worker deploy, backend or frontend, whatever runner performs it (ADR-2026-11-26-02,
decision 6). A deploy must name the commit it was built from; nobody should have to guess what code a Worker runs.

## What each deploy carries

| Marker | Where | Value |
| --- | --- | --- |
| Version tag | Cloudflare version (`workers/tag`) | First 12 characters of the commit |
| Version message | Cloudflare version and deployment (`workers/message`) | `<commit> <runner>/<build id>`, at most 100 characters |
| Build variables | Worker environment | `BUILD_COMMIT` (40 characters), `BUILD_BRANCH`, `BUILD_ID`, `BUILD_RUNNER` |
| Version metadata (optional) | `version_metadata = { binding = "CF_VERSION_METADATA" }` | Cloudflare version ID and tag at runtime |

A Worker reports the markers from `/health` as `build`, using `readBuildMarker(env)` from `@spineworkspace/contracts`.
An unmarked Worker reports `marked: false` and null fields. The Gateway does this today.

## How to deploy with markers

Wrap the deploy command; the wrapper adds the markers and refuses a deploy it cannot trace:

```bash
node scripts/release/deploy-marker.mjs -- npx wrangler deploy -c services/gateway/wrangler.toml --env production
```

- Runners recognised: Workers Builds (`WORKERS_CI_COMMIT_SHA`, `WORKERS_CI_BRANCH`, `WORKERS_CI_BUILD_UUID`), CircleCI,
  GitHub Actions, Bitbucket Pipelines, and a local checkout.
- A local deploy is refused from a dirty checkout. `--allow-dirty` exists for non-production experiments only.
- Only `wrangler deploy` and `wrangler versions upload` are wrapped. A command that sets its own `--tag` or `--message`
  is refused, so there is one source of markers.
- `--print` shows the resolved marker and arguments without deploying.

## Workers Builds settings per Worker

| Setting | Value |
| --- | --- |
| Root directory | `/` for this repository (commands use `-c <path>`); `/` for a Lovable repository |
| Build watch paths | The Worker's folder plus the shared packages it uses, for example `services/gateway/*, packages/*` |
| Build command | `pnpm install --frozen-lockfile && pnpm --filter <package> run build` where a build exists |
| Deploy command (production branch) | `node scripts/release/deploy-marker.mjs -- npx wrangler deploy -c <config> --env production` |
| Preview command (other branches) | `node scripts/release/deploy-marker.mjs -- npx wrangler versions upload -c <config> --env production` |

The existing CircleCI production checks that expect `production-candidate-<commit>` messages (Gateway, Tenants,
frontends) keep working; they move to this standard when those Workers move to Workers Builds.
