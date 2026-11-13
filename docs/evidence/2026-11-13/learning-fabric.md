# Learning Fabric contract

Recorded 2026-11-13. This proves the contract in `packages/contracts/src/learning-fabric.ts`. It does not prove a trained model, a live ranker, or a deployed adapter.

## What the tests check

- The four authorities stay distinct: Spine, Governance, Capability Fabric, adaptive models.
- A signal is accepted only when it is a non-demo verified and reconciled outcome.
- Recommending an approval change is allowed. Applying that change is refused, including when a flag says Governance approved a model.
- Online weight updates are refused. Deploying a routing model requires Governance approval and is still not execution.
- A fast session may retune ranking. It may not select a route.
- For `crm.account.update`, an unauthorized high-scoring route is excluded. The authorized rank is not executable.
- Projection ranking keeps every authorized section and drops an unauthorized one.
- A matched or mismatched agent performance record can become a signal. A pending reconciliation cannot. A `demo_` agent cannot.

## What this does not prove

- No dataset was built.
- No model was trained, shadowed, or deployed.
- OmniRoute, the Capability Resolver, Twin, and the Projection Engine do not call this contract yet.
- No agent performance rows were written to Spine.
