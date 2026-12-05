# Gateway Route Security Matrix

**Scope:** `services/gateway/src/index.ts` on branch `fix/app-acceptance-gates`

**Inventory:** 212 unique `/api/v1/*` path literals extracted from `src/index.ts` (route branches, the `ROUTES` prefix table at `src/index.ts:519-585`, and the rewrite helpers used by the internal services). Non-`/api/v1` routes served by the same handler are listed separately below.

This is a static classification of the Gateway's own enforcement. It does not claim that a downstream Worker enforces anything: where authority is delegated, that is stated explicitly and marked UNPROVEN.

## Classification

| Class | Definition |
|---|---|
| **public** | Reachable with no credential at all. Either a health/discovery surface or a route whose own proof (provider signature/state, invitation token) is the authorization. |
| **authenticated** | A verified credential is required, but a tenant is optional at the Gateway. Includes delegated auth-service routes and the machine API-key lane. |
| **tenant-scoped** | Verified credential + active D1 membership + resolved tenant; `x-tenant-id` is validated against the membership set and workspace scope is server-resolved. This is the default for anything behind the main auth block. |
| **operator-only** | Tenant-scoped **plus** an owner/admin (or platform-operator) role gate that rejects other members with 403. |
| **governed-execution** | Tenant-scoped **plus** an action/approval/scope gate before a side effect: host-execution packages, approval decisions, semantic tool calls, governed capability plans. |

## Enforcement order in `handler.fetch`

The Gateway evaluates gates in this order; the first matching branch wins. The class in the table is the strongest gate that applies to the route.

1. `src/index.ts:1726-1768` — pre-auth public surfaces (host-ingestion 410, connector catalog, Descope callback/health, effective-config health).
2. `src/index.ts:1779-1998` — auth host / MCP resource host surfaces (OAuth metadata, JWKS, `/oauth/*` proxy).
3. `src/index.ts:2048-2060` — non-API 404 and root health.
4. `src/index.ts:2085-2138` — CORS preflight, IP rate limiting (KV fail-open by design), AI-route rate limits.
5. `src/index.ts:2143-2162` — machine API-key lane (`/api/v1/key-access/*` or `Bearer spk_`).
6. `src/index.ts:2166-2171` — Vercel Connect service identity lane (`/internal/connect/*`).
7. `src/index.ts:2190-2194` — `routeWorkspaceHttp` (canvas / memory-review), which enforces its own verified bearer + authority.
8. `src/index.ts:2196-2250` — public `/health`, platform discovery, `/health/ready`.
9. `src/index.ts:2255-2308` — `/metrics/signals` (bearer presence check, then operational reads).
10. `src/index.ts:2311-2401` — self-authorizing `/api/v1/capabilities` and `/api/v1/capabilities/resolve` via `resolveRequestAuthority`.
11. `src/index.ts:2403-2500` — platform closure routes (`/api/v1/capabilities/assets`, `/network/publications`, `/frontends/*`) via `resolveRequestAuthority`.
12. `src/index.ts:2506-2509` — public contact/newsletter forms.
13. `src/index.ts:2530-2659` — `/invoke` 410, MCP transport OAuth gate, webhook signature gate.
14. `src/index.ts:2661-2678` — public integration callback, invitations, membership recovery.
15. `src/index.ts:2720-2750` — public auth API (`signup`, `login`, `me`, `update`, social OAuth) proxied to `INTERNAL_AUTH`.
16. **Main auth block** `src/index.ts:2772-3066`: `Cf-Access-Jwt-Assertion` or `Bearer`; verified principal; membership resolved only from `tenant_users` (`status='active'`); missing credential → **401** at `3051-3065`; invalid credential → **401** at `2930-2955`.
17. `src/index.ts:3072-3098` — principal guard **403 PRINCIPAL_MISMATCH**; tenant guard **403 TENANT_MISMATCH**.
18. `src/index.ts:3446-3472` — no resolved tenant → **403 TENANT_REQUIRED / TENANT_SELECTION_REQUIRED**.
19. `src/index.ts:3477-3500` — native tenant throttle (fail-closed 503 if the binding is absent).
20. `src/index.ts:3570-3999` and `4781-4836` — per-route role gates and the `ROUTES` prefix dispatch. Every route that falls through is forwarded only after gates 16-19.

## Summary count per class

| Class | Routes | Share |
|---|---:|---:|
| public | 17 | 8% |
| authenticated | 5 | 2% |
| tenant-scoped | 169 | 80% |
| operator-only | 15 | 7% |
| governed-execution | 6 | 3% |
| **Total** | **212** | **100%** |

Method is constrained at the Gateway for 36 routes and is `ANY` (prefix dispatch, method decided by the delegated handler) for **176** routes. Those are marked `ANY (prefix)` rather than guessed.

## Matrix

