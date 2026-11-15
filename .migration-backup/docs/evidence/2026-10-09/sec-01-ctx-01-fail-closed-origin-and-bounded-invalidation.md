# Evidence — SEC-01 fail-closed ranking origin + CTX-01 bounded invalidation

Redaction-first. Local proof on `fix/context-ranking-origin-fail-closed` from `origin/dev` `01d2ee7d5`. MP-08 stack (#388–#391) remains closed. Not Live-proven. No deploy. No T1–T3. No G-26. No MCP republication.

## Source identity

- Base: `origin/dev` `01d2ee7d5`
- Branch: `fix/context-ranking-origin-fail-closed`
- Architecture: Founder Canon `00`, Master Architecture `07`, Implementation Gap Register Wave 0 (SEC-01) then scoped CTX-01

## SEC-01

| Requirement | Implementation | Fail-closed |
| --- | --- | --- |
| Trusted vs AI vs unknown | `classifyRankingOrigin` — exact `pipeline`, `typescript_intelligence`, `ai`; else `uncertain` | Missing, empty, object, or invented `generated_by` never becomes `pipeline` |
| Untrusted never deterministic | Ranker scores only `isTrustedRankingOrigin` | `uncertain` is disclosed (`missing: signal_origin_uncertain`, conflict `uncertain_signal_origin`) and not scored |
| No AI-only primary rank | Existing `interpreted_signals_only` retained | AI + uncertain without trusted/Work/KPI/due still omit `rank` |
| Mixed set | Trusted high scores; fabricated critical does not raise points | Evidence refs keep trusted signal ids only |
| Policy-redacted explanations | `redactRankingExplanation` after bundle redaction | Field names / leaked refs matching `redactedFields` become `[REDACTED]` or are dropped |

## CTX-01

| Requirement | Implementation | Fail-closed |
| --- | --- | --- |
| No tenant-wide snapshot `.all()` | `buildInvalidationSnapshotQuery` adds workspace + cause facets + `LIMIT 80` | Source matches `selected_spine_id`; work/approval also match bundle `workId` |
| Entity 360 not fully scanned | Config without workspace pages tenant 360; otherwise `anchor_spine_id IN (...)` | Same-workspace other-entity snapshots remain |
| Indexes | `0005_context_invalidation_indexes.sql` | Additive; idempotent |
| Isolation | Existing matcher remains a safety filter | Cross-tenant / other-workspace rows stay |

Not this change: CTX-02 related-entity fan-out, CTX-03 generations/concurrency, SEC-02 Twin Govern→Hermes bypass.

## Proof

```text
./node_modules/.bin/vitest run \
  packages/projection-engine/src/resolvers/objective-chain-resolver.rank.test.ts \
  packages/projection-engine/src/resolvers/objective-chain-resolver.reexport.test.ts \
  packages/projection-engine/src/resolvers/objective-chain-resolver.test.ts \
  packages/context-contracts/src/active-context.test.ts \
  packages/context-contracts/src/context-invalidation.test.ts \
  services/context-fetch/src/context-fetch.test.ts \
  services/context-fetch/src/context-invalidation.query.test.ts \
  services/context-fetch/src/migrations.integration.test.ts \
  services/context-fetch/src/d1-context-fetch.integration.test.ts \
  --config vitest.config.ts
→ 116/116 pass

node scripts/check-architecture-boundaries.mjs
→ all boundaries pass
```

## Disposition

Implemented locally. Not merged. Not deployed. Not certified.
