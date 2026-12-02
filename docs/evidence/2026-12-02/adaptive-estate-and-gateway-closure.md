# Adaptive Spine V1 — estate mapping and Gateway release closure

Date: 2026-12-02
Status: Proven locally (Gateway compilation, estate mapping, storage readback); Blocked (deployment, authenticated journey, Bitbucket, R2)
Trace: SPINE-SCHEMA → SPINE-OPS

Continues `fa662a389`. Goal-by-goal state is at the end; nothing below is claimed beyond what the
commands in the same section produced.

## Goal 1 — the two release-blocking Gateway errors are gone

`39695d981` fixed both, but its `index.ts` change calls `resolveWorkspaceScope()` at the
`handlePlatformClosureRoute` authority callback — and that `const` is declared ~900 lines later in
the same handler. Applying it verbatim would have replaced a type error with a temporal-dead-zone
`ReferenceError` on that route. The rule the handler already uses elsewhere was applied instead:

```ts
workspaceId:
  authority.tenantId && env.DB
    ? ((await findTenantPrimaryWorkspaceId(env.DB, authority.tenantId)) ?? undefined)
    : undefined,
```

`AuthorityOk` carries `userId`, `tenantId`, `role` and `needsTenantSelection` — no workspace — so the
workspace is derived from verified authority rather than read from a field the type does not have.
`context-bundle-route.test.ts` now uses the real `interaction` shape (`materialSignal`,
`pendingProposalId`, `canApprovePendingProposal`) instead of the retired `placement`/`globalSticky`
literal.

| Check                                             | Result                                     |
| ------------------------------------------------- | ------------------------------------------ |
| `pnpm --filter @spineworkspace/gateway typecheck` | **0 errors** (was 2)                       |
| `pnpm --filter @spineworkspace/gateway test`      | 1798 passed, 5 skipped, 11 todo, 158 files |

`git show 39695d981` is the provenance for the test-literal change; the workspace derivation differs
deliberately and is explained above.

## Goal 2 — the mapping now covers the observed estate

`services/pipeline/src/infrastructure/observation.ts` carries 23 resource kinds. Provider resource
classes (D1, KV, R2, queues, Durable Objects, workflows, Vectorize, Hyperdrive, AI Gateway, Cloud Run
services and jobs, Neon, repositories, Composio, Agent Registry, MCP Pool, Model Gateway,
observability sources) share the single source type `infra_resource`, which resolves to the canonical
`Asset` root. Runtime nouns (`service`, `worker`, `mcp_server`, `integration`, `agent`) keep their own
source type. No provider gets a root type, and there is no per-provider store.

Three facts are now first-class instead of implied:

| Concern                          | Representation                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Environment and ownership        | `environment` (`local`…`prod`) on the record; `owner` becomes a `part_of` edge                                                                          |
| Binding vs dependency            | `dependencies` → `depends_on`; `bindings` → `uses` with a `mechanism`                                                                                   |
| Declared vs observed vs executed | `verification: "declared" \| "observed" \| "executed"`; `executed` **requires** an `executionRef`, so configuration can never be read as runtime health |
| Drift                            | `computeDrift(desiredState, observedState)` stores the mismatched fields; no desired state means no drift claimed                                       |

A resource referenced but not read is written as a stub with `derived_from_edge: true`, so an edge
never asserts that the target was verified.

### Estate inventory, read with the approved token

| Endpoint                  | HTTP    | Count |
| ------------------------- | ------- | ----- |
| Workers                   | 200     | 57    |
| D1                        | 200     | 10    |
| KV                        | 200     | 19    |
| **R2**                    | **403** | —     |
| Queues                    | 200     | 30    |
| Vectorize                 | 200     | 2     |
| Hyperdrive                | 200     | 2     |
| Durable Object namespaces | 200     | 22    |
| Workflows                 | 200     | 3     |
| AI Gateway                | 200     | 3     |

148 resources across nine readable classes. R2 is refused by the token — that is the account-level
blocker the brief names, not a mapping gap.

### Persisted and read back

The 103 platform-prefixed resources and their 127 candidate bindings were pushed through
`persistInfrastructureObservation` into the disposable local PostgreSQL fixture:

