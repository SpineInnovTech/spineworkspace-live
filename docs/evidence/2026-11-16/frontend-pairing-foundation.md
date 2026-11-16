# Frontend pairing foundation — reversible batch

Date: 2026-11-16
Repository: `SpineInnovTech/spineworkspace-live`, branch `claude/festive-gates-qr4fjb`, base `0371405e`
Decision: [ADR-2026-11-16-01](../../canonical/adr/ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md)
Contract: [`contracts/frontend-pairing/`](../../../contracts/frontend-pairing/README.md)

Status vocabulary: **Verified working** · **Implemented but unverified** · **Partially
implemented** · **Missing** · **Blocked**.

## What changed

| Where                       | Change                                                                                                                                                                                                                                              | Reversal                                                                                         |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| This repository             | ADR-2026-11-16-01; pairing contract, manifest schema, example, environment manifests, tool projection; `scripts/validate-frontend-pairing-contract.mjs`; `check:frontend-pairing`; notes in `AGENTS.md`, ADR-2026-11-04-01 and `docs/CHANGELOG.md`. | Revert the commits on this branch. Nothing is merged or deployed.                                |
| Lovable workspace knowledge | Workspace `SpineInnovtech` (`Mf4ZDHnsDeSxhqOEWm6y`): replaced "IntegrateWise Workspace Standards" with the text in `contracts/frontend-pairing/tool-projections/lovable-workspace-knowledge.md`.                                                    | Paste [`lovable-workspace-knowledge.previous.md`](lovable-workspace-knowledge.previous.md) back. |
| Lovable project `fff269a2`  | Draft `drft_01m7hfzw7nfpq9j1xt3hw077ve` ("Spine Beacon pairing proof") created from `4e3545d`. One build request sent to the draft.                                                                                                                 | Reject the draft. The live project and its published site are untouched.                         |

## What did not change

No production DNS record, Worker, Gateway route or configuration, database, migration, secret,
Lovable publication, custom domain or project deletion. The two `Spine's Lovable` workspaces have
empty knowledge and were left as they are. Platform Spine (`d407f1ea`) was inspected only.

## Verification against production

All probes were unauthenticated reads, except one credential-less `POST
app.spineworkspace.com/api/auth/sign-out`, used to read the cookie attributes One Auth emits. It
carried no session and changed no server state.

| Check                                                                                                      | Result                                                                                                                 | Status              |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `GET gateway.spineworkspace.com/api/v1/platform`                                                           | 200, `spineworkspace-platform-contract.v2`, 57 operations, six audiences, four events                                  | Verified working    |
| `node scripts/validate-frontend-pairing-contract.mjs`                                                      | Clean: 27 referenced operations exist in the repository contract with matching method, path, audience                  | Verified working    |
| `node scripts/validate-frontend-pairing-contract.mjs --live`                                               | Clean: all 27 are served by production                                                                                 | Verified working    |
| Pairing module, no credential, against production                                                          | `sign_in_required`; beacon ok, ack ok; no identity, no access, no reads ([result](pairing-live-sign-in-required.json)) | Verified working    |
| Pairing module, invalid credential, against production                                                     | `identity_not_accepted` (Gateway 401); no access, no reads; credential absent from the output                          | Verified working    |
| Pairing module, fixtures: paired, access denied, contract drift, missing required operation, Platform down | 14 of 14 pass (`contracts/frontend-pairing/reference/pairing.checks.ts`). Fixtures, not live evidence.                 | Verified (fixture)  |
| Manifests against `connection-manifest.schema.json` (Ajv, draft 2020-12)                                   | Live and fixture manifests valid                                                                                       | Verified working    |
| One Auth session cookie                                                                                    | `iw_session`: `Domain=spineworkspace.com; Secure; HttpOnly; SameSite=lax`                                              | Verified working    |
| One Auth authorization server (`auth.spineworkspace.com`)                                                  | Metadata 200: authorize, token, dynamic registration, PKCE S256. Tokens target the MCP resource.                       | Verified (metadata) |
| Paired run with a real One Auth session                                                                    | Not run. No session is available to this agent, and the draft host is outside the product domain.                      | Blocked             |

## Compatibility verification of the two bases

### Business Intelligence (`fff269a2`) — Human and AI Workbench

Reusable as it stands: domain-agnostic `$dept` routing, one SDK seam
(`src/integrations/projectionSdk`), one same-origin Gateway proxy (`/api/gateway/$`), a manifest
provider with permission gates, and project doctrine that already forbids direct service calls.

Not conformant, and to be corrected at the SDK seam rather than screen by screen:

1. **Identity is local.** Sign-in is Lovable Cloud. The SDK forwards the Lovable Cloud session token
   to the production Gateway, which does not accept it.
2. **Sample fallback.** When the Gateway refuses a call the SDK returns sample projections behind a
   banner. In practice the published site renders sample data.
3. **Invented paths.** The SDK calls `POST /projections/{name}`,
   `/cognitive/govern/approvals/{id}/decision`, `/cognitive/twin/propose`, `/cognitive/memory/{id}`,
   `/connectors/install`, `/commands/{id}` and `/search`. None is in the platform contract. The
   published equivalents are `projection_compose`, `execution_decide`, `twin_propose` and the
   capability operations.
4. Static business data in `src/lib` (accounts, memory entries, departments) and an in-project MCP.

Verdict: compatible as a base. The pairing proof is additive and does not yet replace 1–4.

### Platform Spine (`d407f1ea`) — Platform Console

