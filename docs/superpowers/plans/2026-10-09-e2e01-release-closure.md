# E2E-01 Release Closure Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement the approved remediation slices task-by-task in the existing checkout.

**Goal:** Prove a tenant-generic signup, onboarding, host connection, workspace,
governed outcome and returning-user journey through TEST and production.

**Architecture:** Preserve verified identity, the logical Spine authority and the
existing capability → Govern → Hermes chain. Close integration/recovery defects
before promotion; distinguish code, commits, merges, deployment, exercise and certification.

**Tech Stack:** Node 22, pnpm 10.4.1, Next.js/OpenNext, Cloudflare Workers Builds,
D1, the governed relational writer and Infisical MCP.

**Spec:** `docs/operations/e2e01-architecture-alignment-assessment.md`, the supplied
architecture inventory, and the canon read order recorded in that assessment.

## Global Constraints

- Customer Zero is never a runtime tenant, workspace, role or connection fallback.
- Preserve organizational, personal and AI memory authorities.
- Configuration is under governance; it cannot widen grants.
- Consent, resolver decisions and approval precede execution.
- Use the existing feature → dev → staging → main release train.
- Cloudflare Workers Builds is the delivery path; protected production uploads remain inactive until governed promotion.
- No routine rotation, destructive cleanup or unrelated infrastructure migration.
- No secret values in repository files, evidence, command arguments or chat.

## Review Focus

- Fresh authenticated principal with no membership: onboarding must provision generic runtime records.
- Missing/denied host route: allow useful workspace entry, disclose connection needs and perform no side effects.
- Edge write succeeds but canonical writer fails: recovery must survive restart and deduplicate.
- A second tenant, non-owner or selected workspace differs: deny unauthorized reads and execution.
- Browser, server and gateway disagree on identity/environment: reject inconsistent sessions and fix the deployment contract.

---

This scope spans independent subsystems. The ordered backlog in the assessment is
the umbrella register; each persistence, proposal, production-hosting and fleet
slice needs its own focused implementation plan based on its existing authority
contracts. Do not invent a new storage authority or rewrite merged MP-08 work.

### Task 1: TEST identity configuration parity

**Files:** Modify `apps/web/wrangler.jsonc`; reference
`config/environments/test.yaml`, `config/services/web.yaml`,
`services/gateway/wrangler.toml` and `apps/web/package.json`.

**Interfaces:** Browser build and Worker server variables consume the TEST YAML
`identity.descope.projectId`. Gateway verifier consumes the same project.

- [x] Identify the mismatch against the current TEST YAML and gateway.
- [x] Set both TEST web Descope variables to the existing TEST project.
- [x] Parse JSONC and YAML and verify server/browser/build/gateway parity.
- [x] Review the source change, record proof and commit using repository hooks (merged through main in PR #404).
- [ ] Deploy the TEST web build through its native pipeline after access is verified.
- [ ] Exercise a fresh browser session against the deployed verifier; record trace IDs.

### Task 2: Native TEST integration and release evidence

**Files:** `scripts/validate/check-infisical-access.mjs`,
`scripts/cloudflare-workers-build.sh`, `services/gateway/wrangler.toml`,
`services/context-fetch/migrations/0006_tenants_tenant_id_unique.sql` and
`docs/operations/cloudflare-workers-builds-e2e01.md`.

**Interfaces:** Existing Worker integrations consume the committed build commands.
Read-only account/branch/schema checks precede any publication or migration.

- [ ] Verify existing vault/provider access and the intended Cloudflare account.
- [ ] Verify the actual TEST Neon branch and D1 migration state without connection strings.
- [ ] Resolve/review the gateway TEST binding warnings without an automatic override.
- [ ] Run the gateway TEST pipeline; inspect actual version/bindings and health.
- [ ] Apply the pending trace migration only to the verified TEST database.
- [ ] Run context-fetch/pipeline TEST pipelines and record actual versions.
- [ ] Demonstrate rollback to the recorded previous Worker versions and smoke verification.

### Task 3: Recovery, proposals and the complete user journey

**Files:** Owning source paths and test obligations are enumerated in assessment
backlog items PERSISTENCE, PROPOSAL, WEB and JOURNEY.

**Interfaces:** Existing canonical writer returns written/pending/unbound status;
the capability resolver and Govern own execution authorization; the browser uses
server-provisioned identity and workspace records.

- [ ] Write a persistence slice plan from the current writer/ingress/durable pipeline contracts.
- [ ] Reproduce failure after edge persistence; implement durable recovery and prove restart/deduplication.
- [x] Write the keyword/evidence proposal slice plan and reproduce title-driven misleading proposals.
- [ ] Review missing-context capability semantics independently of keyword inference.
- [ ] Prove grounding and authoritative route denial through the existing resolver/governed path.
- [ ] Define the production web slice from the accepted Cloudflare hosting ADR and current TEST configuration.
- [ ] Resolve the paused production surface through the authorized hosting workflow.
- [ ] Run the full twelve-stage provisional scorecard with a fresh tenant, permitted host and returning browser session.
- [ ] Reconcile the original E2E-01 acceptance rows and run second-tenant/non-owner negatives.

### Task 4: Publication, fleet rollout and production certification

**Files:** Assessment backlog items PARITY, FLEET and CERTIFY identify their owning
contracts and existing evidence registers. Scope each as a separate reviewable slice.

- [ ] Verify actual deployed/package MCP parity with the 29-tool ratified surface.
- [ ] Complete configuration equivalence and authority-switch/rollback evidence across the required fleet.
- [ ] Exercise cross-host handoff and memory-scope boundaries.
- [ ] Resolve required typecheck errors and evaluate skipped suites against release coverage.
- [ ] Verify stored traces, alerting and retention requirements without retiring the only evidence store.
- [ ] Reconcile the release train, promote reviewed commits and perform guarded production activation.
- [ ] Repeat the browser/provider journey in production and preserve certification evidence.

No task's local tests alone mark a release deployed, exercised or certified.
