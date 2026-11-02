# Grok host → workspace review (2026-11-02)

This note records what was proven in code and what was not done with the founder's mailbox.

## Intended account

- Person: the Spine InnovTech founder (`nirmpapri@gmail.com`).
- Tenant: a normal Spine InnovTech organization, with the founder as owner.
- No Customer Zero branch was added for this path.

## Grok connector setup

xAI's connector docs (https://docs.x.ai/grok/connectors, updated 2026-10-10) say:

1. Open `grok.com/connectors`.
2. Choose New Connector, then Custom.
3. Enter a public HTTPS MCP URL and complete that server's authentication.
4. Grok discovers the tools and can call them. Built-in connectors, including Gmail, use Grok's own OAuth. SpineWorkspace must not receive those credentials.

The MCP URL to enter is `https://mcp.spineworkspace.com/mcp`.

Remote MCP, including the xAI API remote-MCP tool, supports Streaming HTTP and SSE. Authentication is either the server's OAuth flow or a bearer token supplied by the caller. The custom-connector page does not document a separate API-key field. The path that matches the docs is the MCP OAuth challenge.

## MCP auth method

Spine's source accepts both the origin resource and the path-scoped resource `https://mcp.spineworkspace.com/mcp`. An unauthenticated `POST /mcp` in source returns 401 with:

`WWW-Authenticate: Bearer resource_metadata="https://mcp.spineworkspace.com/.well-known/oauth-protected-resource/mcp"`

That metadata document sets `resource` to `https://mcp.spineworkspace.com/mcp`.

Live recheck on 2026-11-02, 12:34 PM IST, against production. The worker health document says `environment` is `prod`.

- `GET /.well-known/oauth-protected-resource` returned 200. `resource` was the origin only. `scopes_supported` includes `continuity:observe`.
- `GET /.well-known/oauth-protected-resource/mcp` returned 404 `{"error":"Not found"}`.
- `POST /mcp` and `POST /` with `tools/list` and `initialize` returned 401. `WWW-Authenticate` pointed `resource_metadata` at the origin document, not the `/mcp` document.
- `Authorization: Bearer` with a non-token and `X-MCP-Key` with a non-key both returned 401 `invalid_token`, still citing the origin metadata.
- `GET /sse` returned 200 and an SSE endpoint event. `POST /sse/message` without a token returned 401. SSE does not list or call tools anonymously.
- `GET https://auth.spineworkspace.com/.well-known/oauth-authorization-server` returned 200. Grant types listed are `authorization_code`, `client_credentials`, and `refresh_token`. `scopes_supported` there does not include `continuity:observe`. PKCE method is `S256`.
- `POST /oauth/token` with `grant_type=client_credentials` and no client secret returned 401 `invalid_client`: "Registered confidential client authentication is required".
- A public dynamic registration with no requested scope returned 201 and the default scope string `mcp:tools mcp:resources continuity:read`. No client secret was issued. That registration does not include `continuity:observe`, so it cannot call `store_in_spine`. The redirect used was `https://example.invalid/callback`. Client id: `dyn_9a23e189424a4b93`. It was not deactivated.
- `mcp.test.spineworkspace.com` and `mcp.dev.spineworkspace.com` do not resolve.

Grok sign-in was not completed. Source serves path-scoped metadata for `https://mcp.spineworkspace.com/mcp` and would advertise that URL in the 401 challenge. The live worker does not. No production publish was done.

`host_adapter=grok` is added only while minting the access token, and only when `oauthClientHostId(clientId)` returns `grok`. That function checks the client id string for `grok` or `xai`. It does not read `client_name`, and it does not read the tool argument `host`. Public registration assigns `dyn_` plus random hex, so a client named `grok-custom-connector` does not receive the claim. Any registered client whose id itself contains `grok` or `xai` would receive it with no further proof. That is not fixed in this change.

## Tool

`store_in_spine` is named in the live `GET /health` catalog (29 tools, production). Calling it still requires a bearer token. With only `continuity:read`, the tool is not in scope.

`store_in_spine` is granted by `continuity:observe` together with `source_plane=host`.

A Gmail record must include:

- `host` is verified as `grok` from the token, not from the caller alone
- `provider` = `gmail`
- `provider_object_id` = Gmail message id
- `observed_at`
- `observation.consent` = true
- `observation.thread_id`, `observation.subject`, `observation.participants`
- no credential-shaped fields

The receipt is `observation_queued`, `governance_state=pending_review`, `canonical=false`. The handler sends a Flow C envelope to `PIPELINE_QUEUE`. It does not write a canonical Spine entity.

## Identifiers

