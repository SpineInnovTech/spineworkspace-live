---
description: "GStack Stage 6 (Ship) — full monorepo build verification and deployment gating."
argument-hint: "[release or change to gate]"
---

Run GStack Stage 6 (Ship) on: $ARGUMENTS

Load the `gstack-ship` skill and follow it.

Gate on `pnpm build`, `pnpm typecheck`, `pnpm check:architecture`, and
`pnpm release:check -- --environment test`. Deployment goes through Release Core Workers; this
repository ships to Cloudflare Workers. Production additionally requires `--confirm-production`
and explicit human approval — never bypass a Wrangler warning without it.
