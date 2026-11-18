# Marketing homepage ledger — 2026-11-13

The apex homepage is an account-file layout. Canonical copy is unchanged. Entry links still resolve to the existing product routes.

## What was checked

- `pnpm --filter @spineworkspace/marketing exec vitest run lib/marketing-positioning.test.ts lib/marketing-canon-guard.test.ts lib/milestone-2-adversarial-verification.test.ts` — 121 passed. Canon strings stay in the homepage source. Each rendered section still carries a max width of 1280px or less.
- `pnpm --filter @spineworkspace/marketing exec tsc --noEmit` — clean.
- Marketing Playwright against the local Next server, system Chrome:
  - Full suite of homepage, responsive, site integration, release regressions, solution doors, and alignment: 48 passed, then the new homepage journey timed out once on a cold compile.
  - After waiting for the URL before asserting it, `tests/homepage.spec.ts` “homepage actions reach the wired entry, explanation, platform, and tour routes” passed.
  - That journey clicks Get started and checks the Account Success signup URL (`entry_domain=account-success`, next path `/workspace/work/account-success/dashboard`) without following it. It then opens How it works, Fabric, Workbench, Twin, Runtime, Spine Network, and the product tour, and checks each page has one heading.
- Release regression “platform navigation has one usable link per destination” passed against the navigation landmark “Parts of the workspace”.
- Automated WCAG A/AA on the public marketing routes in that same suite passed, including `/`.
- A local render at 1440px and 390px showed the canonical headline, lead, and tagline. Mobile document overflow was 0.

## What this does not prove

- No signup, login, or waitlist form was submitted. The Account Success link was read, not followed, because it leaves marketing for the app host.
- The Lovable project that prompted the redesign was not opened. Its editor and preview require a login that was declined.
- No production deploy, and no signed-in workspace session.
