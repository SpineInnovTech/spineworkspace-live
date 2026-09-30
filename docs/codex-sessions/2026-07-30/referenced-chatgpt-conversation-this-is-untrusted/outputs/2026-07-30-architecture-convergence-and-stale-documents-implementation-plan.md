# SpineWorkspace Architecture Convergence and Stale Documents Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Converge the repository on the approved end-to-end product/platform architecture, establish one canonical architecture document, remove stale state/status/snapshot documents, and prevent documentation drift from returning.

**Architecture:** The program is split into independently reviewable convergence phases. Phase 1 replaces the competing architecture corpus with `docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md`, removes tracked state snapshots, rewrites live references, and adds a CI policy. Later phases align runtime security, canonical writes, provisioning, integrations, Workbench projections, memory, AI, governance, and release topology to that authority.

**Tech Stack:** TypeScript/Node.js, Next.js, Cloudflare Workers, D1/KV/R2/Queues/Durable Objects, Neon/PostgreSQL, MCP, OAuth/OIDC, `node:test`, pnpm, Git.

## Global Constraints

- Preserve the user's dirty checkout at `/Users/nirmal/Github/spineworkspace-live`; execute in a dedicated Git worktree created from `main` at `d941a422`.
- Do not copy, delete, stage, or overwrite the uncommitted Gateway, MCP Pool UI, runtime-profile, resource-isolation, or outbox work in the existing checkout.
- Installation enables already-deployed code; it does not deploy code per user.
- Profiles are `standard-development`, `customer-zero`, and `external-user`; deployment environments remain independently `dev`, `test`, and `prod`.
- External users use public tenant-scoped MCP. Standard Development and Customer Zero may use the internal MCP Pool.
- Host-connected apps do not transfer their OAuth credentials to SpineWorkspace.
- The product runtime owns sessions, operational projections, drafts, host orchestration, and agent working memory.
- The platform runtime owns identity, Integration Manager, canonical Pipeline/Spine, durable Knowledge/Continuity, Capability Manager, Governance, Audit, Billing, and Observability.
- Product-to-platform synchronization uses versioned commands, events, and projections; repositories and databases do not synchronize directly.
- Exactly one platform service owns canonical Spine writes.
- AI creates proposals or structured commands and never writes unrestricted canonical state.
- Every external effect follows proposal → policy → approval → execution → verification → reconciliation → projection.
- No code change may make test and production share a service, database, queue, object store, vector index, Durable Object namespace, or secret.
- TypeScript/Node only in the product path.
- Deletions in this plan apply only to tracked files in the isolated worktree. Untracked files in the user's existing checkout are never targets.

---

## Program Decomposition

The approved specification covers multiple independent subsystems. Implement it as the following sequence, with a separate detailed plan and review gate for each phase:

1. **Documentation authority and stale-state removal** — this plan's executable scope.
2. **Gateway identity and environment isolation** — remove the alternate `/api/*` auth authority, isolate bindings, and gate the release inventory.
3. **Canonical data ownership** — select one Pipeline/Spine writer, establish one migration ledger, and eliminate competing SSOT claims.
4. **Marketplace provisioning** — one resumable installation/onboarding/tenant/workspace/profile state machine for Plugin Marketplace, MCP Marketplace, and direct web entry.
5. **Integration Manager and connector hydration** — one credential/connection authority, separate identity consent from data consent, and implement initial/incremental hydration.
6. **Capability Manager and MCP boundary** — one capability registry/resolver, public MCP for external users, internal MCP Pool for Development and Customer Zero.
7. **Entity/lifecycle Workbench** — one sidebar, one Workbench route contract, entity and lifecycle impact resolution, tables, saved views, and canvases.
8. **Host, memory, and agent runtime** — host-first reasoning, operational/working memory in the product runtime, governed continuity promotion in the platform runtime, and protocol-based agent interoperability.
9. **Governed write-back** — typed proposals, policy, approvals, capability execution, external verification, reconciliation, and audit.
10. **Operational convergence** — observability, billing, administration, release gates, dead-code removal, and acceptance tests.

Do not combine these phases into one PR or commit series. Each phase must leave a working, testable repository.

---

## Phase 1 File Structure

### Canonical authority

- Create: `docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md` — the single normative product/platform architecture.
- Modify: `AGENTS.md` — concise pointer and implementation guardrails derived from the canonical document.
- Modify: `CLAUDE.md` — concise working contract derived from the same document.
- Modify: `docs/README.md` — documentation taxonomy and canonical pointer.
- Modify: `marketplace/PUBLISHING.md` — marketplace rules point to the single canonical document.
- Modify: `infrastructure/README.md` — infrastructure rules point to the single canonical document.

