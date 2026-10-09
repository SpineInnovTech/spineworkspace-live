# Architecture gap closure ledger — 2026-10-09

**Baseline the register used:** `dev@01d2ee7d5` (stale).  
**Current `dev`:** `575c4c579` (includes #392–#399).
**2026-10-09 remaining-gaps pass:** Class A host keys on the vault Descope project already have `host_adapter` (no re-mint). TEST-lane sessions for two test users mint, then `gateway.test` returns 401 `Invalid audience`. G-26, MCP-01, and T1–T3 stay **NO-GO**. No deploy.

## Wave 0 and context — source closed on `dev`

| ID | Disposition | Evidence |
|----|-------------|----------|
| SEC-01 | Merged #392 | Unknown `generated_by` classifies as `uncertain` via `classifyRankingOrigin`. `context-fetch` calls that helper; it does not fall back to `pipeline`. |
| SEC-02 | Merged #393 + #394 | Flow C `memory.propose`; Twin act Govern→Hermes; `/execute` rejects body-carried self-approval. |
| CTX-01 | Merged #392 | Bounded tenant/workspace SQL invalidation. |
| CTX-02 | Merged #395 | One-hop `spine_relationships` fan-out. |
| CTX-03 | Merged #395 | Persist skips bundles superseded by a later invalidation event. |
| AUTH-01 | Merged #396, **not Live-certified** | Local multi-tenant negatives. 2026-10-09: two test-user sessions minted; TEST gateway `auth/me` and discovery are 401 `Invalid audience`. |
| OPS-01 / G-14 | Prep merged #397. Class A claims **already present**. Class B **not rotated**. | Verify report: eight `iw-host-*` keys including `devin`. No remint. History purge not approved. |

## Still open — not closed by source edits alone

| IDs | Why this session does not mark them Certified |
|-----|-----------------------------------------------|
| CFG-01 / G-26 | Code default when the var is unset remains `legacy` (shadow). Test and prod wrangler were already `compiled`. This change only pins the gateway default worker the same way. Fleet activation stays NO-GO. |
| CFG-02 | Partial: gateway dev/test/prod authority strings now agree. Other workers do not boot EffectiveConfig. |
| CFG-03, PLT-01–03, MCP-01, BRG-01–03, CAP-01–02 | Acceptance is live discovery, parity, or cross-host proof. |
| SPN-01–08, WRK-01–08 | Acceptance is exercised Customer Zero / browser / provider read-back. |
| INF-01–07, REL-01–03 | Cloudflare delivery, TEST bindings, T1–T3, production promotion. Explicit NO-GO. |

## NO-GO held (2026-10-09)

G-26, MCP-01, and T1–T3 stay NO-GO. The evidence rows that would precede them do not exist:
Class B provider rotations were not performed, and the TEST-lane two-tenant matrix did not
receive an accepted session (401 audience). Compiled EffectiveConfig is not the fleet default.
MCP was not republished. No production promotion.

## Proof for this change

```text
cd services/gateway && pnpm exec vitest run src/effective-config-wrangler.test.ts src/effective-config-boot.test.ts
```
