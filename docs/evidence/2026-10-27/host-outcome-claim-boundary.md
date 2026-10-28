# Host outcome claim boundary

Date: 2026-10-27. Baseline: 18a2ab8fe16a4c234ae39a337cec87a9b742ed4a. Status: Proven locally; host write verification remains Blocked.

Legacy handoff packages do not bind approved desired field assertions, the actual trusted claim time and provider/connection observation provenance. A recent matching target row or reporter-supplied effect therefore cannot prove a write. The legacy verifier now leaves all such writes unverifiable with approved_write_verification_unbound, zero matches and no verified_at. Reporter evidence remains an audit claim. Unknown provider routes cannot borrow another provider's signature.

Read-class observations retain their separate path with valid freshness and observation-source checks. Cache absence/errors never synthesize deletion proof. Host response reconciled requires a verified verdict plus canonical persistence; canonical persistence of a claim alone is false. Authorized replay stores its current verification envelope and clears stale verified_at when no longer justified. No bulk rewrite of historical outcomes occurs.

## Proof

Node 22.19.0, pnpm 10.4.1, DATABASE_URL unset: 22 capability outcome tests, 23 host tests, 34 receipt/Workbench tests and eight Govern→Hermes/BFF path tests passed (87 unique). Capability and full Gateway TypeScript, all 31 architecture checks and git diff --check passed. Database, canonical writer and provider observations are local fixtures.

Negative cases include reporter-only effects, a correct target with contradictory desired fields, missing/invalid write contract, wrong provider signature, cache/error deletion claims, stale or untrusted point observations, canonical persistence without verification, and replay clearing a stale timestamp. The separate Govern→Hermes immutable plan path remains passing; it is not live provider proof.

## Required next wiring and rollout

Bind an approved immutable expected-effect contract, server claim/dispatch boundary and authorized source readback with matching tenant/provider/connection/target. Then prove expected values against independent actual values, including delayed, absent, failed and contradictory observations. Connector→Loader dispatch, S5 consent/delegation/revocation and a real host consumer remain release gates.

This change prevents false verified claims; it does not complete host write outcomes. Existing best-effort ledger persistence and downstream consumers need separate reliability acceptance. Validate in TEST before production. No schema migration; source revert is possible, but restoring reporter-certified writes is not an acceptable release fallback. Trace: SPINE-EXEC → SPINE-VERIFY.

Logs: /workspace/artifacts/release-consolidation/host-claims-*.log.
