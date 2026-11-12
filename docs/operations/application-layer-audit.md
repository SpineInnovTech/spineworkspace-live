# Application layer audit (`apps/*`)

Date: 2026-11-12 · Candidate: `dev` @ `00074375` + PR #802 · Trace: SPINE-UI, SPINE-AUTH, SPINE-ECO, SPINE-OPS
Method:
- Repository inventory: package manifests, routes, tests, deploy configs, READMEs.
- Read-only production checks: Worker custom domains, DNS and the latest deployments.

Evidence levels follow the [platform readiness audit](platform-readiness-audit.md) (S, L, D, V).

## Production host map (verified 2026-11-12)

| Host(s) | Served by | Latest deployment |
| --- | --- | --- |
| `app`, `activation`, `connector`, `marketplace`, `onboarding` | `apps/web` (Worker `spineworkspace-web`) | 10 Nov 08:05 |
| `platform` | `apps/platform` (Worker `spineworkspace-platform`) | 10 Nov 08:05 |
| apex, `www`, 16 solution hosts | `apps/marketing` (Worker `spineworkspace-marketing`) | 10 Nov 08:05 |
| `mcp` | **`services/mcp-connector`** (Spine Network MCP) | 1 Nov |
| `mcp-gateway` | `apps/mcp-servers` (Worker `spineworkspace-mcp-gateway`) | 1 Nov |
| `auth`, `gateway` | `services/gateway` (OAuth issuer and API) | 10 Nov |
| `docs` | Mintlify (CNAME), from `apps/docs/docs.json` | n/a |
| `dev.spineworkspace.com`, `spineworkspace.dev` | Vercel project `spineworkspace-live` (web, marketing, gateway transport, connect) | 5 Nov CLI deploy |
| `console`, `one-access`, `one-access-console`, `mobile`, `desktop` | No DNS record | — |

## Applications