| # | Path | Method | Class | Enforcement evidence | Notes |
|---:|---|---|---|---|---|
| 1 | `/api/v1/auth/login` | POST | public | `src/index.ts:2720-2750` (`isAuthApiPath`/`isPublicAuthRoute` -> `INTERNAL_AUTH`) | Credential issuance; proxied to the auth service. |
| 2 | `/api/v1/auth/login/` | POST | public | `src/index.ts:2720-2750` (`isAuthApiPath`/`isPublicAuthRoute` -> `INTERNAL_AUTH`) | Credential issuance; proxied to the auth service. |
| 3 | `/api/v1/auth/oauth/` | GET | public | `src/index.ts:1785` (`isAuthPath`); regex at `2726` | Google/GitHub OAuth start/callback (browser navigation). |
| 4 | `/api/v1/auth/signup` | POST | public | `src/index.ts:2720-2750` (`isAuthApiPath`/`isPublicAuthRoute` -> `INTERNAL_AUTH`) | Credential issuance; proxied to the auth service. |
| 5 | `/api/v1/auth/signup/` | POST | public | `src/index.ts:2720-2750` (`isAuthApiPath`/`isPublicAuthRoute` -> `INTERNAL_AUTH`) | Credential issuance; proxied to the auth service. |
| 6 | `/api/v1/connectors/catalog` | GET | public | `src/index.ts:1741-1747` public GET; `3643-3649` post-auth marketplace view | Dual lane: onboarding catalog is public; `?view=marketplace` runs after the main gate. |
| 7 | `/api/v1/descope/callback` | POST | public | `src/index.ts:1749-1751` (before auth) | Descope OAuth callback; state handled in `descopeCallback`. |
| 8 | `/api/v1/descope/health` | GET | public | `src/index.ts:1752-1754` (before auth) | Returns 500 when Descope is unconfigured; still public. |
| 9 | `/api/v1/host-ingestion` | ANY | public | `src/index.ts:1726-1729` (410 before auth) | Retired surface; always 410, no credential needed. |
| 10 | `/api/v1/integrations/callback` | GET | public | `src/index.ts:2661-2665` (`handleNangoCallback` before auth) | Provider redirect target; `connectionId`/`providerConfigKey` consumed by the callback. |
| 11 | `/api/v1/integrations/callback/` | GET | public | `src/index.ts:2661-2665` (`handleNangoCallback` before auth) | Provider redirect target; `connectionId`/`providerConfigKey` consumed by the callback. |
| 12 | `/api/v1/invitations/accept` | ANY | public | `src/index.ts:2670-2672` (`handleInvitationEntry` before auth) | Invitee has no membership yet; signed invitation proof verified by Tenants. |
| 13 | `/api/v1/invitations/preview` | ANY | public | `src/index.ts:2670-2672` (`handleInvitationEntry` before auth) | Invitee has no membership yet; signed invitation proof verified by Tenants. |
| 14 | `/api/v1/platform/effective-config/health` | GET | public | `src/index.ts:1755-1768` (before auth) | Boot/config status only. |
| 15 | `/api/v1/public/contact` | POST | public | `src/index.ts:2506-2528` -> `routeSupportRequest` `633-655` | Public website forms; CORS restricted to `PUBLIC_FORM_ORIGINS`. |
| 16 | `/api/v1/public/newsletter` | POST | public | `src/index.ts:2506-2528` -> `routeSupportRequest` `633-655` | Public website forms; CORS restricted to `PUBLIC_FORM_ORIGINS`. |
| 17 | `/api/v1/recovery/memberships` | ANY | public | `src/index.ts:2676-2678` (`handleMembershipRecoveryEntry` before auth) | Pre-membership recovery; Tenants verifies the signed approval. |
| 18 | `/api/v1/auth/me` | ANY | authenticated | `src/index.ts:2720-2750` bypasses the Gateway auth block -> `INTERNAL_AUTH` | Delegated: Gateway does not verify these; auth-service enforcement is UNPROVEN locally. |
| 19 | `/api/v1/auth/update` | ANY | authenticated | `src/index.ts:2720-2750` bypasses the Gateway auth block -> `INTERNAL_AUTH` | Delegated: Gateway does not verify these; auth-service enforcement is UNPROVEN locally. |
| 20 | `/api/v1/entry` | GET | authenticated | `src/index.ts:3375-3378` (401 `authentication_required`); precedes the `3446` tenant-required rejection | Verified principal; no-membership is a valid state (onboard\|resume). |
| 21 | `/api/v1/key-access/` | ANY | authenticated | `src/index.ts:2143-2162` (`Bearer spk_` machine lane -> `handleApiKeyAccessGateway`) | Machine API-key lane; tenant is bound by the key, never by `x-tenant-id`. |
| 22 | `/api/v1/onboarding/workspace` | POST | authenticated | `src/index.ts:3233-3238` (401 `authentication_required`); precedes the `3446` tenant-required rejection | Verified principal; provisions a workspace when none exists. |
| 23 | `/api/v1/access/domain-roles` | ANY | tenant-scoped | `src/index.ts:3755` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Role allowlist owner/admin/member/manager/analyst/operator (`src/domain-roles.ts:25-29`). |
| 24 | `/api/v1/access/domain-roles/` | ANY | tenant-scoped | `src/index.ts:3755` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Role allowlist owner/admin/member/manager/analyst/operator (`src/domain-roles.ts:25-29`). |
| 25 | `/api/v1/access/grants` | ANY | tenant-scoped | `src/index.ts:3787` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Role allowlist owner/admin/member/manager/analyst/operator (`src/access-grants.ts:25-29`). |
| 26 | `/api/v1/access/grants/` | ANY | tenant-scoped | `src/index.ts:3787` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Role allowlist owner/admin/member/manager/analyst/operator (`src/access-grants.ts:25-29`). |
| 27 | `/api/v1/activation/personal/hubspot` | ANY | tenant-scoped | `src/index.ts:3941` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 28 | `/api/v1/activation/personal/hubspot/` | ANY | tenant-scoped | `src/index.ts:3941` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 29 | `/api/v1/activation/runs` | ANY | tenant-scoped | `src/index.ts:3148` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 30 | `/api/v1/activation/runs/` | ANY | tenant-scoped | `src/index.ts:3149` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 31 | `/api/v1/agents` | ANY | tenant-scoped | `src/index.ts:527` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 32 | `/api/v1/agents/colony/` | ANY | tenant-scoped | `src/index.ts:1184` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 33 | `/api/v1/agents/colony/history/` | ANY | tenant-scoped | `src/index.ts:1182` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 34 | `/api/v1/agents/colony/run` | ANY | tenant-scoped | `src/index.ts:1180` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 35 | `/api/v1/agents/health` | ANY | tenant-scoped | `src/index.ts:1186` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 36 | `/api/v1/analytics` | ANY | tenant-scoped | `src/index.ts:526` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 37 | `/api/v1/auth` | ANY | tenant-scoped | `src/index.ts:520` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 38 | `/api/v1/auth/handoff/issue` | POST | tenant-scoped | `src/index.ts:3604` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Host role rejected 403; credential digest derived from the presented credential (`src/index.ts:3615-3622`). |
| 39 | `/api/v1/auth/handoff/redeem` | POST | tenant-scoped | `src/index.ts:3605` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Host role rejected 403; membership re-checked on redeem (`src/index.ts:3615-3622`). |
| 40 | `/api/v1/billing` | ANY | tenant-scoped | `src/index.ts:523` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 41 | `/api/v1/billing/entitlements/` | ANY | tenant-scoped | `src/index.ts:1241` rewrite inside `routeBillingRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 42 | `/api/v1/billing/invoices/` | ANY | tenant-scoped | `src/index.ts:1247` rewrite inside `routeBillingRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 43 | `/api/v1/billing/subscriptions` | ANY | tenant-scoped | `src/index.ts:1249` rewrite inside `routeBillingRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 44 | `/api/v1/billing/subscriptions/` | ANY | tenant-scoped | `src/index.ts:1251` rewrite inside `routeBillingRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 45 | `/api/v1/billing/usage` | ANY | tenant-scoped | `src/index.ts:1245` rewrite inside `routeBillingRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 46 | `/api/v1/billing/usage/` | ANY | tenant-scoped | `src/index.ts:1243` rewrite inside `routeBillingRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 47 | `/api/v1/brainstorm` | ANY | tenant-scoped | `src/index.ts:555` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 48 | `/api/v1/brainstorm/` | ANY | tenant-scoped | `src/index.ts:1159` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 49 | `/api/v1/capabilities` | GET | tenant-scoped | `src/index.ts:2311-2319` (`resolveRequestAuthority` + `authorityDenialResponse`) | Self-authorizing route before the main gate: verified identity + active membership + tenant guard. |
| 50 | `/api/v1/capabilities/resolve` | POST | tenant-scoped | `src/index.ts:2452-2460` (`resolveRequestAuthority` + `authorityDenialResponse`) | Self-authorizing route before the main gate: verified identity + active membership + tenant guard. |
| 51 | `/api/v1/capabilities/status` | ANY | tenant-scoped | `src/index.ts:522` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 52 | `/api/v1/cognitive/` | ANY | tenant-scoped | `src/index.ts:1168` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 53 | `/api/v1/cognitive/act` | ANY | tenant-scoped | `src/index.ts:551` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 54 | `/api/v1/cognitive/act/execute` | ANY | tenant-scoped | `src/index.ts:1171` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 55 | `/api/v1/cognitive/agents` | ANY | tenant-scoped | `src/index.ts:562` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 56 | `/api/v1/cognitive/audit` | ANY | tenant-scoped | `src/index.ts:561` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 57 | `/api/v1/cognitive/brain` | ANY | tenant-scoped | `src/index.ts:558` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 58 | `/api/v1/cognitive/brain/` | ANY | tenant-scoped | `src/index.ts:1034` rewrite inside `routeAgentRuntimeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 59 | `/api/v1/cognitive/context-to-truth` | ANY | tenant-scoped | `src/index.ts:553` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 60 | `/api/v1/cognitive/context-to-truth/` | ANY | tenant-scoped | `src/index.ts:1167` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 61 | `/api/v1/cognitive/entity360` | ANY | tenant-scoped | `src/index.ts:544` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 62 | `/api/v1/cognitive/evidence` | ANY | tenant-scoped | `src/index.ts:547` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 63 | `/api/v1/cognitive/govern` | ANY | tenant-scoped | `src/index.ts:552` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 64 | `/api/v1/cognitive/govern/policies` | ANY | tenant-scoped | `src/index.ts:1173` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 65 | `/api/v1/cognitive/govern/policies/` | ANY | tenant-scoped | `src/index.ts:1175` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 66 | `/api/v1/cognitive/hitl` | ANY | tenant-scoped | `src/index.ts:554` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 67 | `/api/v1/cognitive/insights` | ANY | tenant-scoped | `src/index.ts:560` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 68 | `/api/v1/cognitive/insights/` | ANY | tenant-scoped | `src/index.ts:1156` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 69 | `/api/v1/cognitive/memories` | ANY | tenant-scoped | `src/index.ts:548` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 70 | `/api/v1/cognitive/memory` | ANY | tenant-scoped | `src/index.ts:564` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 71 | `/api/v1/cognitive/memory/approve` | ANY | tenant-scoped | `src/index.ts:1693` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 72 | `/api/v1/cognitive/memory/archive` | ANY | tenant-scoped | `src/index.ts:1695` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 73 | `/api/v1/cognitive/memory/org` | ANY | tenant-scoped | `src/index.ts:1684` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 74 | `/api/v1/cognitive/memory/personal` | ANY | tenant-scoped | `src/index.ts:1686` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 75 | `/api/v1/cognitive/memory/triage` | ANY | tenant-scoped | `src/index.ts:1691` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 76 | `/api/v1/cognitive/projects` | ANY | tenant-scoped | `src/index.ts:566` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 77 | `/api/v1/cognitive/signals` | ANY | tenant-scoped | `src/index.ts:549` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 78 | `/api/v1/cognitive/spine` | ANY | tenant-scoped | `src/index.ts:543` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 79 | `/api/v1/cognitive/status` | ANY | tenant-scoped | `src/index.ts:567` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 80 | `/api/v1/cognitive/think` | ANY | tenant-scoped | `src/index.ts:550` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 81 | `/api/v1/cognitive/think/analyze` | ANY | tenant-scoped | `src/index.ts:1169` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 82 | `/api/v1/cognitive/truth` | ANY | tenant-scoped | `src/index.ts:565` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 83 | `/api/v1/cognitive/truth/commit` | ANY | tenant-scoped | `src/index.ts:1697` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 84 | `/api/v1/cognitive/twin` | ANY | tenant-scoped | `src/index.ts:557` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Authenticated, then 410 `legacy_twin_retired` at `src/index.ts:3538-3543` unless the path is one of ask\|assign\|signals\|chat\|plans/tpl_*. |
| 85 | `/api/v1/cognitive/twin/` | ANY | tenant-scoped | `src/index.ts:1023` rewrite inside `routeAgentRuntimeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Prefix; only `ask\|assign\|signals\|chat\|plans/tpl_<64hex>` survive the retirement check at `src/index.ts:3538-3543`. |
| 86 | `/api/v1/cognitive/twin/chat` | ANY | tenant-scoped | `src/index.ts:3899` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Handled by `handleWorkspaceTwinChat`; human-session and workspace gates apply. |
| 87 | `/api/v1/connector` | ANY | tenant-scoped | `src/index.ts:538` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 88 | `/api/v1/connector/list` | ANY | tenant-scoped | `src/index.ts:1507` rewrite inside `routeConnectorRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 89 | `/api/v1/connector/status/hubspot` | ANY | tenant-scoped | `src/index.ts:1470` rewrite inside `routeConnectorRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 90 | `/api/v1/connectors` | ANY | tenant-scoped | `src/index.ts:537` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 91 | `/api/v1/connectors/list` | ANY | tenant-scoped | `src/index.ts:1507` rewrite inside `routeConnectorRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 92 | `/api/v1/connectors/sync-status` | ANY | tenant-scoped | `src/index.ts:1490` rewrite inside `routeConnectorRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 93 | `/api/v1/context-graph` | ANY | tenant-scoped | `src/index.ts:3963` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 94 | `/api/v1/context:fetch` | POST | tenant-scoped | `src/index.ts:4076` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 95 | `/api/v1/context:traces` | GET | tenant-scoped | `src/index.ts:4111` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 96 | `/api/v1/continuity` | GET | tenant-scoped | `src/index.ts:533` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 97 | `/api/v1/continuity-console` | ANY | tenant-scoped | `src/index.ts:3953` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 98 | `/api/v1/continuity/` | GET | tenant-scoped | `src/index.ts:1092` rewrite inside `routeContinuityRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 99 | `/api/v1/control-registries` | ANY | operator-only | `src/registry-console.ts:350-352` owner/admin -> 403 `platform_operator_required`; dispatch `src/index.ts:3773` | Product session required first (401); whole console is owner/admin. |
| 100 | `/api/v1/control-registries/` | ANY | operator-only | `src/registry-console.ts:350-352` owner/admin -> 403 `platform_operator_required`; dispatch `src/index.ts:3773` | Product session required first (401); whole console is owner/admin. |
| 101 | `/api/v1/entity360` | ANY | tenant-scoped | `src/index.ts:545` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 102 | `/api/v1/execution-packages` | ANY | tenant-scoped | `src/index.ts:559` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 103 | `/api/v1/execution-packages/` | ANY | tenant-scoped | `src/index.ts:1044` rewrite inside `routeAgentRuntimeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 104 | `/api/v1/hermes` | ANY | tenant-scoped | `src/index.ts:584` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 105 | `/api/v1/hermes/execute` | ANY | tenant-scoped | `src/index.ts:579` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 106 | `/api/v1/hermes/health` | ANY | tenant-scoped | `src/index.ts:582` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 107 | `/api/v1/hermes/orchestrate` | ANY | tenant-scoped | `src/index.ts:581` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 108 | `/api/v1/hermes/stream/:taskId` | ANY | tenant-scoped | `src/index.ts:580` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 109 | `/api/v1/hermes/tasks/:taskId` | ANY | tenant-scoped | `src/index.ts:583` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 110 | `/api/v1/identity` | ANY | tenant-scoped | `src/index.ts:546` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 111 | `/api/v1/integrations` | ANY | tenant-scoped | `src/index.ts:4168` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 112 | `/api/v1/intelligence` | ANY | tenant-scoped | `src/index.ts:542` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 113 | `/api/v1/intelligence-console` | ANY | tenant-scoped | `src/index.ts:3899` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Listed human roles; PUT owner/admin (`src/intelligence-console.ts:14`). |
| 114 | `/api/v1/intelligence-console/` | ANY | tenant-scoped | `src/index.ts:3899` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Listed human roles; PUT owner/admin (`src/intelligence-console.ts:14`). |
| 115 | `/api/v1/intelligence/accelerator/` | ANY | tenant-scoped | `src/index.ts:1147` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 116 | `/api/v1/intelligence/agents` | ANY | tenant-scoped | `src/index.ts:1129` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 117 | `/api/v1/intelligence/knowledge` | ANY | tenant-scoped | `src/index.ts:1137` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 118 | `/api/v1/intelligence/knowledge/` | ANY | tenant-scoped | `src/index.ts:1135` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 119 | `/api/v1/intelligence/memory` | ANY | tenant-scoped | `src/index.ts:1141` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 120 | `/api/v1/intelligence/memory/` | ANY | tenant-scoped | `src/index.ts:1139` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 121 | `/api/v1/intelligence/proposals` | ANY | tenant-scoped | `src/index.ts:1131` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 122 | `/api/v1/intelligence/proposals/` | ANY | tenant-scoped | `src/index.ts:1133` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 123 | `/api/v1/intelligence/signals` | ANY | tenant-scoped | `src/index.ts:1125` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 124 | `/api/v1/intelligence/situations` | ANY | tenant-scoped | `src/index.ts:1127` rewrite inside `routeIntelligenceRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 125 | `/api/v1/knowledge` | ANY | tenant-scoped | `src/index.ts:556` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 126 | `/api/v1/knowledge/` | ANY | tenant-scoped | `src/index.ts:1663` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 127 | `/api/v1/knowledge/conversations` | ANY | tenant-scoped | `src/index.ts:1651` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 128 | `/api/v1/knowledge/documents` | ANY | tenant-scoped | `src/index.ts:1672` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 129 | `/api/v1/knowledge/extraction-feedback` | ANY | tenant-scoped | `src/index.ts:1664` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 130 | `/api/v1/knowledge/inbox` | ANY | tenant-scoped | `src/index.ts:1670` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 131 | `/api/v1/knowledge/ingest` | ANY | tenant-scoped | `src/index.ts:1660` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 132 | `/api/v1/knowledge/memories` | ANY | tenant-scoped | `src/index.ts:1678` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 133 | `/api/v1/knowledge/private-memories` | ANY | tenant-scoped | `src/index.ts:1653` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 134 | `/api/v1/knowledge/processing-status/` | ANY | tenant-scoped | `src/index.ts:1662` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 135 | `/api/v1/knowledge/reprocess/` | ANY | tenant-scoped | `src/index.ts:1666` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 136 | `/api/v1/knowledge/search` | ANY | tenant-scoped | `src/index.ts:1642` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 137 | `/api/v1/knowledge/sessions` | ANY | tenant-scoped | `src/index.ts:1656` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 138 | `/api/v1/knowledge/topics` | ANY | tenant-scoped | `src/index.ts:1676` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 139 | `/api/v1/knowledge/topics/` | ANY | tenant-scoped | `src/index.ts:1674` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 140 | `/api/v1/knowledge/triage` | ANY | tenant-scoped | `src/index.ts:1668` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 141 | `/api/v1/knowledge/upload` | ANY | tenant-scoped | `src/index.ts:1658` rewrite inside `routeKnowledgeRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 142 | `/api/v1/loader` | ANY | tenant-scoped | `src/index.ts:539` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 143 | `/api/v1/marketplace/apps` | ANY | tenant-scoped | `src/index.ts:4627` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 144 | `/api/v1/marketplace/connections` | GET | tenant-scoped | `src/index.ts:4647` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 145 | `/api/v1/marketplace/connections/` | GET | tenant-scoped | `src/index.ts:4648` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 146 | `/api/v1/mcp` | ANY | tenant-scoped | `src/index.ts:2550-2620` early MCP OAuth resource gate (401 missing/invalid Bearer; tenant from verified token) | Separate MCP OAuth audience lane, not the D1 membership gate. Without OAUTH config this returns 503 before the Bearer check. |
| 147 | `/api/v1/mcp-inventory` | ANY | tenant-scoped | `src/index.ts:3847` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Role allowlist (owner/admin/member/integrator/viewer); mutations owner/admin (`src/mcp-inventory.ts:49-53,172-173`). |
| 148 | `/api/v1/mcp-inventory/` | ANY | tenant-scoped | `src/index.ts:3847` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Role allowlist (owner/admin/member/integrator/viewer); mutations owner/admin (`src/mcp-inventory.ts:49-53,172-173`). |
| 149 | `/api/v1/mcp-pool` | ANY | tenant-scoped | `src/index.ts:3810` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Compatibility alias of mcp-registry; same product-session and per-operation role gates. |
| 150 | `/api/v1/mcp-pool/` | ANY | tenant-scoped | `src/index.ts:3811` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Compatibility alias of mcp-registry; same product-session and per-operation role gates. |
| 151 | `/api/v1/mcp-registry` | ANY | tenant-scoped | `src/index.ts:3808` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Product session required (401); per-operation owner/admin or platform-operator gates (`src/mcp-pool-management.ts:615-675`). |
| 152 | `/api/v1/mcp-registry/` | ANY | tenant-scoped | `src/index.ts:3809` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Product session required (401); per-operation owner/admin or platform-operator gates (`src/mcp-pool-management.ts:615-675`). |
| 153 | `/api/v1/mcp/sse` | ANY | tenant-scoped | `src/index.ts:2550-2620` early MCP OAuth resource gate (401 missing/invalid Bearer; tenant from verified token) | Separate MCP OAuth audience lane, not the D1 membership gate. Without OAUTH config this returns 503 before the Bearer check. |
| 154 | `/api/v1/mcp/sse/message` | ANY | tenant-scoped | `src/index.ts:2550-2620` early MCP OAuth resource gate (401 missing/invalid Bearer; tenant from verified token) | Separate MCP OAuth audience lane, not the D1 membership gate. Without OAUTH config this returns 503 before the Bearer check. |
| 155 | `/api/v1/onboarding/activation` | ANY | tenant-scoped | `src/onboarding-schema.ts:122` / `src/onboarding-activation.ts:223` (409 `tenant_required`); dispatch `src/index.ts:3101`/`3118` | Authenticated, but requires a resolved tenant; own 409 rather than the blanket 403. |
| 156 | `/api/v1/onboarding/schema` | ANY | tenant-scoped | `src/onboarding-schema.ts:122` / `src/onboarding-activation.ts:223` (409 `tenant_required`); dispatch `src/index.ts:3101`/`3118` | Authenticated, but requires a resolved tenant; own 409 rather than the blanket 403. |
| 157 | `/api/v1/personal-continuity` | ANY | tenant-scoped | `src/index.ts:3875` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Personal membership check -> 403 `personal_membership_required` (`src/personal-continuity.ts:181`). |
| 158 | `/api/v1/personal-continuity/` | ANY | tenant-scoped | `src/index.ts:3875` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Personal membership check -> 403 `personal_membership_required` (`src/personal-continuity.ts:181`). |
| 159 | `/api/v1/pipeline` | ANY | tenant-scoped | `src/index.ts:540` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 160 | `/api/v1/pipeline-console` | ANY | tenant-scoped | `src/index.ts:3797` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | GET open to listed human roles; PUT owner/admin (`src/pipeline-console.ts:19`). |
| 161 | `/api/v1/pipeline-console/` | ANY | tenant-scoped | `src/index.ts:3797` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | GET open to listed human roles; PUT owner/admin (`src/pipeline-console.ts:19`). |
| 162 | `/api/v1/pipeline/entities` | GET | tenant-scoped | `src/index.ts:4731` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 163 | `/api/v1/projections` | ANY | tenant-scoped | `src/index.ts:521` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Additional projection audience/authority resolution before dispatch (`src/index.ts:4784-4813`). |
| 164 | `/api/v1/registry/discover` | ANY | tenant-scoped | `src/index.ts:3833` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Role-filtered registry resolution; `/registry/:id/invoke` returns a governed prepare path, not execution (`src/unified-registry-gateway.ts:66-100`). |
| 165 | `/api/v1/spine` | ANY | tenant-scoped | `src/index.ts:541` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 166 | `/api/v1/spine-network` | ANY | tenant-scoped | `src/index.ts:536` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 167 | `/api/v1/spine-network/` | ANY | tenant-scoped | `src/index.ts:2550-2620` early MCP OAuth resource gate (tenant_id claim required) | MCP audience lane; `POST /tools/*` is excluded and becomes governed-execution. |
| 168 | `/api/v1/spine/continuity-runs` | GET | tenant-scoped | `src/index.ts:4769` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 169 | `/api/v1/stream` | ANY | tenant-scoped | `src/index.ts:2688` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | SSE; accepts `?token=` only as a transport fallback for EventSource (`src/index.ts:2682-2691`). |
| 170 | `/api/v1/support` | ANY | tenant-scoped | `src/index.ts:525` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 171 | `/api/v1/support/csat` | ANY | tenant-scoped | `src/index.ts:709` rewrite inside `routeSupportRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 172 | `/api/v1/support/feedback` | ANY | tenant-scoped | `src/index.ts:707` rewrite inside `routeSupportRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 173 | `/api/v1/support/me` | ANY | tenant-scoped | `src/index.ts:713` rewrite inside `routeSupportRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 174 | `/api/v1/support/nps` | ANY | tenant-scoped | `src/index.ts:711` rewrite inside `routeSupportRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 175 | `/api/v1/support/tickets` | ANY | tenant-scoped | `src/index.ts:705` rewrite inside `routeSupportRequest`, reached only after the main auth gate; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 176 | `/api/v1/tenants` | ANY | tenant-scoped | `src/index.ts:524` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 177 | `/api/v1/twin/propose` | ANY | tenant-scoped | `src/index.ts:4532` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 178 | `/api/v1/work` | ANY | tenant-scoped | `src/index.ts:4056` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 179 | `/api/v1/work/` | ANY | tenant-scoped | `src/index.ts:4056` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 180 | `/api/v1/workbench/action-audit` | ANY | tenant-scoped | `src/index.ts:4301` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 181 | `/api/v1/workbench/actor` | GET | tenant-scoped | `src/index.ts:3570` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | Host role is rejected 403 `human_session_required` (`src/index.ts:3571-3576`). |
| 182 | `/api/v1/workbench/connected-ecosystem` | ANY | tenant-scoped | `src/index.ts:4343` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 183 | `/api/v1/workbench/diagnostics/governed-live-proof` | ANY | tenant-scoped | `src/index.ts:4302` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 184 | `/api/v1/workbench/events/stream` | GET | tenant-scoped | `src/index.ts:4376` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 185 | `/api/v1/workbench/mcp-pool` | ANY | tenant-scoped | `src/index.ts:4357` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 186 | `/api/v1/workbench/template-instances` | ANY | tenant-scoped | `src/index.ts:4321` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 187 | `/api/v1/workspace` | ANY | tenant-scoped | `src/index.ts:529` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 188 | `/api/v1/workspace/` | ANY | tenant-scoped | `src/index.ts:4714` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 189 | `/api/v1/workspace/connectors/nango-session` | POST | tenant-scoped | `src/index.ts:4193` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 190 | `/api/v1/workspace/discovery` | ANY | tenant-scoped | `src/index.ts:4618` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 191 | `/api/v1/workspace/initial-data` | ANY | tenant-scoped | `src/index.ts:4139` dispatch; gate `src/index.ts:3051-3065` (401 missing JWT), `3093-3098` (403 TENANT_MISMATCH), `3446-3472` (403 TENANT_REQUIRED) | — |
| 192 | `/api/v1/configuration-lifecycle` | ANY | operator-only | `src/configuration-lifecycle.ts:21-22` POST owner/admin; `:12` host -> 403; dispatch `src/index.ts:3910` | Reads are open to human members; mutations are owner/admin. |
| 193 | `/api/v1/configuration-lifecycle/` | ANY | operator-only | `src/configuration-lifecycle.ts:21-22` POST owner/admin; `:12` host -> 403; dispatch `src/index.ts:3910` | Reads are open to human members; mutations are owner/admin. |
| 194 | `/api/v1/control-console/` | ANY | operator-only | `src/control-console.ts:21-22` owner/admin -> 403; dispatch `src/index.ts:3920` | Owner/admin only. |
| 195 | `/api/v1/control-reconciliation` | GET | operator-only | `src/operator-reconciliation.ts:7` owner/admin -> 403; dispatch `src/index.ts:3930` | Platform-operator reconciliation evidence. |
| 196 | `/api/v1/dev-mcp` | ANY | operator-only | `src/mcp-pool-management.ts:1337-1344` platform operator -> 403; dispatch `src/index.ts:3812` | Isolated engineering Dev MCP; requires an active platform-operator grant. |
| 197 | `/api/v1/dev-mcp/` | ANY | operator-only | `src/mcp-pool-management.ts:1337-1344` platform operator -> 403; dispatch `src/index.ts:3812` | Isolated engineering Dev MCP; requires an active platform-operator grant. |
| 198 | `/api/v1/developers` | ANY | operator-only | `src/developer-console.ts:555-556` owner/admin -> 403; dispatch `src/index.ts:3858` | Whole developer console is owner/admin. |
| 199 | `/api/v1/developers/` | ANY | operator-only | `src/developer-console.ts:555-556` owner/admin -> 403; dispatch `src/index.ts:3858` | Whole developer console is owner/admin. |
| 200 | `/api/v1/govern/approvals` | GET | operator-only | `src/index.ts:4001-4012` (405/400/401 then owner/admin 403) | Workspace approval queue read. |
| 201 | `/api/v1/governance-console/` | ANY | operator-only | `src/governance-console.ts:14-16` owner/admin except `view=activity` | Owner/admin except the activity view. |
| 202 | `/api/v1/integrations/sync-status` | GET | operator-only | `src/index.ts:4138-4145` (host or non-owner/admin -> 403 `workspace_admin_required`) | Inspector view; owner/admin only. |
| 203 | `/api/v1/keys` | ANY | operator-only | `src/api-keys.ts:47-48` owner/admin -> 403; dispatch `src/index.ts:3764` | Tenant API-key management. |
| 204 | `/api/v1/keys/` | ANY | operator-only | `src/api-keys.ts:47-48` owner/admin -> 403; dispatch `src/index.ts:3764` | Tenant API-key management. |
| 205 | `/api/v1/govern/approvals/` | ANY | governed-execution | `src/index.ts:3986-3999` (`workflow\|decide\|outcome\|resume` vs review handler) | Approval decisions/outcomes; role checks inside the approval handlers. |
| 206 | `/api/v1/handoff` | ANY | governed-execution | `src/host-execution.ts:1101-1125` (`/prepare`,`/pending`,`/outcome`,`/:id/approve`,`/:id/claim`,`/:id/state`); write-class approval `470-509` | Governed host action packages; write-class capabilities need human approval. |
| 207 | `/api/v1/handoff/tools/call` | POST | governed-execution | `src/index.ts:4438-4507` (scope-derived tool headers + `x-iw-gateway-auth`; 503 without MCP_CONNECTOR/secret) | Host tool-call facade; executes through MCP_CONNECTOR under a private Gateway assertion. |
| 208 | `/api/v1/marketplace/installations` | ANY | tenant-scoped | `src/index.ts:4677-4711` (503 unless MARKETPLACE_INSTALLATION; forwarding only) | Installation state machine owns the consent gate downstream; the Gateway itself only verifies tenant + binding presence. Consent enforcement UNPROVEN locally. |
| 209 | `/api/v1/spine-network/tools/` | POST | governed-execution | `src/index.ts:2562-2563` excludes POST tools from the early MCP gate; execution `4437-4507` | Scope-pinned semantic tool execution; a browser bearer alone never grants execution. |
| 210 | `/api/v1/twin/handoff` | POST | tenant-scoped | `src/index.ts:4607-4616`; membership/status checks `src/twin-handoff.ts:128-155` | Handoff issuance; no local governance/approval gate beyond verified membership. |
| 211 | `/api/v1/workbench/capabilities` | ANY | governed-execution | `src/workbench-capabilities.ts:2603-2605` resolve; `2618-2622` `/:id/invoke` | Mixed: `resolve` is tenant-scoped introspection; `/:id/invoke` prepares governed execution. |
| 212 | `/api/v1/workbench/capability-plans` | ANY | governed-execution | `src/workbench-capabilities.ts:2607-2635` (list, `/:id/cancel`, `/:id/approve`) | Plan approval is the human governance step. |

