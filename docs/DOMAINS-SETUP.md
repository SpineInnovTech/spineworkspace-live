# IntegrateWise Domain Setup

**App domain:** `https://app.integratewise.ai` — this repo (`integratewise-live`). Deploys via **Cloudflare Pages connected to GitHub** (direct Git integration, not GitHub Actions).

**Marketing domain:** `https://integratewise.ai` — separate repo (`integratewise-marketing`), not in scope here.

## This Repo (app.integratewise.ai)

| Domain | Cloudflare Pages Project | Purpose |
|--------|--------------------------|---------|
| **app.integratewise.ai** | integratewise | Landing pages (architecture details), signup/auth/login, workspace |

## Setup Steps

### 1. Custom domain

- Add **app.integratewise.ai** to your Cloudflare Pages project (`integratewise`).

### 2. Supabase redirect URLs

- **Site URL:** `https://app.integratewise.ai`
- **Redirect URLs (add all):**
  - `https://integratewise.ai`
  - `https://www.integratewise.ai`
  - `https://app.integratewise.ai/oauth/callback/*`
  - `https://app.integratewise.ai`
  - `https://app.integratewise.ai/auth/callback`
  - `http://localhost:3000/app`
  - `http://localhost:3001`

### 3. Verify

- `https://app.integratewise.ai/` → landing (architecture, etc.)
- `https://app.integratewise.ai/app` → workspace (login → onboarding → workspace)
- `https://app.integratewise.ai/signup` → signup flow
- `https://app.integratewise.ai/login` → login
