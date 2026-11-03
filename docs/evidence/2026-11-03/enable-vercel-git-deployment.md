# Enable Git deployments for the Vercel project

**Date:** 2026-11-03
**Trace:** SPINE-OPS
**Status:** Proven locally

## What changed

`origin/main` at `696a650a8` already contains the selected hybrid release: one Vercel project, `spineinnovtech-4270/spineworkspace-live`, with Marketing, Web, and a private gateway transport. Cloudflare Workers stay the backend. The unselected full-backend migration plan was not implemented.

The project is linked to `SpineInnovTech/spineworkspace-live` with production branch `main`. Recent deployments exist, including Ready production and preview deployments and a few short Error previews. Git auto-deploy was still off in `vercel.json`.

This change sets `git.deploymentEnabled` to `true` and aligns the hosting check, Vercel CI config test, setup copy, and operations notes.

## Proof

- `node --test scripts/check-external-hosting-bindings.test.mjs scripts/vercel-ci/config.test.mjs`
- `node scripts/check-external-hosting-bindings.mjs`

## Boundary

Merging to `main` is what turns on production Git deployments. This evidence does not claim a new production deployment or authenticated live acceptance. Netlify remains disconnected.
