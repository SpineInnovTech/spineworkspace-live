# ADR-2026-11-16-02: Workbench delivery — deploy, pair, customize and publish through one Spine Deployment Bridge

**Status:** Proposed
**Date:** 2026-11-16
**Decider:** Founder (direction given in the PR #828 review, 2026-11-16)
**Builds on:** [ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md)
decisions 2 and 7 to 9, [`contracts/frontend-pairing/`](../../../contracts/frontend-pairing/README.md),
[`config/deployments/deployment-ownership.json`](../../../config/deployments/deployment-ownership.json)
**Relates to:** ADR-2026-11-15-06 and ADR-2026-11-15-07 (Developer Studio), proposed in the
2026-11-15 canonical update pack and not yet in this repository

**Amended (2026-11-16) by [ADR-2026-11-16-06](ADR-2026-11-16-06-one-company-one-product-ecosystem-one-platform.md):**
Replit is no longer the prerequisite first adapter. Figma Make, Lovable, Replit, v0 and Vercel, and
custom frontends proceed in parallel against the same pairing contract, and each is ready only when
its deployed runtime passes the contract and acceptance tests (ADR-2026-11-16-06 decision 5).

## Context

- ADR-2026-11-16-01 lets any compatible tool develop and host a Workbench (decision 2), requires
  every frontend to pair (decision 7) and makes Workbenches customer-customizable (decision 9). It
  does not say how one approved application moves from the tool it was designed in to the tool that
  develops or hosts it next.
- Figma Make is the primary UI development environment. Lovable, Replit and v0 import, build and
  host differently. Publishing in Figma does not by itself make the source deployable in all three,
  and changes made in those tools do not flow back into Figma without a verified sync path.
- `deployment-ownership.json` lists v0, Lovable and Vercel as in use, and Figma Make and Replit as
  allowed with no paired Workbench yet. A frontend tool may never deploy a Platform unit.
- CircleCI and GitHub Actions are waiting on credits (2026-11-16). A validation step that depends
  on either does not run.

## Decision (proposed)

1. **Lifecycle: deploy, pair, customize, publish.**

   | Step      | What happens                                                                                                               |
   | --------- | -------------------------------------------------------------------------------------------------------------------------- |
   | Deploy    | Figma Make builds and publishes the initial Workbench; the Bridge deploys it through a verified target adapter             |
   | Pair      | The deployed Workbench pairs through `contracts/frontend-pairing/` (ADR-2026-11-16-01 decision 7)                          |
   | Customize | Personal and workspace changes in Developer Studio; developer changes in Developer Studio or an external tool (decision 9) |
   | Publish   | A customized version is released through a supported adapter: preview first, production only after approval                |

2. **Figma Make stays the primary UI environment.** Workbench UI is designed, generated, refined and
   approved there. An approved Make version is the unit that moves on; it is not rebuilt in the next
   tool.
3. **One canonical GitHub repository per application** holds the versioned source, the contract lock
   (`spine-contract.lock.json`), tests and a release manifest. Contracts keep flowing from this
   repository (ADR-2026-11-16-01 decision 8).
4. **One Spine Deployment Bridge** owns source versions, target adapters, environment configuration
   (variable names and presence, never values), deployment status and rollback. It runs automatic
   preview deployments and approval-controlled production deployments.
5. **Stages.**

   | Stage               | Behaviour                                                                            |
   | ------------------- | ------------------------------------------------------------------------------------ |
   | 1. Figma publish    | A versioned application build                                                        |
   | 2. Source sync      | The source is exported into a branch of the canonical repository                     |
   | 3. Validation       | Design-system, build, contract (`check:frontend-pairing` and lock) and secret checks |
   | 4. Target selection | Lovable, Replit, v0 or another compatible tool                                       |
   | 5. Deployment       | Import and build through the selected tool's supported workflow                      |
   | 6. Beacon pairing   | Discovery and authentication against the central Platform                            |
   | 7. Activation       | The Workbench is exposed to authorized users                                         |

6. **An adapter is enabled only after it is verified.** Order: Replit as the first end-to-end proof,
   Lovable next, then v0 for the UI workflows it supports. Each adapter's import, build,
   environment, preview, rollback and source-sync paths are verified against the tool's documented
   capabilities before one-click deployment is offered. Sync back into Figma is offered only where
   it is verified.
7. **The Bridge never duplicates the Platform.** No database, identity, tenant, connector binding or
   business context is copied into a target. A deployed Workbench reaches the Platform only by
   pairing.
8. **Validation does not depend on CircleCI or GitHub Actions.** The Bridge runs the repository's
   own gate commands (`scripts/vercel-ci/gates.json`, which mirrors the CircleCI `gate` job and is
   run by `pnpm run ci:release-gate`) on its runner or a trusted machine, and records the result as
   evidence. Platform releases keep the governed release path; changing its executor is a separate
   decision.

## First end-to-end proof

Delivery order (founder direction, 2026-11-16): the Discovery Agent path for existing applications
comes first ([ADR-2026-11-16-04](ADR-2026-11-16-04-discovery-agent-first-for-existing-applications.md));
this proof follows it.

`Figma Workbench → GitHub → Replit preview → Beacon → One Auth → One Access → Platform ACK → Authorized Workbench`

| Step                 | Served or present today                                                    | Gap before the proof                                                                                                                                                                                                                           |
| -------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Figma → GitHub       | Each Make version has its own Git history                                  | Sync into the canonical repository: mechanism not yet verified                                                                                                                                                                                 |
| Replit preview       | Nothing; Replit is `allowed` with no paired Workbench                      | Import from GitHub, build, environment configuration and preview URL: not yet verified                                                                                                                                                         |
| Beacon and ACK       | `GET /api/v1/platform`, `GET /api/v1/platform/endpoints`                   | None for discovery                                                                                                                                                                                                                             |
| One Auth             | `one-auth-session` for hosts under `spineworkspace.com`                    | A Replit preview host is outside the session cookie's domain. It needs workbench-audience OAuth with PKCE (proposed), a configured identity handoff (implemented, unconfigured) or a restricted host under `spineworkspace.com` (DNS approval) |
| One Access           | `GET /api/v1/workbench/actor`; verified tenant preference (contract 1.1.0) | Gateway CORS admission for the new host (registry proposed, not served)                                                                                                                                                                        |
| Authorized Workbench | Manifest composed on the frontend's server                                 | A paired run with a real One Auth session: not yet demonstrated                                                                                                                                                                                |

## What does not change

- ADR-2026-11-16-01 and the pairing contract. The Bridge is a delivery path, not an authority.
- No production DNS change, publication, service shutdown or database migration happens without a
  separate, explicit approval.
- `deployment-ownership.json` keeps declaring every deployer. A Bridge adapter is added there when it
  exists, and `check:deployment-ownership` applies to it.

## Not decided here

- Where the Bridge runs: a Platform service, a separate service, or a local command first.
- Which identity path the Replit proof uses (see the table).
- Which executor runs Platform releases while CircleCI credits are unavailable.
- Rollback semantics per target, and who approves a production deployment.
- Whether a customer's own frontend publishes through the Bridge or only through its tool's pipeline
  under the shared checks of ADR-2026-11-16-01 decision 8.

Boundary: decision record only. No adapter, workflow, deployment, DNS record or credential changed.
