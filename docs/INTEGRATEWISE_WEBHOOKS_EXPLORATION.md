# IntegrateWise Webhooks Worker — Exploration Summary

**Purpose:** The **integratewise-webhooks** Worker is a standalone Cloudflare Worker that was (or is) connected to Cloudflare with many secrets and bindings. This doc captures where it lives, what it uses, and how it aligns with **integratewise-live** so you can reuse or migrate its config (including into Secrets Store).

---

## 1. Where it lives

| Item            | Location                                                                          |
| --------------- | --------------------------------------------------------------------------------- |
| **Repo**        | **integratewise-ai-workspace-temp** (sibling to integratewise-live)               |
| **Path**        | `apps/integratewise-webhooks/`                                                    |
| **Worker name** | `integratewise-webhooks` (production), `integratewise-webhooks-staging` (staging) |

**Full path on disk:**  
`/Users/nirmal/Github/integratewise-ai-workspace-temp/apps/integratewise-webhooks/`

It is **not** a separate GitHub repo named "integratewise-webhooks"; it is an **app** inside the ai-workspace-temp monorepo.

---

## 2. What it does

- **30+ webhook endpoints** (Stripe, HubSpot, Slack, Discord, Notion, AI-Relay, Webflow, Asana, GitHub, cron jobs, loaders, webform, brainstorm, neutron, data-sync, scheduler).
- Forwards verified webhook payloads to **CORE_ENGINE_URL** (`https://api.integratewise.online` in prod).
- Uses **KV** for idempotency and a **Queue** for dead-letter.
- Signature verification per tool when the corresponding secret is set.

---

## 3. Bindings and secrets (from wrangler + code)

### 3.1 Vars (wrangler.toml)

| Var                 | Production                         | Staging                                    |
| ------------------- | ---------------------------------- | ------------------------------------------ |
| **CORE_ENGINE_URL** | `https://api.integratewise.online` | `https://api-staging.integratewise.online` |
| **ENVIRONMENT**     | `production`                       | `staging`                                  |

### 3.2 KV

| Binding                 | Purpose                               | wrangler placeholder                                                                                 |
| ----------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **WEBHOOK_IDEMPOTENCY** | Idempotency keys for webhook requests | `id = "REPLACE_WITH_KV_ID"` (prod), `REPLACE_WITH_STAGING_KV_ID` / `REPLACE_WITH_PROD_KV_ID` in envs |

### 3.3 Queue

| Binding               | Queue name                                                            | Purpose                 |
| --------------------- | --------------------------------------------------------------------- | ----------------------- |
| **DEAD_LETTER_QUEUE** | `webhook-dead-letter` (prod), `webhook-dead-letter-staging` (staging) | Failed webhook payloads |

### 3.4 Secrets (set via Dashboard or `wrangler secret put`)

These are **not** in wrangler.toml (no `[[secrets_store_secrets]]` in that app); they are the ones you have “lots of” bound to the Worker in Cloudflare:

| Secret                      | Used by                | Purpose                                  |
| --------------------------- | ---------------------- | ---------------------------------------- |
| **STRIPE_WEBHOOK_SECRET**   | `handlers/stripe.ts`   | Stripe webhook signature verification    |
| **HUBSPOT_WEBHOOK_SECRET**  | HubSpot handler        | HubSpot webhook signature verification   |
| **SLACK_SIGNING_SECRET**    | `handlers/slack.ts`    | Slack app webhook signature verification |
| **AI_RELAY_WEBHOOK_SECRET** | `handlers/ai-relay.ts` | AI-Relay webhook signature verification  |
| **WEBFLOW_WEBHOOK_SECRET**  | `handlers/webflow.ts`  | Webflow webhook signature verification   |
| **WEBFLOW_API_KEY**         | (wrangler comment)     | Webflow API operations                   |

So the “most active” Worker you mentioned is this one: **integratewise-webhooks**, with the above secrets and bindings already set in Cloudflare.

---

## 4. Relationship to integratewise-live

In **integratewise-live**:

- **Webhook ingress** is handled by **services/webhook-ingress** (and Gateway routes `/webhooks/*` to it or to CONNECTOR).
- **Loader/connector** in live has its own webhook handlers (e.g. in loader, connector).
- **Secrets** in live are being centralized in **Cloudflare Secrets Store** (see **docs/SECRETS_STORE_SETUP.md**).

So you have two webhook entry points:

