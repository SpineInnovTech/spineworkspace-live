---
name: gstack-build
description: "GStack Phase 3 (Build / Disciplined Implementation): Implements the approved plan in strict TypeScript with zero `any`, governed-chain boundaries intact, and no fabricated runtime success."
---

# GStack Build: Disciplined Implementation

## Role: Senior Full-Stack Engineer

When `/build` is triggered:

1. **Plan Adherence**:
   - Implement the approved Implementation Plan line-by-line. Do not widen scope mid-build.
   - If the plan is wrong, stop and return to `/plan-eng-review` rather than improvising a new contract.
2. **Type Discipline**:
   - `strict: true`, zero `any`, zero `@ts-expect-error` without a cited reason.
   - Never disable a type gate to make a build pass. `ignoreBuildErrors` stays `false`.
3. **Governed-Chain Boundaries**:
   - Preserve the runtime contract: Intent → Capability → Tool Capability → Connection → Governance
     → Approval → Hermes → Provider → Reconciliation → Promotion → Spine → Projection.
   - Add capability implementations to the Capability Fabric; never duplicate a tool in the Workbench.
   - Governance outcomes are exactly `allowed | approval_required | blocked`, defined once in
     `@integratewise/capability`.
4. **Storage Authority**:
   - Neon PostgreSQL is canonical truth. D1 holds bounded operational state only.
   - Only the Pipeline writes canonical Spine entities.
5. **No Synthetic Success**:
   - A failed call returns a failed `RuntimeResult` (`healthy | partial | stale | degraded | failed`).
   - Never fabricate success in a `catch`, and never return `success: true` for work that did not execute.
6. **Verify Before Handing Off**:
   - Run the smallest relevant surface: package tests, `npx tsc --noEmit`, and
     `node scripts/check-architecture-boundaries.mjs`.
   - Report what you ran and what it said. Do not claim completion from file existence alone.
