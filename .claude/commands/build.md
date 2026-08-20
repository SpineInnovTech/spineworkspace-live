---
description: "GStack Stage 3 (Build) — implement the approved plan in strict TypeScript with the governed chain intact."
argument-hint: "[plan step to implement]"
---

Run GStack Stage 3 (Build) on: $ARGUMENTS

Load the `gstack-build` skill and follow it.

Before handing off, run and report the actual output of:
- the affected package's tests
- `npx tsc --noEmit` for each package you touched
- `pnpm check:architecture`

Do not report completion from file existence, mocks, or documentation.