## Non-`/api/v1` routes served by the same handler

These are real ingress surfaces on the same Worker but are outside the 212-literal `/api/v1/*` count. They are included because the Gateway's public surface is not limited to `/api/v1`.

| Path | Method | Class | Enforcement evidence | Notes |
|---|---|---|---|---|
| `/` | GET | public | `src/index.ts:2049-2057` | Static service status. |
| `/health` | GET | public | `src/index.ts:2196-2201` | Build marker only. |
| `/health/ready` | GET | public | `src/index.ts:2211-2250` | Probes CONNECTOR/PIPELINE/INTELLIGENCE/KNOWLEDGE/BFF/WEBHOOK_INGRESS/FOLDER_WATCHER; 503 when degraded. Publicly reveals binding health. |
| `/metrics/signals` | GET | **authenticated (presence-only)** | `src/index.ts:2255-2308` | **FINDING:** the check is `Authorization` starts with `Bearer ` only. Any string is accepted; the token is never verified. It then reads SIGNAL_CACHE, BFF HITL state and METRICS. Class is "authenticated" by intent, but the credential is not authenticated. |
| `/pricing` | GET | public | `src/index.ts:2061-2063` | 301 to the app host. |
| `/admin/*` | ANY | tenant-scoped (delegated) | `src/index.ts:571` (`INTERNAL_ADMIN`), `682-701` (forwarder), main gate `3051-3065` | No Gateway role gate; `env.ADMIN` must authorize. UNPROVEN locally. |
| `/webhooks/billing/*`, `/webhooks/stripe/*`, `/webhooks/razorpay/*` | ANY | public-with-signature (downstream) | `src/index.ts:2634-2641` | Forwarded to INTERNAL_BILLING; signature verification is the billing service's. UNPROVEN locally. |
| `/webhooks/*` (other providers) | ANY | public-with-signature | `src/index.ts:2643-2659` + `verifyWebhook` `5209-5300` | HMAC/provider signature; invalid -> 401. Slack/HubSpot/GitHub/Salesforce verification is local. |
| `/oauth/*` | ANY | public (proxied) | `src/index.ts:1785`, `1856-1888` | Strips client trust headers, adds `x-iw-gateway-auth`, proxies to MCP_CONNECTOR. |
| `/.well-known/oauth-authorization-server`, `/.well-known/openid-configuration`, `/.well-known/jwks.json`, `/.well-known/ai-plugin.json` | GET | public | `src/index.ts:1781-1854` | Metadata/JWKS/plugin manifest. 503 if OAuth surface unconfigured. |
| `/.well-known/oauth-protected-resource` | GET | public | `src/index.ts:2009-2018` | Resource metadata. |
| `/connectors/chatgpt` | GET | public | `src/index.ts:2021-2046` | Static connector descriptor. |
| `/tools`, `/tools/*`, `/mcp`, `/mcp/*`, `/sessions`, `/sessions/*`, `/config/*`, `/v1/mcp/*`, `/v1/spine-network/*` | ANY | tenant-scoped (MCP OAuth lane) | `src/index.ts:1917-1998` (MCP host), `2550-2620` (main domain) | Bearer required; `verifyMcpSurfaceJWT` pins issuer/audience; `tenant_id` and `sub` claims required. |
| `/invoke`, `/invoke/*` | ANY | public (410) | `src/index.ts:2530-2545` | Deprecated raw tool surface. |
| `/internal/v1/twin/context:fetch` | POST | authenticated machine | `src/index.ts:1769-1771`; `src/twin-machine-context.ts:49-62` | Shared-secret `x-iw-gateway-auth`; 401 if absent/wrong, 503 if principal unbound. |
| `/internal/connect/*` | ANY | authenticated service identity | `src/index.ts:2166-2171`; `src/vercel-oidc.ts` | Vercel OIDC service token only; never a human session. |
| `/stream*`, `/ws*`, `/sse*` | ANY | tenant-scoped | `src/index.ts:2682-2691` + main gate; `src/index.ts:568-570` (`ROUTES` -> BFF) | Query `?token=` accepted only for EventSource/WebSocket transports, then verified by the same main gate. |
| `/api/auth/register`, `/api/auth/login`, `/api/auth/me` | ANY | public (410) | `src/index.ts:2696-2716` | Legacy Hub Controller auth, retired. |

