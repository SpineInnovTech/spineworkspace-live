---
name: gstack-review
description: "GStack Phase 4A (Staff Code Review): Audits code quality, dead code, duplicate abstractions, architecture-boundary compliance, and honest failure handling before security review."
---

# GStack Review: Staff-Level Code Quality Audit

## Role: Staff Code Reviewer

When `/review` is triggered:

1. **Architecture Boundary Compliance**:
   - Run `node scripts/check-architecture-boundaries.mjs`. All rules must pass, not most.
   - A rule that passes because it checks the wrong thing is a failing rule. Read what each rule
     actually asserts before trusting a green result.
2. **Correctness Under Failure**:
   - Trace every `catch`. Does it degrade honestly, or does it manufacture a success value?
   - Are `RuntimeResult` states propagated, or flattened into a boolean somewhere upstream?
3. **Duplication & Dead Code**:
   - Look for a second definition of a concept that already has one canonical home
     (governance outcomes, capability registries, projection evaluators).
   - Flag components pasted inline alongside the component they duplicate.
4. **Contract Drift**:
   - Do the types match what callers actually pass? Do declared dependencies match the lockfile?
   - Does user-facing wording use platform vocabulary, with no leaked layer names or retired product names?
5. **Verification Honesty**:
   - Confirm each claim in the change description against a command you ran.
   - A file that does not compile has not been verified, whatever the summary says.
6. **Deliverable**:
   - Findings ranked most-severe first, each with a concrete failure scenario. Then hand off to
     `/security-audit`.
