---
name: test-before-pr
description: "Run the repo's required validation before opening or updating a PR"
---


# Test Before PR

Every PR must pass the repo's authoritative gates. IDE diagnostics are not
repository defects — the repo's pinned toolchain decides.

## Required commands

```bash
pnpm validate:mcp                      # registry + profiles + .mcp.json + secrets
node scripts/project-profiles.mjs --check   # derived projections current
pnpm typecheck                         # per affected package/service
pnpm test                              # per affected package/service
git diff --check                       # whitespace/conflict hygiene
```

## Rules

- A flake is not fixed because an isolated rerun passes — record trigger,
  evidence, disposition (see tests/visual/README.md).
- Visual/vision gates require BOTH current-run success AND current review
  pass — never accept stale artifacts.
- Classify failures before touching product code: assertion, environment,
  startup race, stale artifact, dependency, or parallelization flake.
- CI `startup_failure` on main is a known open defect — substitute local
  verification and say so explicitly in the PR.

Capabilities: `repo.read`, `evidence.get`, `action.prepare`.
