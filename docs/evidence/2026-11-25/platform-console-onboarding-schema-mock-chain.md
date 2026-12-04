# Platform Console — workspace schema mock chain

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix row 7 (workspace schema record)

**Posture:** **Connected (L)** for the current workspace schema record. `SchemasPanel` → Console BFF `GET /api/v1/console/workspace-schema` → Gateway `GET /api/v1/onboarding/schema`. The shared canonical catalogue on the same page stays a package inventory. This does not create mapping writes (matrix row 8) or claim a live schema-ai readback.

| Hop | Path | Consumer |
| --- | --- | --- |
| Gateway | `GET /api/v1/onboarding/schema` | `.cursor/mock-platform-console.mjs` (`mockPlatformOnboardingSchema`) |
| BFF | `GET /api/v1/console/workspace-schema` | `readWorkspaceSchema` → `WorkspaceSchemaEvidence` |
| Console | `/configure/schemas` | Current workspace schema panel, with the mock label shown |

## Proof commands

```bash
node --test .cursor/mock-platform-console.test.mjs
pnpm --filter ./apps/platform exec vitest run lib/server/gateway-mock-onboarding-schema-chain.test.ts lib/configure-evidence.test.ts
pnpm exec playwright test --config tests/playwright/platform-console.config.ts -g "Configure schemas"
node scripts/probe-mock-governance-console.mjs
```

Trace: SPINE-UI, SPINE-CTX, SPINE-OPS

Recorded 2026-11-25: mock gateway tests 22/22, onboarding-schema chain plus configure-evidence vitest 13/13, platform production build succeeded, Playwright suite 19/19.