| Item | Value |
| --- | --- |
| Tenant ID | Not created. No live workspace call was made. |
| Work ID | Not created. |
| Review record IDs | Not created. |
| Spine entity IDs | Not created. Promotion was not run. |
| Gmail message IDs | None. The mailbox was not read. |

## Projection and cross-tenant check

Not run. There is no promoted record to project, and no second test user was signed in.

## Screenshots

None. The live deployment is behind Vercel SSO, and the founder review screen was not opened.

## Prompt for the founder

Use this only after Grok shows the Spine Network tools, including `store_in_spine`. Do not paste mailbox passwords or OAuth tokens.

```text
Using my Gmail connector, find 3 to 5 threads with Senthil Kumar A about Spine InnovTech company setup (incorporation, YC application, or roles). For each thread, call store_in_spine once with source_plane=host, host=grok, provider=gmail, content_type=external_signal, provider_object_type=message, provider_object_id set to the Gmail message id, observed_at set to the message time, and observation.consent=true. Put the thread id, subject, participants, and a short summary in observation. Do not include tokens, passwords, or raw credentials. Stop after the tool receipts. Do not send email.
```

Tenant and workspace on a queued envelope come from the verified session (`tenant_id`, `workspace_id`). The caller does not supply them. A Work item id is not created at intake.

## Timeboxes

- Hour 2 (12:34 PM IST): Grok cannot complete sign-in. Exact live error for `https://mcp.spineworkspace.com/mcp` is HTTP 404 on `/.well-known/oauth-protected-resource/mcp`. The 401 challenge cites the origin metadata instead. Streaming HTTP, SSE message posts, bearer, `X-MCP-Key`, and client-credentials without a secret were all refused. TEST and dev hostnames do not resolve.
- Hour 4: no Grok call reached workspace review. The local contract test builds a pending-review envelope only.
- Hours 6, 8, 10, and 12: real threads, promotion, Workbench reload, and a second-tenant check were not run.

## Two-minute recording script

Record this only after the path-scoped metadata is on the worker Grok uses and Grok lists `store_in_spine`. Do not create a reviewer login for this workspace.

1. Grok, connectors open. Show the Gmail connector already connected, then the custom connector URL `https://mcp.spineworkspace.com/mcp` after sign-in. Blur the account address and any consent screen.
2. Paste the prompt above. Show Grok call `store_in_spine` and the receipts (`observation_queued`, `pending_review`). Blur subjects if they name people or companies beyond the Work title.
3. Workbench, same workspace. Open review, show the Grok · Gmail rows, and approve them. Blur message bodies and participant addresses.
4. Open the Work item "Company setup: Spine InnovTech". Reload. The threads show source Grok · Gmail, time, and participants. Blur the same fields. Stop. Do not send a follow-up.

## Production deploy attempt (2026-11-02, 1:15 PM IST)

The founder approved a production deploy of `services/mcp-connector` and the auth service only. No worker was published.

Wrangler 4.76.0 reports "You are not authenticated." `CLOUDFLARE_API_TOKEN` is unset. The Cloudflare connection was declined, so live version ids could not be read and are not recorded here. There is no rollback id to restore.

The path-scoped metadata is in commit `104864986a45155762704fa07d78177dc363a97d` ("Accept the ChatGPT MCP endpoint as an OAuth resource"). It is an ancestor of this branch. Pull request #772 is not merged to `dev`. Deploying this branch would publish `026b47d2ae875383a6f2c7e5fcbb9b9aac0d0a54`, which includes #772.

`https://mcp.spineworkspace.com` is the `spineworkspace-mcp-connector` worker (`env.prod` in `services/mcp-connector/wrangler.toml`). Its current source returns 200 for `/.well-known/oauth-protected-resource/mcp` and cites that URL on a `/mcp` 401. The live worker does not.

`https://auth.spineworkspace.com` is a route on the gateway worker `spineworkspace-gateway`, not a separate auth worker. The authorization-server document is built in `services/gateway/src/index.ts`. Current source lists `continuity:observe` (commit `6024df84d71a79343c7331cdcd29533dc12a2aa3`). The live document does not. `/oauth/*` is proxied to the MCP connector; the metadata document is not. Gateway, web, marketing, and mcp-gateway were not deployed. Neon migrations 107 and 108 were not touched. Pull request #761 was not merged.

The probe client `dyn_9a23e189424a4b93` (`grok-custom-connector`, redirect `https://example.invalid/callback`) is still active. Deactivation needs the production OAuth client store.

## What was not proven

- Grok completed OAuth against the live MCP server.
- Grok listed tools for this founder inside Grok.
- Any real Gmail thread was relayed.
- A person approved a record.
- The memory promoter wrote a Spine entity.
- The Workbench showed those threads after reload.
- Another tenant was denied.
- A second Grok connector (Calendar or Drive) and a Twin draft in `pending_approval`.
