# Start here — Replit knowledge transfer and continuation
## Spine Platform / Spine Workspace · 9 December 2026

Paste the prompt below into the selected existing Replit app after attaching this package. It asks for inspection and a concrete continuation report first. Development proceeds under the user's active implementation instructions; the KT itself is not a production deployment instruction.

---

You are taking over the existing Spine implementation for Nirmal Prince, Founder of Spine InnovTech.

Read the attached Spine_Replit_Full_KT_2026-12-09.md in full. Then read Replit_First_Session_Runbook.md, Acceptance_Matrix.csv, Domain_Screen_Inventory.csv, Shared_Surface_Inventory.csv and the preserved Screen_Target_Reference_2026-12-03.md. Use the included source register when a decision conflicts with current code. Do not treat historical completion reports as today's verified status.

## 1. Establish the current project first

Confirm the exact Replit app, connected repository/remotes, active branch, HEAD and uncommitted work. Read the root and applicable nested repository instructions, current accepted ADRs, package manager declarations, lockfile, workspace build graph, canonical registries, SDK/contracts and deployment instructions.

The prior KT session found two apps named spineworkspace-live and spineworkspace-live (1). Do not infer the canonical source from the project title. Work inside the project the user selected, and verify what it actually contains.

If this is the handover-only step, persist the KT under documentation, merge a concise context summary into the existing root replit.md without removing useful instructions, and return the current-state report and a proposed first implementation increment. If the user has also instructed continuation, proceed through the authorized implementation after the initial evidence pass.

## 2. Preserve the current product canon

Company: Spine InnovTech Private Limited, displayed as Spine InnovTech.

The two product brands are exactly Spine Platform and Spine Workspace. Spine Platform is independently consumable through APIs, MCP and customer-owned applications. Spine Workspace is the optional first-party product and unified control center. Workbench is an experience descriptor. Fabric, Twin, Spine Network MCP and Marketplace are capabilities, not additional primary product brands.

A customer must be able to use the same governed context, KPIs, proposals, approvals, actions and continuity through the Workspace, a customer-owned interface or supported AI hosts. No mandatory Workbench adoption.

Inside Spine Workspace, Human Workbench, AI Workbench and Platform are first-class experiences sharing identity, authority and context. Fabric has a shared context-management destination.

## 3. Preserve application and repository ownership

The December 3 target contains seven shared apps:
- apps/marketing
- apps/one-auth
- apps/platform
- apps/spine-fabric
- apps/agentic-home
- apps/admin
- apps/docs

Domain Human Workbenches remain separately bounded consumers of shared Platform services and packages. Reconcile older apps/ai-home naming before creating or renaming anything. Preserve the earlier exclusion of apps/web from the five-app design consolidation. The company site belongs to its separate repository.

SpineInnovTech/spineworkspace-live is the recorded Platform repository; verify its current remotes and scope. NirmalPrinceJ/spine-marketplace is the supplied Marketplace repository. Do not create another platform backend inside a Workbench.

## 4. Resolve the actual conflicts with evidence

Authentication: the latest explicit user correction available in the KT says One Auth = Clerk. A saved December 2 implementation report instead says Neon Auth supersedes Clerk. Record requested target, current code and current deployed provider separately. Inspect accepted auth ADRs, apps/one-auth, Gateway JWT verification, issuer/audience/key configuration, membership and session behavior. Do not claim Clerk is deployed or migrate identity merely from this handover.

Storage: older designs name CouchDB and Redis; a December 2 report says a storage ADR maps those roles to D1 and KV. Read that ADR and the current runtime bindings. Do not provision historical databases to match an old picture.

CI: the user previously directed CircleCI for building, while an older proposed document mentions Workers Builds. Verify the accepted CI policy and actual pipeline.

Source of truth: older docs say GitHub canonical/Bitbucket mirror; newer reports mention Bitbucket work. Inspect both remotes and current promotion rules before pushing or merging.

Complete independent useful work while resolving these points. Ask only when source inspection leaves an actual user decision unresolved, and state the exact conflict and effect.

## 5. Preserve authority and the execution lifecycle

Identity, membership, tenant/workspace/domain/account scope, permissions, entitlements and grants are enforced on the server.

Each organization owns a logically isolated MCP Pool, bindings, enabled capabilities, credential references, policy, quota and audit. The platform can share a global catalogue and runtime infrastructure. User-delegated provider consent remains user-scoped when required. No cross-tenant discovery or founder binding fallback.

There is one dynamically role-aware Twin. AI Workbench/Twin Home is a first-class destination, not only an inspector rail. Domain changes adapt the same shared runtime.

