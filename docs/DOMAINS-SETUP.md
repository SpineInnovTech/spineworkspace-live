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

### 3. App project: set VITE_LANDING_URL

For **integratewise** (app.integratewise.ai), set `VITE_LANDING_URL=https://integratewise.ai` so root and marketing routes redirect to the main marketing site (apps/landing). Without it, the app serves its own marketing pages (useful for local dev).

### 4. Landing auth redirects (_redirects)

The landing project includes `public/_redirects` so auth routes on the main domain redirect to the app:

- `https://integratewise.ai/login` → `https://app.integratewise.ai/login` (302)
- `https://integratewise.ai/signup` → `https://app.integratewise.ai/signup` (302)
- `https://integratewise.ai/signin` → `https://app.integratewise.ai/login` (302)

These run at the Cloudflare edge before the SPA loads.

### 5. Verify

- `https://integratewise.ai` → main marketing (apps/landing)
- `https://integratewise.ai/login` → redirects to `https://app.integratewise.ai/login`
- `https://integratewise.ai/signup` → redirects to `https://app.integratewise.ai/signup`
- `https://app.integratewise.ai/login` → login form; after auth → `https://app.integratewise.ai/app`
- `https://app.integratewise.ai/` → redirects to `https://integratewise.ai` (when VITE_LANDING_URL set)
- `https://app.integratewise.ai/app` → loads the workspace (after login)

If the workspace is not available, ensure **app.integratewise.ai** is added as a custom domain to the **integratewise** project (not integratewise-landing).
