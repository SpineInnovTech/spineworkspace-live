# One Auth hand-off destinations: AI hosts, the Human Workbench and approvals

Date: 2026-12-01. Status: plan, approved by the founder for the sign-in branch
(`claude/host-onboarding-handoff`). No deploys and no production config changes without the
founder's approval.

## Why

Users reach SpineWorkspace in two ways: through an AI host marketplace (Claude, ChatGPT: the
Spine Network plugin and connector) and through the landing page. Both must end in the same
place: a signed-in person, in their workspace, in the Human Workbench. Three seams break that
today, and they share one cause: **after sign-in, One Auth can only send people back to a path on
its own origin.**

| Seam | Today | Effect |
| --- | --- | --- |
| AI host sign-up | A signed-in person with no workspace gets a 403 page from the MCP authorization server (`services/mcp-connector/src/lib/oauth-auth-server.ts`) | Every new user from a marketplace is lost |
| Human Workbench sign-in | `SpineInnovTech/human-workbench` sends people to `app.spineworkspace.com/login?next=/workspace/home` | They land in `apps/web`, not back in the Human Workbench |
| Approvals | MCP `approve_action` links to `WEB_APP_URL` + `/workspace/approvals` (`continuity-bridge.ts`) | Claude-proposed actions are approved in `apps/web`, which is being dismantled |

## What already exists (verified on `main` at `5a457962`)

- **The hand-off pattern.** `apps/web/app/auth/platform/route.ts` and
  `apps/web/lib/auth/platform-handoff.ts`: `next` is the path `/auth/platform?target=resume&path=…`;
  after sign-in and a Gateway membership check the route answers 303 to a bounded path on the
  origin in `PLATFORM_CONSOLE_URL`. The destination origin comes only from server config.
- **The return-path rule.** `packages/contracts/src/auth/return-to.ts` turns any allowed absolute
  URL into a path on One Auth's own origin. One Auth never redirects to a URL taken from a request.
- **The approval route.** `/workspace/approvals` is the canonical Human Workbench route
  (`packages/workbench-config/src/domain-shell-ia.ts`, canon 44). The Human Workbench repo renders
  that rail item, but its views are still blank (`projection: null`).
- **The approval API.** The Gateway serves the full human-approval workflow to the `workbench`
  audience: `workspace_approval_review`, `_workflow`, `_decide`, `_outcome`, `_resume`
  (`/api/v1/govern/approvals/{planId}…`, owner or admin membership, `x-expected-workspace-id`).
  `apps/platform` uses it at `/govern/approvals/[planId]`, but that page is not live (below).
- **The live Platform frontend.** `platform.spineworkspace.com` is served by the Lovable app
  `NirmalPrinceJ/archive-to-app-bridge-85` (checked 2026-12-02: `/govern/approvals` answers 404,
  `/platform/*` pages answer). Its sign-in link is always
  `/login?next=/auth/platform?target=integrations` (`src/lib/gateway/platform-entry.ts`), so after
  sign-in everyone lands on Integrations, not the page they asked for. It cannot ask for its own
  pages: the `platform` destination resumes only `apps/platform` roots (`/govern`, `/integrate`, …),
  and the Lovable app's pages live under `/platform/…`.
- **One Worker, two codebases.** `apps/platform` (production env) and the Lovable app both deploy
  the Cloudflare Worker `spineworkspace-platform`. Whichever deploys last serves
  `platform.spineworkspace.com`.
- **The Human Workbench pairing.** It reads the One Auth `iw_session` cookie on its own server and
  calls `GET /api/v1/workbench/actor`; the browser never calls the Gateway
  (`human-workbench/src/server/session.ts`, `platform.json`).

## Design: one primitive

**A One Auth hand-off destination** is a named place One Auth may send a person after sign-in,
membership check and, where needed, onboarding.

- `next` stays a path on One Auth's origin. The path names the destination; it never carries an
  origin.
- Each destination's origin comes only from one server variable, checked the way
  `platformConsoleDestination` checks it today (https; loopback http only outside production; no
  credentials, query or fragment; path `/`). Unset or invalid means 503, not a guess.
- Each destination has its own bounded grammar for what it may resume.

