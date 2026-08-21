---
description: "GStack Stage 5 (Test) — browser-first verification plus the full automated suite."
argument-hint: "[surface to verify]"
---

Run GStack Stage 5 (QA) on: $ARGUMENTS

Load the `gstack-qa` skill and follow it.

Run `pnpm test` and, for UI work, `pnpm test:e2e`. Report real counts — files, tests, pass, fail.
A suite that collects zero tests is a failure, not a pass.
