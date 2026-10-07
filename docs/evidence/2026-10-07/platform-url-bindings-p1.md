# Platform URL bindings P1 — evidence

**Date:** 2026-10-07
**Branch:** `fix/decommission-vercel-netlify`
**Trace:** SPINE-OPS · SPINE-AUTH · SPINE-UI

## What shipped

1. CI gates: `check:governed-url-literals`, `check:wrangler-platform-urls` (included in `fabric:check`).
2. Platform console `/environment`: SSOT environment picker + resolved URL panel.
3. Marketing `public-sites` loader/resolver delegates to `@spineworkspace/config`.
4. Platform `lib/runtime-url-bindings.ts` for MCP, gateway, platform origin, work-lens hostnames.

## Proof commands

```bash
pnpm run check:governed-url-literals
pnpm run test:governed-url-literals
pnpm run check:wrangler-platform-urls
pnpm --filter @spineworkspace/marketing test
pnpm --filter @spineworkspace/platform typecheck
pnpm --filter @spineworkspace/config test
```

## Remaining (ops / P2)

- Revoke Vercel/Netlify GitHub Apps; remove Vercel required checks from branch protection.
- Optional: migrate `infrastructure/config/*` into fabric manifests.
- Demo narrative strings in `apps/platform/lib/data.ts` (not runtime URLs).
