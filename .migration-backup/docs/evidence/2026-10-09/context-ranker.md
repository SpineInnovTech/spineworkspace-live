# Evidence — Full Context Ranker (08.6)

Redaction-first. Local proof on `feat/08-6-work-context-ranker`, stacked on `feat/close-code-gaps-tool-parity-assembly` (PR #388). Not Live-proven. No deploy. No merge.

## What landed

| Requirement | Implementation | Fail-closed |
| --- | --- | --- |
| Work-root-first | Ranking consumes authorized `workRoot` dueAt + priority label before entity due | Unauthorized / missing Work → `missing: work_root`; Work fields ignored |
| Deterministic inputs | due date, Work.priority label, objective, KPI, signals, relationships, evidence, freshness | No primary input → `rank` omitted, never guessed |
| Isolation before ranking | Tenant/workspace isolation already resolved Work; ranker ignores Work unless `authorizedWork` | Cross-workspace Work cannot contribute label/due |
| Missing / stale / conflict | `ranking.missing` and `ranking.conflicts` | Stale signals scored 0; conflicting severities take worst and disclose |
| Tie-break / reproducibility | Sorted contributions, signals, evidence refs; integer weights | Identical inputs + pinned `configSha` + evaluation instant → identical JSON |
| Explanations | `ActiveContextBundle.ranking` with contribution evidence refs | `Work.priority` remains the string; `priorityRank` is the 1–5 bucket |
| Budget / bounded graph | `RANKING_BUDGET` caps signals (20), related (25), evidence (50), depth (4) | Caps recorded on `ranking.bounded` |
| AI cannot override Work | Interpreted signals capped at 8 points; cannot produce a rank alone | Conflict `interpreted_signal_conflicts_with_work` preserves Work label |

## Proof commands

Recorded in the changelog Unreleased Context entry after the targeted vitest run on this branch.