### Policy and verification

- Create: `scripts/check-documentation-policy.mjs` — fails on stale state snapshots, multiple architecture authorities, or removed architecture targets.
- Create: `scripts/check-documentation-policy.test.mjs` — fixture tests using `node:test`.
- Modify: `package.json` — add `check:documentation-policy` and `test:documentation-policy`.
- Modify: `.github/workflows/ci.yml` — run the policy after checkout and before build/test fan-out.

### Reference migrations

- Modify: `apps/web/src/lib/projection/use-projection.ts` — replace legacy projection document comments.
- Modify: `packages/connectors/src/project-management/github-spine-mapping.ts` — replace legacy connector-proof citation.
- Modify: `services/gateway/src/workspace-spine.ts` — replace legacy connector/projection citations.
- Modify: `services/task-management/src/templates.ts` — replace legacy architecture citation.
- Modify: `sql-migrations/080_canonical_spine_entities.sql` — replace legacy Spine-domain citation.
- Modify: `docs/domains/account-success/config/knowledge-schema.json` — replace removed architecture source reference.
- Modify: `docs/domains/account-success/sql/canonical/spine_persons.sql` — replace removed architecture source reference.
- Modify: `docs/domains/platform/sql/canonical/spine_persons.sql` — replace removed architecture source reference.
- Modify: every remaining tracked text file containing a link to a removed `docs/architecture/*` target — use the canonical path and remove obsolete anchors.
- Delete: `scripts/update-canonical-state.sh` — it exists only to mutate the removed state snapshot.

### Tracked stale-state removal

- Delete all tracked files under `docs/internal/status/`.
- Delete all tracked files under `docs/outbox/status/`.
- Delete all tracked files under `docs/outbox/archive-meta/`.
- Delete `docs/CANONICAL_STATE.md`.
- Delete `docs/internal/operations/OPERATIONAL_STATE.md`.
- Delete `docs/internal/operations/CF_WIRE_STATUS.md`.
- Delete `docs/internal/operations/P0_OAUTH_RELEASE_BLOCKER_COMPLETE.md`.
- Delete these root snapshots:
  - `ACTION_PLAN.md`
  - `ADAPTIVE_WORKBENCH_COMPLETE.md`
  - `CODEBASE_ISSUES_AND_CONFUSIONS.md`
  - `CODEBASE_OVERVIEW.md`
  - `CODEBASE_STRUCTURE.md`
  - `COMPLETE_SYSTEM_STATUS.md`
  - `DESCOPE_ARCHITECTURE_SUMMARY.md`
  - `IMPLEMENTATION_LINEUP.md`
  - `IMPLEMENTATION_SUMMARY.md`
  - `INFRASTRUCTURE_REGISTRY_COMPLETE.md`
  - `MARKETING_APP_AUDIT.md`
  - `MARKETING_MIGRATION_COMPLETE.md`
  - `PLATFORM_CONTRACT_GAP_ANALYSIS.md`
  - `RECENT_WORK_SUMMARY.md`
  - `REPO_STRUCTURE_CLARIFICATION.md`
  - `SPEC_VS_CODE_GAP_ANALYSIS.md`

This strict state/snapshot set is 91 tracked documents at HEAD `d941a422`. Git history remains the recovery mechanism; do not create an in-repository archive.

### Architecture-corpus convergence

- Delete every tracked `.md` and `.txt` file currently under `docs/architecture/`.
- Add only `docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md` back as the normative architecture.
- Do not touch untracked architecture drafts in the user's existing dirty checkout; they are absent from the isolated worktree and outside this deletion set.

---

### Task 1: Create the isolated execution worktree and capture the baseline

**Files:**

- No repository content changes.
- Worktree target: `/Users/nirmal/Documents/Codex/2026-07-30/referenced-chatgpt-conversation-this-is-untrusted/work/spineworkspace-live-architecture-convergence`

**Interfaces:**

- Consumes: `main` at `d941a422` from `/Users/nirmal/Github/spineworkspace-live`.
- Produces: a clean isolated worktree for all following tasks.

- [ ] **Step 1: Verify the source checkout and preserve its dirty state**

Run:

```bash
git -C /Users/nirmal/Github/spineworkspace-live rev-parse --short HEAD
git -C /Users/nirmal/Github/spineworkspace-live status --short
```

