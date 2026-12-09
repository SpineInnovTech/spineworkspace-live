# Spine project context

## Read first

Read Spine_Replit_Full_KT_2026-12-09.md and Replit_First_Session_Runbook.md from the imported KT folder before architectural work. Locate the folder in the actual repository; keep this root file concise. Merge these notes with existing repository instructions rather than replacing useful guidance.

## Product

Spine InnovTech is the company. The two product brands are Spine Platform and Spine Workspace. Spine Platform is independently consumable through APIs, MCP and customer applications. Spine Workspace is the optional first-party unified business control center. Workbench is an experience descriptor.

Workspace provides Human Workbench, AI Workbench and Platform as first-class experiences; Fabric provides shared context management. Fabric, Twin and Spine Network MCP are capabilities, not separate primary product brands.

## Shared ownership

The December 3 target includes apps/marketing, apps/one-auth, apps/platform, apps/spine-fabric, apps/agentic-home, apps/admin and apps/docs. Verify actual folders, especially older ai-home naming. Domain Human Workbenches consume shared Platform services/packages. Preserve apps/web's existing boundary and keep the company site in its separate repo.

One shared Platform owns identity integration, authorization, connectors, activation, tenant MCP Pools, Fabric, capability resolution, Twin, governance and continuity.

## Critical reconciliation

Latest supplied user direction says One Auth = Clerk; a December 2 report says Neon Auth supersedes Clerk. Preserve Clerk as the requested target, but inspect accepted ADRs, source and deployment before changing identity. Record intended, implemented and deployed states separately.

Older CouchDB/Redis designs conflict with a reported D1/KV storage ADR. Read the actual ADR and bindings before allocating stores.

CircleCI is the recorded user build preference; Workers Builds appears in an older proposal. Verify actual release policy. GitHub/Bitbucket source and mirror direction must also be inspected.

## Authority

Resolve identity, membership, tenant/workspace/domain/business-account scope, entitlements and grants server-side. Browser context is a request, not authority.

Each organization owns an isolated logical MCP Pool, bindings, credential references, policy, quotas and audit over reusable shared infrastructure. User consent remains user-scoped where required.

There is exactly one dynamically role-aware Twin. Twin prepares/proposes; it does not self-authorize or write truth directly.

Governed external effects use frozen plan, exact-plan authorization, authority/integrity verification, provider execution, receipt, readback, reconciliation and verified context update. The first proof uses explicit human approval. Existing accepted scoped, revocable automation policies apply only within their recorded approval constraints; this KT creates no exemption. Provider consent is not arbitrary write approval. Reconcile unknown outcomes before retry. Keep ingestion, memory candidates and external effects distinct.

## Domains and packages

D01–D13 includes D13 Platform & Administration. The target contains 296 domain-specific screens, plus shared surfaces. D04 Account Success/TAM and D08 Business Operations are initial priorities.

Reuse DOMAIN_APPS/workbench-config and current aliases. Preserve the reported @spineworkspace source / @integratewise publication mapping until verified. Proprietary UI packages remain private. Six experience packages were reported as empty boundaries; inspect actual implementations and consumers.

## Delivery

Inspect project, remote, branch, HEAD, dirty work, instructions, ADRs, package graph and deployed contracts first. Organize boundaries and make apps usable, then prove one full external-customer journey before broad expansion.

The proof includes fresh identity, tenant membership, tenant MCP Pool, customer-authorized connection, real read, provenance, projection/signal, Twin proposal, approval, provider effect, readback, reconciliation and continuity. Also prove API/MCP/customer-interface use without mandatory Workspace adoption and negative tenant/role/account cases.

Reuse current framework, package manager, lockfile and components. Preserve accepted UI designs. Show truthful empty/stale/unavailable/sample-data states. No broad rewrite, duplicated Platform stack, fake readiness or direct privileged database access.

Do routine authorized work autonomously. KT alone is not a production publish, auth migration, secret rotation or external-message instruction. Resolve real decisions using evidence and explain any remaining blocker precisely.

Track implemented, contracted, wired, reachable, authorized-operation and end-to-end evidence separately. Report source changes, checks, deployment and publication separately. Historical hashes and success reports are investigation pointers, not current proof.

