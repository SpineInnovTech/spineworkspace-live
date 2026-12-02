# Netlify frontend estate — measured state and per-app configuration

**Date:** 2026-12-02 · **Trace:** SPINE-UI · **Boundary:** configuration only; no hostname moved, no production publish.

## Measured Netlify estate (API readback, token from the profile's MCP entry)

| Item | Measured |
|---|---|
| Teams visible to the token | 1 — `integratewise-llp` (IntegrateWise LLP's team), type `Pro` |
| Sites | **4**, not the 7 the delivery plan claimed |
| `spineworkspace-live` `3dd68e67…` | repo `bitbucket.org/iworg/spineworkspace-live`, base `apps/web`, published deploy `6b10565a87b971c19835139a` **ready** at 2026-12-02T17:33:14Z from `main`, commit `4511f86f`, 183 s; `custom_domain: spineworkspace.com` |
| `comfy-liger-de22e2` | same repo, published; no build settings |
| `lucky-sherbet-c5b09b` | same repo, published; no build settings |
| `comforting-truffle-c9dbfd` | repo `bitbucket.org/iworg/human-workbench`; never published |
| The plan's seven names (`spineworkspace-marketing`, `-platform`, `-admin`, `-fabric`, `-agentic-home`, `-one-auth`, `-docs`) | **absent** in every reachable team |

The delivery plan's claim that seven projects had been provisioned is not true of this account. The plan also described the team as Free; the API reports `Pro`.

`spineworkspace.com` is set as the Netlify site's custom domain, but the apex serves Cloudflare. Netlify does not serve the public apex today.

## What this commit adds

Per-app `netlify.toml` for the seven shared frontend applications, using the recipe already proven on `apps/web`
(`@netlify/plugin-nextjs`, Node 22, pnpm 10.4.1, turbo filter for workspace dependencies, publish `.next`):

- `apps/marketing`, `apps/platform`, `apps/admin`, `apps/spine-fabric`, `apps/agentic-home`, `apps/one-auth`, `apps/docs`.

`apps/web/netlify.toml` already existed. Without the Next runtime plugin a deploy publishes static `.next` files and
serves 404 — that failure is recorded in `docs/evidence/2026-12-02/netlify-apps-web-environment.md`.

## Hosting policy position

`scripts/validate/check-external-hosting-bindings.mjs` forbids only a **root** `netlify.toml` and Netlify deploy steps
in GitHub workflows; per-app configs pass (`ADR-2026-10-03-01` still names Cloudflare as the Workbench product path).
These configs therefore build **candidate** deployments. Moving a production hostname to Netlify is a separate,
approved cutover — and `spineworkspace.com`'s DNS, TLS and `server: cloudflare` header must be re-checked at that time.

## Next actions

1. Create the seven sites in `integratewise-llp`, linked to Bitbucket `iworg/spineworkspace-live` `main`, with base
   directory `apps/<app>` and the matching build command (or set build settings on existing sites).
2. Trigger one candidate build (marketing) and verify a rendered page — not just `state: ready`.
3. Only after a rendered candidate exists: decide hostname ownership per host (Cloudflare Worker vs Netlify), and
   record the cutover with rollback.
