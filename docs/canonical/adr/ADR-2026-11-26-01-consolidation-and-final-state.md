# ADR-2026-11-26-01: Consolidation into one repository, the final `apps/` layout, and host-agnostic clients

**Status:** Accepted
**Date:** 2026-11-26
**Decider:** Founder (direction given 2026-11-25 and 2026-11-26: "the platform should be headless and able to
serve the customers' existing workbenches or workspaces"; "Claude, ChatGPT, Vercel, Replit, Lovable, anything can
be used to communicate with the platform"; "bring all code to main and keep main organized as needed for the final
state")
**Amends:** [ADR-2026-11-25-01](ADR-2026-11-25-01-five-application-canonical-monorepo.md) decision 7;
[ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md) decisions 2 and 9, and
two of its open questions
**Keeps:** ADR-2026-11-03-01 (Neon Auth is product login), ADR-2026-11-23-01 (Composio is the default connection
broker), ADR-2026-11-25-02 (marketplace model), Canon §5 standing separations

## Context

Work had spread across six repositories and four tools (Figma Make, Lovable, Grok, Replit), and 29 branches in this
repository, several written by agents that could not reach the organization repository. The founder asked which
repository is final, what the final applications are, and for all work to land on `main`.

ADR-2026-11-16-01 already made the Platform central, headless and authoritative. This record names the clients it
serves, settles two questions that ADR left open, and fixes the one decision of ADR-2026-11-25-01 that contradicted
it.

## Decision

1. **`SpineInnovTech/spineworkspace-live` is the only canonical repository, and `main` its only long-lived branch.**
   Every agent (Claude, Cursor, Grok, Replit, Lovable output) works on its own branch and lands through a pull
   request. `continuity/sessions` is the one exception: it holds session memory, has its own history, and never
   merges. `dev` and `staging` are retired.

2. **The other repositories are reference sources.** Each is harvested by asset type into this repository and then
   archived. Nothing is merged wholesale.

   | Repository | What is taken | Where it goes |
   | --- | --- | --- |
   | `SpineInnovTech/SpinePlatform` (Figma Make) | Account Success screens (45 routes); Developer Studio | `apps/web` per `docs/operations/account-success-workbench-route-map.md`; Developer Studio split between `apps/web` (per domain) and `apps/platform` (platform-wide) |
   | `NirmalPrinceJ/spineworkspace-live` (personal) | The 400-screen inventory and its resolver | Data plus a test that every screen has one owning route in one of the five apps |
   | `NirmalPrinceJ/slate-plum-terra-finch` (Grok) | Recorded actions, human-only approvals, host packages, edge routing worker, skills lock | `packages/contracts`; Connected AI Hosts; host-per-app routing in `services/`; `skills-lock.json` |
   | `NirmalPrinceJ/archive-to-app-bridge-85` (Lovable) | Components that are better than the existing ones | The owning app; Lovable stays a design tool |
   | `NirmalPrinceJ/account-success`, `NirmalPrinceJ/Business_Intelligence` | Decided after review | — |

   Their marketplace layouts and their Clerk sign-in are not ported (ADR-2026-11-25-02; ADR-2026-11-03-01).

3. **`apps/` holds only the five user-facing frontends; workers live in `services/`; shared code in `packages/`.**
   The final layout:

   | Application | Role | Users |
   | --- | --- | --- |
   | `apps/web` | The default Workbench and Customer Zero: 13 domain views, the shared hubs, and the Platform-hosted sign-up, sign-in, consent, onboarding and approval pages | Every business user |
   | `apps/platform` | The console where an organization configures Spine: hosts, integrations, marketplaces, capabilities, members | Founders (owners) and admins |
   | `apps/admin` | Spine InnovTech's internal control plane, built from `apps/platform-console` | Spine InnovTech operators |
   | `apps/marketing` | Public site | Anyone |
   | `apps/docs` | Documentation, API and MCP references | Anyone |

   Every other folder in `apps/` is retired, renamed or moved:

   | Folder | State on 2026-11-26 | Disposition |
   | --- | --- | --- |
   | `activation` | Not deployed; `activation.` and `onboarding.spineworkspace.com` are served by `apps/web` | Retired; onboarding lives in `apps/web` |
   | `auth` | Not deployed; legacy scaffold, not the sign-in owner | Retired; personal sessions and security in `apps/web`, organization grants and clients in `apps/platform` |
   | `one-access` | Not deployed; only forwarded to `/login` and `/signup` | Retired |
   | `one-access-console` | Not deployed; only forwarded to the Platform console | Retired |
   | `connector` | Not deployed; `connector.spineworkspace.com` is served by `apps/web` | Retired; connection management is `apps/platform` Integrate |
   | `portfolio` | Not deployed; a v0 template, not part of Spine | Deleted |
   | `platform-console` | Not deployed as its own Worker | Becomes `apps/admin` |
   | `mcp-servers` | Deployed as `spineworkspace-mcp-gateway` on `mcp-gateway.spineworkspace.com`; the canonical MCP door is `services/mcp-connector` on `mcp.spineworkspace.com` | Retired after the host is verified (ADR-2026-11-12-04); stays until then |
   | `vercel-connect`, `vercel-gateway` | Hono Workers tied to Vercel | Not decided here |
   | `desktop`, `mobile` | Native shells of the Workbench | Not decided here |

4. **Every client is equal; first-party apps get no private door.** The Platform serves any client through one
   published surface: the Gateway API (`/api/v1`, OpenAPI at `/api/v1/platform/openapi.json`), Spine Network MCP
   (`mcp.spineworkspace.com`), One Auth OAuth (`auth.spineworkspace.com`), and the SDK and contracts packages. The
   clients are:

   | Kind | Examples | Reaches the Platform through |
   | --- | --- | --- |
   | AI hosts | Claude, ChatGPT, Cursor, Grok, Devin | Spine Network MCP |
   | Builder tools and customers' own code | Lovable, Replit, v0 and Vercel, Figma Make | Gateway API and SDK, paired per decision 7 of ADR-2026-11-16-01 |
   | Applications a team already uses | Slack, Teams, HubSpot, Salesforce, Notion | Connectors and the Discovery Agent |
   | First-party | `apps/web`, `apps/platform`, `apps/admin` | The same Gateway API and MCP |

   Anything `apps/web` can do, an AI host or a customer-built frontend can do with the same token through the same
   surface. Hosting a frontend on Vercel is a customer's choice; it does not make Vercel a Spine deployment target
   (ADR-2026-11-25-01, decision 6).

5. **One sign-in for every host: One Auth OAuth.** This settles ADR-2026-11-16-01's open question on hosts outside
   `spineworkspace.com`: AI hosts and customer-built frontends use the One Auth OAuth server that the MCP door already
   uses (authorization code with PKCE), with a Workbench audience for frontends. The Gateway does not become a
   multi-issuer verifier. A hosting tool's own sign-in remains at most a Gateway-validated handoff
   (ADR-2026-11-16-01, decision 3), never an authority.

6. **Approval is a Platform-hosted page.** The one step that needs a human screen is approving a governed action.
   The Platform serves it as a page any host can link to; Slack, Teams and mobile may present the same decision
   later. It is not a Workbench-only feature.

7. **`apps/web` keeps the full Workbench.** This settles ADR-2026-11-16-01's open question: `apps/web` does not
   shrink to sign-in and onboarding. It is the default Workbench, one client among many.

## Amendment to ADR-2026-11-25-01, decision 7

"Onboarding belongs to the Workbench only" becomes: **onboarding is a Platform capability, served by Gateway
operations; `apps/web` holds its default screens and is the only first-party app that starts with onboarding.** A
customer who works only in an AI host or a frontend of their own signs up, signs in and onboards through the
Platform-hosted pages. The Platform console still opens without onboarding and only for owners and admins.

## Consequences

- **Acceptance test for headless:** the first working connection is proven from two clients with nothing private.
  Claude through MCP, and one frontend built outside this repository, run read, propose, approve, execute and
  receipt on the same tenant and produce the same evidence.
- Platform logic still inside `apps/web` (about 40 of its 113 server routes, such as onboarding, connections,
  capabilities and marketplace) moves behind Gateway operations. Capability execution and onboarding go first.
- The branch inventory of 2026-11-26 was merged, closed or deleted under decision 1
  (`docs/operations/branch-consolidation-2026-11-26.md`).

## Not decided here

- `vercel-connect` and `vercel-gateway`. Recommendation: replace them with Cloudflare services in `services/`, then
  delete them; `vercel-connect` handles organization installations, so it is replaced before removal.
- `desktop` and `mobile`. Recommendation: freeze both; after the two-client proof, bring them back as thin native
  shells of `apps/web`.
- Clerk sign-in code already on `main` in `apps/web` and the Gateway. Under decision 5 it can only be a validated
  handoff; whether it is kept in that role or removed is the open Clerk decision.
- Whether the 13 domain hosts (`sales.spineworkspace.com` and the others), now attached to the marketing Worker,
  become entrances to the Workbench (ADR-2026-11-12-04).
