# Publishing

[Back to index](../README.md)

The project publishes as one Replit autoscale deployment with path-based routing (`[deployment]` in `.replit`). Each artifact's production build and run settings come from its `artifact.toml`.

| Artifact | Production build | Production run | Health check |
| --- | --- | --- | --- |
| API Server | `pnpm --filter @workspace/api-server run build` | `node artifacts/api-server/dist/index.mjs` on port 8080 | `/api/healthz` |
| Mobile (web build) | `pnpm --filter @workspace/spine-mobile run build` | `node artifacts/spine-mobile/server/serve.js` on port 19741 | `/mobile/` |
| Pitch deck, promo videos | `vite build` | static files from `dist/public` with an SPA rewrite | — |
| Spine Workspace, Spine Platform | no production section yet | — | — |

## Notes

- The Spine Workspace and Spine Platform Next.js apps currently run only in development previews. Making their main screens reachable on the published site is a separate task and is **planned**.
- Publishing runs `pnpm store prune` after the build.
- Production schema changes for the Replit database are applied by the publishing flow, not by running `push` against production.
- A publish fails if any service's health check fails. When the mobile health check fails, first confirm `node artifacts/spine-mobile/server/serve.js` returns 200 on `/mobile/` locally.
- Production promotion of the canonical product (outside Replit) needs explicit approval and goes through the reviewed GitHub release process.
- Get the production URL from the deployment settings. Do not build it from environment variables like `REPLIT_DEV_DOMAIN`, which hold the development domain.
