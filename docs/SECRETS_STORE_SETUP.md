# Cloudflare Secrets Store — single source for Workers (and reference for Pages)

**Yes, this is better.** Use **Cloudflare Secrets Store** as the single place to create and update account-level secrets. All Workers bind to the same store; no more duplicating secrets per Worker. Pages does not read from Secrets Store, so you set the **same values** in Pages → Environment variables (or bulk-upload) for consistency.

**Benefits**

- **One place:** Create/rotate secrets once in the store; every Worker that binds to them gets the update.
- **No duplication:** Same secret name (e.g. `SUPABASE_URL`) reused across many Workers.
- **Same code:** Workers keep using `env.SUPABASE_URL`, `env.OPENROUTER_API_KEY`, etc.; the binding name is the env key.

**References:** [Cloudflare Secrets Store](https://developers.cloudflare.com/secrets-store/), [Workers integration](https://developers.cloudflare.com/secrets-store/integrations/workers/).

---

## 0. Cloudflare account ID and API token (for Wrangler)

To run **Wrangler** from your machine (create the store, add secrets, deploy Workers), Wrangler needs to authenticate. You can do either:

**Option A — Environment variables (CI / scripts / headless)**  
Set these before running `wrangler` (e.g. in `.env` at repo root, or in your shell / CI secrets):

| Variable                  | Where to get it                                                                                                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **CLOUDFLARE_ACCOUNT_ID** | [Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → account ID in the right sidebar. Or open any product page; the URL contains the account ID.                                                       |
| **CLOUDFLARE_API_TOKEN**  | [My Profile → API Tokens](https://dash.cloudflare.com/profile/api-tokens) → **Create Token**. Use a template such as **“Edit Cloudflare Workers”** (or custom with Workers + Account + Secrets Store permissions). |

- **Local:** Copy root **`.env.example`** to **`.env`** and set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Do not commit `.env`.
- **CI (e.g. Workers Builds):** Cloudflare injects these when the repo is connected; you don’t set them in the repo.
- **Manual deploy script:** Export the vars or use a `.env` in the project root so `pnpm exec wrangler deploy` sees them.

**Option B — Browser login**  
Run `pnpm exec wrangler login` (or `npx wrangler login`). Wrangler will open a browser to log in; no need to set account ID or API token in env.

**Cursor / MCP:** If you use the Cloudflare MCP server (builds, observability), you’ll be prompted for **Cloudflare account ID** when the tool runs; you can paste the same account ID. API token is not always required for read-only MCP actions depending on the plugin.

---

## 1. Create the store (one-time)

In the Cloudflare Dashboard: **Workers & Pages** → **Secrets Store** (or [dash.cloudflare.com → Secrets Store](https://dash.cloudflare.com/?to=/:account/secrets-store)). Create a store (e.g. **integratewise-secrets**). Note the **Store ID** (you’ll use it in every Worker’s `wrangler.toml`).

Or via Wrangler:

```bash
npx wrangler secrets-store store create integratewise-secrets --remote
```

List stores to get the ID:

```bash
npx wrangler secrets-store store list
```

---

## 2. Create all secrets in the store

Create each secret **once** in that store. Use **scopes: workers**. Secret **names** must match what your code expects (they become the binding name in Workers).

| Secret name                                                                                                                                                   | Used by                                                                                    | Notes                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| **SUPABASE_URL**                                                                                                                                              | All Workers that call Supabase                                                             | e.g. `https://<project>.supabase.co`                                                                                             |
| **SUPABASE_SERVICE_ROLE_KEY**                                                                                                                                 | Gateway, Connector, Pipeline, Knowledge, Loader, Workflow, Intelligence, Tenants, Admin, … | Server-only; never in Pages                                                                                                      |
| **SUPABASE_SERVICE_KEY**                                                                                                                                      | Think, cognitive-brain, Govern, Store, Knowledge (memory)                                  | Same value as service role key                                                                                                   |
| **DATABASE_URL**                                                                                                                                              | Govern, Tenants, Admin, Knowledge                                                          | Supabase Postgres connection string (e.g. pooler)                                                                                |
| **OPENROUTER_API_KEY**                                                                                                                                        | Think, Knowledge                                                                           | Exact name (no underscore)                                                                                                       |
| **GITHUB_WEBHOOK_SECRET**                                                                                                                                     | MCP-connector, webhook-ingress, loader                                                     | Only if you verify GitHub webhooks                                                                                               |
| **GITHUB_CLIENT_ID**                                                                                                                                          | Tenants                                                                                    | Only if you use GitHub OAuth for tenants                                                                                         |
| **GITHUB_CLIENT_SECRET**                                                                                                                                      | Tenants                                                                                    | Only if you use GitHub OAuth for tenants                                                                                         |
| **STRIPE_WEBHOOK_SECRET**, **HUBSPOT_WEBHOOK_SECRET**, **SLACK_SIGNING_SECRET**, **WEBFLOW_WEBHOOK_SECRET**, **AI_RELAY_WEBHOOK_SECRET**, **WEBFLOW_API_KEY** | integratewise-webhooks (or live webhook-ingress/loader)                                    | If you use the **integratewise-webhooks** Worker (see **docs/INTEGRATEWISE_WEBHOOKS_EXPLORATION.md**) or same providers in live. |

**How to generate GITHUB_WEBHOOK_SECRET**

GitHub does **not** generate this for you. You choose a random string and use the **same value** in two places:

1. **Your app** — Create the secret in the Secrets Store (or Dashboard) with that value so Gateway / webhook-ingress / loader can verify `X-Hub-Signature-256`.
2. **GitHub** — When creating or editing the webhook (repo or org: **Settings → Webhooks → Add webhook** or edit), paste that same string into the **Secret** field.

Generate a high-entropy value (32+ characters recommended):

```bash
# Example: 32-byte hex string
openssl rand -hex 32
```

Or use any secure random generator (e.g. `openssl rand -base64 32`). Then add it to the store (see below) and in GitHub → Webhook → Secret.

**Via Wrangler** (replace `<STORE_ID>` with your store ID):

```bash
npx wrangler secrets-store secret create <STORE_ID> --name SUPABASE_URL --scopes workers --remote
# Enter value when prompted. Repeat for each secret name above.
npx wrangler secrets-store secret create <STORE_ID> --name SUPABASE_SERVICE_ROLE_KEY --scopes workers --remote
npx wrangler secrets-store secret create <STORE_ID> --name SUPABASE_SERVICE_KEY --scopes workers --remote
npx wrangler secrets-store secret create <STORE_ID> --name DATABASE_URL --scopes workers --remote
npx wrangler secrets-store secret create <STORE_ID> --name OPENROUTER_API_KEY --scopes workers --remote
npx wrangler secrets-store secret create <STORE_ID> --name GITHUB_WEBHOOK_SECRET --scopes workers --remote
```

**Via Dashboard:** Secrets Store → your store → **Create secret** → name (no spaces), value, scope **Workers** → Save.

---

## 3. Bind the store to each Worker (wrangler.toml)

**All Workers in this repo are aligned to take secrets from the Secrets Store** (bindings are already in each `services/*/wrangler.toml`). **Exception: webhooks** — see §3.1 below.

**Bindings are applied when you deploy** — you do **not** add Secrets Store bindings manually in the Dashboard for Workers that are deployed from this repo. The `[[secrets_store_secrets]]` blocks in wrangler.toml are applied on `wrangler deploy`. If the Dashboard shows “0 bindings” for a Worker, it usually means that Worker hasn’t been deployed since the store blocks were added, or it was created/updated outside this repo.

**One-time: set your store ID** (use the store **ID**, not the name — e.g. `default_secrets_store` is the name; get the ID with `pnpm exec wrangler secrets-store store list`):

```bash
# Option 1: script (from repo root)
./scripts/set-secrets-store-id.sh <YOUR_STORE_ID>

# Option 2: sed (macOS)
STORE_ID="your-actual-store-id"
find services -name "wrangler.toml" -exec sed -i '' "s/REPLACE_WITH_YOUR_STORE_ID/$STORE_ID/g" {} \;
```

Then **deploy** each Worker (e.g. `./scripts/deploy-all-workers.sh production` or deploy per service). After deploy, **remove** the same secrets from each Worker’s **Dashboard** → Variables and Secrets so the store is the only source.

In each Worker’s **wrangler.toml**, the **`[[secrets_store_secrets]]`** blocks use the **same `store_id`**; **`binding`** and **`secret_name`** match the env key the code expects (e.g. `SUPABASE_URL`).

**Example (Think — needs Supabase + OpenRouter):**

```toml
[[secrets_store_secrets]]
binding = "SUPABASE_URL"
store_id = "REPLACE_WITH_YOUR_STORE_ID"
secret_name = "SUPABASE_URL"

[[secrets_store_secrets]]
binding = "SUPABASE_SERVICE_KEY"
store_id = "REPLACE_WITH_YOUR_STORE_ID"
secret_name = "SUPABASE_SERVICE_KEY"

[[secrets_store_secrets]]
binding = "OPENROUTER_API_KEY"
store_id = "REPLACE_WITH_YOUR_STORE_ID"
secret_name = "OPENROUTER_API_KEY"
```

**Example (Govern — needs Supabase + DB URL):**

```toml
[[secrets_store_secrets]]
binding = "SUPABASE_URL"
store_id = "REPLACE_WITH_YOUR_STORE_ID"
secret_name = "SUPABASE_URL"

[[secrets_store_secrets]]
binding = "SUPABASE_SERVICE_KEY"
store_id = "REPLACE_WITH_YOUR_STORE_ID"
secret_name = "SUPABASE_SERVICE_KEY"

[[secrets_store_secrets]]
binding = "DATABASE_URL"
store_id = "REPLACE_WITH_YOUR_STORE_ID"
secret_name = "DATABASE_URL"
```

**Which Worker has which binding (all aligned to Secrets Store)**

| Worker                                                      | Bindings (from store)                                                                           |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **gateway**                                                 | SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GITHUB_WEBHOOK_SECRET                                  |
| think                                                       | SUPABASE_URL, SUPABASE_SERVICE_KEY, OPENROUTER_API_KEY                                          |
| knowledge                                                   | SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_SERVICE_KEY, DATABASE_URL, OPENROUTER_API_KEY |
| connector, pipeline, workflow, loader, normalizer, spine-v2 | SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY                                                         |
| govern                                                      | SUPABASE_URL, SUPABASE_SERVICE_KEY, DATABASE_URL                                                |
| store, billing, act, intelligence                           | SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and/or SUPABASE_SERVICE_KEY                             |
| tenants                                                     | SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DATABASE_URL, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET   |
| admin                                                       | DATABASE_URL                                                                                    |
| mcp-connector                                               | SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GITHUB_WEBHOOK_SECRET                                  |
| **webhook-ingress**                                         | GITHUB_WEBHOOK_SECRET only — **excluded from full store alignment** (see §3.1)                  |

After replacing the store ID and deploying, **remove** the same secrets from each Worker’s **Dashboard** → Variables and Secrets so the store is the only source.

**Workers not in this repo** (e.g. `integratewise-webhooks`, `hub-api-prod`, `hub-controller-api`) do not have wrangler.toml in integratewise-live. For those, add Secrets Store bindings **manually** in the Dashboard (Workers → &lt;worker&gt; → Settings → Bindings → Add binding → Secrets Store), or update that Worker’s own repo/config.

**Why does the Dashboard show “0 bindings” for many Workers?**  
The Cloudflare account may list 50+ Workers. Only the **Workers deployed from this repo** (gateway, connector, pipeline, workflow/bff, think, knowledge, loader, normalizer, govern, act, store, billing, admin, tenants, mcp-connector, webhook-ingress, spine-v2, intelligence, agents, connector-sync) get their bindings from **wrangler.toml on deploy**. Do **not** add Secrets Store bindings manually in the Dashboard for those — set the store ID in wrangler.toml (see script above) and **deploy**. The other Workers (from other repos or legacy) need bindings added via Dashboard if they should use the same store.

### 3.1 Excluded: Webhooks (more info needed)

**webhook-ingress** and the standalone **integratewise-webhooks** Worker (see **docs/INTEGRATEWISE_WEBHOOKS_EXPLORATION.md**) are **not** fully migrated to the Secrets Store yet. Provider-specific secrets (Stripe, HubSpot, Slack, Webflow, AI-Relay, etc.) may remain in the **Dashboard** for those Workers until you have more info. **webhook-ingress** in this repo currently binds only **GITHUB_WEBHOOK_SECRET** from the store; other webhook secrets can stay in Dashboard if needed.

---

## 4. Pages: same values, set in Dashboard

**Pages does not read from Cloudflare Secrets Store.** Build-time and runtime env vars for Pages are still set in **Pages → your project → Settings → Environment variables**.

To keep things consistent:

1. Use the **same values** you put in the Secrets Store (e.g. copy Supabase URL and anon key).
2. For **Pages**, set only **VITE\_\*** variables (e.g. `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Never put service role key or any backend secret in Pages.

Optionally, maintain a single list (e.g. in a secure internal doc or password manager) of “production values” and use it to (a) create/update secrets in the store and (b) set Pages env vars in the Dashboard (or `wrangler pages secret bulk` from a file).

---

## 5. Local development

Secrets Store is for **production** (remote). For **local** dev, keep using **`.dev.vars`** per Worker (and run `./scripts/sync-local-env.sh` from root to propagate from `.env`). See **docs/LOCAL_DEVELOPMENT.md** and **docs/INSTRUCTION_MANUAL.md** §2.

---

## 6. Summary

| Where                    | Source of secrets                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| **Workers (production)** | **Cloudflare Secrets Store** — create once, bind in each Worker’s wrangler.toml           |
| **Pages (production)**   | **Pages → Environment variables** — set same values as store (only VITE\_\* and anon key) |
| **Local dev**            | **`.env`** + **`.dev.vars`** per Worker; sync script for web + key Workers                |

This gives you a single place (the Secrets Store) for all Worker secrets, and a clear pattern so Workers and Pages both take their config from that one conceptual source (with Pages values set manually or via bulk in the Dashboard).
