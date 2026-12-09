# Product and roadmap

[Back to index](../README.md)

This article summarizes the planning documents the user attached (in `attached_assets/`) and separates what exists in this workspace from what is **planned**. The planning documents are direction, not proof of implementation.

Sources:

- `attached_assets/Pasted--SpineWorkspace-Full-Replit-Implementation-Plan-Objecti_1794744455681.txt` — the assembly-first implementation plan (10 phases, 10 completion gates)
- `attached_assets/Pasted--REPLIT-AGENT-MASTER-PROMPT-SPINEWORKSPACE-COMPLETE-PRO_1794809501909.txt` — the master prompt for bringing the full product into Replit
- `attached_assets/ChatGPT_Platform-Architecture-Combine_20261208-1210_1796823409576.md` — platform architecture consolidation discussion
- `attached_assets/ChatGPT_Enhance-Spine-Marketplace_20261203-0121_1796823409580.md` — marketplace, infrastructure, and adaptive-spine discussion
- Shorter notes: `attached_assets/Pasted-I-agree-with-the-direction-Replit-or-Lovable-is-a-bette_1794747530981.txt` (Developer Studio) and `attached_assets/Pasted-Yes-We-should-establish-a-Figma-to-Deployment-Pipeline-_1794812409956.txt` (Figma-to-deployment pipeline)

## Vision

SpineWorkspace is a shared workspace where humans and AI work from the same governed business context. The Spine Intelligence Platform is a headless backend (Gateway, One Auth, One Access, Spine Fabric, Projection Engine, Twin, MCP, Integration Manager, Govern/Hermes). Any number of frontends — built in Replit, Figma Make, Lovable, or elsewhere — consume the same platform contracts.

Guiding rules from the plans:

- Assembly-first, not rebuild-first. Reuse existing apps, packages, and services.
- One Platform Console (`apps/platform`) and one Workbench app (`apps/web`); no separate deployable app per domain in V1.
- Replit is for development, previews, and testing. It is not a second backend, identity system, or source of business truth.
- No direct production database access and no direct AI writes to canonical truth. Governed lifecycle: Proposal → Freeze/Hash → Approval → Provider Write → Readback → Reconciliation → Canonical Promotion → Audit.
- A screen is not "done" because it renders; completion needs evidence.

## Built in this workspace

| Area | Status |
| --- | --- |
| Imported canonical monorepo (`.migration-backup`) | Present; Workbench and Platform run as Next.js dev previews |
| Workbench routes, fixed sidebar, L1 domain views, projection registry, agent registry | Present in the imported code (see [Domain views](../architecture/domain-views-and-agents.md)) |
| Platform Console routes and operator Control Board | Present in the imported code |
| API Server with Replit Auth, Gateway projections, push tokens, approval webhook | Built |
| Mobile approver app (workspace, connections, work, access, approval detail) | Built |
| Promo videos in three formats, pitch deck, canvas mockups | Built |
| Live Gateway pairing in Replit | Not verified: the API Server degrades to `unavailable` or `unbound` without a configured Gateway and workspace grant |

## Planned

From the implementation plan (phases 1–10):

1. **Planned** — Repository baseline and ADR reconciliation.
2. **Planned** — Reproducible Replit builds for both apps without production database access (development previews work; the gate is not formally verified).
3. **Planned** — Shared **My Connections** component used by both Platform and Workbench against the same Integration Manager state. This is the first functional proof.
4. **Planned** — Platform Console completion: every center panel wired to real Gateway contracts.
5. **Planned** — Common Workbench completion (Home, My Work, communications, Personal, Knowledge, Canvas, approvals, settings).
6. **Planned** — First-class Twin Workbench (Twin Home, goals, proposals, continuity, execution evidence).
7. **Planned** — Domain modules: Account Success first, Sales second, then the rest; seven consolidated launch experiences (Executive & Strategy, Sales & Revenue, Customer Success & Support, Product & Engineering, Finance & Billing, Operations & People, Marketing & Growth) over the 13-domain internal taxonomy.
8. **Planned** — Developer Studio: visual-first, domain-aware builder with an advanced engineering mode. Status in the proposal: proposed, pending ADR reconciliation.
9. **Planned** — End-to-end verification: sign-in → organization → connector → discovery → normalization → projection → Twin → approval → Hermes → execution → readback → audit, plus cross-tenant rejection and recovery.
10. **Planned** — Controlled staging and production release through reviewed GitHub PRs; production needs explicit approval.

From the master prompt and architecture discussions:

- **Planned** — Beacon discovery and pairing: Frontend Beacon → Platform Discovery ACK → One Auth → One Access → authorized pairing manifest. Discovery is not authorization.
- **Planned** — Safe GitHub ↔ Replit synchronization through feature branches and PRs, with no force-pushes.
- **Planned** — A Spine Deployment Bridge for Figma → GitHub → Replit, then Lovable and v0, with preview deployments automatic and production approval-controlled.
- **Planned** — Marketplace lifecycle: discovery → installation → configuration → authorization → activation → execution → verification, gated by evidence levels.
- **Planned** — Adaptive Spine: a base schema that grows through connector-based and role-based mappings.
- **Planned (Replit side)** — Switch the API Server and mobile sign-in from Replit Auth to Replit-managed Clerk.

## Points where the sources disagree

- Older discussions mention 13 independently hosted domain Workbenches on subdomains; the later implementation plan says one Workbench app with dynamically composed domains.
- One discussion names Bitbucket as the canonical source; the user has since named GitHub `spineworkspace-live` as canonical.
- One discussion names Clerk as One Auth; the imported code uses Neon Auth (ADR-2026-11-03-01).

When these conflict, follow the latest user instruction and the current ADRs in `.migration-backup/docs/canonical/adr`.
