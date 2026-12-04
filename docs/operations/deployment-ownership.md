# Deployment ownership

Trace: SPINE-OPS → SPINE-GOV

Current as of 2026-11-28. [`config/deployments/deployment-ownership.json`](../../config/deployments/deployment-ownership.json)
is the source. This page explains it.

## Model

- **The Platform stays central.** The Cloudflare Workers behind the Gateway (Tier 2 in
  [ADR-2026-11-04-01](../canonical/adr/ADR-2026-11-04-01-two-tier-frontends-over-one-gateway.md))
  hold identity, business context, the Twin and governance. **Direct Cloudflare Git Linking**
  (`cloudflare-workers-builds`) is the `primary` deployment authority: pushes to `dev` deploy to
  `test`, while pushes to `main` run application build gates and upload inactive candidate versions
  (`wrangler versions upload`) so production promotion remains gated. `circleci-release` is retained
  as the `fallback` validation, promotion, and recovery executor, and GitHub Actions publishing
  workflows are `retired`.
- **Frontends deploy from any compatible tool.** Workbenches, control apps and sites use their
  tool's own pipeline: Vercel Git for the root project, Lovable Cloud for the commercial
  workbenches, Mintlify for docs, and Figma Make, Replit or a custom pipeline when a workbench is
  added. They reach the Platform only through its published contract: the Gateway today, paired
  through [`contracts/frontend-pairing/`](../../contracts/frontend-pairing/README.md) under
  [ADR-2026-11-16-01](../canonical/adr/ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md),
  which supersedes ADR-2026-11-15-02.
- **One shared gate.** The CircleCI `gate` job is the authority for hard gates. Vercel CI
  (`scripts/vercel-ci/gates.json`) and the GitHub port (`.github/workflows/gate.yml`) mirror it.
  The tool a team picks changes who deploys, never which checks run.

## The manifest

| Section         | Contents                                                                                                                                                                                                             |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sharedGate`    | Where the hard gates are defined and mirrored.                                                                                                                                                                       |
| `frontendTools` | Tools allowed to build, host or deploy frontends (`in-use` or `allowed`).                                                                                                                                            |
| `units`         | Deployable units. `tier` is `platform`, `workbench`, `control-app`, `site` or `transport`. `releaseTarget` marks a unit registered in `scripts/release/circleci-release-plan.mjs`. External units name their source. |
| `deployers`     | Every mechanism that can deploy: platform, trigger (`push`, `manual`, `publish`), status, environments, targets (`release-registry` means every registered target) and the evidence that defines it.                 |
| `unmanaged`     | Wrangler configs and apps with no deployer, each with a reason.                                                                                                                                                      |

| Status      | Meaning                                                            |
| ----------- | ------------------------------------------------------------------ |
| `primary`   | The governed path for that platform and environment.               |
| `fallback`  | Same executor, used only when the primary is unavailable.          |
| `bootstrap` | One-time provisioning.                                             |
| `active`    | A frontend path in normal use.                                     |
| `legacy`    | Can still publish; retirement pending.                             |
| `retired`   | Must not run; external connections must be confirmed disconnected. |
| `declared`  | Recorded from repository documents; live settings not verified.    |

## What the check enforces

`pnpm run check:deployment-ownership` also runs inside `check:deployment-policy`, which the
CircleCI gate, Vercel CI, the GitHub gate and the production executor already call.

1. A Platform unit is deployed by the central governed release path: **Direct Cloudflare Git Linking**
   (`cloudflare-workers-builds`) is `primary` (push to `dev` deploys `test`; push to `main` uploads
   inactive candidate versions via `wrangler versions upload` for gated promotion), never a frontend
   tool, and never an unapproved direct-prod push publisher. `circleci-release` stays `fallback` for
   validation, promotion, and recovery.
2. A frontend has at most one automatic deployer per platform and environment.
3. Every registered release target, `vercel.json` service, Workers Builds binding, Wrangler
   config, app and publishing workflow has a declared owner.
4. Every evidence path, CircleCI job and target still exists.

Open items are printed as notes and do not fail the gate.

## Open items (2026-11-28)

| Item                                                                                                                                           | Why it matters                                                                                                                                                                        | Next step                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `release-production.yml`, `deploy-workers.yml`, `deploy-services.yml`, `deploy-gateway.yml`, `deploy-cloudflare.yml` and `aws-dev-deploy.yml` are `retired` in `deployment-ownership.json`. | GitHub remains source control and non-deploy CI (`gate.yml`, `ci.yml`, `apps-typecheck.yml`); GitHub Actions publishing workflows must stay disabled.                                | Confirm GitHub workflow triggers remain disabled for publishing.                                              |
| Cloudflare Workers Builds is `primary` in source (`config/deployments/cloudflare-workers-builds.json` and `deployment-ownership.json`).       | Direct Cloudflare Git Linking uploads inactive prod candidates on `main` and deploys `test` on `dev`.                                                                                 | Verify Cloudflare Workers Builds Git connections on the Cloudflare dashboard match `cloudflare-workers-builds.json`. |
| Web, Marketing and Platform deploy to production on Cloudflare and on Vercel.                                                                  | Each host must have one owner. The production `spineworkspace.com` hosts are Cloudflare release entrypoints; the Vercel project's production target carries `dev.spineworkspace.com`. | Keep each custom domain on one platform.                                                                      |
| The `spinewokspaceplatform` Vercel project is rooted at `apps/platform`.                                                                       | The root `vercel.json` branch filter does not apply to it, so other branches may deploy.                                                                                              | Verify its Git settings, or add an `apps/platform/vercel.json` filter for dev and main only.                  |
| `dev` and `main` are unprotected.                                                                                                              | GitHub's API reports that branch protection and rulesets need a plan upgrade for this private repository.                                                                             | Until then, shared checks are mandatory by convention only.                                                   |
| PR triage protects `package.json` and `vercel.json` but not the manifest or its check.                                                         | An auto-approved edit could weaken ownership rules.                                                                                                                                   | Add both paths to `openclaw-triage.yml`. This needs workflow permission.                                      |

## Adding to the manifest

- **A Platform service:** register it in `scripts/release/circleci-release-plan.mjs`, then add a
  `platform` unit with the same config. The central release deploys it.
- **A Workbench from a new tool:** add the tool to `frontendTools` if it is new, add an external
  unit (tier `workbench`, with its source) and a deployer naming the `tool`. A frontend tool can
  never target a Platform unit.
- **A site another repository deploys:** add an external unit (tier `site`, with its source) and
  its deployers, and record its hosts under `externalSurfaces` in
  `config/deployments/product-release-topology.json` so no release surface here can claim them.
  The company site `spineinnovtech.com` is the example: `SpineInnovTech/spinemarketing` deploys it
  as the Cloudflare Worker `spineinnovtech-marketing`, and `apps/marketing` is the product site for
  `spineworkspace.com` only (ADR-2026-11-16-06).
- **A Worker that is not released yet:** add an `unmanaged` entry with the reason.

Boundary: repository declarations only. The check does not read Vercel, Cloudflare, Lovable or
Mintlify settings.
