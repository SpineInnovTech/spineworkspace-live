# Architecture gap closure ledger — 2026-10-09

**Baseline the register used:** `dev@01d2ee7d5` (stale).  
**Current `dev`:** includes #392–#398.  
**This change:** gateway default `[vars]` matches test/prod compiled EffectiveConfig boot. It does not activate G-26 fleet-wide, deploy, rotate secrets, or certify T1–T3.

## Wave 0 and context — source closed on `dev`

| ID | Disposition | Evidence |
|----|-------------|----------|
| SEC-01 | Merged #392 | Unknown `generated_by` classifies as `uncertain` via `classifyRankingOrigin`. `context-fetch` calls that helper; it does not fall back to `pipeline`. |
| SEC-02 | Merged #393 + #394 | Flow C `memory.propose`; Twin act Govern→Hermes; `/execute` rejects body-carried self-approval. |
| CTX-01 | Merged #392 | Bounded tenant/workspace SQL invalidation. |
| CTX-02 | Merged #395 | One-hop `spine_relationships` fan-out. |
| CTX-03 | Merged #395 | Persist skips bundles superseded by a later invalidation event. |
| AUTH-01 | Merged #396, **not Live-certified** | Local multi-tenant negatives. TEST-lane JWT steps stay BLOCKED without `UAT_BEARER`. |
| OPS-01 / G-14 | Prep merged #397, **rotation not executed** | Checklist + smoke scripts. Class A/B rotation and history purge remain founder actions. |

## Still open — not closed by source edits alone

| IDs | Why this session does not mark them Certified |
|-----|-----------------------------------------------|
| CFG-01 / G-26 | Code default when the var is unset remains `legacy` (shadow). Test and prod wrangler were already `compiled`. This change only pins the gateway default worker the same way. Fleet activation stays NO-GO. |
| CFG-02 | Partial: gateway dev/test/prod authority strings now agree. Other workers do not boot EffectiveConfig. |
| CFG-03, PLT-01–03, MCP-01, BRG-01–03, CAP-01–02 | Acceptance is live discovery, parity, or cross-host proof. |
| SPN-01–08, WRK-01–08 | Acceptance is exercised Customer Zero / browser / provider read-back. |
| INF-01–07, REL-01–03 | Cloudflare delivery, TEST bindings, T1–T3, production promotion. Explicit NO-GO. |

## Proof for this change

```text
cd services/gateway && pnpm exec vitest run src/effective-config-wrangler.test.ts src/effective-config-boot.test.ts
```
