# Evidence — Backend compose/authorize focus lock

**Date:** 2026-10-03  
**Branch:** `cursor/multi-domain-estate-6413`  
**Trace:** SPINE-PROJ · SPINE-AUTH  
**Blast:** L2

## What changed

1. `ADAPTIVE_TO_LEGACY_DEPARTMENT` now maps estate Work ids that previously threw
   `UNSUPPORTED_ADAPTIVE_DEPARTMENT` during compose:
   - `content` → `MARKETING`
   - `productengineering` → `PRODUCT_ENGINEERING`
   - `humanresources` → `HUMAN_RESOURCES`
   - `legal` → `LEGAL`
   - `personal` → `PERSONAL`
   - `founderops` → `FOUNDER`
   - plus aliases `businessops`, `service`
2. Gateway `matchesTrustedDepartment` is alias-aware via
   `DOMAIN_DEPARTMENT_ALIASES` (cs↔account-success, content↔marketing, etc.).
3. Compose/authorize tests lock sales, account-success (+cs), content
   (+marketing), technical-account-success, book-of-records.
4. Profile navigation assertion aligned to shell `/platform/*` paths (doctrine),
   not absolute `platform.spineworkspace.com` URLs.

## Proof

```text
pnpm --filter @spineworkspace/projection-engine exec vitest run src/projection-engine.test.ts -t "adaptive department"
→ 27 passed (adaptive department cases)

pnpm --filter ./services/gateway exec vitest run src/projections.test.ts
→ 89 passed (incl. department authorize aliases + focus compose)

pnpm --filter ./services/gateway exec tsc --noEmit
→ clean
```

## Boundary

- Does not add EXPLICIT_VIEW_POLICY_REFERENCES for content (view-id set not yet
  production-gated; adapt succeeds without exact policy overlay).
- Does not certify Canvas/Skills/Agents/Twin-OODA Work slots.
- Does not deploy DNS or Workers.
- Empty Spine reads are expected without live Neon/D1 entities.
- `packages/projection-engine` `tsc` still has 1 pre-existing error in
  `goal-context.test.ts` (unrelated).

## Next

- Wire ProjectionRouteRuntime Work slots (Canvas/Skills/Agents/Twin-OODA)
- Design / Web Interface Guidelines pass on shell + domain views
- Full estate compose certify beyond focus five