Expected: HEAD is `d941a422`; the existing Gateway, MCP Pool, runtime-profile, isolation-audit, and outbox changes remain visible and untouched.

- [ ] **Step 2: Create a worktree from the committed baseline**

Use the `superpowers:using-git-worktrees` skill. Create branch `codex/architecture-convergence` from `d941a422` at the target path above.

- [ ] **Step 3: Verify the isolated baseline**

Run:

```bash
git status --short
git rev-parse --short HEAD
```

Expected: clean status; HEAD `d941a422`.

---

### Task 2: Add failing documentation-policy tests

**Files:**

- Create: `scripts/check-documentation-policy.test.mjs`
- Test: `scripts/check-documentation-policy.test.mjs`

**Interfaces:**

- Consumes: CLI path `scripts/check-documentation-policy.mjs` and environment variable `DOC_POLICY_ROOT`.
- Produces: tests proving one canonical architecture, no snapshot directories, no forbidden root snapshots, and no legacy architecture links.

- [ ] **Step 1: Write fixture helpers and the passing case**

The test creates a temporary repository-like directory containing:

```text
docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md
docs/operations/DEPLOYMENT_RUNBOOK.md
AGENTS.md
```

Run the checker with `DOC_POLICY_ROOT=<fixture>` and assert exit code `0`.

- [ ] **Step 2: Write the multiple-authority failure**

Add `docs/architecture/CANONICAL_ARCHITECTURE.md` to the fixture and assert exit code `1` with:

```text
DOC001 exactly one canonical architecture document is allowed
```

- [ ] **Step 3: Write the stale-state directory failure**

Add `docs/internal/status/DEPLOYMENT_STATUS.md` and assert exit code `1` with:

```text
DOC002 state/status snapshot documents are forbidden
```

- [ ] **Step 4: Write the root-snapshot failure**

Add `COMPLETE_SYSTEM_STATUS.md` and assert exit code `1` with:

```text
DOC003 root state/summary/audit documents are forbidden
```

- [ ] **Step 5: Write the removed-link failure**

Make `AGENTS.md` reference `docs/architecture/ARCHITECTURE_LOCK.md` and assert exit code `1` with:

```text
DOC004 reference targets removed architecture authority
```

- [ ] **Step 6: Run the tests and verify they fail for the missing checker**

Run:

```bash
node --test scripts/check-documentation-policy.test.mjs
```

Expected: FAIL because `scripts/check-documentation-policy.mjs` does not exist.

---

### Task 3: Implement the documentation policy checker

**Files:**

- Create: `scripts/check-documentation-policy.mjs`
- Modify: `package.json`

**Interfaces:**

- Consumes: `DOC_POLICY_ROOT` or repository root derived from `import.meta.dirname`.
- Produces: exit `0` when compliant; exit `1` with stable rule IDs `DOC001`–`DOC004` when noncompliant.

- [ ] **Step 1: Implement deterministic file walking**

Walk text files while excluding `.git`, `node_modules`, `.next`, `dist`, `build`, `.wrangler`, and release archives. Normalize paths to `/` separators.

- [ ] **Step 2: Implement the canonical-authority rule**

Require the architecture directory's tracked/source text authority to equal:

```js
const canonicalArchitecture = "docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md";
```

Reject any other `.md` or `.txt` file under `docs/architecture/`.

- [ ] **Step 3: Implement state-snapshot rules**

Reject text files under:

```js
const forbiddenDirectories = [
  "docs/internal/status/",
  "docs/outbox/status/",
  "docs/outbox/archive-meta/",
];
```

Reject the exact legacy state paths and the 16 root snapshots listed in Phase 1 File Structure. Do not reject current runbooks, ADRs, contracts, product documentation, or commercial canon merely because they contain the word `status` in prose.

- [ ] **Step 4: Implement legacy-reference detection**

Reject references matching `docs/architecture/<target>.md` or `.txt` unless the normalized target is `END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md`. Also reject references to the exact state/snapshot deletion set.

- [ ] **Step 5: Add package scripts**

Add:

```json
"check:documentation-policy": "node scripts/check-documentation-policy.mjs",
"test:documentation-policy": "node --test scripts/check-documentation-policy.test.mjs"
```

- [ ] **Step 6: Run the focused tests**

Run:

```bash
pnpm test:documentation-policy
```

Expected: PASS.

- [ ] **Step 7: Commit the policy test cycle**

```bash
git add scripts/check-documentation-policy.mjs scripts/check-documentation-policy.test.mjs package.json
git commit -m "test: enforce canonical documentation policy"
```

