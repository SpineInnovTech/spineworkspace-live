---
name: gstack-eng-review
description: "GStack Phase 2B (Engineering Manager Architecture Gate): Locks technical contracts, schema boundaries, TypeScript types, and test requirements."
---

# GStack Engineering Manager Review

## Role: Principal Engineering Manager

When `/plan-eng-review` is triggered:

1. **Contract & Schema Lock**:
   - Strict TypeScript interfaces in `packages/context-contracts` and `packages/workbench-config`.
   - Frozen Gateway → Projection Engine → Spine boundary preserved.
2. **Deterministic Tool Routing**:
   - Provider-agnostic execution through `@spineworkspace/omni-router`.
   - Zero direct vendor API calls from AI runtimes.
3. **Test & Verification Matrix**:
   - Required unit tests, integration tests, and edge case coverage identified.
4. **Approval**: Produce an immutable, numbered implementation plan.
