# Spine → Replit KT package
## 9 December 2026 · Spine Platform and Spine Workspace

This is the complete documentation handover for the existing project. It contains architecture, decisions, source conflicts, reported implementation status, screen targets, an execution runbook and acceptance criteria. It is not application source code or a deployment.

## Start

1. Open the intended existing Replit project.
2. Attach this package or extract it into a documentation folder such as docs/knowledge-transfer/2026-12-09.
3. Paste REPLIT_START_HERE.md into its Agent conversation.
4. Ask Agent to read the full KT and inspect the actual repository.
5. Merge the included replit.md into the current root context file after reviewing existing instructions.
6. Use the acceptance matrix as an evidence tracker during authorized continuation.

Two matching Platform Replit projects were found: spineworkspace-live and spineworkspace-live (1). Select the intended destination explicitly. The package does not assert that either project's code or deployment has been verified.

## Contents

| File | Purpose |
| --- | --- |
| Spine_Replit_Full_KT_2026-12-09.md | Complete product/architecture/implementation handover with source references. |
| REPLIT_START_HERE.md | Ready-to-paste transfer and continuation prompt. |
| replit.md | Concise proposed root context; merge with existing project guidance. |
| Replit_First_Session_Runbook.md | **MISSING from this pack** — referenced by START_HERE / SHA256SUMS but not shipped; do not invent the body. |
| Acceptance_Matrix.csv | 30 verification gates; every result begins unverified. |
| Domain_Screen_Inventory.csv | All 296 named target screens across D01–D13. |
| Shared_Surface_Inventory.csv | Source table rows describing shared apps and common Workbench coverage. |
| Screen_Target_Reference_2026-12-03.md | Complete preserved target inventory, with a source/version preface. |
| KT_Source_Register.json | Portable provenance, source IDs, decision boundaries and extraction counts. |
| SHA256SUMS.txt | Integrity checksums for the included files. |

## Critical decisions

- Company: Spine InnovTech. Product brands: Spine Platform and Spine Workspace.
- Platform can be consumed without adopting Workspace.
- Shared authority and services; organization-scoped MCP Pools; one role-aware Twin.
- Consequential external work is governed and verified with readback/reconciliation.
- Seven shared target applications, 13 domains including D13 Platform & Administration, and independent domain Workbench consumers.
- Customer acceptance uses fresh external tenants/users and their own authorized connections.
- Latest supplied human-auth target says Clerk, but a December 2 report says Neon supersedes it. Resolve with current accepted ADRs/source/deployment.
- Older CouchDB/Redis diagrams conflict with a reported D1/KV storage ADR.
- Historical commits, test counts and deployment problems are search anchors, not current facts.

All required knowledge is included in the package; source links are supplied for traceability. Credentials, tokens, private customer data and unrelated founder information are excluded.

