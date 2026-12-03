# Onboarding, integrations and MCP activation — design spec

Date: 2026-12-02
Status: design spec. No screen implemented, no UX Pilot project touched.
Companion to `docs/design/ux-pilot-platform-master-prompt.md`. Every endpoint named here exists in the Gateway today;
every state named here must be reachable in the design.

---

## 1. Principle

A SaaS onboarding has one job: **get the customer to their first piece of real work, with their own data, in one
sitting, without lying to them about what is connected.**

That gives four rules:

1. **One entry decision.** `GET /api/v1/entry` returns `decision: "onboard" | "resume"` with `next_actions`. The UI
   never guesses where a user belongs; it asks the Gateway and follows the answer.
2. **Resumable, always.** Every step writes durable state (`/api/v1/onboarding/workspace`, `/onboarding/schema`,
   `/activation/runs`). Closing the tab loses nothing; returning lands on the exact next step, not the start.
3. **Partial is a state, not a failure.** Not connected, not authorised, not activated, degraded — each has a look and
   a next action. Grey "coming soon" placeholders are forbidden.
4. **Never imply more than is true.** A connector that is authorised is not syncing. A server that is installed is not
   authorised. An agent that is configured has not executed.

## 2. The canonical journey (platform + workbench, both licensed)

| # | Screen | The user does | Gateway contract | Advances only when |
| --- | --- | --- | --- | --- |
| 1 | Landing → Sign in / Sign up | email or SSO | `POST /api/v1/auth/signup`, `/auth/login`, `/auth/oauth/*` | credential verified |
| 2 | Verify | email code / link | `GET /api/v1/auth/me` | email verified |
| 3 | Create organisation | name, org type (product / service), industry | `POST /api/v1/onboarding/workspace` | org + primary workspace exist |
| 4 | Your role | department, role, responsibilities | `POST /api/v1/onboarding/workspace` (work profile) | role recorded |
| 5 | Base Spine | *(no input — a visible moment)* "Your schema is provisioned" | `GET /api/v1/onboarding/schema?provision=base` | Base Spine v1 exists for the workspace |
| 6 | Connect your first app | pick a provider, authorise | `GET /api/v1/activation/sources`, then provider OAuth | connection recorded as `authorized` |
| 7 | First sync | progress with per-object counts | `POST /api/v1/activation/runs` | run completes or partially fails |
| 8 | Review what arrived | entities, counts, samples, provenance | `/activation/runs/{id}` + context views | user accepts, or fixes a mapping |
| 9 | Discover capabilities | what this connection unlocked | `/api/v1/capabilities`, `/capabilities/resolve` | at least one capability enabled |
| 10 | MCP and AI hosts | install a server, authorise, see discovered tools | `/api/v1/mcp`, `/mcp-inventory`, `/mcp-pool` | tool list read back |
| 11 | Invite your team | emails, roles | org membership (Platform Console) | invitations sent/skipped |
| 12 | Land in work | Workbench home **or** Platform overview | `/api/v1/workbench/actor`, `GET /api/v1/entry` | first-run checklist visible |

Step 12 branches on entitlement: a Platform-only customer lands on the Platform overview with the checklist "connect a
source → activate a capability → create an API key"; a Workbench customer lands on Today with real work.

## 3. Variants that must be designed, not improvised

| Variant | Entry | Difference |
| --- | --- | --- |
| Invited member | invite link | Skip org creation; show the inviting org, the role offered, and an explicit "join" — never auto-join a tenant |
| Returning user, existing org | `/entry` → `resume` | Straight to last active work context; onboarding screens never reappear |
| Platform-first customer | Platform-only entitlement | No Workbench copy anywhere; the checklist is API/MCP-shaped |
| Headless / MCP-only customer | no product session in the UI | Onboarding exists as console screens: create workspace → create key → authorise host → see first call |
| SSO / no password | `/auth/oauth/*` | No verify step; org comes from the IdP claim, with an explicit confirm |

## 4. Connecting an application

Four connection classes, one ladder. The ladder is the design:

