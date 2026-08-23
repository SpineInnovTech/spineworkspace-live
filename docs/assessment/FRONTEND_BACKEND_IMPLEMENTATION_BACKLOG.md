# Frontend ↔ Backend Implementation Backlog

**Status:** Planning backlog — no code change is authorized by this document  
**Source package:** [Frontend ↔ Backend Documentation Package](FRONTEND_BACKEND_DOCUMENTATION_PACKAGE.md)

## Priority P0 — release/security blockers

| ID      | Work item                                                                                                                      | Primary owners                  | Source location / scope                                                                                  | Acceptance evidence                                                                                                                                      | Test cases             |
| ------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| FBE-001 | Remove unsafe generic platform-proxy authority defaults.                                                                       | Web + security + Gateway        | `apps/web/app/api/platform/[...path]/route.ts`                                                           | No fallback service token or tenant can authorize any request; trusted session-derived scope only.                                                       | FWB-001, 002, 004, 008 |
| FBE-002 | Recover and approve the active architecture authority.                                                                         | Architecture owner + docs       | Archive 3 candidate → explicit source recovery record → approved active path                             | Canonical file has version/hash/provenance and no competing active canon.                                                                                | Documentation gate     |
| FBE-003 | Establish canonical ownership and deployed-code lineage for both Spine production aliases before changing the Gateway binding. | Gateway + Spine + release       | Gateway/Spine configs, Git history, deployed versions, routes, owning source                             | Canonical owner is approved; any migration is explicit and reversible; `/api/v1/spine` reaches the intended implementation.                              | FWB-081                |
| FBE-004 | Capture authenticated resource inventory and obtain scoped D1/Vectorize authority.                                             | Release + infrastructure owner  | Cloudflare evidence bundle and token scopes                                                              | Workers/KV/Queues/D1/R2/Vectorize evidence is timestamped; missing resources can be safely provisioned without broad deployment authority.               | FWB-080–084            |
| FBE-005 | Repair Signals production profile/resource authority.                                                                          | Signals + platform + release    | `services/signals/wrangler.toml`                                                                         | `[env.prod]` exists; D1 ID/resource is valid; queue producer names a queue; all resources are isolated and preflighted.                                  | FWB-080, 084           |
| FBE-006 | Put Spine under the guarded release and cleanup lifecycle.                                                                     | Spine + Gateway + SRE + release | Release service list, manual workflow, change detector, deployment wrapper, cleanup keep set, CODEOWNERS | Both production aliases are protected during lineage review; approved canonical Spine deploys from a reproducible ref with version capture and rollback. | FWB-080, 081, 087      |

## Priority P1 — correctness and operability

| ID      | Work item                                                             | Primary owners                  | Source location / scope                                                     | Acceptance evidence                                                                          | Test cases   |
| ------- | --------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------ |
| FBE-010 | Resolve the dual App Router root.                                     | Web                             | `apps/web/app/` and `apps/web/src/app/`                                     | One explicit routing root; manifest/e2e proof for retained governance/marketplace endpoints. | FWB-027      |
| FBE-011 | Remove/quarantine unused browser-direct Gateway clients.              | Web + security                  | `apps/web/lib/gateway-client.ts`, `apps/web/lib/platform/gateway-client.ts` | Import graph is empty or approved; BFF-only route tests pass.                                | FWB-078      |
| FBE-012 | Establish trusted discovery as the only navigation/capability source. | Platform + Gateway + web        | `/api/v1/workspace/discovery`, `packages/projection-contracts`              | Authenticated discovery contract, freshness, schema and denied-path behavior pass.           | FWB-010–015  |
| FBE-013 | Implement projection lifecycle and conflict behavior.                 | Projection + web                | Projection event/command consumers                                          | Sequence gaps rehydrate; duplicates/conflicts are safe; stale cache does not authorize.      | FWB-020–026  |
| FBE-014 | Enforce permitted-memory/Twin boundaries end to end.                  | Knowledge + agent runtime + web | Twin, triage, memory endpoints                                              | Context/provenance/visibility enforced; no direct execution/self-approval.                   | FWB-030–037  |
| FBE-015 | Make governed action state machine executable.                        | Governance + Hermes + web       | Capability → policy → plan → approval → receipt → reconcile                 | Immutable plan, idempotency, denial, provider receipt and reconciled UI state proven.        | FWB-040–050  |
| FBE-016 | Isolate dev/test/prod state resources.                                | SRE + data platform             | Wrangler D1/KV/Queue/R2/Vectorize bindings                                  | Cross-environment marker tests show no sharing.                                              | FWB-082, 084 |
| FBE-017 | Reconcile Pages/SSR deployment model.                                 | Web + release                   | `apps/web/next.config.mjs`, Pages workflow                                  | Build output and deployed test environment support required API/BFF behavior.                | FWB-083      |

## Priority P2 — documentation and governance hardening

| ID      | Work item                             | Primary owners               | Deliverable                                                                                  | Acceptance evidence                                             |
| ------- | ------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| FBE-020 | Generate documentation manifests.     | Docs tooling                 | Present, deleted, archive manifests with hashes and disposition fields.                      | Manifest is reproducible and non-mutating.                      |
| FBE-021 | Repair MkDocs navigation.             | Docs + developer experience  | Restore/rewrite/remove five missing targets.                                                 | Build/link check passes with no missing nav target.             |
| FBE-022 | Create schema/migration registry.     | Data platform + architecture | Engine, lineage, owner, tenant scope, dependencies, execution status for every SQL artifact. | No migration file is executable by implication.                 |
| FBE-023 | Normalize 12 role-workbench packages. | Product + design + frontend  | Role/entity/projection/capability/policy/test matrix.                                        | Every role projection maps to an implementation/evidence state. |
| FBE-024 | Add documentation CI policy.          | DevEx                        | Broken-link, nav-target, duplicate canon, SQL namespace, and disposition checks.             | CI blocks new documentation drift.                              |

## Sequencing

```text
FBE-002 + FBE-004
  → FBE-001 + FBE-003 + FBE-005
  → FBE-010 through FBE-017 in test
  → FBE-020 through FBE-024
  → FWB-080 to FWB-087 evidence bundle
  → explicit production approval
```

No item may be marked complete from source review alone when its acceptance column requires a runtime trace, receipt, or environment-isolation proof.