## Additional top-level `/api/v1` paths built from imported constants

These are served by the Gateway but do not appear as literals in `src/index.ts`, so they are outside the 212 count. They are listed so the matrix is not mistaken for the whole ingress surface.

| Path | Class | Enforcement evidence | Notes |
|---|---|---|---|
| `/api/v1/organization-installations` | operator-only | `src/organization-installations.ts:89,171-209`; dispatch `src/index.ts:3674-3696` | Owner/admin for bind/disable/enable/sync; operator tenant restriction. |
| `/api/v1/capabilities/assets`, `/api/v1/network/publications`, `/api/v1/frontends/registry`, `/api/v1/frontends/pairings`, `/api/v1/frontends/pairing/manifest` | tenant-scoped | `src/platform-closure-routes.ts:133-142` + `resolveRequestAuthority` callback at `src/index.ts:2403-2448` | Self-authorizing before the main gate. |
| `/api/v1/workspace/canvas`, `/api/v1/workspace/memory-review/{pending,approved,decision}` | tenant-scoped | `src/workspace-http.ts:86-125` | Verified bearer + `resolveRequestAuthority`; own 401/403 responses. |
| `/api/v1/connections` | tenant-scoped (product session) | `src/index.ts:3652-3672`; `src/connection-registry.ts` | Requires `verifiedProductUserId`; 401 `product_session_required` otherwise; host 403. |
| `/api/v1/managed-connection-intents` | tenant-scoped (product session) | `src/index.ts:3697-3753`; `src/managed-connection-intents.ts` | Product session required, host 403, workspace pinned. |
| `/api/v1/personal-hubspot-company-grants` | tenant-scoped (product session) | `src/index.ts:3734-3741`; `src/personal-hubspot-company.ts:62` | Product session + role checks. |

