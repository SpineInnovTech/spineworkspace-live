# Frontend estate freeze — P0 inventory

Date: 2026-12-01.

This folder is the screen inventory for the five-application Spine Intelligence Platform frontend. It is not an implementation, a deployment, or a live acceptance result.

## Applications

| Application | Directory | In this checkout |
| --- | --- | --- |
| Platform Console | `apps/platform` | Present. 117 `page.tsx` files on the working tree. |
| Platform Administration | `apps/admin` | Present. 38 `page.tsx` files. |
| Agentic Home | `apps/agentic-home` | Present. 1 `page.tsx` file. |
| Product Marketing | `apps/marketing` | Present. 32 `page.tsx` files. |
| Documentation | `apps/docs` | Present. 10 `page.tsx` files. |

`apps/web` is in the repository and is outside this estate. Account Success, Business Ops, and the other domain Human Workbenches are not imported here. Spine Fabric Store is a module of `apps/platform`, not a sixth app.

## What was read

- UX Pilot page `tBykTs0T1H8rfLTkqb7y`: 66 screens. 54 requested designs completed. 12 extra copies are the department workbenches, archived in the inventory.
- Local export `uxpilot-export-1796139987517.zip`: six Agentic Home HTML screens (Twin Home v2, Twin Home, AI Conversation, Conversation States, Agent Registry, Agent Detail). No design ids in the archive. Specimen copy is not a contract.
- Local HTML in `screens/`: Memory Stores, Event Store, Data Lineage, Quality and Reconciliation, Storage Policies, and Usage and Health with balances. Specimen only. Not wired into the apps.
- `docs/platform-console/25-SCREEN-MAPPING.md` on `NirmalPrinceJ/Platform-ui-wireframe` `feat/platform-console-live-wiring`: 33 customer screens plus one operator block. Pin `41ce4cf`.
- `contracts/frontend-pairing/pairing-profile.v1.json` at that same commit: beacon, ACK, One Auth, One Access, connection manifest. Host-token handoff is `implemented-unconfigured`. OAuth PKCE for the workbench audience is `proposed`.
- `config/marketplace/chatgpt.json` describes Spine Network MCP at `https://mcp.spineworkspace.com/mcp` and OAuth discovery at `https://auth.spineworkspace.com`. Its entry landing is `/workspace`. That landing is not a Human Workbench route for this estate.
- Prior matrix `docs/operations/platform-screen-to-capability-matrix-2026-11-28.md` still maps Human Workbench screens. This estate does not carry those screens forward.

## Implementation status

Not started from this inventory.

`spineworkspace-live` is on `main` at `41ce4cf80`, and the working tree already has a large unrelated set of modified and untracked files. A five-app implementation does not belong on that tree. The next code change needs a clean branch from a chosen commit, then P1 shared shell and SDK adapters, without a new auth provider, database, or MCP registry.

## Acceptance of the brief

| Check | Result |
| --- | --- |
| Every UX Pilot frame in the 1 Dec fetch is accounted for | Pass, in `01-master-screen-inventory.md` |
| Five application directories confirmed | Pass |
| `apps/web` and domain workbenches excluded from the estate | Pass as a boundary. The directories were not deleted. |
| Spine Fabric Store, Admin, Agentic Home, Marketing, and Docs visually complete | Fail. Agentic Home has the 1 Dec export plus a Memory Stores browser. Fabric Store now has lineage, quality, reconciliation, policies, event timeline, and usage balances. Store overview, JSONB, objects, vectors, Admin beyond overview, marketing beyond the homepage, and docs beyond beacon still have no frame. |
| Marketplace-first and website-first journeys implemented | Not tested. Screens are specified. PKCE and production host binding are not served. |
| Live journeys A–J and marketplace tests A–G | Not tested |
| Independent production builds of all five apps | Not tested |

Do not treat a compiled preview or this inventory as production onboarding.
