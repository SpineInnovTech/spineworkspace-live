# Defect status (D1–D6)

Assessment on **canonical `spineworkspace-live` @ `5a4579625`**. Make-sourced defects may exist only in Figma Make / `Platform-ui-wireframe` until parity ingest (§10.0).

| ID | Defect | Canonical status | Notes |
|---|---|---|---|
| **D1** | Invented operator roles (`isInternalOperatorActor`) | **not present** in repo grep | Fix in Make export; Admin must use `@spineworkspace/operator-auth` only |
| **D2** | API key `secret` redacted by field name | **not reproduced** in `apps/platform/lib/server/api-key-management.ts` | Pass-through validates `ApiKeyIssueResultSchema`; one-time secret preserved on issue — confirm UI + webhooks.create in port |
| **D3** | Console signs in outside unified One Auth (Clerk) host | **partial** | `apps/platform/components/auth/console-sign-in.tsx` still has email/password + social — **LOCKED** until §8.6 gate. Remove in same PR as Platform redirect to `auth.` (Clerk / One Auth), not a bespoke Neon-only form |
| **D4** | GitHub UI branch incomplete | **N/A in repo** | Complete UI only in Make file (§10.0) |
| **D5** | Security claim overstatement | **documentation** | Gateway already 401 anonymous control-registry; Playground listing change only — report accurately in port PRs |
| **D6** | Operator test uses mock `internal-operator` | **not in canonical repo** | No `internal-operator` in TS tests at inventory SHA; re-check when Make tests merge |

**D3 Make note (brief):** Make password flow removed 2026-12-01; canonical Platform login remains until acceptance gate.