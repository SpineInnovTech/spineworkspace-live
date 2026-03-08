# IntegrateWise Domain Setup

Landing and app are **one codebase** (`apps/web`). See `docs/MERGED_LANDING.md`.

## Required Configuration

| Domain | Cloudflare Pages Project | Purpose |
|--------|--------------------------|---------|
| **integratewise.ai** | integratewise-landing (or same as below) | Marketing (same build as app) |
| **app.integratewise.ai** | integratewise | Web app + marketing (single build) |

You can deploy the **same** `apps/web` build to both projects so both domains serve the same SPA.

## Setup Steps

### 1. Custom domains

- Add **app.integratewise.ai** and optionally **integratewise.ai** to your Pages project(s).
- Use one project with two domains, or two projects both deploying `apps/web/dist`.

### 2. Supabase redirect URLs

- **Site URL:** `https://app.integratewise.ai`
- **Redirect URLs:** `https://app.integratewise.ai/app`, `https://app.integratewise.ai/oauth/callback/*`
- If you serve the same app on integratewise.ai, add `https://integratewise.ai/app` and `https://integratewise.ai/oauth/callback/*` as well.

### 3. No VITE_LANDING_URL

Marketing is inside apps/web. Do not set `VITE_LANDING_URL`.

### 4. Verify

- `https://app.integratewise.ai/` → marketing home
- `https://app.integratewise.ai/contact` → contact page
- `https://app.integratewise.ai/app` → workspace (after login)
- If integratewise.ai points to the same build: same routes there.
