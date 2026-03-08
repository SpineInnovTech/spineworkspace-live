# IntegrateWise Domain Setup

## Required Configuration

For login/signup redirects to work and the workspace to be available:

| Domain | Cloudflare Pages Project | Purpose |
|--------|--------------------------|---------|
| **integratewise.ai** | integratewise-landing | Marketing site |
| **app.integratewise.ai** | integratewise | Web app + workspace |

## Setup Steps

### 1. Add app.integratewise.ai to the integratewise project

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages → **integratewise** project
2. Settings → Custom domains → Add custom domain
3. Add **app.integratewise.ai**
4. Add the CNAME record in your DNS (Cloudflare will show the target)

### 2. Supabase redirect URLs

In [Supabase Dashboard](https://supabase.com/dashboard) → Authentication → URL Configuration:

- **Site URL:** `https://app.integratewise.ai`
- **Redirect URLs:** Add:
  - `https://app.integratewise.ai/app`
  - `https://app.integratewise.ai/oauth/callback/*`

### 3. Verify

- `https://integratewise.ai/login` → redirects to `https://app.integratewise.ai/app`
- `https://app.integratewise.ai/app` → loads the workspace (after login)

If the workspace is not available, ensure **app.integratewise.ai** is added as a custom domain to the **integratewise** project (not integratewise-landing).
