# Production launch discovery — 2026-11-16

Phase 1 of the founder's unified production launch mandate: what exists, who deploys it, what is
live and what blocks the rest. Read-only except where stated. Redaction-first: no credentials,
tenant identifiers or response bodies beyond public metadata.

Decision record:
[ADR-2026-11-16-06](../../canonical/adr/ADR-2026-11-16-06-one-company-one-product-ecosystem-one-platform.md).

## Method

- GitHub: repository, branch and pull-request metadata, read with this session's GitHub App token.
- Live hosts: DNS resolution and one unauthenticated HTTPS `GET /` per host (status and redirect
  only), plus the public pairing endpoints of `gateway.spineworkspace.com`.
- Source: `SpineInnovTech/spinemarketing` at `dev` `b78f2e5`, `test` `7799994` and `main`
  `778acc2`; `SpineInnovTech/spineworkspace-live` at `dev` `9b8f18f7`.

HTTP reachability is not ownership or routing proof: a host that answers 200 may be served by an
application other than the intended one. Ownership below comes from deployment configuration.

## Access available to this session

| Capability                                                     | Available                                 | Consequence                                                         |
| -------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------- |
| GitHub: `spineworkspace-live`, `spinemarketing`                | Admin and push                            | Source changes, branches and pull requests are possible.            |
| GitHub: `DesignSystem` and other organization repositories     | Not granted to the app installation (403) | Not inspected.                                                      |
| GitHub check runs and commit statuses on `spineworkspace-live` | Not granted (403)                         | CI state cannot be read here.                                       |
| Cloudflare API token                                           | None                                      | No Worker deploy, route, DNS or custom-domain change from here.     |
| Vercel, Lovable, Replit                                        | None                                      | Projects cannot be listed, connected or deployed from here.         |
| Razorpay, Neon, Descope (One Auth)                             | None                                      | No billing, database or identity verification against live systems. |

## Website ownership

| Domain                                              | Source                                    | Deployment                                                                                                                                                                                                 | Live evidence                                                                         |
| --------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `spineinnovtech.com`, `www.spineinnovtech.com`      | `SpineInnovTech/spinemarketing`           | Cloudflare Worker `spineinnovtech-marketing`, custom domains in its `wrangler.jsonc` (env `prod`). Production is a manual `npm run deploy:cloudflare` from `main` through `scripts/prod-deploy-guard.mjs`. | Apex 200; `www` 301 to the apex; `spineinnovtech.spineworkspace.com` 301 to the apex. |
| `dev.spineinnovtech.com`, `test.spineinnovtech.com` | `SpineInnovTech/spinemarketing`           | Workers `spineinnovtech-marketing-dev` and `-test`, deployed by GitHub Actions `deploy-environments.yml` on push to `dev` and `test`; the last dev deploy succeeded on 2026-10-29.                         | Both 200; `dev` serves the company homepage.                                          |
| `spineworkspace.com`, `www.spineworkspace.com`      | `apps/marketing` in `spineworkspace-live` | Cloudflare release target `marketing` (CircleCI release authority); Vercel builds the same app as a preview on `dev`.                                                                                      | 200; `apps/marketing/proxy.ts` answers 404 for the company hosts.                     |

Corrected in this change: `config/deployments/product-release-topology.json` listed the company
site as a release surface of `apps/marketing`. It is now an external surface of
`SpineInnovTech/spinemarketing`, and the validator rejects any release surface here that claims its
hosts. `config/deployments/deployment-ownership.json` gains the external `corporate-site` unit and
its two deployers.

Still open: `config/public-sites.yaml` keeps `innovtech_canonical_live: false`, so `apps/marketing`
links to `spineinnovtech.spineworkspace.com`, which now redirects to the live apex. Changing the
flag changes generated configuration and is left for a separate change.

