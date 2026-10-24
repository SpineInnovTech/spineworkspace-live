# SpineWorkspace Marketing (`apps/marketing`)

**Package:** `@spineworkspace/marketing`
**Host:** `spineworkspace.com` / `www.spineworkspace.com`
**Content authority:** `MARKETING_CANON.md` and the SpineWorkspace Product Website Content Master, refined 22 October 2026

## Purpose

This is the SpineWorkspace product website: product explanation, platform and solution pages, guided workflow, pricing evaluation, security and governance, insights, and product inquiry flows. Company history and corporate inquiries remain on `spineinnovtech.com`.

The canonical product explanation is:

> SpineWorkspace is the governed workspace where humans and AI share one view of the business, while your existing tools remain the systems of record.

The default **Get started** journey requests a focused product evaluation. It must not imply self-service signup, a published price plan, or support for an unverified provider or capability.

## Route and content structure

- `lib/product-paths.ts` — 28-route product contract, redirects, and sitemap set.
- `lib/route-content.ts` — route hero and metadata copy.
- `components/product-home.tsx` — ten-section homepage.
- `components/pages/` — platform, solution, comparison, demo, security, FAQ, and insight bodies.
- `components/workspace-marketing.css` — consolidated Ice Blue, Blue, and White marketing system.
- `components/ui/` — local Magic UI primitives used by the product site.
- `components/inquiry-form.tsx` — evaluation and contact submission flow.

Illustrative interfaces must remain visibly labelled. Source systems remain authoritative, people retain authority, and accepted requests remain distinct from verified outcomes.

## Verification

From the repository root:

```bash
pnpm --filter @spineworkspace/contracts build
pnpm --filter @spineworkspace/marketing test
pnpm --filter @spineworkspace/marketing typecheck
pnpm --filter @spineworkspace/marketing build
pnpm --filter @spineworkspace/marketing test:e2e
```

The browser suite starts the marketing app on port 5127. Set `MARKETING_PORT` to use another local port or `MARKETING_BASE_URL` to test an existing server. Playwright artifacts stay under `.next/`.

The production inquiry endpoint is configured through `NEXT_PUBLIC_CONTACT_FORM_ACTION`. The form navigates to `/thank-you` only after an accepted response and otherwise preserves the visitor’s input with an actionable error or honest fallback.
