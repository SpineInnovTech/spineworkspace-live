# Glossary

| Term | Definition |
|---|---|
| **Spine Workspace** | Self-Organizing Workspace — one continuous work environment (flagship product) |
| **Adaptive Spine** | Durable continuity substrate; Spine is the contract, Workbench is rendering (Invariant 1) |
| **Projection** | Compiled Workbench view — order: global→dept→industry→role→availability→tenant→user→context→governance |
| **14A / Adaptive Algorithm** | 18-stage expansion & compilation algorithm (`docs/architecture/14A_...md`) |
| **Availability Graph** | First-class state per element: `unavailable→discoverable→mapped→hydrating→active→stale→degraded→superseded` |
| **Twin** | Context Assembly + Retrieval + Memory + Reasoning + Research + Explanation + Preparation + Proposal + Coordination + Monitoring — never acts without approval |
| **Governance** | Hard gate: `allowed \| approval_required \| blocked` |
| **Hermes** | Execution engine — produces `RuntimeResult<T>` with `SourceProvenance` |
| **Flow A/B/C/D** | A=structured→Spine, B=messages/docs→knowledge, C=AI output→Triage, D=install/health→platform-control |
| **ActiveContextBundle** | Bounded authorized response — `context-contracts/src/active-context.ts:164` |
| **Workbench** | `packages/workbenches/<domain>/manifest` etc. — references capabilities, does not own credentials |
| **Plugin** | Optional marketplace extension — cannot bypass governance or replace Spine ownership |
| **One Auth / One Access** | Session/identity/tenant runtime (`apps/one-access`, `packages/auth`, `packages/tenancy`) |
| **Customer-Zero** | Test profile (`-test` workers, `wrangler.customer-zero.toml`) |