## Routes that could not be classified

**By class: none.** Every one of the 212 literals is reachable only through one of the gates above, and the gate was identifiable in source. The following are only *partially* classified, and the gap is stated rather than guessed:

1. **Method is not determinable at the Gateway for 176 routes** (marked `ANY (prefix)`). These are `startsWith` prefix dispatches or `ROUTES` forwards; the delegated handler chooses the method. No method was invented.
2. **Delegated authorization (2 routes):** `/api/v1/auth/me` and `/api/v1/auth/update` bypass the Gateway auth block and are proxied to `INTERNAL_AUTH`. The Gateway class is "authenticated (delegated)"; the auth service's enforcement is UNPROVEN here.
3. **Downstream-only enforcement (all `ROUTES` forwards):** `/api/v1/billing*`, `/api/v1/tenants*`, `/api/v1/analytics`, `/api/v1/agents*`, `/api/v1/pipeline*`, `/api/v1/spine*`, `/api/v1/intelligence*`, `/api/v1/knowledge*`, `/api/v1/cognitive/*`, `/api/v1/hermes*`, `/api/v1/support*`, and non-API `/admin*`. The Gateway class (tenant-scoped) is proven by the gate; the downstream service's own role/tenant checks are not exercised locally.
4. **Dual-lane routes (2):** `/api/v1/connectors/catalog` is public for `GET` without `view=marketplace` and tenant-scoped with it; `/api/v1/mcp*` uses the MCP OAuth audience lane rather than the D1 membership gate. The table records the first/dominant class and the note carries the split.
5. **Retired sub-tree:** `/api/v1/cognitive/twin` and `/api/v1/cognitive/twin/` are tenant-scoped at the Gateway and then return 410 `legacy_twin_retired` for every path except `ask|assign|signals|chat|plans/tpl_<64hex>` (`src/index.ts:3538-3543`).

