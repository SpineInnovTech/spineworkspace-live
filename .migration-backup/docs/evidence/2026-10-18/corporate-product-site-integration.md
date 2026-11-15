# Corporate and product website integration — working branch validation

Date: 2026-10-18
Product baseline: `e39ac4d13b7108aea8d6e7d6ecf4ecf35cd36396`.
Corporate companion baseline: `SpineInnovTech/spinemarketing`, `corporate-site`, `d9c4982cfcd8a6a19574aa9e4a3071aa553196ff`.

## Result and ownership

The product header now offers Open workspace on desktop and mobile, entering the existing app at `/workspace/my-work`. Get started continues to use the existing app signup route. The footer identifies Spine InnovTech and links to the configured company origin with explicit referral attribution.

`apps/marketing/lib/site-links.ts` resolves corporate, product and app origins from the existing compiled public URL bindings. Signup and login share the app origin. The legacy `workspace-lenses` export remains available. Auth return hints are restricted to internal workspace paths; the app remains responsible for session, tenant, authorization and onboarding decisions. Marketing does not read or share credentials.

Each public product page resolves a canonical URL on the product origin. The product sitemap contains 45 product routes, excluding auth entry redirects. Robots identifies that sitemap. No analytics provider or shared browser identity has been introduced; referral attribution is explicit, with no incoming URL parameter forwarding.

The companion company branch preserves its design and workbench illustration, links to product discovery and plans, removes duplicated product prices, normalizes public Spine Workspace spelling, and uses separate company canonicals and discovery files. Its preview reflows on phones while preserving all eight modes and the desktop sidebar.

## Reproducible product checks

- `pnpm --filter @spineworkspace/marketing test`: 56/56 tests, 10 suites.
- `pnpm --filter @spineworkspace/marketing typecheck`: pass, independently of the build's existing ignoreBuildErrors setting.
- ESLint on all 12 changed marketing source/test files: pass.
- `pnpm exec next build --webpack` from `apps/marketing`: pass; shared local dependency symlinks outside this isolated checkout require webpack for this local check. No application build configuration was changed.
- Against that local production build, `MARKETING_BASE_URL=http://127.0.0.1:5127 PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e --trace off`: 11/11 pass. Covers hero spacing, all eight preview modes, keyboard navigation, phone/tablet/desktop sizing, existing links, app/company entry destinations, canonicals, robots and sitemap.
- All 45 sitemap paths return 200 locally without following redirects.
- `node scripts/check-architecture-boundaries.mjs --strict`: pass.
- `git diff --check`: pass.

The new link tests first failed against the original implementation (hardcoded company host and absent central links); browser tests first failed for absent Open workspace and canonical tags. The final passing run uses URL-normalized canonical comparison because the framework serializes the apex without a trailing slash.

## Limits

This is working-branch implementation evidence, not release or Cloudflare deployment evidence. No signed-in OneAuth session, tenant activation, marketplace activation, or external host interoperability was exercised. Existing app entry routes are reused without changing their behavior. No main branch or production deployment is updated by this work.

Full marketing lint still reports seven pre-existing errors in untouched legacy components. The corporate template suite retains its pre-existing missing Grok assets/metadata failures; those are reported in the companion review rather than hidden or repaired in this integration.
