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

DNS facts come from public DNS over HTTPS (`dns.google/resolve`). This session's own resolver
answers every name with the same egress address, and its Cloudflare-fronted egress returns
`530` with `error code: 1016` for any name that does not resolve, including
`no-such-host-zz9.invalid`. A `530` seen from this session therefore means "no DNS record", not
"origin unreachable".

## Corrections (later on 2026-11-16)

The first version of this record read the session's `530` responses as "DNS record without a
reachable origin". Public DNS shows otherwise:

- `executive.`, `success.`, `product.`, `operations.`, `developers.` and `govern.spineworkspace.com`
  have no DNS record at all; they answer like a name that was never created.
- `org-memory.`, `spineos.` and `zerocustomer.spineinnovtech.com` return NXDOMAIN. They are already
  retired; there is nothing left to remove.
- `twinchat.spineinnovtech.com` is a CNAME to a Vercel project, and `platform.spineinnovtech.com` is
  an A record to Lovable's hosting address, not a Cloudflare-proxied record.
- The four composition hosts were also not served by any application: `apps/marketing` answered 404
  for `product.` and `operations.` (Work-projection labels) and would have shown the generic product
  homepage for `success.` and `executive.`. An edge route alone would not have fixed them. See
  [Solution composition hosts](#solution-composition-hosts).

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
| `developers.spineworkspace.com`, `govern.spineworkspace.com`                                                                                                                                         | No DNS record                        | Not created yet                                                  |
| `sales.`, `finance.`, `marketing.spineworkspace.com`                                                                                                                                                 | 200                                  | Existing solution doors                                          |
| `executive.`, `success.`, `product.`, `operations.spineworkspace.com`                                                                                                                                | No DNS record                        | Solution composition hosts; see below                            |
| `account-success.`, `technical-account-success.`, `revops.`, `content.`, `service.`, `support.`, `productengineering.`, `humanresources.`, `legal.`, `founderops.`, `businessops.spineworkspace.com` | 200                                  | Existing solution doors (`apps/marketing`)                       |

## Solution composition hosts

Every existing solution door is a Workers Custom Domain of the production marketing Worker
(`apps/marketing/wrangler.jsonc`, `env.prod`). A custom domain makes `wrangler deploy` create the
proxied DNS record, issue the edge certificate and bind the route; `ops.` and `personal.`, both
custom domains, resolve to Cloudflare proxy addresses. The four composition hosts were missing on
both layers: no custom domain (so no DNS record, certificate or route) and no application routing.

Fixed in source on `dev`:

| Layer               | Change                                                                                                                                                                                                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application routing | `apps/marketing` serves each composition host with the door its solution card links to (`success` → Account Success, `executive` → Founder Ops, `product` → Product & Engineering, `operations` → Business Operations), derived from `SOLUTION_COMPOSITIONS`. Canonical URLs stay on the existing doors. |
| Sign-in hand-off    | The host keeps its own label: `/login` and `/signup` hand off with `entry_domain=<host>` and the Workbench entry the Solution Entry Contract resolves (`executive` keeps Founder Ops' `company-overview`). Web's `ENTRY_DOMAINS` accepts all four.                                                       |
| Edge                | Four custom domains added to the production marketing Worker; the release creates DNS, certificate and route together.                                                                                                                                                                                   |
| Release smoke       | `scripts/circleci/frontend-smoke-contract.mjs` reads the custom-domain list, so the post-release smoke covers the four hosts; its Founder Ops rule now keys on the resolved entry.                                                                                                                       |

Verified locally on a production build with real `Host` headers: each composition host returns 200
with its door (`Account Success`, `Founder & Operations`, `Product & Engineering`, `Business
Operations`), `/login` returns 302 with its own `entry_domain`, `sales.` is unchanged and
`business-intelligence.` still returns 404.

Still required at publication: run the marketing release, then confirm that each hostname resolves
publicly, presents a valid certificate, is not behind a Cloudflare Access application, and passes the
release smoke. If a conflicting DNS record exists by then, the custom-domain attach fails and the
release reports it.

## Company-domain surfaces

| Host                              | `GET /`                   | What it is                                                                                                                     | Class                                      | Migration note                                                                                                                                                           |
| --------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `platform.spineinnovtech.com`     | 200                       | Lovable Platform Spine (A record to Lovable hosting); serves `/mcp` with its own Supabase authorization (2026-11-15 inventory) | Platform Console (legacy) and API endpoint | A second identity authority beside One Auth. Keep until its MCP clients and data move through an approved, readback-verified migration to `platform.spineworkspace.com`. |
| `dev.spineinnovtech.com`          | 200                       | Company site dev lane (`spinemarketing`)                                                                                       | Development environment                    | Not a product surface; do not migrate. The 2026-11-15 inventory row that calls it a Vercel project is outdated.                                                          |
| `test.spineinnovtech.com`         | 200                       | Company site test lane                                                                                                         | Development environment                    | Not a product surface.                                                                                                                                                   |
| `twinchat.spineinnovtech.com`     | 200 ("eve Chat Template") | A chat template on a Vercel project (CNAME to Vercel)                                                                          | Legacy application                         | Candidate for retirement; Twin lives at `app.spineworkspace.com/twin`. Confirm there are no users, then remove the CNAME and the Vercel project.                         |
| `org-memory.spineinnovtech.com`   | NXDOMAIN                  | No DNS record                                                                                                                  | Retired                                    | Nothing left to remove.                                                                                                                                                  |
| `spineos.spineinnovtech.com`      | NXDOMAIN                  | No DNS record                                                                                                                  | Retired                                    | Nothing left to remove.                                                                                                                                                  |
| `zerocustomer.spineinnovtech.com` | NXDOMAIN                  | No DNS record                                                                                                                  | Retired                                    | Nothing left to remove; Customer Zero is a tenant profile, not a fleet.                                                                                                  |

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
- PR #827 (`dev` → `main`, head `5fe66a02`): `ci/circleci: gate` has stayed `pending` since
  10:36 UTC; Vercel (`spinewokspaceplatform`) and GitBook report success. No review decision yet.
- Supported release path when CircleCI cannot publish
  (`docs/operations/circleci-daily-release-policy.md`): after #827 is reviewed and merged, dispatch
  `release-production.yml` on `main` with the exact `main` SHA, the candidate evidence, an explicit
  target list and the production confirmation; it defaults to a dry run and runs through the
  protected `production` environment. The product site needs `web,marketing`: the release planner
  rejects `marketing` alone ("Web and Marketing require a coordinated release") and deploys Web
  first, so the same `main` SHA also releases `apps/web`. It needs GitHub Actions capacity on this
  private repository. Never run it while a CircleCI publisher is active.

## Company site release

- PR [#81](https://github.com/SpineInnovTech/spinemarketing/pull/81) (feature → `dev`) carries the
  homepage revision: one commit, four files, no commits behind `dev`.
- Production is `main`: the live homepage matches `main` (title "Spine InnovTech — Connecting
  Business Context for Humans and AI", the Acme example).
- `dev` is 15 commits ahead of `main` and 7 behind. The 7 are promotion merge commits with no
  content (`git rev-list --no-merges origin/dev..origin/main` is empty), so `dev` contains `main`.
  The 15 are 5 merges and 10 commits from one rollout on 2026-10-28 and 29: the plain-language
  rewrite, the Magic UI section library and T1 homepage, and the new locked homepage canon
  (116 files, +1617/−743), live on `dev.spineinnovtech.com` since 2026-10-29.
- The homepage revision builds on that T1 template, which `main` does not have; cherry-picking it
  onto `main` conflicts in all three code files. A release branch with only the homepage change
  would mean re-implementing it on the old homepage. The realistic release is that rollout plus
  PR #81 through `dev → test → main`, after the founder reviews `dev.spineinnovtech.com`, followed by
  the guarded `npm run deploy:cloudflare` from `main`.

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
