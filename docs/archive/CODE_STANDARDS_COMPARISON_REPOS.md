# Code Standards & Quality Comparison: integratewise-live vs Related Repos

> Archive note: this comparison explains why `integratewise-live` became the single active codebase. It should not be read as a request to keep the legacy repos aligned going forward.

**Date:** March 13, 2026  
**Repos compared:** **integratewise-live** (this repo), **integratewise-ai-workspace-temp**, **integratewise-brainstroming**.

Purpose: Identify what is missing or lower quality in each repo so live can stay the bar and the other repos can be improved or aligned.

---

## 1. Summary Table

| Dimension                          | integratewise-live                                                                    | integratewise-brainstroming                             | integratewise-ai-workspace-temp                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------- |
| **Root scripts**                   | build, dev, lint, test, typecheck, clean                                              | build, dev, lint, test, typecheck, clean                | Conflicted (lint/format/typecheck/preflight in merged branches) |
| **CI (lint/typecheck/test/build)** | ✅ ci.yml: typecheck → lint → test → build → E2E                                      | ⚠️ deploy.yml: no lint/typecheck; build only            | ✅ ci.yml (if present): preflight-style                         |
| **Pre-commit hooks**               | ✅ lefthook (lint + typecheck pre-commit; test pre-push) — run `npx lefthook install` | ❌ None                                                 | ✅ lefthook (with format-check)                                 |
| **TypeScript strict**              | ✅ apps/web strict: true                                                              | ✅ strict in apps/web and services                      | ✅ strict in tsconfigs                                          |
| **noUnusedLocals/Parameters**      | apps/web: false (relaxed)                                                             | apps/web: false in base; some packages true             | tsconfig.base: noUnusedLocals true                              |
| **ESLint (root/app)**              | ✅ apps/web: flat config, TS + react-hooks, no-explicit-any warn                      | ⚠️ apps/web: **no ESLint config**; packages have eslint | ✅ eslint.config.mjs (Next + TS + React)                        |
| **Prettier**                       | ✅ .prettierrc, format/format:check, preflight script                                 | ❌ No Prettier config                                   | ✅ format/format:check in scripts; Prettier in deps             |
| **Cursor / agent rules**           | ✅ 10 .cursor/rules (hard-rules, spine, event-queue, etc.)                            | ⚠️ Only .cursor/worktrees.json                          | ❌ No .cursor/rules                                             |
| **Documented best practices**      | ✅ BEST_PRACTICES_IMPLEMENTATION, ENGINEERING_COPILOT, etc.                           | ✅ ENGINEERING_CONTRACT, CANONICAL_ARCH_SPEC, etc.      | Many “COMPLETE” docs; no single execution standard              |
| **AGENTS.md**                      | ✅ Full agent instructions, hard rules, next phase                                    | ❌ No AGENTS.md                                         | ❌ No AGENTS.md                                                 |
| **Error boundaries**               | ✅ ErrorBoundary in apps/web; wraps App in main.tsx                                   | Not audited                                             | Not audited                                                     |
| **Accessibility (aria)**           | Some usage (button, alert, etc.)                                                      | Not audited                                             | Not audited                                                     |
| **E2E**                            | ✅ Playwright in CI (chromium)                                                        | deploy references web-unified (path mismatch?)          | Not verified                                                    |

---

## 2. integratewise-live — What’s Strong / What’s Missing

### Strong

- **CI:** Single `ci.yml` runs typecheck → lint → test → build → Playwright E2E. Clear gate.
- **Lint:** apps/web uses ESLint flat config with TypeScript + react-hooks; `no-explicit-any` warn, unused-vars with `argsIgnorePattern: "^_"`.
- **Turbo:** lint, typecheck, test, build defined; typecheck/test depend on ^build where needed.
- **Cursor rules:** 10 rule files including hard-rules-execution (13 rules), spine-ssot, event-queue-dlq, deployment-cloudflare, etc.
- **Docs:** BEST_PRACTICES_IMPLEMENTATION (guardrails, security, queues, observability), ENGINEERING_COPILOT, REPO_STRUCTURE, API_ROUTES.
- **AGENTS.md:** Hard rules, best practices refs, next-phase priorities, Cursor Cloud instructions.

### Missing / Weak (updated: several addressed in single-repo consolidation)

- **Pre-commit:** ✅ Addressed — lefthook added; run `npx lefthook install` after clone.
- **Prettier:** ✅ Addressed — .prettierrc, format/format:check, preflight script added.
- **Error boundaries:** ✅ Addressed — ErrorBoundary component wraps App in main.tsx.
- **noUnusedLocals:** Set to false in apps/web; dead code may remain (Rule 7 “no orphaned code” relies on discipline).
- **apps/web lint:** `--max-warnings 9999` effectively allows many warnings; consider lowering or fixing and then tightening.

---

## 3. integratewise-brainstroming — What’s Missing / Quality Gaps

### Missing

