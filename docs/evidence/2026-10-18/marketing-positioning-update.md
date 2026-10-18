# Marketing positioning and typography — local verification

Date: 18 October 2026

Scope: `apps/marketing`, its public copy, scoped browser checks, and marketing documentation.
This record verifies the local implementation. It does not certify deployed host connections or
third-party application interoperability.

## Approved change

- Lead with "Keep Your AI. Keep Your Tools. Connect Your Work."
- Use "Spine Workspace" in active public text and metadata, as explicitly directed by the user.
  Package names, domains, technical identifiers, and historical ADRs retain their existing spelling.
- Preserve the centered hero, eight preview modes, three linked product cards, existing visuals,
  workflow anchor, support layers, boundaries, lens navigation, claim note, and authentication URLs.
- Keep the shared doctrine: "Context you own. AI you rent. Approval in between."
- Restore hero spacing and phone reflow, retain the illustrative label on phones, and implement
  accessible keyboard navigation and tab/panel associations in the existing preview.

## Claim classification

| Claim or surface | Classification and boundary |
| --- | --- |
| Shared business context and living memory | Product positioning/design intent, qualified by permitted context and the existing claim note. No new production certification. |
| Working with existing AI hosts and applications | Host connections depend on supported integrations and user permissions; no universal host list or automatic inheritance of private host connectors. |
| Connection reuse | Requires an exposed, supported, authorized route. Provider credentials remain with their owner. |
| Preview interface | Illustrative, no live data; qualification remains visible on phone layouts. |
| Governance and memory | Existing human-control and separate-continuity principles retained. No automatic execution or cross-scope memory-sharing claim added. |

## Regression evidence

Before implementation, all 52 existing marketing tests passed. Three new browser checks failed
against the original implementation for the intended reasons:

1. Hero copy overflowed its content column at a 320-pixel viewport.
2. The illustrative qualification was hidden on phone layouts.
3. ArrowRight did not focus or select the next preview tab.

After implementation:

- Unit tests: 9 suites, 52 tests passed.
- TypeScript: `tsc --noEmit --incremental false` passed independently of the build.
- Optimized production build: passed; all 34 static pages generated.
- Browser suite: 5 tests passed against both the development server and local production build.
- Changed TypeScript files: ESLint passed for 23 files, including the new browser suite/config.
- Public internal links: 20 homepage/header/footer destinations returned HTTP 200 without
  redirecting to a different path on the local production server.
- Production browser console: no errors or warnings; no framework error overlay.
- Desktop and phone screenshots visually inspected; production captures saved in the chat outputs.

The hero checks cover widths 320, 375, 390, 560, 720, 768, 979, 980, 1280, and 1440 pixels.
They measure element bounds, rather than relying on document scroll width, because hidden
overflow can mask clipping. The measured heading-to-lead gap is 24 pixels at normal text size.
The keyboard test covers arrow navigation, wrapping, Home/End, selected state, a single tab stop,
and tab/panel associations. All eight modes and the existing workflow/menu interactions pass.

## Responsive component follow-up

The subsequent request to make components responsive exposed four additional regressions.
New browser checks failed against the previous production build because preview controls were
too small, phone layouts hid document cards and the analytics explanation, graph nodes
overlapped, and shared page introductions had no gap between the heading and lead paragraph.

The focused stylesheet update:

- Reflows the eight preview controls into two, four, or eight columns, with at least 44-pixel
  button heights and 12-pixel control text.
- Stacks all document cards and the analytics explanation on phones.
- Places the existing graph nodes in a grid so the labels remain separate and contained.
- Allows preview content to determine its height below desktop widths and wraps row details.
- Stacks shared page introductions below 980 pixels, removes the fixed minimum visual-column
  width, and restores at least 20 pixels between headings and lead text.
- Uses two footer-link columns on tablets and four on desktop.

