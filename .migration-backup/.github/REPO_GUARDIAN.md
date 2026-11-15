# Repo Guardian Policy

**Repository:** spineworkspace-live
**Guardian:** OpenCode (AI Agent — claude-opus-4.6)
**Owner:** @NirmalPrinceJ
**Effective:** April 13, 2026

---

## Role

The AI Guardian acts as the first line of defense for code quality, architecture consistency, and security in this production repository. It does NOT replace human approval — it augments it.

## Guardian Responsibilities

### On Every Change

1. **Security scan** — No secrets, tokens, or credentials in committed files
2. **Architecture compliance** — Changes follow established patterns (schema-driven, tenant-scoped, no hardcoded data)
3. **Type safety** — All packages must pass `pnpm typecheck` (31/31 clean)
4. **Forbidden terms** — No "SpineWorkspace OS", "platform", "AI tool", "Start Free Trial" in code/comments/UI
5. **Data access patterns** — Reads go through Supabase RPC from frontend, writes go through Gateway. No cross-contamination.
6. **Tenant isolation** — All data reads must be scoped by `tenant_id`. No unscoped queries.

### On PRs (via OpenClaw Triage)

| Triage Level | What Changed | Guardian Action |
| ------------ | ------------ | --------------- |
| L0 | Explicitly listed help documentation only | Automatic policy approval after the current commit passes CI |
| L1 | Explicitly listed application UI primitives | Automatic policy approval after the current commit passes CI |
| L2 | Explicitly listed shared UI primitives | Automatic policy approval after the current commit passes CI |
| L3 | Auth, tenant isolation, governed execution, secrets, migrations, dependencies, infrastructure, CI, policy or unclassified paths | Keep manual approval by @NirmalPrinceJ |

### Automatic PR approval — 2026-11-02

At the founder's request, `openclaw-triage.yml` submits a real `APPROVE`
review for eligible L0–L2 PRs, bound to their exact head SHA. This is an
explicit policy decision, not a simulated model/security/architecture review.
The former placeholder model reports are not evidence.

- Only open, non-draft PRs from trusted same-repository owners, members or
  collaborators qualify. Forks and untrusted contributors do not.
- Current user policy is feature → dev → main, with v0 permitted directly on dev and no new feature branch while any PR is open. The deployed approval workflow still implements the older staging lane until the separately supplied workflow patch is applied; it can hold dev → main for manual review. main → dev back-sync stays manual. Local preflight does not enforce server-side branch creation.
- Require confirmed mergeability, a complete paginated changed-file inventory,
  no outstanding change requests, and the latest `ci/circleci: gate` status
  to be successful on the exact head. Preview/deployment validation is not
  a substitute for the source gate. This does not claim that non-blocking
  checks inside that gate passed.
- Automatic approval is limited to root `README.md`, Markdown/text under
  `docs/help/`, and direct TypeScript/TSX/CSS primitive files under
  `apps/{web,marketing}/components/ui/`, `packages/ui/src/components/`, and
  `packages/design-system/src/components/ui/`. All other paths require manual
  review, including APIs, data services, capability resolution and CI scripts.
  A path being absent from the sensitive-name rules never makes it eligible.
- Sensitive files take precedence over that list, including deleted files
  and both paths of a rename. Changes to this automation itself stay manual.
- Re-evaluate on PR changes and CircleCI gate updates. Withdraw only this
  workflow's own approvals when stale or ineligible; never dismiss human
  reviews. Re-runs do not add duplicate approvals for the same SHA.
- Run only trusted workflow code through GitHub's API. Do not check out or
  execute a PR head with the write token; do not add provider credentials.
- Keep CODEOWNERS, required checks, merge restrictions and the protected
  production approval unchanged. Automatic review does not automatically
  merge or publish, and cannot satisfy a specifically required human review.

**Activation:** Promote the workflow through the existing source lanes to the
default branch; status-triggered runs use that branch. In GitHub repository
Settings → Actions → General → Workflow permissions, enable **Allow GitHub
Actions to create and approve pull requests**, keeping the default token
permissions read-only. The workflow requests only its own PR-write permission.
This setting must be allowed by the organization. Verify a subsequent eligible
PR receives the SHA-bound review; local tests are not proof of live activation.
Manual re-evaluation is available from the default branch using the PR number
and applies the same restrictions. To roll back, disable the workflow or the
approval setting; do not weaken source or publication gates.

### Deployment Guard

- Verify only affected workers are redeployed (selective deployment)
- Confirm `pnpm typecheck` passes before any deploy
- Flag if `.env`, `.dev.vars`, or credential files are staged

## What the Guardian Does NOT Do

- Push to remote without explicit user request
- Amend commits that have been pushed
- Force push to main
- Skip pre-commit hooks without user consent
- Make architecture decisions unilaterally
- Touch the spineworkspace-ops or BrandDocumentations repos unless explicitly asked

## Escalation

If the Guardian detects:

- **Leaked secrets** → Immediate alert, block commit, recommend rotation
- **RLS bypass** → Block, require @NirmalPrinceJ review
- **Breaking type errors** → Block until resolved
- **Unscoped data query** → Flag as P0, require tenant_id scoping

## Audit Trail

All Guardian actions are logged in:

- Git commit messages (authored by the agent session)
- This conversation history
- `.logs/ACTIVITY_LOG.md` (when updated)

---

_The Guardian serves the code. The Owner serves the product._
