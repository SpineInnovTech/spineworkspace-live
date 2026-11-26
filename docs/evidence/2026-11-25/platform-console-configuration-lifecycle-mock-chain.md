# Platform Console — configuration lifecycle mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix row 9 (workspace versions); route `/configuration`

**Posture:** **Connected (L)** — `ConfigurationBoard` → Board BFF `/api/v1/board/configuration` → Gateway `configuration-lifecycle.ts` read paths. Mock gateway serves version list, active version, impact, and audit samples scoped to the fixture workspace session.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/configuration-lifecycle/versions` | `.cursor/mock-configuration-lifecycle.mjs` |
| Gateway | `GET /api/v1/configuration-lifecycle/active` | Active workspace name + observation |
| Gateway | `GET /api/v1/configuration-lifecycle/versions/{id}` | Version detail |
| Gateway | `GET /api/v1/configuration-lifecycle/versions/{id}/impact` | Draft impact review |
| Gateway | `GET /api/v1/configuration-lifecycle/audit` | Workspace configuration audit |
| Board | `/api/v1/board/configuration` | `useConfigurationVersions` panels |
| Console | `/configuration` | Workspace Drafts + lifecycle panels |

Stable mock version ids: `cfg_a0000000-0000-4000-8000-000000000001` (observed v1), `cfg_b0000000-0000-4000-8000-000000000002` (draft v2).

**Parse note:** Gateway envelopes must satisfy `configuration-lifecycle.v1` strict Zod parsing in the Board BFF. Extra root fields (e.g. `fixture: true`) cause scope mismatch errors on the Configuration board.

## Proof commands

```bash
node --test .cursor/mock-configuration-lifecycle.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/board/gateway-mock-configuration-chain.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Configuration board"
node scripts/probe-mock-governance-console.mjs
node scripts/check-platform-console-local-proofs.mjs
```

Trace: SPINE-UI, SPINE-OPS, SPINE-CTX