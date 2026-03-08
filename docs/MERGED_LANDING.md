# Landing merged into apps/web

Marketing (landing) and the workspace are now **one app** in `apps/web`. There is no separate `apps/landing` deploy.

## Structure

- **Marketing routes** (/, /features, /contact, etc.) use `LandingLayout` and pages from `src/pages/landing/`.
- **Sections** (Navigation, Footer, Hero, etc.) live in `src/components/landing/sections/`.
- **App routes** (/app/*) are unchanged (AppShell, login, workspace).
- **App URLs** for CTAs (Sign in / Sign up) are in `src/lib/app-urls.ts` (same-origin → /app).

## Deploy

- **One build:** `pnpm --filter @integratewise/web build`
- **One or two Cloudflare Pages projects:** You can deploy the same `apps/web/dist` to both **integratewise** (app.integratewise.ai) and **integratewise-landing** (integratewise.ai), or use one project with two custom domains.
- **No `VITE_LANDING_URL`** — that redirect is removed; the web app serves all marketing and app routes.

## apps/landing

The `apps/landing` directory is **deprecated**. Its content has been merged into `apps/web` (pages in `src/pages/landing/`, sections in `src/components/landing/sections/`). You can keep it for reference or remove it once you are satisfied with the merged app.

## Dependencies

The web app now includes **gsap** (used by landing sections). Run `pnpm install` after pulling so the lockfile includes gsap.
