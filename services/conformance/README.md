# Conformance

The canon, as assertions.

Sixteen canonical documents describe what this system must never do. This package
makes a subset of those laws executable, so a violation fails a build instead of
surviving until someone reads the logs.

## Running

```bash
pnpm --filter @spineworkspace/conformance test        # static only, no network
pnpm --filter @spineworkspace/conformance test:live   # + probes the running gateway
```

Live checks are skipped unless `CONFORMANCE_LIVE=1` and the gateway answers, so CI
stays green offline.

## Configuration

| Variable             | Default                                      | Purpose                         |
| -------------------- | -------------------------------------------- | ------------------------------- |
| `CONFORMANCE_LIVE`   | unset                                        | `1` enables live gateway probes |
| `OMNIROUTE_BASE_URL` | `http://127.0.0.1:20128`                     | gateway control surface         |
| `IW_REPO_ROOT`       | `~/Github`                                   | parent of the sibling repos     |
| `IW_AGENT_PLATFORM`  | `$IW_REPO_ROOT/spineworkspace-agent-platform` | Capability Fabric source        |
| `IW_MODEL_FABRIC`    | `$IW_REPO_ROOT/spineworkspace-model-fabric`   | routing policy source           |

Static checks skip cleanly when a sibling repo is absent.

## Invariants

| ID     | Severity  | Law                                                           |
| ------ | --------- | ------------------------------------------------------------- |
| INV-01 | stop-ship | A family-named route resolves within that family, or errors   |
| INV-02 | stop-ship | An unmet capability floor fails closed                        |
| INV-03 | stop-ship | Unknown capability excludes; it never satisfies a requirement |
| INV-04 | stop-ship | The model that actually served is disclosed                   |
| INV-05 | material  | Tool surface is task-scoped and within budget                 |
| INV-06 | stop-ship | Resolution errors are surfaced, not swallowed                 |
| INV-07 | stop-ship | Credentials are redacted before artifacts are written         |
| INV-08 | stop-ship | The Fabric emits a route profile, not a concrete model        |

Each invariant in `src/invariants.ts` cites the canonical sentence it enforces. If an
invariant here disagrees with the canon, the canon wins and this file is the bug.

## Execution chain (`src/execution-chain.test.ts`)

`EXEC-CHAIN-*` drives `crm.account.update` across the **real service entrypoints** —
Govern, Hermes, Connector and the Pipeline promotion function — composed in-process
over `ChainDb` (the union of the D1 statements each service actually issues). The only
test double is `ProviderTransport`, which occupies the LOADER seam where a managed
integration or native adapter would reach Salesforce/HubSpot.

| Group         | What it proves                                                                                                                                                                                   |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| EXEC-CHAIN-01 | Intent → prepare → approval → verified dispatch → provider read-back → reconcile → promotable envelope → queue message carrying the full continuity chain → projection invalidation keys deleted |
| EXEC-CHAIN-02 | No approval, forged plan, replayed token, and reused idempotency key all refuse before the provider is touched                                                                                   |
| EXEC-CHAIN-03 | Provider acknowledgement without observable change, provider rejection, and a missing transport binding all fail closed and never promote                                                        |
| EXEC-CHAIN-04 | A foreign-tenant connection is undiscoverable, a Twin intent still requires human approval, and an unknown capability cannot resolve                                                             |
| EXEC-CHAIN-05 | The promotion gate refuses incomplete evidence chains and unreconciled envelopes                                                                                                                 |

Known boundaries asserted honestly rather than smoothed over:

- A `queued` promotion is not a canonical write — the normalizer has no
  `execution_outcome` consumer today, so the proven tail ends at queue acceptance
  plus projection invalidation.
- `ProviderTransport` is a deterministic stand-in for the LOADER binding; no live
  Salesforce/HubSpot transport is claimed.
- The workbench does not emit `CapabilityIntent` (the proposals API is an explicit
  503 disposition) — the canonical intent entrypoint exercised here is Govern's
  `POST /v1/capability/prepare`, the same route Twin reaches via the MCP connector.

## Adding one

Add the entry to `INVARIANTS` with its verbatim canon quote and source, then write the
assertion. Failures print the law, the source, and what was found — a failing test should
teach the reader the doctrine, not just the line number.
