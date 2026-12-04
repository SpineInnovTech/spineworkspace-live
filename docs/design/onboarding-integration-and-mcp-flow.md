# Onboarding — short flow

Date: 2026-12-02
Status: design spec, simplified on request. No screen implemented.
The longer twelve-step journey is retained at
[`onboarding-integration-and-mcp-flow-full.md`](onboarding-integration-and-mcp-flow-full.md); this file is the flow
to design.

---

## 1. The rule

**Four screens, under three minutes, ending with a real connection.** Everything else — capabilities, MCP servers,
invitations, API keys — is an in-product checklist row, not a gate.

If a customer can sign in, name their workspace, connect one host or integration, and land on a screen showing their
own data, onboarding succeeded.

## 2. The flow

| # | Screen | The user does | Contract | Advances when |
| --- | --- | --- | --- | --- |
| 1 | **Sign in** | email + code, or SSO | `POST /auth/signup`, `/auth/login`, `/auth/oauth/*` → `/auth/me` | credential verified |
| 2 | **Name your workspace** | workspace name, and one choice: *Business work* or *Platform only* | `POST /onboarding/workspace` — creates organisation, primary workspace and Base Spine v1 in one call | workspace exists |
| 3 | **Connect** | picks a host connector or an integration and authorises it — **or** skips | `/activation/sources` → provider OAuth / host consent → `POST /activation/runs` | connected, or explicitly skipped |
| 4 | **Land** | arrives in the product with a three-item checklist | `GET /entry`, `/workbench/actor` | first-run panel visible |

Step 2 absorbs what used to be four screens (organisation, type, industry, role). Industry and role are asked **later,
in context**, when they change something visible — a template or a domain module. Skipping is always allowed and never
loses data.

## 3. Host connectors and integrations come first

They lead the product navigation — above capabilities, MCP servers and agents — and they lead step 3:

| Object | What it is | Where the credential lives |
| --- | --- | --- |
| **Host connector** | an AI host's own projected connectors (`auth_owner = host`, `transport = host-bridge`) | **on the host**; Spine stores nothing and reuses the host's consent |
| **Integration** | a provider connection Spine authorises itself — OAuth (HubSpot, Salesforce, Google, Microsoft), managed (Composio), or webhook/API key | in the tenant-scoped connection record |

One list, host connectors first, each with its badge: `catalogue → authorised → connected → syncing → synced`.
A host connector reads "authorised in <host>" and never shows a credential field.

## 4. What left onboarding

A three-item dismissible panel inside the product:

1. Connect another source (host or integration).
2. Activate one capability.
3. Invite a teammate **or** create an API key.

Each row: not started · in progress · done · blocked (with the reason and who can unblock). No modal, no forced tour.

## 5. Variants

| Who | Difference |
| --- | --- |
| Invited member | skips 1–2; sees the inviting workspace and the role, with an explicit *join* |
| Returning user | `/entry` answers `resume`; screens 1–3 never reappear |
| Platform-only | step 2 defaults to *Platform only*; step 3 lists integrations and API keys, with no workbench copy |
| SSO | no verify step; workspace name pre-filled from the IdP claim, confirmable |

## 6. Failure states

| Situation | Screen says |
| --- | --- |
| Consent denied | "Not connected — access was declined", retry |
| Code expired | one-click restart, no re-entry |
| No permission to connect | who in the workspace can |
| Provider 5xx / rate limit | retry, with the last attempt time |
| Gateway 503 | "Platform unavailable"; nothing partially saved is presented as done |
| Skip | allowed everywhere, leaving one checklist row open |

## 7. Screens to design

1. Sign in / sign up — email code and SSO
2. Workspace name + one choice
3. Connect — host connectors first, integrations second, each with its state badge
4. Authorise — one shared layout for provider consent and host consent
5. Land — first-run checklist panel over the product home
6. Invitation accept
7. Empty state: "no source connected yet"
8. The error variants in §6