External effects follow proposal, frozen plan, exact-plan authorization, authority/hash verification, eligible provider execution, receipt, readback, reconciliation and verified context/continuity update. The first end-to-end proof uses explicit human approval of the frozen plan. Where an existing accepted contract expressly permits pre-authorized automation, use only its scoped, revocable policy and recorded approval constraints; this KT introduces no approval exemption. Connection consent and permission for background sync are not approval for arbitrary provider writes. Changing the approved plan invalidates the applicable approval. Unknown write outcomes require reconciliation before retry.

Keep deterministic ingestion, cognitive-memory promotion and provider-changing actions as distinct governed paths. Session-only grants do not authorize unattended sync.

## 6. Reuse packages and the domain registry

The target uses D01–D13 with Platform & Administration included in D13. There are 296 domain-specific target screens in the attached CSV, plus shared surfaces. They are specifications, not completed-screen counts.

D04 Account Success/TAM and D08 Business Operations are initial implementation priorities. Other domains use the same foundation.

The December 2 report identifies DOMAIN_APPS in @spineworkspace/workbench-config as the existing registry, with D-codes, slugs and aliases. Inspect it before adding any list.

The same report records private @integratewise publication for proprietary packages, @spineworkspace source namespaces and config/packages/public-packages.json mapping. SDK/contracts have a separate public allowlist. Verify these rules before publication or renaming.

Six experience boundaries were reported: platform-ui, spine-fabric-ui, agentic-home-ui, workbench-ui, governance-ui and marketplace-ui. They were empty boundaries at that point, not six completed products. Move reusable code into its shared owner and update consumers; avoid copies.

## 7. Reconcile the latest concrete implementation queue

Search current source for the decisions associated with d95f34841 and the route/frame queue:
- /context/bundles
- /context/files
- /context/fabric
- /agentic/playground
- /agentic/prompts
- /organization/application-registry
- /govern/evidence

Preserve the detailed frame mappings in the full KT: PLT-SFS-001 to Screen 16, PLT-AIH-002 to Agentic Playground, CTX-001/002 to bundles/files, AIH-003 to prompts, APP-001 to application registry, EVD-001 to evidence, Developer Playground to Screen 32, Continuity to Screen 19, and a separate Living Context frame for Screen 14.

Update navigation, route registration, screen index, coverage and acceptance together only for remaining gaps. Confirm a real Fabric serving destination before redirecting existing Console pages.

Other search anchors include 4f19dcfe, dfa1aa45, 0378bcff, 3d26695b, 49281753a, b060292f2 and PR #897. Never reset to them or assume they are deployed.

## 8. Continue in the agreed order

1. Establish current repository and app structure.
2. Make the agreed app surfaces usable, preserving accepted designs.
3. Complete shared identity, tenant binding, MCP Pool and one real supported integration.
4. Prove ingestion, Fabric, authorized projections and a meaningful business signal.
5. Prove Twin proposal, approval, execution, provider readback, reconciliation and continuity.
6. Prove independent API/MCP/customer-interface consumption.
7. Reuse shared packages and verify another user, tenant, host/domain as relevant.
8. Expand remaining application/domain coverage and release through the accepted process.

A fresh external customer must complete the proof with their own permitted identities/connections. No internal credentials, repository access or manual founder seeding may be required for that customer's product journey.

## 9. Working rules

Use the current framework, package manager, lockfile and shared components. Preserve the recorded TypeScript/JavaScript product direction; do not add a Python product runtime to accommodate the builder. No broad rewrite. Keep Cloudflare/Neon/runtime boundaries unless the user explicitly changes them.

Treat preview origin, auth callbacks, CORS, session transport and deployed contract version as real integration dependencies. Never weaken authorization to make a preview work.

Keep secrets server-side and out of documentation/logs. Import does not prove that credentials or external services were configured. Preserve the instruction against unnecessary secret rotation before a complete proof.

Use truthful UI states. Label sample data. A callback, tool list, green build or 200 response is not full operational readiness.

Test the actual risk: cross-tenant and restricted-role access, provider identity, grant revocation, exact-plan approval, duplicate effects, unknown outcomes, readback mismatch and stale scope switching. Reuse existing meaningful checks and avoid tests that only repeat the implementation.

Do not publish, perform a production migration, rotate credentials or send external communications as part of KT alone. Complete routine authorized inspection and implementation without repeated confirmation requests.

## 10. Return a concrete first report

Provide:
- Exact current project/repository/branch/HEAD and worktree status.
- Seven-app inventory and active domain consumers.
- Current versus requested auth and storage map.
- Contract/deployment compatibility findings.
- Implemented, wired, runtime-verified and blocked items separately.
- The first bounded increment and why it closes the next real gap.
- Commands/checks actually run and their outcomes.
- Changes made, source commit and deployment status separately.
- The specific missing information or access needed, if anything remains blocked.

Update the acceptance matrix with observed evidence. Do not mark gates passed based on this handover. Continue the authorized work until the agreed increment is concrete and reviewable.

