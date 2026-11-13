# Handoff — Salesforce and MuleSoft platform features

**When:** 2026-11-13
**Agent:** Cursor
**Branch:** `cursor/salesforce-mulesoft-design-f11b`
**Status:** Source change ready for review. Not deployed.

## Goal

Show the connector catalog on the marketing home page with a Salesforce Lightning work path and a MuleSoft API path, using app CDN logos that actually return Salesforce and MuleSoft.

## Decisions

- Work records use the Lightning path: Context, Work, Approval, Verified.
- Connections use Experience API, Process API, System API.
- Marks that Simple Icons 15.22.0 publishes load from jsDelivr. Apps that release does not publish use the Google favicon CDN.
- A catalog tile is not a live connection. Salesforce and MuleSoft are design references, not installed connectors.

## Files

- `packages/design-system/src/foundation/app-logos.ts`
- `packages/design-system/src/platform/platform-features.tsx`
- `packages/design-system/src/platform/app-logo.tsx`
- `apps/marketing/components/product-home.tsx`
- `packages/auth-onboarding-mfe/src/components/steps/ConnectorsStep.tsx`
- `packages/auth-connectors-mfe/src/components/AuthConnectorsProvider.tsx`

## Proof

- `pnpm --filter @spineworkspace/design-system exec tsc --noEmit` — exit 0
- Marketing vitest `platform-app-logos` + `marketing-canon-guard` — 17/17 pass
- Homepage SSR 200: 45 Simple Icons URLs, 24 favicon URLs, Salesforce and MuleSoft present
- Chrome decoded 69/69 marks

## Open / next

- No production publish.
- KANBAN.md still records the 2026-10-09 remaining-gaps board and was left unchanged.
