# Domain Workbench completion inventory

**Date:** 2026-11-14  
**Branch:** `dev`  
**Classification:** source audit and contract evidence; not deployment evidence

A polished route, private task list, or document surface does not prove a domain
product complete. Completion requires passed, inspectable evidence for all eight
canonical gates in `@spineworkspace/workbench-config`.

## Shared foundation

| Capability                                 | Classification                                   | Evidence                                                                                                 |
| ------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| One Access identity and domain grants      | Implemented and tested                           | `packages/workbench-config/src/domain-access.ts`, Gateway domain access tests                            |
| Canonical domain estate and shell IA       | Implemented and tested                           | `domain-estate.ts`, `domain-shell-ia.ts`, 13 canonical domains                                           |
| Source-backed projections                  | Implemented, partially wired                     | Projection Engine, Gateway `projections.ts`, source readers, field policy and provenance                 |
| Governed execution and readback            | Implemented, not live-certified for every domain | Govern immutable plans, Hermes authority recheck, dispatch, observation and reconciliation tests         |
| Workspace activation and rollback          | Implemented                                      | Gateway activation-run evidence, honest partial states and rollback tests                                |
| Coordinated release rollback               | Implemented                                      | CircleCI guarded release, candidate evidence, auto rollback and immutable-version rollback               |
| Independent domain-product release pointer | Unproven                                         | Shared component release exists; per-domain product version activation/rollback proof is not established |

## Account Success eight-gate status

| Gate                            | Status                          | Evidence or gap                                                                                                 |
| ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| G1 Durable business records     | Partial                         | Canonical and projected Account Success entities exist; domain-owned success-plan lifecycle proof is incomplete |
| G2 Relationships and invariants | Partial                         | Account anchor and domain schemas exist; end-to-end domain-owned relationship proof is incomplete               |
| G3 Complete workflows           | Partial                         | Workflow and governed execution infrastructure exist; full Account Success workflow acceptance is incomplete    |
| G4 Branded entry and onboarding | Implemented, not live-certified | Domain entry and onboarding contracts exist                                                                     |
| G5 Authorized projections       | Implemented, not live-certified | Gateway projection boundary and Account Success views exist                                                     |
| G6 Governed actions             | Implemented, not live-certified | Govern and Hermes closure tests exist; domain journey proof remains                                             |
| G7 Entitlements and activation  | Implemented, proof incomplete   | Domain grants and activation runs exist; Account Success product activation evidence remains                    |
| G8 Publication and rollback     | Partial                         | Coordinated release rollback exists; independent domain-product rollback proof remains                          |

**Classification: Account Success reference domain in development, not complete.**

## Remaining domains

All other canonical domains remain **development scaffolds** until their own
eight-gate evidence records pass. Shared infrastructure evidence may be reused;
domain records, lifecycle, workflows, projections, governed actions, activation,
and publication evidence may not be inferred from another domain.

## Required sequence

1. Finish Account Success and record evidence for every gate.
2. Prove independent domain-product version activation and rollback without
   changing One Access record authority.
3. Extract only patterns proven by Account Success.
4. Complete Sales as the second-domain reuse proof.
5. Continue by domain family, retaining a separate evidence record per product.