| App | Purpose (as built) | Size: files / tests / pages / API routes | Production | Level | Verdict |
| --- | --- | --- | --- | --- | --- |
| `web` | Workbench **and** most of the platform's user-facing flows: sign-in and sign-up, the consent-review hand-off, onboarding and activation, connections and marketplace, per-user Vercel Connect, a second Console at `/platform` | 1,916 / 309 / 68 / 114 | Yes (5 hosts) | D (10 Nov build; later source unpublished) | Split before any move (see boundary) |
| `platform` | Customer Platform Console: about 50 route areas (organization, members, roles, integrate, connections, capabilities, governance, pipelines, twin, health and more) | 485 / 88 / 131 / 40 | Yes (`platform`) | D; 22 of 59 destinations were placeholders on 10 Nov | Platform-owned; the home for integration administration |
| `platform-console` | Internal operator console (Spine InnovTech operations) | 65 / 9 / 29 / 1 | No host | S/L | Platform-owned; distinct from the customer Console |
| `auth` | Legacy auth UI scaffold. Its README says: do not deploy or extend | 19 / 0 / 11 / 0 | No | S | Not identity infrastructure today (see boundary) |
| `one-access` | Legacy entry that redirects `/sign-in` and `/sign-up` to web | 22 / 3 / 3 / 11 | No | S | Retire |
| `one-access-console` | Compatibility shim redirecting `/grants` and `/connections` to the Console | 17 / 1 / 10 / 0 | No | S | Retire |
| `connector` | Legacy development surface; web owns `connector.spineworkspace.com` | 25 / 1 / 10 / 3 | No | S | Retire |
| `activation` | First-run journey; web owns `activation` and `onboarding` | 16 / 0 / 5 / 2 | No | S | Retire |
| `mcp-servers` | MCP gateway Worker at `mcp-gateway`. Its README wrongly claims `mcp.spineworkspace.com` | 21 / 3 / 0 / 0 | Yes (`mcp-gateway`) | D (1 Nov) | Decide: merge into `services/mcp-connector` or retire; fix the README |
| `mobile` | Expo companion (stub) | 7 / 0 / 0 / 0 | No | S | Prototype; out of readiness scope |
| `desktop` | Electron shell around the web app (stub) | 3 / 0 / 0 / 0 | No | S | Prototype; out of readiness scope |
| `portfolio` | Unrelated v0 "Creative Portfolio" template | 23 / 0 / 1 / 0 | Unclear (proxied placeholder record) | — | Remove from this repository |
| `docs` | Product documentation (Mintlify) plus an unused Next.js shell | 19 / 0 / 10 / 0 | Yes (Mintlify) | D | Keep Mintlify; drop the unused shell |
| `marketing` | Public site, pricing, solution pages, contact and waitlist | 191 / 29 / 32 / 1 | Yes (18 hosts) | D | Low coupling; first to move |
| `vercel-gateway` | Private transport from Vercel frontends to the Gateway | 2 / 1 / 0 / 0 | Vercel (dev hosts) | L | Platform-owned |
| `vercel-connect` | Credential-bearing egress for Vercel Connect (PR #802) | 4 / 2 / 0 / 0 | Not yet | L | Platform-owned |

## Overlapping responsibilities

1. **Three consoles.**
   - `apps/platform` at `platform.*`.
   - A working Console inside `web` at `app.*/platform` (about 800 lines across two pages), plus `web/admin`.
   - `apps/platform-console` (operator, no host); `one-access-console` only redirects.
2. **Identity in three places.** Real sign-in and sign-up live in `web`. The OAuth issuer is the Gateway (`auth.*`). `apps/auth` and `apps/one-access` are legacy scaffolds.
3. **Integrations in five places.**
   - `web` routes: `connections`, `connectors`, `connect`, `marketplace`, `integrations`, `capability`.
   - Console areas: `connections`, `integrate`, `extensions`, and redirects for `connectors` and `marketplace`.
   - Legacy `apps/connector` and `apps/activation`.
   - The Gateway owns the data. The unified registry (`GET /api/v1/connections`) now provides one read model.
4. **Two MCP Workers.** `services/mcp-connector` (`mcp.*`, the real Spine Network MCP) and `apps/mcp-servers` (`mcp-gateway.*`).
5. **Onboarding in three places.** `web` (served hosts), the Console's `onboarding` (73 lines) with its `activation` redirect, and legacy `apps/activation`.
6. **Inside the Console.** `configuration` and `configure`, `developer` and `developers`, and `connections`, `integrate` and `extensions` are each separate real pages for one responsibility.

## Missing UI capabilities

| Capability | Owner after this audit | State |
| --- | --- | --- |
| One connections view (both ownership modes, freshness, status) over `GET /api/v1/connections` | `apps/platform` `connections` | Built in PR #802 (L); not published |
| Organization installation admin: bind, disable, enable, sync, status | `apps/platform` `integrate` | Built in PR #802 (L); not published |
| MCP host delegations: list and revoke, effective at once | `apps/platform` `hosts` + Tenants + MCP | Revocation not linked to MCP tokens (HC-02b) |
| Per-user Vercel Connect authorization in production | `apps/vercel-connect` | Runs in `web`, which production serves from Cloudflare, so tokens cannot be minted |
| Audit view across decisions and actions (PL-13) | `apps/platform` `audit` | Not verified |
| Release and deployment visibility | `apps/platform-console` | Not verified |
| Twin Home as a customer destination | Product (`web`) | Not verified |
| 22 placeholder Console destinations (10 Nov) | `apps/platform` | Open |

## Integration gaps between the four domains

- **One Auth ↔ Spine Network MCP.** Membership is now re-checked on every OAuth call (PR #802, unpublished). Console revocation of a host's consent still does not stop that host's tokens.
- **One Auth ↔ product.** The sign-in and sign-up UI lives in the product app, and both the Console and Spine Network MCP send people there. MCP consent itself stays with the authorization server; `web` only hosts a hand-off page to the Console's consent review. One Auth has no platform-owned user interface that a third-party frontend could reuse.
- **Spine Intelligence Platform ↔ Workbench.** Two Console implementations diverge. `web` calls many platform capabilities through its own route handlers rather than a published SDK contract.
- **Spine Network MCP ↔ Workbench.** Host connections are not visible to users. The registry's phase 2 adds host consents through the Tenants owner.
- **Integrations ↔ hosting.** Vercel Connect needs a Vercel runtime, but the product runs on Cloudflare. Organization installations solve this through `vercel-connect`; per-user flows still need to move there.

## Repository boundary (founder decision of 2026-11-12)

**Decided and enforced:** [ADR-2026-11-12-03](../canonical/adr/ADR-2026-11-12-03-platform-repository-and-product-separation.md)
records the decision, the move criteria and the sequence. Architecture rule R25 holds import coupling to a
ledger that only shrinks (262 entries on 2026-11-12; `pnpm run report:repository-boundary`). The assessment
below is the analysis that led to it.

**The target is right:** an independently deployable, commercially consumable platform, with SpineWorkspace as its first-party customer through authenticated APIs, MCP and the SDK. That is also what PL-10 (headless access) requires.

**Four corrections to the proposed mapping:**

1. **`apps/platform` is not the headless runtime.** It is the customer Platform Console (a user interface). The headless APIs and runtime are `services/*`: Gateway, Tenants, Pipeline, Govern, Hermes, MCP and others. Keep `apps/platform` in the platform repository as the platform's administration UI.
2. **`apps/auth` is not One Auth today.** It is a legacy scaffold its README forbids deploying. One Auth is the Gateway (verification and OAuth issuer), Tenants (membership and consent), and the sign-in, sign-up, consent and invitation pages inside `web`. Retaining `apps/auth` only helps if those 13 pages and the session routes move into it first.
3. **`apps/mcp-servers` is not the Spine Network MCP runtime.** `services/mcp-connector` serves `mcp.*`. `apps/mcp-servers` is a separate gateway Worker whose role needs a decision.
4. **`apps/web` is about half platform.** About 60 of its 114 API routes are platform concerns (onboarding, connections, connectors, auth, capability, marketplace, connect, MCP, webhooks). It also holds `lib/connect`, the session and gateway clients, and a second Console.

**Recommended sequence**, so that no existing end-to-end flow breaks:

1. **Draw the boundary inside this repository first.**
   - Add an architecture rule: product apps may reach the platform only through `@spineworkspace/sdk`, published contracts and HTTPS/MCP, never through internal imports.
   - Assign code owners per side.
2. **Extract platform pieces from `web`:**
   - Identity pages and session routes go to `apps/auth`, which becomes the One Auth UI on one host.
   - Integration route handlers go to the Gateway or Console.
   - Per-user Connect goes to `vercel-connect`.
   - `web`'s `/platform` and `/admin` redirect to `platform.*`.
3. **Retire** `one-access`, `one-access-console`, `connector` and `activation`. **Remove** `portfolio`. **Decide** on `mcp-servers`.
4. **Move `marketing`** first: low coupling, no identity. Its release must be separated, because Web and Marketing share one release lane and script.
5. **Move `web`** after the first live journey (IN-07 or E2E-01). It then consumes the platform the same way any customer frontend would.

## Boundary

Read-only audit. No application, host or deployment was changed. Purposes come from code, READMEs and the
production host map; completeness of individual pages beyond these facts was not assessed.
