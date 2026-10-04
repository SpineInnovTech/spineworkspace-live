# Cursor branch integration — 2026-10-04

This integration combines the Cursor work on real inbox/personal-memory reads, external onboarding and tenant provisioning, governed Workbench/Twin execution, canonical Work/signal routes, continuity reads, and viewport parity. It preserves the current Cloudflare environment configuration over the older development-environment branch.

## Pinned source

| Branch | Head |
| --- | --- |
| main before integration | d9c15e8312623e427c6fe54bd43d73f2cba6d82e |
| cursor/inbox-twin-no-fixtures-a59a | 956eeaa9b7de322239f8863eb68c03237e7fcbda |
| cursor/workbench-hotpath-wiring-a59a | 5716d9b6946238463a5034cc0e3dfa27ce17a9a8 |
| cursor/workbench-route-parity-a59a | 6006d5fdcd52c975da58492491406f69fb4f4470 |
| cursor/route-equiv-kpi-viewport-0c7b | bd942e4ec8d21268e63ec2f69f360c63e2486168 |
| cursor/spineworkspace-dev-env-7d36 | 4b99776663b2542167403a66b581c2a609b6b2cf |

The other six Cursor branch tips were already ancestors of main. The resolved integration records the five heads above as parents, preserving their history without rewriting their branches.

## Integration corrections

- Capability and memory-review BFF routes resolve authority from the Gateway-validated session. Browser-authored onboarding profiles cannot select execution tenants or grant Admin authority. The reviewer comes from that same validated identity.
- Built-in identity roles are normalized to the canonical governance vocabulary. Explicitly bound workspace IDs survive Workbench/Twin dispatch.
- Plan integrity, expiry, connection revocation, and canonical reauthorization run before execution. Missing Govern/Hermes bindings never fall back to direct provider dispatch.
- Ordinary queue Work uses the canonical Work status PATCH; capability-bearing queue rows use prepare → execute.
- Routed authorized profiles update navigation; an unavailable profile never fabricates Founder access. Account deep links retain server-side authorization. QA hydration does not override an authorized payload.
- Duplicate merge declarations/import omissions were repaired. Temporary agent-debug endpoints, logs, and local absolute log paths were removed. Script executable modes are preserved.

## Validation scope

| Check | Result |
| --- | --- |
| Affected web suites | 43 files, 159 tests passed |
| Affected service/package suites | 42 files, 162 tests passed; 8 live-database tests skipped |
| Gateway actor authority regressions | 3 passed |
| Targeted UI subset | 48 passed, included in web total |
| In-process governed execution and D1 authorization subset | 64 passed, included in service total |

Checks ran against authenticated GitHub source snapshots, with cached local dependencies. Local-only configs resolved the source entry of the unbuilt spine-schema package. Missing Neon, pg, and Axios imports used strict import seams that throw if invoked; provider dispatch in execution proofs uses the existing deterministic transport harness. These seams and configs are not shipped. The checks establish component and in-process/HTTP-hop behavior, not live database transport.

A full package typecheck was blocked by unavailable Neon/types dependencies and workspace package build output. Source syntax was checked separately. GitHub Actions on the feature heads failed at startup before tests executed; no green CI result is claimed.

## Remaining release proof

This merge does not establish production readiness. Live external signup → tenant/workspace onboarding → complete host-estate discovery and authorization → Workbench/Twin execution → provider observation → promotion/reconciliation → reload/resume still needs a deployed signed session and live infrastructure. The wiring ledger remains explicit about that boundary; mock and component evidence are not customer results.