| Measurement                          | Result                                                                                                                                                                           |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Current entities                     | 103 — 48 Workers, 21 Durable Objects, 18 KV, 10 D1, 2 Vectorize, 2 Hyperdrive, 1 Workflow, 1 AI Gateway                                                                          |
| Edges inserted                       | 115 `uses` edges (12 candidate bindings dropped because the target was outside the platform-prefixed set or was the subject itself — an unmatched binding is not a claimed edge) |
| Intake receipts                      | 218 for 103 current entities: 115 superseded versions, because a resource first appears as a binding stub and later as an observed subject                                       |
| `readContextGraph`                   | 100 nodes, 102 edges, `truncated: true` — the documented 100/200 bound, proven on real data                                                                                      |
| Foreign tenant                       | 0 nodes, 0 edges                                                                                                                                                                 |
| Workers whose settings were readable | 48 / 48                                                                                                                                                                          |

Every node reads back as canonical type `Asset` with `source: "cloudflare"`.

## Goal 5 — hardening beyond sanitization

Already landed in `fa662a389`: replay idempotency, namespace ownership on the normalised key,
parent-chained adaptive hashes, guarded version insert, and a Gateway allowlist that drops raw
payloads and refuses secret-shaped string attributes. The public route never selects tenant,
workspace or actor from the body: the Gateway derives all three from the verified session and Schema
AI trusts only its internal token plus those headers.

This change adds the verification guard that stops configuration from being published as runtime
health (`verification: "executed"` without `executionRef` is refused), which is the one case where a
caller could otherwise inflate an observation.

Still open from Goal 5: connector revocation, out-of-order observations and partial-processing
rollback have no test yet. They are listed as open, not covered.

## Goal-by-goal state

| Goal                                                                | State                                                                                                                                                                 |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Consolidate PR #898 / recover Gateway fixes                       | **Done** — typecheck 0 errors, 1798 tests pass. PR #898 remains open on the mirror; no rebase was forced                                                              |
| 2 Generalize infrastructure mapping                                 | **Done for Cloudflare** — 23 kinds, 148 discovered, 103 persisted, 115 edges. Google Cloud Run, Neon, Composio, Bitbucket and R2 not enumerated (no credential / 403) |
| 3 Connector-based mapping                                           | **Not started** — no connector object/field mapping recovered in this turn                                                                                            |
| 4 Role-based mapping across 13 domains                              | **Not started**                                                                                                                                                       |
| 5 Harden adaptive propagation                                       | **Partly done** — see above; revocation, out-of-order and rollback untested                                                                                           |
| 6 Infrastructure projections (Service Manager, Dependency Explorer) | **Not started** — the canonical graph and drift fields exist; no projection or UI work                                                                                |
| 7 Frontend synchronization                                          | **Not started**                                                                                                                                                       |
| 8 Spine Network MCP + continuity                                    | **Not started**                                                                                                                                                       |
| 9 Deployment                                                        | **Blocked** — no Bitbucket credential, R2 403                                                                                                                         |
| 10 End-to-end acceptance                                            | **Blocked** — depends on 3–9                                                                                                                                          |

## What this does not prove

- Nothing is deployed; no Worker, migration or secret changed.
- No authenticated Developer / Customer Zero / External journey ran.
- The estate graph is a local-fixture readback, not a serving projection. Its 100-node truncation is
  the reader's own bound, not a claim that the estate fits in one page.
- R2, Google Cloud Run, Neon, Composio and Bitbucket resources are absent from the graph because no
  credential could read them; absence here is not absence in the account.

## Reproduce

```bash
pnpm --filter @spineworkspace/gateway typecheck          # 0 errors
pnpm --filter @spineworkspace/gateway test               # 1798 pass
pnpm --filter @spineworkspace/pipeline test              # 427 pass
pnpm --filter @spineworkspace/pipeline exec vitest run src/infrastructure/observation.test.ts

SPINE_LOCAL_INFRA_TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:PORT/infrastructure_review \
SPINE_LOCAL_INFRA_TEST_OWNED=true SPINE_LOCAL_INFRA_TEST_REQUIRED=true \
pnpm --filter @spineworkspace/pipeline exec vitest run src/infrastructure/observation.postgres.test.ts
```