- **apps/web has no lint or typecheck scripts:** `apps/web/package.json` only has dev, build, preview. So `pnpm run lint` / `pnpm run typecheck` at root will not run anything for the main app unless turbo runs lint/typecheck in other packages only. **apps/web has no ESLint config** — so even if a lint script were added, there is no config.
- **CI does not run lint/typecheck/test:** `deploy.yml` only runs install + build (and references `apps/web-unified` which may not exist — repo has `apps/web`). No separate CI job that runs lint/typecheck/test on every PR.
- **No pre-commit hooks:** No lefthook/husky; no guarantee that code is linted/typechecked before commit.
- **No AGENTS.md:** No single place for agent/contributor instructions and hard rules.
- **No .cursor/rules:** Only worktrees.json; no hard-rules-execution or domain-specific Cursor rules.

### Strong

- **Services/packages:** Many services and packages have lint/typecheck/test (Vitest); TypeScript strict everywhere.
- **ENGINEERING_CONTRACT:** Clear “Never” list and layer contracts (L1 no DB direct, L2 no ungoverned writes, etc.).
- **Turbo:** lint has dependsOn ^lint; typecheck/test depend on ^build.

### Recommendations for brainstorming

1. Add `apps/web/eslint.config.js` (reuse live’s pattern: @eslint/js, typescript-eslint, react-hooks) and add `"lint": "eslint src ..."` and `"typecheck": "tsc -b --noEmit"` to `apps/web/package.json`.
2. Add a CI job (e.g. `ci.yml`) that runs `pnpm install --frozen-lockfile`, `pnpm run typecheck`, `pnpm run lint`, `pnpm run test`, `pnpm run build` on PR/push.
3. Fix deploy.yml: use `apps/web` (or the actual app path) and consider running lint/typecheck in the same pipeline or in a required status check.
4. Add AGENTS.md (or CONTRIBUTING.md) pointing to ENGINEERING_CONTRACT and listing lint/typecheck/test as required.
5. Optionally add .cursor/rules (e.g. copy/adapt hard-rules-execution and project-context from live).

---

## 4. integratewise-ai-workspace-temp — What’s Missing / Quality Gaps

### Missing / Risk

- **Merge conflicts in root package.json:** HEAD vs origin/this-is-the-full-system, origin/consolidation/_, origin/cursor/_. Scripts and deps are duplicated/conflicted; **preflight and quality gates are not reliably defined** until conflicts are resolved.
- **No AGENTS.md:** No agent instructions or single execution standard.
- **No .cursor/rules:** No Cursor rules in repo; no link to hard-rules or best practices.
- **Duplicate/nested structure:** integrationwise-os at root and under apps/; unclear canonical app; increases risk of inconsistent standards.

### Strong

- **Pre-commit (when resolved):** lefthook runs lint, format-check, typecheck on pre-commit and test on pre-push — **better than live** for local gates.
- **Prettier:** format/format:check scripts; consistent formatting if used.
- **ESLint:** eslint.config.mjs with Next + TypeScript + React; no-explicit-any and other rules.
- **TypeScript:** strict and noUnusedLocals true in tsconfig.base.

### Recommendations for ai-workspace-temp

1. **Resolve merge conflicts in root package.json** and lock a single set of scripts (e.g. lint, typecheck, test, preflight) and dependencies.
2. Add AGENTS.md and .cursor/rules (e.g. hard-rules-execution, project-context) so contributors and agents follow the same bar as live.
3. Document which app is canonical (e.g. root Next vs apps/integrationwise-os) and archive or remove duplicate trees.
4. If this repo remains active, add a CI workflow that runs the same preflight (install, lint, typecheck, build) as in the resolved package.json.

---

## 5. Cross-Repo Recommendations (for live)

1. **Add pre-commit hooks in live:** e.g. lefthook or husky running lint + typecheck (and optionally format-check) on pre-commit so the bar matches CI and ai-workspace-temp’s intent.
2. **Consider Prettier in live:** Add .prettierrc and format/format:check scripts so formatting is consistent and CI can enforce it if desired.
3. **Tighten apps/web lint:** Reduce or remove `--max-warnings 9999` once warnings are fixed; consider enabling noUnusedLocals in tsconfig for new code.
4. **Add error boundaries:** At least one at AppShell/route level to satisfy Rule 7 and improve UX.
5. **Keep documenting standards:** Keep BEST_PRACTICES_IMPLEMENTATION and AGENTS.md as the single source of truth; reference this comparison in RELATED_REPOS_AUDIT_AND_EXCAVATION.md so that when porting from brainstorming or ai-workspace-temp, standards alignment is explicit.

---

## 6. References

- **Live:** `apps/web/eslint.config.js`, `apps/web/tsconfig.json`, `package.json`, `turbo.json`, `.github/workflows/ci.yml`, `.cursor/rules/*`, `AGENTS.md`, `docs/BEST_PRACTICES_IMPLEMENTATION.md`.
- **Brainstorming:** `apps/web/package.json` (no lint/typecheck), `turbo.json`, `.github/workflows/deploy.yml`, `docs/ENGINEERING_CONTRACT.md`, `pnpm-workspace.yaml`.
- **ai-workspace-temp:** `package.json` (conflicted), `lefthook.yml`, `eslint.config.mjs`, `tsconfig.base.json`.

---

_This comparison is in integratewise-live. Update it when CI, hooks, or standards change in any of the three repos._