| Destination | Hand-off path | Origin variable | Resumes | Onboarding first |
| --- | --- | --- | --- | --- |
| `platform` (exists) | `/auth/platform?target=…` | `PLATFORM_CONSOLE_URL` | Console pages | No (unchanged) |
| `workbench` (new) | `/auth/workbench?path=/workspace/…` | `HUMAN_WORKBENCH_URL` | Human Workbench pages | Yes |
| `host` (new) | `/auth/host?txn=txn_<32 hex>` | `MCP_OAUTH_ISSUER_URL` | The pending OAuth authorization | Yes |

This is the narrow version of the proposed `GET /api/v1/frontends/registry`
(`contracts/frontend-pairing/README.md`): first-party hosts under `spineworkspace.com`, fixed in
code and config. The registry stays proposed; it is needed only for frontends outside
`spineworkspace.com`, together with workbench-audience OAuth.

## Work

### Phase 1: this repository (branch `claude/host-onboarding-handoff`)

| Task | Where | Change |
| --- | --- | --- |
| A. AI host resume | `services/mcp-connector/src/lib/oauth-auth-server.ts`, `src/lib/access-membership.ts` | A new person (no membership record of any status) keeps the pending authorization (`handoff_until`, one hour) and is sent 303 to `<WEB_APP_URL>/login?next=/auth/host?txn=<id>`; the sign-up link carries the same `next`. Revoked, ambiguous (several workspaces) and shared-email sign-ins keep today's 403 guidance, because web onboarding would not resolve them and the redirect would loop. A consent session that outlives its membership also keeps its 403. With `WEB_APP_URL` unset, keep today's 403. No change to scopes, consent, PKCE or token exchange. |
| B1. Destinations module | `apps/web/lib/auth/handoff-destinations.ts` | Shared origin check (moved out of `platform-handoff.ts`, which then imports it), the `workbench` and `host` grammars and destinations, and `onboardingHandoffPath()` for the two that need onboarding. |
| B2. Routes and onboarding | `apps/web/app/auth/{workbench,host}/route.ts`, `post-auth-destination.ts`, `discover-onboarding.tsx` | One shared route handler, extracted from the platform route, which keeps its behaviour and tests. `workbench` and `host` hand-offs survive sign-in and onboarding as `next`. |
| C. Approval origin | `services/mcp-connector/src/continuity-bridge.ts`, `wrangler.toml` | The approval link uses its own variable, `HUMAN_WORKBENCH_URL`, instead of `WEB_APP_URL` (sign-in). Same value as today (`https://app.spineworkspace.com`), so nothing changes for users until the founder flips it in Phase 3. Path and parameters unchanged. It is a plain deployment variable, like `PLATFORM_CONSOLE_URL`; it joins `config/platform-bindings.yaml` once the Human Workbench host exists. |
| C2. Platform resume root | `apps/web/lib/auth/platform-handoff.ts` | The `platform` destination also resumes `/platform/…` pages, so the live Lovable Platform frontend can send people back to the page they asked for. |

Who writes what: A, B1 and B2 go to DeepSeek V4.1 Flash subagents through opencode; A and B1 run
in parallel, and B2 starts after B1 because it imports B1's API. C and C2 are a few lines and are
written by the orchestrating session. Every subagent change is reviewed and tested before commit.

Tests: the `services/mcp-connector` and `apps/web` suites against their baselines (mcp-connector
47/47 OAuth tests; apps/web has 7 failures that predate this work), plus these paths end to end
in a local run:

1. New user from an AI host: authorize, then sign up, onboard, and land back on the same
   authorization's consent page.
2. Signed-in person without a workspace from an AI host: sign-in creates the workspace (normal
   session exchange), then onboarding, then the same authorization.
3. Signed-out visit to a Human Workbench page: sign in, then back on that page on the Human
   Workbench host.
4. `/auth/platform` links behave exactly as before.

### Phase 1b: the marketing site (`apps/marketing`, spineworkspace.com)

Every platform app is reachable from the marketing site, and every link goes through One Auth, so
marketing never holds an app host (`apps/marketing/lib/platform-app-links.ts`):

