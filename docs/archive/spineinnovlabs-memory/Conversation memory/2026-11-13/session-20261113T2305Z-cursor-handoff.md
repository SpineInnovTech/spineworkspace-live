# Session handoff — publish the console candidate to dev

Date: 2026-11-13

## What landed

The platform console quality pass from `cursor/pixel-perfect-platform-df70` (`7bd73bee8`) is merged onto `dev`.

Kept from `dev`: capability execution refusal recording, entity assembler pipeline fallback, gateway projection init frame, loader schedule, and host prepare. The console quality bar is ADR-2026-11-13-04.

## What this does not do

No platform Worker publish. No production alias. `platform.spineworkspace.com` is unchanged. Vercel Preview is the consumer for marketing, web, and gateway.

## Verdict

PARTIALLY COMPLETE. Signed-in light and dark routes are still unopened.