```
catalogued → installed → authorised → connected → syncing → synced → capability discovered → execution ready
                                     ↘ degraded   ↘ revoked   ↘ failed
```

| Class | How the user authorises | What the UI must show |
| --- | --- | --- |
| Provider OAuth (HubSpot, Salesforce, Google, Microsoft) | redirect + consent screen | scopes requested, the account chosen, expiry, reconnection |
| Managed host connector (Composio-managed) | host consent, tenant-bound | which host holds the credential, that Spine stores no secret |
| Native / host-managed (MCP host owns credentials) | host-side consent | "authorised in <host>", no credential field anywhere |
| Webhook / API key | paste key or copy webhook URL | masked value, last delivery, rotation |

Every connection screen carries: **what it reads**, **what it can write**, **who authorised it**, **when it expires**.

## 5. MCP activation — the honest ladder

1. **Discover** — server in the catalogue, with publisher, version, transport, tools count, permissions.
2. **Install** — into *this tenant's* MCP Pool (`/api/v1/mcp-pool`). Say "installed for Acme", never "installed".
3. **Authorise** — OAuth (browser, paste-the-code for headless) or API key. Show the exact scopes.
4. **Verify tools** — read the tool list back (`tools/list`); display names and schemas. If it cannot be read, the
   server is `installed, not verified` — not "ready".
5. **Bind capabilities** — which discovered tools become platform capabilities, and which roles may use them.
6. **Execution readiness** — a capability is `execution ready` only after a real call and readback. Until then:
   `authorised, unexecuted`.

Design the difference between *available*, *installed*, *authorised*, *connected*, *tool-verified* and *execution
ready* as six visually distinct badges, because customers conflate them and then blame the platform.

## 6. First-run checklist

A persistent, dismissible panel — never a modal prison — with five items and honest completion:

1. Organisation and workspace — done at step 3.
2. First source connected — link to step 6.
3. First sync reviewed — link to step 8, shows counts.
4. Capability activated — shows which.
5. Team invited **or** API key created — either satisfies it.

Each row shows its own state: not started · in progress · done · blocked (with the reason and the owner to fix it).

## 7. Failure and edge matrix

| Situation | What the user sees | Never |
| --- | --- | --- |
| Consent denied at provider | "Not connected — you declined access", retry CTA | a spinner that never ends |
| OAuth code expired | one-click restart, no re-typing | a dead-end error page |
| Wrong tenant / membership revoked | "This workspace is no longer yours", switch-workspace | silent redirect to a default tenant |
| Insufficient role to connect | why, and who in the org can | a disabled button with no explanation |
| Provider rate-limited / 5xx | retry with backoff notice and last attempt time | fake "synced" |
| Gateway 503 | "Platform unavailable", local state preserved | partial data presented as complete |
| Schema propagation pending | "Schema updating — your first work lands shortly" | an empty workbench with no explanation |
| MCP server unreachable | installed + unverified, with the failing check | "ready" |

## 8. Screens to design

Onboarding 1–12 above, plus: invitation accept, org switcher when a user belongs to two orgs, workspace creation
within an existing org, connector detail (4 classes), connection health & reconnection, sync run detail with per-object
counts, mapping review, capability discovery, capability detail with roles, MCP catalogue, MCP server detail (6
badges), tool list & schema viewer, capability binding, AI host authorisation, API key creation, checklist panel, and
the four empty states (no source, no capability, no key, no team).

## 9. Contracts

`/api/v1/entry` · `/auth/signup` · `/auth/login` · `/auth/me` · `/auth/oauth/*` · `/onboarding/workspace` ·
`/onboarding/schema` · `/onboarding/activation` · `/activation/sources` · `/activation/runs` · `/capabilities` ·
`/capabilities/resolve` · `/capabilities/status` · `/mcp` · `/mcp-inventory` · `/mcp-pool` · `/workbench/actor` ·
`/auth/handoff/issue` · `/auth/handoff/redeem`

Where a contract does not yet return what a screen needs, the screen ships with that field as **not observed** and a
named gap — not with invented content.
