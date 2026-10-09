# Evidence — Work-root assembly (08.3) and config SHA receipt (08.8)

Redaction-first. Local proof on `feat/close-code-gaps-tool-parity-assembly`. Not Live-proven. No deploy.

## What landed

| Requirement | Implementation | Fail-closed |
| --- | --- | --- |
| 08.3 Work-root | `assemblyIntent.workId` loads D1 `work_items` with `WHERE tenant_id = ? AND work_item_id = ?` | Missing Work or workspace mismatch → `work_root_unresolved`; no unrelated fallback |
| Anchor integrity | Work.entity vs selected entity compared after load | Mismatch → `work_root_anchor_mismatch`; Work stays the root |
| Graph transparency | `workRoot.neighborhood.entityIds` (+ optional accountId) | IDs only — not extra fetch |
| Priority inputs | `workRoot.priority` (string) and `dueAt` preserved from the Work row | Optional `priorityRank` overlay; not 08.6 Full Ranker |
| 08.8 config SHA | `ActiveContextBundle.receipt.configSha` | 64-hex via `parseConfigSha`; absent/malformed → `null` + authority `unknown` |
| Hop pin | Gateway / Twin Orient set `x-iw-effective-config-sha` only when SHA is present | Browser body never supplies SHA |

## Review follow-up (mismatch and hop hygiene)

After independent review of `6df826173`, added D1 coverage that:

- Workspace-b cannot assemble workspace-a Work as a root (`work_root_unresolved`, no fallback)
- Selecting a neighborhood entity keeps Work as the root and records `work_root_anchor_mismatch`
- Gateway does not forward a browser-supplied `configSha`

`Work.priority` remains the Work-item string; `dueAt` remains the due date; `priorityRank` is a separate overlay.

## Proof actually run (pre-commit)

```text
pnpm exec vitest run \
  packages/context-contracts/src/active-context.test.ts \
  packages/context-contracts/src/conformance.test.ts \
  services/context-fetch/src/context-fetch.test.ts \
  services/context-fetch/src/d1-context-fetch.integration.test.ts \
  services/gateway/src/context-fetch.test.ts \
  --config vitest.config.ts
→ 77/77 pass after mismatch, workspace isolation, and hop-hygiene tests

pnpm exec vitest run \
  --config apps/web/vitest.config.ts --dir apps/web \
  apps/web/lib/projection-runtime-contract.test.ts \
  apps/web/components/context-actions/context-action-slot.test.tsx \
  apps/web/components/projections/domain-view-shell.test.tsx
→ 58/58 pass

node scripts/check-architecture-boundaries.mjs
→ all boundaries pass
```

`packages/context-contracts` `tsc --noEmit` is clean. Gateway `tsc --noEmit` reports a pre-existing baseline in unrelated files; none of the errors are in `context-fetch.ts`, `twin-machine-context.ts`, or `context-fetch.test.ts`. `services/context-fetch` `tsc` retains a pre-existing projection-engine unused-import baseline, unchanged by this work.

## Boundary

- Not Live-proven. No merge to `dev`. No publish. No deploy.
- 08.6 Full Ranker, 08.10 Invalidation Bus, 08.12 Dashboard, and G-26 compiled-as-default are not in this change.
- Receipt does not yet close the full Work → Assembly → Evidence → SHA → Capability Intent → Execution → Reconciliation linkage.
