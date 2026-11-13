# Learning Fabric

Date: 2026-11-13. Source only. No model training, no Spine write, and no Worker deploy.

Decision: `docs/canonical/adr/ADR-2026-11-13-02-learning-fabric.md`.

## What was checked

- `pnpm exec vitest run packages/types/src/learning-fabric.test.ts` — 1 file, 9 tests passed.
- `pnpm --filter @spineworkspace/types exec tsc --noEmit` — clean.
- `pnpm --filter @spineworkspace/types exec eslint src/learning-fabric.ts src/learning-fabric.test.ts` — clean.

## What this shows

The contract keeps four authorities: Spine for truth, Governance for permission, the Capability Fabric for what can be done, and adaptive models for what is likely to be useful. A training example requires reconciliation and a `verified-outcome` source. A blank source, an unrecognized source, an earlier path step, a scratchpad, a raw provider response, and an unreconciled action stay out. Learned route order drops ids the caller did not mark eligible and authorized, and it leaves the resolver order when no learned order exists. A recommendation score does not execute. Projection ranking hides unauthorized sections. Neural weights stay blocked on the fast path and until offline training, a shadow test, and governance approval. A tenant adapter does not write another tenant. An agent performance row trains only when it is reconciled and anchored to a tenant and an account.

## Not proven

- A shadow test of a candidate ranker against reconciled outcomes.
- Runtime isolation of a tenant adapter.
- A Workbench whose section order follows a learned rank.
