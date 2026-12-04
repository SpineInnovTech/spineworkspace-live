# SpineWorkspace Cross-Agent Continuity Handoff

> **Canonical Contract:** [`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md`](../canon/DEVELOPMENT-AGENT-CONTINUITY.md)
> **Read Command:** `pnpm continuity:read` · **Write Command:** `pnpm continuity:handoff`

## 1. Session Provenance

- **Last Active Host:** `claude-code`
- **Timestamp (UTC):** `2026-12-04T06:15:38.505Z`
- **Branch:** `claude/pure-platform`
- **HEAD Commit SHA:** `4d5c744e76fe161e7c4a0a71a0fdfbd100f231ec`
- **Supermemory Container Tag:** `spineworkspace`

## 2. Goal Completed

Ran the founder's three-step order of 2026-12-04 on claude/pure-platform (stacked on feat/verification-attestations @5d25b38d; draft PR SpineInnovTech/spineworkspace-live#906). (1) Every Neon Auth record now points at Clerk ADR-2026-12-02-04: plan step 11, ADR-2026-12-02-02 founder decision 1, ADR-2026-11-27-01 decision 1, ADR-2026-11-03-01, config/screens/auth.yaml, DECISION-INDEX. (2) PR #895 closed as superseded by Clerk; PR #887 (iw-continuity / iw-fallback) conflict resolved, mergeable, still open. (3) Pure Platform step 8a: the approval queue is shared -- parseApprovalQueue / parseApprovalQueueEntry / approvalQueueStateForStatus in @spineworkspace/contracts, ApprovalQueuePanel moved (not copied) from the Console's /govern/approvals into @spineworkspace/governance-ui, Console reader and page use both, members get an explanation instead of a 404. Also: the three 2026-12-02 ADR collisions renumbered to 12-02-05 (integration engine boundary), 06 (platform is the product), 07 (workbench repositories); infra-to-console-map second correction -- of the 36 'absent' routes, 16 have Gateway handlers or forwarding in source, 15 are the Console's own API routes, 5 have no route; all 5 contracts in Hermes's plan (capabilities/status, workbench/mcp-pool, projections/spineworkspace, govern/approvals, operations/services) already have Gateway handlers and need declaring in platform-contract.json plus a deployment check.

## 3. Architectural & Implementation Decisions

- Newer wins: Clerk (ADR-2026-12-02-04) is One Auth's provider; Neon Auth is transitional. ADR-2026-12-03-01 (PROPOSED) carries the Console decision; apps/platform stays frozen as a release target until it is accepted. - Governance is one authority with shared slices: contracts own parsing, governance-ui is presentational, the host passes the result, its link component and destinations; the package reads no session and imports no router. - Gateway authorization is not changed silently: it serves the queue to owners/admins only, which conflicts with ADR-2026-12-02-01 decision 6 (members may read). Recorded for a founder decision. - Founder direction received 2026-12-04: the Human Workbench is a domain Business Control Center, one repository per domain, bound to the Platform through API, MCP and Connector interfaces, distributed through spine-marketplace. It evolves ADR-2026-12-02-07 (fourteen repos: cross-domain Human Workbench + 13 domains; channels REST / MCP / Auth) and ADR-2026-12-02-03 (DomainProductManifest is the manifest; D01-D13 is the one domain taxonomy). To settle before Hermes plans it: CircleCI vs Bitbucket Pipelines (G1; ADR-2026-12-03-01 decision 5 says Pipelines); 13 vs 14 repositories (where Home / My Work / Inbox / Approvals live); repository names derived from D01-D13 slugs instead of a second list; 'AI Workbench' is Agentic Home and 'Platform' is the Console reached through the shell switcher, not embedded; where Spine Fabric sits; the Connector binding stays declarative (a Workbench never holds connector credentials); apps/workbench (one renderer for 13 domains, in the monorepo) versus ADR-2026-12-02-07 decision 2 -- likely the seed of the shared Workbench SDK.

## 4. Verification Gates Executed

packages/contracts: vitest 188/188 (3 new queue cases), tsc clean, eslint clean on changed files. packages/governance-ui: vitest 5/5, tsc clean. apps/platform: approvals, board and route suites 136/136 (new member case), tsc --noEmit clean, eslint clean on changed files. scripts/packages/experience-packages.test.mjs 3/3. No deployment, no Gateway, DNS or Worker change.

## 5. Open Items & Next Steps for the Next Host Agent

1) Founder: add Clerk allowed origins (platform.spineworkspace.com is missing); accept ADR-2026-12-03-01; decide Workbench hosting; confirm G1 (Bitbucket Pipelines vs CircleCI); rule on ADR-2026-12-02-01 decision 6 vs the Gateway's owner/admin-only queue; the paid npm org for private packages; remove the Clerk secret from the Lovable public config; approve the apps/marketing release and any deploy. 2) Step 8b: move the decision card (apps/platform/components/approvals/approval-decision.tsx) and audit trail into governance-ui; give the SDK real methods for /api/v1/govern/approvals* -- its GovernanceClient calls /api/v1/governance/* which the Gateway does not serve (a versioned public SDK change). 3) Declare the five Gateway contracts in services/gateway/src/platform-contract.json and verify each on the deployed Gateway. 4) pnpm install --frozen-lockfile (pnpm 10.4.1, the CI command) fails on the base commit: the lockfile's @descope/mcp-express patch hash does not match the patch file -- regenerate in a separate change. 5) Hermes's Workbench plan-mode directive should start from the reconciliation in Decisions, not from a blank repository list. 6) apps/platform/components/governance/governance-queue.tsx imports fixture proposals from @/lib/data (no-fixture rule).