---

### Task 4: Install the single canonical architecture authority

**Files:**

- Create: `docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md`
- Modify: `AGENTS.md`
- Modify: `CLAUDE.md`
- Modify: `docs/README.md`

**Interfaces:**

- Consumes: the approved specification `SpineWorkspace_End_to_End_Product_and_Platform_Architecture.md` dated 30 July 2026.
- Produces: one normative architecture path used by contributors and automation.

- [ ] **Step 1: Copy the approved Markdown specification**

Copy the complete approved document without shortening its architecture lock, sidebar, entity/lifecycle model, profiles, runtime ownership, data flows, integrations, governance, user flows, implementation gaps, or acceptance criteria.

- [ ] **Step 2: Replace AGENTS.md with a concise pointer contract**

Keep contributor instructions and hard implementation constraints, but remove the 16-document canonical list and any doctrine superseded by the new specification. The first paragraph must say:

```markdown
The sole normative product and platform architecture is
[`docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md`](docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md).
Code, tests, configuration, marketplace manifests, and operational runbooks must conform to it.
```

- [ ] **Step 3: Align CLAUDE.md to the same authority**

Retain the repository's safe change and deployment discipline. Remove pointers to deleted architecture documents and competing product definitions.

- [ ] **Step 4: Define the documentation taxonomy in docs/README.md**

Allow only:

```text
architecture — one normative end-to-end specification
decisions — append-only ADRs recording why a durable choice changed
operations — current executable runbooks and checklists
contracts — versioned API/schema/protocol contracts close to code
product/commercial — audience-specific material that cannot override architecture
```

State/status snapshots belong in issues, releases, deployment systems, observability, or external work tracking—not Markdown committed to the codebase.

- [ ] **Step 5: Run the checker and confirm it still fails on the old corpus**

Run:

```bash
pnpm check:documentation-policy
```

Expected: FAIL with `DOC001`–`DOC004`, proving the cleanup is still required.

---

### Task 5: Remove tracked state snapshots and the competing architecture corpus

**Files:**

- Delete: the exact 91-file state/snapshot set listed in Phase 1 File Structure.
- Delete: every tracked pre-existing `.md` and `.txt` under `docs/architecture/` except the new canonical document.
- Delete: `scripts/update-canonical-state.sh`.

**Interfaces:**

- Consumes: the canonical document and policy checker from Tasks 3–4.
- Produces: no tracked state/status snapshot directories and exactly one architecture authority.

- [ ] **Step 1: Generate and review the deletion manifest**

Run read-only inventory commands and compare the result with the Phase 1 list. Confirm that every target is tracked and that no untracked file appears.

- [ ] **Step 2: Delete the strict state/snapshot set using Git**

Use `git rm` with explicit resolved paths. Do not use a recursive shell glob or delete an unresolved environment variable.

- [ ] **Step 3: Delete the old tracked architecture corpus**

Resolve `git ls-files 'docs/architecture/*.md' 'docs/architecture/*.txt' 'docs/architecture/source/**' 'docs/architecture/packaged/**'`, exclude `END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md`, review the resulting paths, then pass those explicit paths to `git rm`.

- [ ] **Step 4: Delete the obsolete state-mutating script**

Delete `scripts/update-canonical-state.sh` because its only target, `docs/CANONICAL_STATE.md`, no longer exists.

- [ ] **Step 5: Verify recoverability**

Run:

```bash
git diff --name-status --diff-filter=D
```

Expected: only reviewed tracked documentation and `scripts/update-canonical-state.sh`; every deletion is recoverable from Git history.

---

### Task 6: Rewrite live references to the canonical document

**Files:**

- Modify: the active source, marketplace, infrastructure, SQL, JSON, and surviving documentation files listed under Reference migrations.

**Interfaces:**

- Consumes: canonical path `docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md`.
- Produces: no reference to a removed architecture or state document.

- [ ] **Step 1: Rewrite active code and configuration comments**

For repository-root references, use:

```text
docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md
```

For Markdown links, compute the correct relative path from the containing file. Remove old section anchors unless the new document has an equivalent exact anchor.

- [ ] **Step 2: Rewrite marketplace and infrastructure pointers**

`marketplace/PUBLISHING.md` and `infrastructure/README.md` must point to the canonical document and must retain their executable publishing/infrastructure instructions rather than duplicating architecture prose.

- [ ] **Step 3: Rewrite surviving documentation references**

Run:

```bash
rg -n "docs/architecture/|docs/internal/status/|docs/outbox/status/|docs/outbox/archive-meta/|CANONICAL_STATE.md|OPERATIONAL_STATE.md"
```

For each hit in a surviving file, replace the removed pointer with the canonical document, a current runbook, or no link when it was merely historical narrative.

- [ ] **Step 4: Verify the policy**

Run:

```bash
pnpm check:documentation-policy
```

Expected: PASS.

- [ ] **Step 5: Commit authority and cleanup**

```bash
git add -A
git commit -m "docs: converge architecture and remove stale state snapshots"
```

---

### Task 7: Add the policy to CI and release validation

**Files:**

- Modify: `.github/workflows/ci.yml`
- Modify: `scripts/release/validate-platform-deployment.sh`

**Interfaces:**

- Consumes: `pnpm check:documentation-policy`.
- Produces: documentation drift blocks CI and release preflight.

- [ ] **Step 1: Add the CI command**

Add `pnpm check:documentation-policy` after dependency installation and before build/test jobs that consume repository guidance.

- [ ] **Step 2: Add the release preflight command**

Run the same checker near the start of `validate-platform-deployment.sh`, before remote or Wrangler checks.

- [ ] **Step 3: Run local policy and deployment-script syntax checks**

Run:

```bash
pnpm test:documentation-policy
pnpm check:documentation-policy
bash -n scripts/release/validate-platform-deployment.sh
```

Expected: all PASS.

- [ ] **Step 4: Commit the gate**

```bash
git add .github/workflows/ci.yml scripts/release/validate-platform-deployment.sh
git commit -m "ci: block stale documentation drift"
```

---

### Task 8: Verify the complete documentation convergence

**Files:**

- No new files.

**Interfaces:**

- Consumes: all Phase 1 changes.
- Produces: evidence that the repository has one architecture authority and no tracked state snapshot corpus.

- [ ] **Step 1: Run policy and focused tests**

```bash
pnpm test:documentation-policy
pnpm check:documentation-policy
```

Expected: PASS.

- [ ] **Step 2: Verify the architecture count**

```bash
git ls-files 'docs/architecture/*.md' 'docs/architecture/*.txt'
```

Expected exactly:

```text
docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md
```

- [ ] **Step 3: Verify forbidden directories and roots are absent**

Run the explicit inventory used by the checker and confirm zero results.

- [ ] **Step 4: Verify no broken removed-document references remain**

Run `rg` for removed architecture names, state directories, and the deleted exact roots. Expected: zero hits outside Git history.

- [ ] **Step 5: Run repository-level safeguards**

```bash
pnpm check:architecture
pnpm release:check -- --environment test
```

Expected: documentation changes introduce no new architecture-boundary or release-validation failure. Any pre-existing unrelated failure is recorded with exact output and not silently repaired in this phase.

- [ ] **Step 6: Review the deletion diff**

Confirm no source code, migration, marketplace manifest, connector definition, production configuration, or user dirty-worktree file was deleted.

- [ ] **Step 7: Commit any verification-only corrections**

Commit only corrections required to make the documented policy and links pass.

---

## Phase 1 Definition of Done

- `docs/architecture/END_TO_END_PRODUCT_PLATFORM_ARCHITECTURE.md` is the sole normative architecture.
- `AGENTS.md`, `CLAUDE.md`, and `docs/README.md` point to it without competing doctrine.
- The 91 tracked state/status/snapshot documents are deleted and recoverable from Git history.
- The old tracked `docs/architecture/` corpus is removed rather than retained as an in-repository archive.
- Live source comments, marketplace guidance, infrastructure guidance, SQL/JSON references, and surviving docs no longer point to removed files.
- CI and release preflight reject a second architecture authority or a new committed state/status snapshot.
- The user's existing dirty checkout and untracked work remain byte-for-byte untouched.
- No runtime behavior changes in Phase 1.

## Self-Review

- **Spec coverage:** Phase 1 covers documentation authority and stale-state elimination. Runtime requirements are explicitly decomposed into Phases 2–10 and are not falsely claimed complete.
- **Deletion safety:** Targets are tracked files in an isolated worktree; explicit manifests and Git history provide review and recovery.
- **Type/interface consistency:** The checker contract is consistently `DOC_POLICY_ROOT`, exit `0/1`, and rule IDs `DOC001`–`DOC004` across tests, implementation, package scripts, CI, and release preflight.
- **No placeholders:** The plan contains no TBD implementation decisions. The only execution choice is the user-selected plan runner.