## UNPROVEN — local stub lacks the binding or external dependency

No binding was faked to make a route green. These routes are **not** proven by `src/route-auth-invariants.test.ts`:

- **Every downstream Worker:** `CONNECTOR`, `MCP_CONNECTOR`, `PIPELINE`, `INTELLIGENCE`, `KNOWLEDGE`, `BFF`, `AGENT_RUNTIME`, `SPINE`, `GOVERN`, `HERMES`, `TENANTS`, `ADMIN`, `MARKETPLACE_INSTALLATION`, `CONTEXT_FETCH`, `DEVELOPER_DELIVERY`. Their internal authorization is UNPROVEN.
- **KV / Durable Object / queue / Hyperdrive paths:** `SESSIONS`, `SIGNAL_CACHE`, `METRICS`, `OAUTH_STATE_KV`, `CONNECTOR_STATUS`, `PIPELINE_QUEUE`, `HYPERDRIVE`.
- **Secret-bound lanes:** `GATEWAY_CONNECTOR_AUTH_SECRET`, `SERVICE_SECRET`, `TENANTS_GATEWAY_ASSERTION_SECRET`, `CONTEXT_FETCH_ASSERTION_SECRET`, `DEVELOPER_WEBHOOK_ENCRYPTION_KEY`, `SCHEMA_AI_INTERNAL_TOKEN`, provider webhook signing secrets.
- **MCP valid-token path:** only the missing-Bearer 401 is proven. A valid MCP audience token, scope enforcement, and the connector round-trip are UNPROVEN.
- **`/api/v1/auth/me` and `/api/v1/auth/update`:** delegated enforcement UNPROVEN.
- **`/metrics/signals`:** the presence-only bearer check is proven by reading the source, but the token is never verified — recorded as a finding, not a green invariant.
- **D1-dependent behaviour beyond membership/workspace lookup:** tenant_spine_config, approvals, handoff state, capability plans, marketplace installations and all route-owned tables were not exercised.


