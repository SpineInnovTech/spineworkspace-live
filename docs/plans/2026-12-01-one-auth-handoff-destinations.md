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
  `apps/platform` already uses it at `/govern/approvals/[planId]`.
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
| A. AI host resume | `services/mcp-connector/src/lib/oauth-auth-server.ts` | No membership: keep the pending authorization (`handoff_until`, one hour) and answer 303 to `<WEB_APP_URL>/login?next=/auth/host?txn=<id>`; the sign-up link carries the same `next`. With `WEB_APP_URL` unset, keep today's 403. No change to scopes, consent, PKCE or token exchange. |
| B1. Destinations module | `apps/web/lib/auth/handoff-destinations.ts` | Shared origin check (moved out of `platform-handoff.ts`, which then imports it), the `workbench` and `host` grammars and destinations, and `onboardingHandoffPath()` for the two that need onboarding. |
| B2. Routes and onboarding | `apps/web/app/auth/{workbench,host}/route.ts`, `post-auth-destination.ts`, `discover-onboarding.tsx` | One shared route handler, extracted from the platform route, which keeps its behaviour and tests. `workbench` and `host` hand-offs survive sign-in and onboarding as `next`. |
| C. Approval origin | `services/mcp-connector/src/continuity-bridge.ts`, `wrangler.toml` | The approval link uses its own variable, `HUMAN_WORKBENCH_URL`, instead of `WEB_APP_URL` (sign-in). Same value as today (`https://app.spineworkspace.com`), so nothing changes for users until the founder flips it in Phase 3. Path and parameters unchanged. |

Who writes what: A, B1 and B2 go to DeepSeek V4.1 Flash subagents as one batch, with briefs that
carry the files each may change; B2 imports B1's API exactly as its brief specifies. C is a few
lines and is written by the orchestrating session. Every subagent change is reviewed and tested
before commit.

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

### Phase 2: `SpineInnovTech/human-workbench`

1. Sign-in link: `${oneAuthOrigin}/auth/workbench?path=<current path>` instead of
   `/login?next=/workspace/home`, so people come back to the page they asked for.
2. Approvals view at `/workspace/approvals?plan=xpl_…`: server routes that call the Gateway
   approval workflow (review, workflow, decide, outcome) with the session cookie as bearer and the
   actor's workspace as `x-expected-workspace-id`. The browser holds no credential and no decision
   logic. Owner or admin only, as the Gateway enforces.
3. Serve it on a host under `spineworkspace.com`; the `iw_session` cookie does not reach any other
   domain.

### Phase 3: configuration (founder approval)

1. Set `HUMAN_WORKBENCH_URL` and `MCP_OAUTH_ISSUER_URL` on the One Auth web app.
2. When the Human Workbench approvals view passes the Gateway workflow end to end, set the MCP
   connector's `HUMAN_WORKBENCH_URL` to the Human Workbench host. From then on `approve_action`
   links open the Human Workbench, and `apps/web` approvals can be retired.

## Decisions for the founder

1. **The Human Workbench host.** `workbench-config` gives `cs.spineworkspace.com` to
   `NirmalPrinceJ/account-success` ("the live Human Workbench"), while the pairing manifest names
   `SpineInnovTech/human-workbench` as the Human Workbench. One name should mean one thing; the
   host follows from it.
2. **Where code lands.** `main` names Bitbucket as the only source remote (`5a457962`), but GitHub
   `main` still receives the same commits. Say whether the sign-in branch is reviewed on GitHub or
   Bitbucket.
3. **Who writes it.** The prepared DeepSeek V4.1 Flash batch tasks need OpenRouter credits; the
   opencode subagent runs the same model without them, at the non-batch price.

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
