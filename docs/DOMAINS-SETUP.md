# IntegrateWise Domain Setup

**Single domain: `integratewise.ai`** — no `app.integratewise.ai` subdomain.

Landing and app are **one codebase** (`apps/web`). See `docs/MERGED_LANDING.md`.

## Required Configuration

| Domain | Cloudflare Pages Project | Purpose |
|--------|--------------------------|---------|
| **integratewise.ai** | integratewise | Marketing + Workspace (single build) |

## Setup Steps

### 1. Custom domain

- Add **integratewise.ai** to your Cloudflare Pages project.

### 2. Supabase redirect URLs

- **Site URL:** `https://integratewise.ai`
- **Redirect URLs:** `https://integratewise.ai/app`, `https://integratewise.ai/oauth/callback/*`

### 3. No VITE_LANDING_URL

Marketing is inside apps/web. Do not set `VITE_LANDING_URL`.

### 4. Verify

- `https://integratewise.ai/` → marketing home
- `https://integratewise.ai/contact` → contact page
- `https://integratewise.ai/app` → workspace (after login)
