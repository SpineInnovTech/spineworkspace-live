# Admin, Webhooks & Services Check

**Date:** 2026-03-12  
**Scope:** Gateway routing for admin and webhooks; services layout under `services/`.

---

## 1. Admin

### Wiring

- **Gateway:** All `/admin` and `/admin/*` requests route to **INTERNAL_ADMIN** (no service binding; handled inside gateway via `services/admin`).
- **Path rewrite (fixed):** Gateway now strips the `/admin` prefix before forwarding so the admin app receives `/`, `/health`, `/v1/tenants`, etc. Previously the admin app received `/admin/health` and would not match its routes (`/health`).

### Auth

- **Gateway:** `/admin` is **not** exempt from the global JWT check. All `/admin` requests require a valid `Authorization: Bearer <JWT>` that passes Supabase validation.
- **Admin app:** Accepts either `x-admin-api-key` (static key) or Bearer JWT with role in `admin` / `super_admin` / `owner`. So in practice, admin calls must send a valid JWT; the admin app then enforces admin role. **Note:** If API-key-only admin access is required (no JWT), the gateway would need to allow `/admin` before the auth check and forward without JWT.

### Admin routes (in `services/admin/src/index.ts`)

| Method                | Path                                         | Purpose                |
| --------------------- | -------------------------------------------- | ---------------------- |
| GET                   | `/`, `/health`                               | Service info, health   |
| GET/POST/PATCH/DELETE | `/v1/tenants`, `/v1/tenants/:id`             | Tenant CRUD            |
| GET/POST/PATCH/DELETE | `/v1/tenants/:id/users`, `.../users/:userId` | User CRUD              |
| GET/POST              | `/v1/tenants/:id/workspaces`                 | Workspaces             |
| POST                  | `/v1/newsletter/subscribe`                   | Public (no admin auth) |
| GET                   | `/v1/newsletter/subscribers`                 | Admin only             |
| POST                  | `/v1/contact-submissions`                    | Public                 |
| GET                   | `/v1/contact-submissions`                    | Admin only             |
| POST                  | `/v1/support-tickets`                        | Public                 |
| GET/PATCH             | `/v1/support-tickets`, `.../:ticketId`       | Admin only             |
| GET                   | `/v1/system/stats`, `/v1/system/audit-log`   | Admin only             |
| POST                  | `/v1/system/maintenance`                     | Admin only             |

---

## 2. Webhooks

### Gateway routing (order matters)

1. **Billing webhooks (no gateway signature check):**  
   `/webhooks/billing`, `/webhooks/stripe`, `/webhooks/razorpay` → **INTERNAL_BILLING**. Billing service performs its own signature verification and replay protection.
2. **Other webhooks:**  
   Any other `/webhooks/*` is verified by the gateway (HubSpot, GitHub, Salesforce, Stripe, Razorpay) then routed by prefix:
   - **`/webhooks`** → **WEBHOOK_INGRESS** (or **CONNECTOR** if `WEBHOOK_INGRESS` is not bound).

### WEBHOOK_INGRESS (`services/webhook-ingress`)

- **Bound in:** `gateway/wrangler.toml` as `integratewise-webhook-ingress`.
- **Handles:** `POST /webhooks/hubspot`, `/webhooks/salesforce`, `/webhooks/stripe`, `/webhooks/github` (signature verification, tenant resolution, forward to pipeline queue, broadcast).
- **Fallback:** If `WEBHOOK_INGRESS` is not set, gateway forwards `/webhooks/*` to **CONNECTOR** (loader), which also has handlers for Asana, GitHub, HubSpot, Slack, Stripe, Webflow, AI-Relay, etc.

### Billing webhooks (`services/billing`)

- **Paths:** `POST /webhooks/stripe`, `POST /webhooks/razorpay`, `POST /v1/billing/webhooks/stripe`, `POST /v1/billing/webhooks/razorpay`.
- Gateway sends `/webhooks/stripe` and `/webhooks/razorpay` to billing without path rewrite; billing’s routes match.
- Replay protection via `WEBHOOK_REPLAY` KV (and optional local cache).

### Loader / connector webhooks

- **Loader** (`services/loader`) handles many integration webhooks (Asana, GitHub, HubSpot, Slack, Stripe, Webflow, AI-Relay, etc.) when requests are routed to **CONNECTOR** (e.g. when WEBHOOK_INGRESS is not deployed or for paths not on webhook-ingress).

---

## 3. Services directory overview

| Service                                          | Role                                                                                     | Gateway route / binding                                                                             |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **gateway**                                      | Single ingress; JWT auth; rate limits; routes to internal + bound workers                | —                                                                                                   |
| **admin**                                        | Tenant/user/workspace CRUD, newsletter, contact, support, system stats/audit/maintenance | `/admin` → INTERNAL_ADMIN                                                                           |
| **billing**                                      | Plans, checkout, subscriptions, Stripe/Razorpay webhooks                                 | `/api/v1/billing`, `/webhooks/billing`, `/webhooks/stripe`, `/webhooks/razorpay` → INTERNAL_BILLING |
| **tenants**                                      | Tenant context, resolve, limits, OAuth                                                   | `/api/v1/tenants`, `/oauth` → INTERNAL_TENANTS                                                      |
| **webhook-ingress**                              | Real-time webhook receive → verify → pipeline + broadcast                                | `/webhooks` → WEBHOOK_INGRESS                                                                       |
| **connector** (loader + mcp-connector + store)   | Connectors, OAuth, loader pipeline, many webhook handlers                                | CONNECTOR                                                                                           |
| **pipeline** (normalizer + spine-v2)             | Normalization, spine storage                                                             | PIPELINE                                                                                            |
| **intelligence** (think + act + govern + agents) | Signals, think, act, govern, twin, insights, agents                                      | INTELLIGENCE                                                                                        |
| **knowledge**                                    | Memories, search, ingest                                                                 | KNOWLEDGE                                                                                           |
| **workflow** (BFF)                               | Workspace, stream, HITL, evidence, audit                                                 | BFF                                                                                                 |
| **l2**                                           | L2 APIs                                                                                  | L2                                                                                                  |

---

## 4. Fix applied

- **Admin path rewrite:** In `services/gateway/src/index.ts`, added `routeAdminRequest()` so that requests to `/admin` and `/admin/*` are forwarded to the admin app with the path rewritten to `/` and `/*` (e.g. `/admin/health` → `/health`). This allows the admin app’s routes (`/health`, `/v1/tenants`, etc.) to match.

---

## 5. Optional follow-ups

- **Admin without JWT:** If admin should be callable with only `x-admin-api-key`, add a branch before the gateway’s JWT check: e.g. if `path.startsWith('/admin')` and `x-admin-api-key` is present, route to admin without requiring Bearer.
- **Webhook path consistency:** Billing uses both `/webhooks/stripe` and `/v1/billing/webhooks/stripe`; gateway sends billing webhooks to INTERNAL_BILLING. No change required; doc for reference.
- **WEBHOOK_INGRESS vs CONNECTOR:** With `WEBHOOK_INGRESS` bound, hubspot/salesforce/stripe/github go to webhook-ingress. Other providers (e.g. Asana, Slack, Webflow) are only on loader (CONNECTOR); if those should be behind gateway, they’d need to be added to webhook-ingress or gateway routing.
