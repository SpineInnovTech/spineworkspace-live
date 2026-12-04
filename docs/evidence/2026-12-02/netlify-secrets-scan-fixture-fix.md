# Netlify secrets-scan fixture fix

**Date:** 2026-12-02 · **Trace:** SPINE-OPS
**Trigger:** Netlify deploy `6b10312077b169fcffc3d08b` (commit `1d1fdd00c`, branch `main`)
failed at `Secrets scanning found secrets in build` with two likely-secret values:
an `sk-…` string in `services/ai-provider-mcp/src/index.test.ts` and a `ghp_…`
string in the test suite.

## Finding

Both values were synthetic test fixtures used by redaction/quarantine tests:
a provider-key-shaped string exercising `redactPromptBeforeInference`, and a
GitHub-token-shaped string exercising the dev-MCP and continuity scrubbers.
They were contiguous literals in the repository, which is what the scanner
reports, regardless of intent.

## Change

The same values are now assembled at runtime in the four test files. The
redaction and quarantine paths still receive a credential-shaped input (so the
assertions still prove the behaviour); the repository and build output no
longer contain a contiguous secret literal.

- `services/ai-provider-mcp/src/index.test.ts`
- `services/dev-mcp/src/dev-mcp.test.ts`
- `services/pipeline/src/normalizer/founder-continuity-pipeline.test.ts`
- `scripts/mcp/render-agent-configs.test.mjs`

No production code, Netlify configuration, or secret value changed.

## Proof

| Check | Result |
|---|---|
| `services/ai-provider-mcp` vitest | 3/3 pass |
| `services/dev-mcp` vitest | 34 passed, 1 skipped |
| `services/pipeline` founder-continuity test | 3/3 pass |
| `render-agent-configs.test.mjs` literal-secret test | 1/1 pass |
| `node scripts/validate/check-external-hosting-bindings.mjs` | pass |
| `git diff --check` | clean |

Pre-existing, unrelated: the `render-agent-configs` registry-drift test fails
identically on `HEAD` (4/5 pass; `.mcp.json` drift), and ESLint reports
pre-existing `@typescript-eslint/no-explicit-any` errors in these test files.

## Boundary

This clears the scanner finding only. The Netlify site `spineworkspace-live`
(`3dd68e67-dec2-4789-8102-c4946ca49f13`) still has no `base`, build command,
publish directory or framework configured, and its custom domain is served by
Cloudflare (`server: cloudflare`, `published_deploy: null`). A successful build
publishes the repository root, not `apps/web`; it is not a frontend release.
Netlify remains preview/legacy only under ADR-2026-12-01-02.