| App | From marketing | State |
| --- | --- | --- |
| Human Workbench | sign-in, then `/workspace/my-work` | live; moves to `/auth/workbench` with Phase 3 |
| Platform Console | `/auth/platform?target=integrations` | live (checked 2026-12-02) |
| Connector Marketplace | `/auth/platform?target=marketplace`, from every integration logo on the home page | live (checked 2026-12-02) |
| Agentic Home | shown as coming soon, no link | not open: no sign-in, route or deployment |
| Spine Network (AI hosts) | the `/platform/spine-network` page | live |
| Documentation | docs.spineworkspace.com | live |
| Admin | not offered | internal Spine InnovTech operations console |

The links sit in a new section on `/platform` and in the footer's Platform group; the canon-locked
header and footer group titles are unchanged. A test fails when a new entry in
`PURE_PLATFORM_APPS` has no marketing decision. Integration logos link to the marketplace as a
whole: marketing's 66 logo ids and the provider registry's keys do not match one to one, so
per-connector deep links wait for a mapping table.

### Phase 2: `SpineInnovTech/human-workbench`

1. Sign-in link: `${oneAuthOrigin}/auth/workbench?path=<current path>` instead of
   `/login?next=/workspace/home`, so people come back to the page they asked for.
2. Approvals view at `/workspace/approvals?plan=xpl_…`: server routes that call the Gateway
   approval workflow (review, workflow, decide, outcome) with the session cookie as bearer and the
   actor's workspace as `x-expected-workspace-id`. The browser holds no credential and no decision
   logic. Owner or admin only, as the Gateway enforces.
3. Serve it on a host under `spineworkspace.com`; the `iw_session` cookie does not reach any other
   domain.

### Phase 2b: `NirmalPrinceJ/archive-to-app-bridge-85` (the live Platform frontend)

1. Sign-in link: `/login?next=` + `/auth/platform?target=resume&path=<current /platform/… page>`
   instead of the fixed `target=integrations`. It needs C2 deployed first.
2. Changes go through a branch and a GitHub pull request: pushes to its `main` sync straight into
   the Lovable project.

### Phase 3: configuration (founder approval)

1. Set `HUMAN_WORKBENCH_URL` and `MCP_OAUTH_ISSUER_URL` on the One Auth web app.
2. When the Human Workbench approvals view passes the Gateway workflow end to end, set the MCP
   connector's `HUMAN_WORKBENCH_URL` to the Human Workbench host. From then on `approve_action`
   links open the Human Workbench, and `apps/web` approvals can be retired.

## Decisions

Made by the founder on 2026-12-02:

1. **The Human Workbench is `SpineInnovTech/human-workbench`.** `workbench-config` still calls
   `NirmalPrinceJ/account-success` (cs.spineworkspace.com) "the live Human Workbench"; that entry
   should follow this decision in a separate change.
2. **Review on GitHub.** The live Platform frontend, `NirmalPrinceJ/archive-to-app-bridge-85`, is
   in scope for Phase 2b.
3. **Subagents run DeepSeek V4.1 Flash through opencode**, not the OpenRouter batch.

Still open:

4. **The Human Workbench host** under `spineworkspace.com`, for `HUMAN_WORKBENCH_URL`.
5. **Which codebase owns the `spineworkspace-platform` Worker**: `apps/platform` or the Lovable
   app. Until one is retired, a deploy of either replaces the other.

## Not in this plan

- `services/mcp-gateway/src/tools/dispatch.ts` hard-codes a second approval link
  (`app.spineworkspace.com/workspace/approvals?planId=…`, a different parameter name). Align it
  with `continuity-bridge.ts` or retire it; that needs its owner.
- Moving One Auth out of `apps/web`. The new module is framework-free so it can move with it.
- Frontends outside `spineworkspace.com`, the frontend registry and workbench-audience OAuth.

## Risks

- **Open redirect.** Mitigated by design: no origin ever comes from a request, each grammar is
  exact (canonical-form comparison, as `platformHandoffPath` does), and credential-like
  parameters are rejected.
- **A lost authorization.** The pending authorization now lives up to one hour. Its PKCE binding
  and login-binding cookie are unchanged, so a stolen `txn` id alone cannot complete it.
- **Two meanings of one variable.** Today `WEB_APP_URL` means both "One Auth" and "where approvals
  happen". Task C separates them before they diverge.