Reusable: the `/platform/*` area is already a Gateway client with honest unavailable states and a
verified-actor gate. Not conformant: sign-in is Lovable Cloud; the host `platform.spineinnovtech.com`
is outside the product domain, so no One Auth session reaches it; legacy `/console/*`, `/app`,
organization, billing, connection and record tables and an MCP server with write tools remain live.
Verdict: compatible as a base once identity is handed off through the Gateway and legacy surfaces
are gated.

## Findings that need a decision

1. **Session cookie reaches third-party hosts.** `iw_session` carries the session credential and is
   scoped to all of `spineworkspace.com`. Hosts under that domain served by Lovable (`cs.`,
   `business-cockpit.`, `spine.`), Vercel (`dev.`, `org-memory.`, `spineos.`, `zerocustomer.` and
   others) and Mintlify (`docs.`) receive it on every request from a signed-in browser. Dangling
   records (`twinspace.`, `business-intelligence.`, `portfolio.`, four Vercel hosts answering 404) are
   therefore a takeover risk for the session, not only clutter. Options: remove dangling and
   historical records; keep third-party-hosted frontends on a domain the cookie does not cover and
   give them audience-bound tokens; or narrow the cookie. Any of these is a production change.
2. **Production is behind `main`.** Production serves 57 operations; `main` declares 137. The
   approval console, governance console, keys, developers and configuration-lifecycle operations are
   not live. Pairing v1 needs none of them.
3. **`@spineworkspace/sdk` is not on npm**, although the platform contract tells integrators to
   install it. External frontends cannot consume the SDK today.
4. **One Auth returns to a path, never to another host.** `login?next=` accepts paths on
   `app.spineworkspace.com` only. An externally hosted frontend cannot bring the user back
   automatically.
5. **The Gateway-validated handoff is single-issuer** and pinned in code to Lovable project
   `7961e42c`. `LOVABLE_CLOUD_AUTH_ISSUER` is not configured and migration `041` is not applied.
6. **The Platform does not record frontend registrations.** Step 1 is anonymous. Connection status,
   versions and operational evidence per frontend need the proposed pairing-record operation.

## Lovable proof

Project Business Intelligence, draft `drft_01m7hfzw7nfpq9j1xt3hw077ve`, preview
`https://id-preview-1--fff269a2-7c11-4bab-8c37-c8f1586f5e49.lovable.app/pairing`.

Requested, additive only: `src/lib/spine-pairing/pairing.ts` (the module tested above, sent as an
attachment), `spine-contract.lock.json`, a server function `getPlatformPairing`, a public `/pairing`
page and a doctrine note. No database, sign-in, SDK, navigation or publication change.

**Result.** The founder approved the Lovable agent's plan on 2026-11-16; the agent then built the
draft at commit `104a3dc3` (base `4e3545d5`). Not published. Cost reported by Lovable: 1.9 credits.

| File in the draft                                                 | Review                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/spine-pairing/pairing.ts`                                | Identical to `contracts/frontend-pairing/reference/pairing.ts` apart from formatting (compared token by token).                                                                                                                         |
| `spine-contract.lock.json`                                        | `profileSha256` `b840b83d…3992`, contract v2. Matches `--print-lock`.                                                                                                                                                                   |
| `src/lib/spine-pairing/pairing.functions.ts`                      | One `POST` server function. Reads `cookie` and `host` on the server, prefers the One Auth cookie, then the optional handoff token. Sets `Cache-Control: no-store`. Returns, logs and stores no credential. No database or admin client. |
| `src/routes/pairing.tsx`                                          | Public `/pairing`. No local or session storage, no direct `fetch`, no sample data. The Lovable token is read only when the visitor presses the handoff button.                                                                          |
| `mem/doctrine/beacon-pairing.md`, `mem/index.md`                  | Doctrine note as requested.                                                                                                                                                                                                             |
| `src/routeTree.gen.ts`                                            | Generated route table.                                                                                                                                                                                                                  |
| `package.json`, `src/integrations/supabase/previewAuthStorage.ts` | Not requested. Lovable-managed changes carried by the draft: a tooling version bump (`@lovable.dev/vite-tanstack-config` 2.26.5 → 2.27.1) and a generated preview-host pattern.                                                         |

| Proof check                                | Result                                                                                                                                  | Status                                   |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Signed-out `/pairing` in the draft preview | Lovable agent reports: "Sign-in required", Discovery and Platform ACK ok, contract v2, protected sections blocked.                      | Implemented but unverified by this agent |
| Independent render of the preview          | The preview host answers 401 to an unauthenticated visitor. It needs a Lovable login.                                                   | Blocked                                  |
| New-file type check and lint               | Lovable agent reports pass. Project-wide lint has earlier errors, left untouched.                                                       | Implemented but unverified by this agent |
| Paired run with a real One Auth session    | Not possible on a `lovable.app` host: the One Auth cookie is scoped to `spineworkspace.com`, and the Gateway has no handoff issuer set. | Blocked                                  |

**Success criterion.** Met for discovery, public ACK, fail-closed sign-in and the absence of any
local identity or business-data authority on the proof surface. Not yet demonstrated for
"authenticates through Spine and renders real Platform context": that needs one of the two
approvals in the first row below.

## Approvals this batch leads to

| Approval                                                                                                   | Unlocks                                              |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Publish the proof to a restricted host under `spineworkspace.com`, or configure a Gateway identity handoff | The authenticated half of the success criterion      |
| Gateway change: pairing record, Gateway-composed manifest, frontend registry                               | Platform-side connection status and atomic manifests |
| DNS cleanup of dangling and historical hosts                                                               | Closes finding 1                                     |
| Publish `@spineworkspace/sdk`                                                                              | SDK-based frontends outside the monorepo             |
