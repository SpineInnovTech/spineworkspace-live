# Salesforce and MuleSoft platform features

Date: 2026-11-13

## What changed

The design system adds a Salesforce Lightning record path and a MuleSoft API path (Experience, Process, System). The marketing home page renders that section with catalog apps. Marks that Simple Icons 15.22.0 publishes load from `https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons/{slug}.svg`. The rest load from `https://www.google.com/s2/favicons?domain={domain}&sz=128`. Salesforce and MuleSoft use the Simple Icons URLs.

## Verification

- Design-system `tsc --noEmit` exited 0.
- Marketing vitest: `lib/platform-app-logos.test.ts` 3 passed, `lib/marketing-canon-guard.test.ts` 14 passed.
- Homepage `http://127.0.0.1:5001/` returned 200. The rendered section contains 45 Simple Icons URLs and 24 Google favicon URLs, including `icons/salesforce.svg` and `icons/mulesoft.svg`. It contains no `cdn.simpleicons.org` URLs.
- Headless Chrome decoded all 69 catalog marks (`naturalWidth > 0`, 0 letter fallbacks) and captured the section at 1440px and 390px.

## What this does not prove

- A workspace has connected Salesforce, MuleSoft, or any listed app.
- The CDN is reachable from every browser.
- Production deployment.

## Product path

SPINE-UI, SPINE-ECO. Marketing home → platform features → `/connections`.