1. **integratewise-webhooks** (ai-workspace-temp) — standalone Worker, many secrets already in Cloudflare, forwards to `CORE_ENGINE_URL`.
2. **integratewise-live** — Gateway → webhook-ingress / connector / loader, secrets moving to Secrets Store.

---

## 5. How to reuse “lots of secrets” from integratewise-webhooks

### Option A: Keep using the existing Worker

- Leave **integratewise-webhooks** deployed and connected to Cloudflare as-is.
- Its secrets stay in **Workers → integratewise-webhooks → Settings → Variables and Secrets**.
- No change needed unless you want to migrate it to Secrets Store (Option B).

### Option B: Migrate integratewise-webhooks to Secrets Store

If you want this Worker to also read from the **same** Secrets Store as live:

1. In the **integratewise-webhooks** app, add to `wrangler.toml` (with your real store ID):

   ```toml
   # Secrets from Cloudflare Secrets Store (see integratewise-live docs/SECRETS_STORE_SETUP.md)
   [[secrets_store_secrets]]
   binding = "STRIPE_WEBHOOK_SECRET"
   store_id = "YOUR_STORE_ID"
   secret_name = "STRIPE_WEBHOOK_SECRET"

   [[secrets_store_secrets]]
   binding = "HUBSPOT_WEBHOOK_SECRET"
   store_id = "YOUR_STORE_ID"
   secret_name = "HUBSPOT_WEBHOOK_SECRET"

   [[secrets_store_secrets]]
   binding = "SLACK_SIGNING_SECRET"
   store_id = "YOUR_STORE_ID"
   secret_name = "SLACK_SIGNING_SECRET"

   [[secrets_store_secrets]]
   binding = "AI_RELAY_WEBHOOK_SECRET"
   store_id = "YOUR_STORE_ID"
   secret_name = "AI_RELAY_WEBHOOK_SECRET"

   [[secrets_store_secrets]]
   binding = "WEBFLOW_WEBHOOK_SECRET"
   store_id = "YOUR_STORE_ID"
   secret_name = "WEBFLOW_WEBHOOK_SECRET"

   [[secrets_store_secrets]]
   binding = "WEBFLOW_API_KEY"
   store_id = "YOUR_STORE_ID"
   secret_name = "WEBFLOW_API_KEY"
   ```

2. In the **Secrets Store**, create those secret **names** (with the same values you use today in the Worker).
3. Deploy integratewise-webhooks; remove the same secrets from the Worker’s Dashboard so the store is the single source.

### Option C: Align live’s webhook secrets with this Worker

For **integratewise-live** (webhook-ingress, loader, etc.) you can reuse the **same secret names and values** in the Secrets Store so both the live Workers and integratewise-webhooks can share one set of webhook secrets. Add to the store (if not already there):

- **GITHUB_WEBHOOK_SECRET** (already in live)
- **STRIPE_WEBHOOK_SECRET**
- **HUBSPOT_WEBHOOK_SECRET**
- **SLACK_SIGNING_SECRET**
- **WEBFLOW_WEBHOOK_SECRET**
- **AI_RELAY_WEBHOOK_SECRET** (if used in live)
- **WEBFLOW_API_KEY** (if needed in live)

Then bind only the ones each Worker needs (see **docs/SECRETS_STORE_SETUP.md** and **docs/WEBHOOKS_AND_SLACK_APP.md**).

---

## 6. Quick reference

| Topic                                | Doc / location                                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Where is integratewise-webhooks?** | `integratewise-ai-workspace-temp/apps/integratewise-webhooks/`                                                                                    |
| **Its wrangler**                     | `apps/integratewise-webhooks/wrangler.toml`                                                                                                       |
| **Its secrets (code)**               | `STRIPE_WEBHOOK_SECRET`, `HUBSPOT_WEBHOOK_SECRET`, `SLACK_SIGNING_SECRET`, `AI_RELAY_WEBHOOK_SECRET`, `WEBFLOW_WEBHOOK_SECRET`, `WEBFLOW_API_KEY` |
| **Live’s Secrets Store**             | **docs/SECRETS_STORE_SETUP.md**                                                                                                                   |
| **Live’s webhook routing**           | **docs/WEBHOOKS_AND_SLACK_APP.md**, **docs/ADMIN_WEBHOOKS_SERVICES_CHECK.md**                                                                     |

This gives you one place to see what the already-connected integratewise-webhooks Worker uses and how it fits with the live repo and Secrets Store.