The `spinemarketing` `dev` branch is 15 commits ahead of `main` (unreleased work already deployed to
`dev.spineinnovtech.com`). A change promoted through that repository's required `dev → test →
main` lanes carries those commits to production with it.

## Live hosts

| Host                                                                                                                                                                                                 | `GET /`                              | Note                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------- |
| `app.spineworkspace.com`                                                                                                                                                                             | 307 to `/workspace/my-work`          | Human Workbench entry                                            |
| `platform.spineworkspace.com`                                                                                                                                                                        | 200 ("SpineWorkspace Platform")      | Platform Console                                                 |
| `admin.spineworkspace.com`, `gateway.spineworkspace.com`, `mcp.spineworkspace.com`                                                                                                                   | 200                                  | Operator administration, Platform API Gateway, Spine Network MCP |
| `marketplace.spineworkspace.com`, `onboarding.spineworkspace.com`                                                                                                                                    | 307 to `/marketplace`, `/onboarding` |                                                                  |
| `auth.spineworkspace.com`                                                                                                                                                                            | 404                                  | Resolves; no page at `/`                                         |
| `twin.spineworkspace.com`                                                                                                                                                                            | 404                                  | Twin orchestrator API host; its routes are preserved             |
| `developers.spineworkspace.com`, `govern.spineworkspace.com`                                                                                                                                         | 530                                  | DNS record without a reachable origin                            |
| `sales.`, `finance.`, `marketing.spineworkspace.com`                                                                                                                                                 | 200                                  | Existing solution doors                                          |
| `executive.`, `success.`, `product.`, `operations.spineworkspace.com`                                                                                                                                | 530                                  | DNS record without a reachable origin                            |
| `account-success.`, `technical-account-success.`, `revops.`, `content.`, `service.`, `support.`, `productengineering.`, `humanresources.`, `legal.`, `founderops.`, `businessops.spineworkspace.com` | 200                                  | Existing solution doors (`apps/marketing`)                       |

The four solution hosts that answer 530 already resolve in code: each is an approved alias in
`packages/workbench-config/src/solution-entry-contract.ts` (`success` to Account Success,
`executive` to Founder Ops, `product` to Product, `operations` to Business Operations). Serving
them needs an edge route or custom domain for the marketing Worker, a Cloudflare change outside
this session.

## Company-domain surfaces

| Host                              | `GET /`                   | What it is                                                                                       | Class                                      | Migration note                                                                                                                                                           |
| --------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `platform.spineinnovtech.com`     | 200                       | Lovable Platform Spine; serves `/mcp` with its own Supabase authorization (2026-11-15 inventory) | Platform Console (legacy) and API endpoint | A second identity authority beside One Auth. Keep until its MCP clients and data move through an approved, readback-verified migration to `platform.spineworkspace.com`. |
| `dev.spineinnovtech.com`          | 200                       | Company site dev lane (`spinemarketing`)                                                         | Development environment                    | Not a product surface; do not migrate. The 2026-11-15 inventory row that calls it a Vercel project is outdated.                                                          |
| `test.spineinnovtech.com`         | 200                       | Company site test lane                                                                           | Development environment                    | Not a product surface.                                                                                                                                                   |
| `twinchat.spineinnovtech.com`     | 200 ("eve Chat Template") | A chat template deployment                                                                       | Legacy application                         | Candidate for retirement; Twin lives at `app.spineworkspace.com/twin`. Confirm there are no users first.                                                                 |
| `org-memory.spineinnovtech.com`   | 530                       | DNS record without an origin                                                                     | Legacy                                     | Candidate for DNS retirement.                                                                                                                                            |
| `spineos.spineinnovtech.com`      | 530                       | DNS record without an origin                                                                     | Legacy                                     | Candidate for DNS retirement.                                                                                                                                            |
| `zerocustomer.spineinnovtech.com` | 530                       | DNS record without an origin                                                                     | Legacy                                     | Candidate for DNS retirement; Customer Zero is a tenant profile, not a fleet.                                                                                            |

## Platform discovery and pairing (live, unauthenticated)

| Step                              | Request                                                              | Result                                                                           |
| --------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 1 Beacon                          | `GET gateway.spineworkspace.com/api/v1/platform`                     | 200, `contractVersion` `spineworkspace-platform-contract.v2`                     |
| 2 ACK                             | `GET …/api/v1/platform/endpoints`                                    | 200, 57 operations                                                               |
| 4 One Access                      | `GET …/api/v1/workbench/actor` without a credential                  | 401 "Missing JWT" (fails closed)                                                 |
| Pairing registry, atomic manifest | `…/api/v1/frontends/pairings`, `…/api/v1/frontends/pairing/manifest` | 401 before routing; both are open gaps in `contracts/frontend-pairing/README.md` |

PR #828 (`claude/festive-gates-qr4fjb` into `main`) has no commit that `dev` lacks: `dev` is five
commits ahead and the branch none. Its pairing contract, evidence and Gateway changes are already on
`dev` and travel with the open release PR #827 (`dev` into `main`).

## Frontend environments

| Environment | Found                                                                                                                                                | Platform connection                          | Readiness                |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------ |
| Figma Make  | Approved design source; a workspace with a Figma-hosted Git remote                                                                                   | None; no Figma to GitHub bridge verified     | Design reference         |
| Lovable     | `lovable-workbenches` external unit; pairing profiles in `contracts/frontend-pairing/environments/`; Platform Spine on `platform.spineinnovtech.com` | Contract declared; live pairing not verified | Pending                  |
| Replit      | Two Replit-linked repositories in the organization (not inspected)                                                                                   | None found                                   | Pending                  |
| v0 / Vercel | `vercel-git` deployer for `web`, `marketing` and `vercel-gateway`                                                                                    | Same monorepo and Gateway contract           | Preview deploys on `dev` |
| Custom      | `contracts/frontend-pairing` README and reference implementation                                                                                     | Contract and reference only                  | Pending                  |

## Release path

- Platform units release through CircleCI (`releaseAuthority: circleci`). CircleCI and GitHub
  Actions were waiting on credits on 2026-11-16 (ADR-2026-11-16-04).
- `dev` and `main` have no branch protection (plan limit); promotion is reviewed by convention
  through PR #827.
- No Cloudflare credential is available to this session, so neither website's production Worker
  can be published from here.

## Acceptance tests (mandate section 20)

| Test                                             | Status      | Reason                                                                                              |
| ------------------------------------------------ | ----------- | --------------------------------------------------------------------------------------------------- |
| 1 Public websites                                | In progress | Both sites serve on their domains; the approved content changes are on `dev` lanes, not production. |
| 2 Authentication (signup to onboarding)          | Pending     | No test identity or One Auth access in this session.                                                |
| 3 Independent frontend pairing (Lovable, Replit) | Blocked     | No Lovable or Replit access; the pairing registry endpoint is not built.                            |
| 4 Shared authorization                           | Blocked     | Depends on tests 2 and 3.                                                                           |
| 5 Real business context                          | Blocked     | Needs an authorized tenant session.                                                                 |
| 6 Twin                                           | Blocked     | Needs test 5.                                                                                       |
| 7 Governed execution                             | Blocked     | Needs test 6 and a connected provider.                                                              |
| 8 Cross-frontend continuity                      | Blocked     | Needs two paired frontends.                                                                         |
| 9 Tenant isolation                               | In progress | Unauthenticated requests are rejected (401); cross-tenant rejection is not tested.                  |
| 10 AI model execution and BYOK                   | Blocked     | BYOK is not implemented ([audit](ai-model-control-plane-audit.md)).                                 |
| 11 Billing                                       | Blocked     | No Razorpay merchant or sandbox access.                                                             |
| 12 Deployment independence                       | Pending     | Needs two independently deployed frontends.                                                         |

## Other findings

- Two ADRs share the identifier ADR-2026-11-13-01 (`spine-hub-projection-spokes` and
  `work-loop-and-agent-contract`). Renumbering breaks links, so it is left for a reconciliation
  change.
