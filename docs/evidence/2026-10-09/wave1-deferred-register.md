# Wave 1 register items — explicit NO-GO until Wave 0 closed

**Date:** 2026-10-09  
**Prerequisite:** SEC-01, CTX-01 (#392), SEC-02 (#393), AUTH-01 (#396), OPS-01 prep merged; **OPS-01 rotation executed** and G-14 evidence attached.

## Deferred work (separate branches)

| ID | Summary | Primary touchpoints | Branch lane |
|----|---------|---------------------|-------------|
| ~~**CTX-02**~~ | ~~Related-entity fan-out~~ — **LANDED early via PR #395** (2026-10-09) | `services/context-fetch/src/context-invalidation.ts` | merged to `dev` |
| ~~**CTX-03**~~ | ~~Invalidation-generation guard~~ — **LANDED early via PR #395** (2026-10-09) | context-fetch persist path | merged to `dev` |
| **G-26** | Fleet compiled EffectiveConfig default | gateway config fabric, `docs/TRACEABILITY.md` | `feat/g26-*` from `dev` |
| **MCP-01** | 29-tool parity / republication | mcp-connector, `config/capabilities/mcp-global.json` | `feat/mcp-01-*` from `dev` |
| **MP-13 T1–T3** | Certification | `scripts/uat/`, live-verification workflow | dedicated cert train |

## NO-GO rules

- Do not start CTX-02/03 on the same branch as tenancy or rotation work.
- Do not claim T1–T3 **Proven** without `live-verification` + attached evidence.
- G-26 activation must not bypass Context Assembly receipts (MP-08).

## Wave 0 closure checklist

- [x] SEC-01 + scoped CTX-01 merged (#392)
- [x] SEC-02 merged (#393, hardened by #394)
- [x] AUTH-01 merged (local + honest TEST-lane BLOCKED where unauthenticated) (#396)
- [x] OPS-01 prep merged (#397)
- [x] CTX-02/CTX-03 landed early (#395) — verified 80/80 context-fetch suite + architecture boundaries
- [ ] OPS-01 founder rotation + post-smoke green
- [ ] TRACEABILITY rows updated for above
