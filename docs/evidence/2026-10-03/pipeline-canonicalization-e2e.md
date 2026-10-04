# Pipeline canonicalization → continuity (in-process)

**Date:** 2026-10-03

## Proof

```text
pnpm --filter ./services/pipeline exec vitest run src/e2e/canonicalization-to-continuity.test.ts — 8/8 pass
```

Covers MappingResolver → CanonicalSpineWriter → KPI/signal/work writers → continuity bundle → promotion queue in one acceptance suite (G-17–G-20 path).

## Boundary

Does not execute `services/loader` against a live external provider. No deployment.

## Trace

SPINE-CTX → SPINE-WORK → SPINE-MEM
