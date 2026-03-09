# Deploy Marketing (Landing) to Cloudflare

Marketing lives in **apps/web** (landing routes: `/`, `/platform`, `/how-it-works`, `/use-cases`, `/integrations`, `/pricing`, `/story`). Deploy to the **integratewise-landing** Pages project (this account). If your account has **integratewise-marketing** instead, use that project name.

**Production domain:** [integratewise.ai](https://integratewise.ai) — add it as a custom domain on the **integratewise-landing** project (see below).

## Option A: Deploy from this repo (integratewise-live)

From repo root:

```bash
pnpm --filter @integratewise/web build
pnpm exec wrangler pages deploy apps/web/dist --project-name=integratewise-landing
```

For an account that uses **integratewise-marketing** as the project name:

```bash
pnpm exec wrangler pages deploy apps/web/dist --project-name=integratewise-marketing
```

## Option B: Push to integratewise-marketing repo (Git-connected build)

If **integratewise-marketing** is a separate GitHub repo with Cloudflare Pages connected:

1. Add the remote (once):
   ```bash
   git remote add marketing git@github.com:YOUR_ORG/integratewise-marketing.git
   ```
2. Push the marketing branch (e.g. copy only the files needed for the marketing app, or push a branch that the other repo can merge).
3. In Cloudflare Dashboard → Pages → integratewise-marketing, ensure the build command and output directory match the Vite app (e.g. `pnpm build` and `dist` with root set to the app directory if the repo is marketing-only).

## Pricing (included in this deploy)

- **Single User** — $39/month (highlighted)
- **Team** — Custom (Book a demo)
- **Enterprise** — Custom (Contact sales)

Demo booking: [Calendly — connect-integratewise/new-meeting](https://calendly.com/connect-integratewise/new-meeting).

## Custom domain: integratewise.ai

To serve the landing at **https://integratewise.ai**:

1. **Cloudflare Dashboard** → **Workers & Pages** → **integratewise-landing** → **Custom domains**.
2. Click **Set up a custom domain**.
3. Enter **integratewise.ai** (and optionally **www.integratewise.ai**).
4. If the domain is already on Cloudflare (same account), DNS is updated automatically. Otherwise add the CNAME record your registrar shows (e.g. `integratewise-landing.pages.dev`).
5. Wait for SSL to provision; the site will then be live at https://integratewise.ai.

The app and code already use `https://integratewise.ai` as `MAIN_DOMAIN` in `apps/web/src/lib/app-urls.ts`.