All nine browser checks pass against both the development and local production builds.
Unit tests remain at 52 passing
tests in nine suites; independent TypeScript checking, lint for the new responsive suite,
and the optimized production build pass. The new preview-control checks cover widths 320,
390, 560, 768, 980, and 1440 pixels; graph geometry is checked at 320, 390, 560, and 768 pixels.
Shared Workbench, host connection, and contact page components are checked at 320, 780, and
1024 pixels. Production screenshots at phone, tablet, and desktop sizes have been visually
inspected, including the phone graph and analytics explanation. Screenshot capture reported
no browser page errors.

## Remaining baseline lint debt

The full marketing ESLint run still reports 7 pre-existing errors in untouched legacy components:

- `components/continuity-home/continuity-home.tsx`: one unused import.
- `components/navigation.tsx`: one unused import.
- `components/spine-self-organizing-landing.tsx`: four unused imports and one explicit `any`.

An unused `LOGIN` constant was removed from the changed `lib/page-content.ts` module, reducing the
original baseline of 8 errors to 7. No broader legacy cleanup is included.

## Release preparation

The explicit request to commit, push, and publish authorizes this marketing release.
The release target is the existing `spineworkspace-marketing` Worker in the production
environment, serving the apex and `www` domains. Only the marketing Worker is being
published; unrelated application/backend Workers are outside the deployment scope.

- Fresh marketing validation: 52 unit tests pass; independent TypeScript checking passes;
  ESLint passes on all 24 changed marketing source files.
- Full monorepo build: 50/50 tasks pass (8 cached).
- Configuration Fabric check: validation, compile, equivalence and 20 tests pass. The
  compiler's generated gateway URL/hash drift was restored after verification.
- Governed execution chain: 15/15 tasks pass (cached); strict architecture checks pass.
- The architecture gate initially rejected the explicitly requested public brand spelling.
  R18 now accepts it only under `apps/marketing/`; other application surfaces keep compact
  spelling. Three regression tests pass after an observed failure of the marketing case.
  Other terminology checks remain active; an existing undefined pattern reference in R18
  was corrected to the declared pattern constant. The regression tests run in CI.
- Repository lint was run and retains unrelated baseline failures, first stopping in
  `@spineworkspace/contracts`. Changed marketing sources and all three changed/new
  architecture-check source files pass their scoped lint checks.
- The evidence checker reports 19 existing documentation/status/link violations. A check
  against the committed baseline reports identical violations; this change adds none.
- TEST was built with OpenNext 1.20.8 and Wrangler 4.134.0 and deployed to the configured
  `marketing-site.test.spineworkspace.com` custom domain. Version:
  `ef4aa2f5-e59c-42e9-907b-15749b2c9d0f`.
- All nine browser cases pass against the deployed TEST app: eight passed in the initial
  run; one exceeded the browser page-creation timeout under concurrent monorepo build load
  and passed on isolated retry. Public DNS and HTTPS are verified. The test browser used
  the public resolver's confirmed Cloudflare address to avoid this machine's negative DNS
  cache; TLS verification remained enabled.

Rollout: promote the committed marketing change through feature → dev → staging → main,
build the production OpenNext artifact, explicitly target `--env prod`, retain existing
remote variables, then verify apex/www copy, assets, responsive behavior and navigation.
No database migration, backend release, or secret change is needed.

Rollback: the production version observed before this release is
`f6ecf276-05bc-4981-bccf-73b1b288d46c`. If production smoke checks reveal a regression,
target that version with `wrangler rollback <version> --env prod` and verify the public
site again. This restores marketing code/assets; it is not a rollback of other services.

Production activation and Git promotion are pending at this source-evidence checkpoint.
The final publication receipt records the actual commit and deployment result separately.

## Reproduction

```bash
pnpm --filter @spineworkspace/marketing test
pnpm --filter @spineworkspace/marketing exec tsc --noEmit --incremental false
pnpm --filter @spineworkspace/marketing build
PLAYWRIGHT_CHANNEL=chrome pnpm --filter @spineworkspace/marketing test:e2e --trace off
```

Use `MARKETING_BASE_URL` for an existing server, including a local production server. Omit
`PLAYWRIGHT_CHANNEL` when using Playwright's installed Chromium. The browser configuration is
scoped to the marketing app and does not start the Workbench server.