## Invariants proven through the real `fetch` handler

`src/route-auth-invariants.test.ts` drives `worker.fetch(request, env, ctx)` directly. The sample spans every class; it is not the full 212.

| Route | Class | Case | Observed |
|---|---|---|---|
| `/health` | public | no credential | 200 `status:"ok"`; forged `x-tenant-id` ignored and not echoed |
| `/api/v1/platform/effective-config/health` | public | no credential | 200 |
| `/api/v1/host-ingestion` (GET/POST) | public | no credential | 410 |
| `/api/v1/knowledge/search` | tenant-scoped | no credential | 401 `Unauthorized: Missing JWT...` |
| `/api/v1/billing/usage` | tenant-scoped | no credential | 401 missing JWT |
| `/api/v1/billing/usage` | tenant-scoped | valid HS256 app token | **positive control:** 200 from BILLING; forwarded `x-tenant-id` is the membership tenant |
| `/api/v1/entry` | authenticated | no credential | 401 missing JWT |
| `/api/v1/keys` | operator-only | no credential | 401 missing JWT (auth before role) |
| `/api/v1/keys` | operator-only | member product session | 403 `key_management_forbidden`; TENANTS not invoked |
| `/api/v1/keys` | operator-only | valid legacy HS256 token, role=owner | 401 `product_session_required` (recorded finding) |
| `/api/v1/control-reconciliation` | operator-only | member product session | 403 `platform_operator_required`; PIPELINE not invoked |
| `/api/v1/handoff/prepare` | governed-execution | no credential | 401 missing JWT |
| `/api/v1/spine-network/tools/spine.read` | governed-execution | no credential | 401 missing JWT |
| `/api/v1/govern/approvals/abc/decide` | governed-execution | no credential | 401 missing JWT |
| `/api/v1/mcp` | MCP OAuth lane | no credential, OAuth origins configured | 401 `unauthorized` / `Bearer token required for MCP routes` |
| `/api/v1/mcp` | MCP OAuth lane | no credential, OAuth unconfigured | 503 `oauth_configuration_unavailable` (recorded finding) |
| `/api/v1/workspace/canvas` | tenant-scoped (workspace-http) | no credential | 401 `authentication_required` |
| `/api/v1/capabilities` | tenant-scoped (early authority) | no credential | 401 `UNAUTHENTICATED` |
| `/api/v1/capabilities` | tenant-scoped (early authority) | product session + `x-tenant-id: tenant-b` | 403 `TENANT_MISMATCH` from real `resolveRequestAuthority` |
| `/api/v1/knowledge/search` | tenant-scoped | valid token + forged `x-tenant-id` | 403 `TENANT_MISMATCH` |
| `/api/v1/knowledge/search` | tenant-scoped | valid token + forged `x-user-id` | 403 `PRINCIPAL_MISMATCH` |
| `/api/v1/knowledge/search` | tenant-scoped | forged HMAC / expired token | 401 |
| `/api/v1/knowledge/search` | tenant-scoped | `x-tenant-id`/`x-user-id` without credential | 401 |
| `/metrics/signals` (non-API) | authenticated (presence-only) | no bearer -> 401; garbage `Bearer x` -> **200** | recorded finding: token is never verified |

