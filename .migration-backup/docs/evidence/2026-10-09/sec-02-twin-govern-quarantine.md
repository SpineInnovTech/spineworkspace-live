# SEC-02 — Twin / Flow C governance quarantine (local proof)

**Date:** 2026-10-09  
**Branch:** `fix/sec-02-twin-govern-quarantine` (from `dev`)  
**Scope:** Intelligence Flow C org-memory path; Twin act execution path labeling; static authority guards.

## What changed

1. **Flow C (`cognitive-brain.ts`)** — Session insight/decision staging uses MCP `memory.propose` (Triage queue) instead of `memory.upsert_org` with fabricated `governance_state: "approved"` and synthetic Admin actor.
2. **Twin `/v1/twin/act`** — Fallback Govern→Hermes path reports `execution_path: govern_prepare_hermes_direct` (distinct from capability-chain path).
3. **Tests** — `cognitive-brain.authority.test.ts` (static SEC-02 guards); `context-to-truth.test.ts` asserts propose-only invoke payloads.
4. **Docs** — `docs/canon/RUNTIME_FLOWS.md` SEC-02 posture (orchestrator playbook-only, Flow C propose-only, twin act Govern→Hermes).

## Proof

```text
pnpm exec vitest run services/intelligence/src/think/context-to-truth.test.ts services/intelligence/src/think/cognitive-brain.authority.test.ts services/intelligence/src/agents/specialized/twin-orchestrator.authority.test.ts services/intelligence/src/think/twin-governed-act.test.ts services/intelligence/src/think/twin-act-governed-http.integration.test.ts services/intelligence/src/think/twin-governed-act.integration.test.ts --config vitest.config.ts — 17/17 pass
node scripts/check-architecture-boundaries.mjs — pass
```

## Boundary (not proven)

- No preview/production deploy.
- Live Twin route enablement and runtime binding proof unchanged.
- AUTH-01, OPS-01, CTX-02/03 not in this change.

## Trace

SPINE-TWIN · SPINE-GOV · SPINE-MEM · SPINE-SEC