Every denial case also asserts `downstreamCalls` is empty. The only bindings supplied are the in-memory KV, the in-memory D1 membership store, the always-admit tenant throttle, the test HS256 secret, and the BILLING positive-control stub. No downstream service was faked to turn a route green.

## Findings recorded while building this matrix

1. **`/metrics/signals` does not verify its bearer.** `src/index.ts:2255-2308` checks only that `Authorization` starts with `Bearer `; any string passes and the route then reads SIGNAL_CACHE, BFF HITL state and METRICS. It is classified "authenticated (presence-only)" and is a P1 candidate, not a green invariant.
2. **The MCP lane checks deployment config before the credential.** `/api/v1/mcp*` returns 503 `oauth_configuration_unavailable` when `OAUTH_ISSUER`/`OAUTH_RESOURCE` do not resolve (`src/index.ts:2551`), before the missing-Bearer 401 at `2553`. Fail-closed, but the 401 invariant is only observable with deployment OAuth config.
3. **A legacy app token is not a product session.** `verifiedProductUserId` is set only in the product-identity branch (`src/index.ts:2835`). A valid HS256 app token with `role=owner` gets 401 `product_session_required` on `/api/v1/keys` and never reaches the owner/admin 403. The behavior is fail-closed but the status/reason differ from the role gate.
4. **Missing `RATE_LIMITS` fails open.** The IP rate limiter is wrapped in a try/catch that logs and allows (`src/index.ts:2085-2140`). This is documented as defense-in-depth, not authorization, and is not relied on by any invariant.
5. **Missing `TENANT_RATE_LIMITER` fails closed.** Every authenticated route returns 503 without it (`src/index.ts:3477-3500`). The harness supplies an always-admit fake and records it.

## Verification

Commands were run in `services/gateway` on branch `fix/app-acceptance-gates`:

```
npx vitest run src/route-auth-invariants.test.ts
  Test Files  1 passed (1)
       Tests  28 passed (28)

npx tsc --noEmit
  exit 0
```

The test file calls `worker.fetch(request, env, ctx)` directly and asserts exact status, exact error/code fields, and that no downstream binding was invoked on denial. The only module edge replaced is `resolveIdentityPrincipal` for the three product-session role-gate cases; that replacement is declared in the test header. All other guards, SQL and dispatch are the real modules.
