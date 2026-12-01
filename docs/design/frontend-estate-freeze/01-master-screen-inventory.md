# 01 — Master screen inventory

Date: 2026-12-01. This inventory was built before any frame was moved or redrawn.

Sources read, not regenerated:

- UX Pilot page `tBykTs0T1H8rfLTkqb7y` (Untitled File). 66 screens, 54 groups. Read on 2026-12-01 with `read { kind: "page" }` and six `read { kind: "designs" }` calls. All 54 requested ids returned `completed`. HTML was not pulled.
- `NirmalPrinceJ/Platform-ui-wireframe` branch `feat/platform-console-live-wiring`, `docs/platform-console/25-SCREEN-MAPPING.md`. Despite the filename, the matrix has 33 customer screens plus one operator block. Contract pin `spineworkspace-live@41ce4cf`. That pin is not re-verified in this pass.
- `docs/operations/screen-reference-sources.md` (2026-11-26) and `docs/platform-screen-inventory.md` in `Platform-ui-wireframe` (2026-11-15).
- `packages/design-system/src/foundation/tokens.css` for the visual system already in the repo.
- Local UX Pilot HTML export `uxpilot-export-1796139987517.zip` (1 Dec 2026, 15:46). Six Agentic Home screens. No design ids inside the archive. HTML stays in the zip. It is not copied into this repo.
- Live app directories: `apps/platform` (117 pages), `apps/admin` (38), `apps/agentic-home` (1), `apps/marketing` (32), `apps/docs` (10), `apps/web` (present, excluded from this estate).

A page count is not design coverage. A live route is not evidence that a UX Pilot frame exists.

## Designed frames kept

| Screen ID | Name | App | Module | Primary UX Pilot id | Retained copies | Map row | Route recorded in the 33-screen map | Disposition |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PLT-IDN-001 | Sign In and Sign Up | platform | Identity | 0Vi0PC8DeY9FNImnpZQV | Q54HZsMifXiKYwSXbUPj, ZaAjOf1KAx0DRhbVqzT7, MRCB1al0kTXToMXwQkIz | 1 | / (screen=signin) | Designed. Three later copies share the same HTML size. Keep the first as the master; keep copies as interaction variants only if their previews differ. |
| PLT-IDN-002 | Workspace Onboarding | platform | Identity | j08gsmVAGMk2T8pS8N9q | UbBlVg6hNxsVCh83CFpq, bzFKCcRoU3Y6WQLdbJzq, BX5Log1EwazUjT2aK6Zs | 2 | / (screen=onboarding) | Designed. Three copies share one HTML size. |
| PLT-HOM-001 | Platform Overview | platform | Home | dUQyGrWHV56lq8TzMebV | nFOr6SBMwqKuUJoNeNXV, XiMYO24NkA3VbBoAjDAS, JckxcV7XI4QGiwTvsEwz | 3 | / (screen=overview) | Designed. Flagship frame 0bff10f3 is the alternate 1024-tall layout, not a replacement. |
| PLT-HOM-002 | Platform Console Overview (flagship frame) | platform | Home | 0bff10f3-45bb-4e50-a9fd-aaee99f64df9 |  | 3 | / (screen=overview) | Variant of PLT-HOM-001. 1440×1024. Retain as the shell reference. |
| PLT-HOM-003 | Activity & Readiness | platform | Home | CjDpVcYZmrUatD0sCXg8 | tXp2Y65hOniPTLqLFBVr, b8JS6IgvOvrdyicn3Tfs | 4 | / (screen=activity) | Designed. Copies share one HTML size. |
| PLT-ORG-001 | Organization and Workspaces | platform | Organization | mkkt2t89Se5GnVx7eGMQ |  | 28 | / (screen=organization) | Designed. |
| PLT-MKT-001 | Connector Marketplace | platform | Ecosystem | ijSuex2d8ZZXVl8ZXkAc | f98OEyTAFMKrIAwVpHdl, 4M3npzMVkCv9Z3F7N2aK, cz5RLDPNZJAt5KiAzIjZ | 5 | / (screen=connector) | Designed. Copies share one HTML size. |
| PLT-MCP-001 | MCP Marketplace | platform | Ecosystem | KIHXsSEdGcZeVlaZcGrt | 37Gm24y6Ka0eGHLVtqdd, 10TMIztk3Ij1ImUJlwcJ, p07mrLunOcLpBU98zX5b | 6 | / (screen=marketplace) | Designed. Copies share one HTML size. |
| PLT-PLG-001 | Plugins, Skills & Accelerators | platform | Ecosystem | dKgc9BXaHAdfRbYhxv9i | im69GolKw6r0X7z86bTP, b1DWwC0m5sAFiITjkITg, YPeMW1RWqqLh0rvjU3ck | 7 | / (screen=plugins) | Designed. Mapping name is Plugins, Skills & Packs. Copies are the wider 1515px frame. |
| PLT-HST-001 | Connected AI Hosts | platform | Ecosystem | sdZOfFzKHpHu04y738vH | dYX22XuQmojYjSVEMXxP, g5aSdjs32d1wIFlg1Q6Y, nB6BWqqefmST7x4E8I7n | 8 | / (screen=hosts) | Customer-scoped host inventory stays in platform. Operator host estate moves to admin. |
| PLT-INT-001 | Integration Manager | platform | Integration | ku4NqSinc4rIKpsd7afH |  | 9 | / (screen=integration) | Designed. Single frame. |
| PLT-INT-002 | Activation Manager | platform | Integration | 6uTBifU6qfY1qd1zHkys |  | 10 | / (screen=activation) | Designed. Single frame. |
| PLT-INT-003 | Configuration Manager | platform | Integration | WXP9siljWy7SA9CDjEK8 |  | 11 | / (screen=configuration) | Designed. Single frame. |
| PLT-INT-004 | Integration Routes & Mapping | platform | Integration | 4duNjF7HzOlXqCDdpXKs |  | 12 | / (screen=routes) | Designed. Single frame. |
| PLT-CAP-001 | Capability Fabric & MCP Pool | platform | Capability Fabric | 8Usm5lGKWGAZJwxx5cfc |  | 13 | / (screen=fabric) | Designed. Single frame. Tenant pool, not the operator fleet. |
| AI-TWN-001 | Twin Home | agentic-home | Twin | cc465444-c461-4c07-bebf-ae6d78431484 |  | — | / (agentic-home) | Designed flagship on the UX Pilot page. The 1 Dec HTML export adds two later variants, `AI-TWN-002` and `AI-TWN-003`. Keep all three. Platform keeps a switcher entry only. |
| ADM-EST-001 | Platform Admin Overview | admin | Control Tower | bd9f394c-1d98-4a5e-9b2c-52a083200c75 |  | Admin | /overview | Designed flagship frame. Operator-only. Does not cover the admin navigation list. |
| MKT-HOME-001 | Product Homepage | marketing | Home | 7f60b889-6552-4c3f-8033-dc1accb6328f |  | — | / | Designed. Public layout. Do not put the authenticated shell on this page. |
| DOC-BEC-001 | Frontend Beacon Pairing | docs | Integration | d063b632-69f1-47c8-8707-64ef42608e6f |  | — | /frontend-beacon-pairing | Designed article. Other docs destinations are not designed. |

## Specified in the 33-screen map, no frame in this UX Pilot set

These stay in the estate. They are not missing functionality in the November map. They are missing a hi-fi frame in the 1 Dec UX Pilot page. Contract bindings stay in that map until rediscovery. This inventory does not copy those operation lists forward as a new contract.

| Screen ID | Name | App | Module | Map row | Recorded route state | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| PLT-MEM-001 | Living Knowledge Base | platform | Knowledge | 14 | / (screen=memory) | Specified in the 33-screen map. No UX Pilot frame in this set. Reuse as Living Context & Memory. |
| PLT-MEM-002 | Memory & Triage | platform | Knowledge | 15 | / (screen=triage) | Specified. Continuity is nested here, not a separate frame. |
| PLT-SFS-001 | Book of Records | platform | Spine Fabric Store | 16 | / (screen=records) | Specified. This is the store's canonical-record screen. Do not draw a second Book of Records. |
| PLT-SFS-002 | Spine Fabric and Context Bundles | platform | Spine Fabric Store | 17 | / (screen=spineFabric) | Specified. Context Bundles is nested. Do not split into a duplicate page until a variant is drawn. |
| PLT-SFS-003 | Files & Media | platform | Spine Fabric Store | 18 | / (screen=files) | Specified. Sandbox-only in the 30 Nov map. Covers Files & Documents. Media Library is not a separate frame. |
| PLT-PIP-001 | Pipelines & Event Backbone | platform | Pipelines | 19 | / (screen=pipelines) | Specified. No UX Pilot frame. |
| PLT-GOV-001 | Approvals & Plans | platform | Governance | 20 | / (screen=approvals) | Specified. Governance Policies nested. |
| PLT-GOV-002 | Hermes Executions | platform | Governance | 21 | / (screen=executions) | Specified. |
| PLT-GOV-003 | Fortress Audit & Traces | platform | Governance | 22 | / (screen=audit) | Customer-scoped audit stays here. Operator audit is an admin screen and is not designed. |
| PLT-OBS-001 | Observability & Health | platform | Observability | 23 | / (screen=observability) | Specified. Customer visibility. Fleet incidents belong to admin. |
| PLT-DEV-001 | API Playground | platform | Developer Platform | 24 | / (screen=playground) | Specified. |
| PLT-DEV-002 | API Keys | platform | Developer Platform | 25 | / (screen=keys) | Specified. Service principals are not a separate frame. |
| PLT-DEV-003 | Webhooks | platform | Developer Platform | 26 | / (screen=webhooks) | Specified. |
| PLT-DEV-004 | Logs & Usage | platform | Developer Platform | 27 | / (screen=logs) | Specified. Usage is not invoicing. |
| PLT-ORG-002 | Members & One Access | platform | Organization | 29 | / (screen=access) | Specified. |
| PLT-ORG-003 | One Auth & Security | platform | Organization | 30 | / (screen=security) | Specified. |
| PLT-ORG-004 | Billing & Metering | platform | Organization | 31 | / (screen=billing) | Specified. Map marks the billing route as absent from platform-contract.v2. Do not draw invoices. |
| PLT-SET-001 | Settings | platform | Settings | 32 | / (screen=settings) | Specified. |
| PLT-SET-002 | Help Center | platform | Settings | 33 | / (screen=help) | Specified. Links into docs. Support-case route was absent from the v2 pin. |

## Spine Fabric Store frames that do not exist yet

Book of Records, Spine Fabric / Context Bundles, and Files & Media already have map rows (`PLT-SFS-001` to `PLT-SFS-003`). The screens below have no frame and no published operation list in this pass. Each dependency is **contract discovery required**.

| Screen ID | Name | Template to reuse |
| --- | --- | --- |
| PLT-SFS-010 | Store Overview | Overview dashboard |
| PLT-SFS-011 | JSONB Store | Registry list |
| PLT-SFS-012 | Collection Explorer | Data table |
| PLT-SFS-013 | JSONB Record Inspector | JSON explorer |
| PLT-SFS-014 | Entity Store | Registry list |
| PLT-SFS-015 | Relationship Explorer | Graph explorer |
| PLT-SFS-016 | Adaptive Schema Registry | Registry list |
| PLT-SFS-017 | Schema Evolution Review | Approval review |
| PLT-SFS-018 | Object Storage | Overview dashboard |
| PLT-SFS-019 | Bucket Explorer | Object browser |
| PLT-SFS-020 | Object Inspector | Entity detail |
| PLT-SFS-021 | Media Library | File manager |
| PLT-SFS-022 | Vector Index Registry | Registry list |
| PLT-SFS-023 | Semantic Search | Registry list |

`PLT-SFS-024` through `PLT-SFS-028` now have local HTML frames. See the next section.

## Fabric Store and memory frames drawn on 1 Dec 2026

Local HTML in `docs/design/frontend-estate-freeze/screens/`. Each file is a design specimen. Counts, names, and balances are not a meter reading, an invoice, or a contract. No operation ids are assigned. `apps/platform` and `apps/agentic-home` were not changed.

| Screen ID | File | Frame |
| --- | --- | --- |
| AI-MEM-010 | `AI-MEM-010-memory-stores.html` | Memory Stores browser. One screen covers Organization (`AI-MEM-001`), Personal (`AI-MEM-002`), and Agentic (`AI-MEM-003`). Agentic Home shell. |
| PLT-PIP-002 | `PLT-PIP-002-event-store.html` | Event Store timeline and inspector. `PLT-PIP-001` Pipelines still has no frame. |
| PLT-SFS-024 | `PLT-SFS-024-data-lineage.html` | Data Lineage. Graph and table on one screen. |
| PLT-SFS-025 | `PLT-SFS-025-quality-reconciliation.html` | Data Quality queue. Shares the file with reconciliation. |
| PLT-SFS-026 | `PLT-SFS-025-quality-reconciliation.html` | Reconciliation queue. A variance waits for approval and does not post a ledger entry. |
| PLT-SFS-027 | `PLT-SFS-027-storage-policies.html` | Storage Policies. A change is a proposal. |
| PLT-SFS-028 | `PLT-SFS-028-usage-health.html` | Usage and Health. Balances for JSONB records, objects, vectors, and events, then store health. |

Used, reserved, and available on `PLT-SFS-028` add up to the specimen allotment: JSONB 40 GB, objects 250 GB, vectors 20 GB, events 80 GB.

## Admin navigation without its own frame

| Screen ID | Name | Template | Notes |
| --- | --- | --- | --- |
| ADM-TWR-001 | Control Tower | Overview dashboard | ADM-EST-001 is the only drawn admin frame. Control Tower uses that frame until a distinct tower is drawn. |
| ADM-TEN-001 | Tenant Administration | Registry list | Missing. |
| ADM-ORG-001 | Organization and Workspace Operations | Registry list | Missing. Distinct from customer PLT-ORG-001. |
| ADM-EST-002 | Infrastructure and Runtime Estate | Overview dashboard | Missing. ADM-EST-001 does not show the estate. |
| ADM-FLT-001 | Cloudflare Worker Fleet | Data table | Missing. |
| ADM-DEP-001 | Deployment Management | Data table | Missing. |
| ADM-REG-001 | Global Control Registries | Registry list | Missing. Operator registries, not the customer catalog. |
| ADM-CON-001 | Connector Operations | Data table | Missing. |
| ADM-MCP-001 | MCP Operations | Data table | Missing. |
| ADM-SPI-001 | Adaptive Spine Operations | Registry list | Missing. Cross-tenant. Not PLT-SFS-016. |
| ADM-AGT-001 | Intelligence and Agent Operations | Data table | Missing. |
| ADM-PIP-001 | Pipeline Operations | Execution timeline | Missing. Distinct from customer PLT-PIP-001. |
| ADM-SEC-001 | Security | Settings | Missing. |
| ADM-GOV-001 | Governance | Approval review | Missing. Operator policy, not customer PLT-GOV-001. |
| ADM-AUD-001 | Audit | Audit explorer | Missing. |
| ADM-OBS-001 | Observability | Overview dashboard | Missing. |
| ADM-INC-001 | Incident Management | Entity detail | Missing. |
| ADM-RDY-001 | Engineering Execution Readiness | Overview dashboard | Missing. |
| ADM-BIL-001 | Billing and Entitlements | Data table | Missing. Operator entitlements, not customer PLT-ORG-004. |
| ADM-SUP-001 | Support Operations | Registry list | Missing. |

## Agentic Home frames in the 1 Dec HTML export

Source: `/Users/nirmal/Downloads/uxpilot-export-1796139987517.zip`. Six HTML files, Tailwind utility markup, `layer-name` frames, no `<h1>` or `<button>` elements. The export typeface is Inter. Product implementation maps type to the repo tokens (Atkinson Hyperlegible, Fraunces, IBM Plex Mono) in `packages/design-system`. Names, dates, policy P-12, TRACE_ID `DX-7F21-9981`, agent versions, and the Hermes runtime label are specimen copy. They are not operation ids, API fields, or live records.

`AI-TWN-001` stays the earlier UX Pilot flagship (`cc465444-c461-4c07-bebf-ae6d78431484`). The two Twin Home HTML files are later variants. Connected hosts, plugins, and MCP already have customer platform frames (`PLT-HST-001`, `PLT-PLG-001`, `PLT-MCP-001`). Agentic Home may deep-link to those frames. It does not get a second copy of the marketplace.

| Screen ID | Export file | Layer name | What the frame shows |
| --- | --- | --- | --- |
| AI-TWN-002 | `1-Agentic Home — Twin Home v2.html` (122046 bytes, aside about 1840px) | Agentic Home — Twin Home v2 | OODA home for one role-scoped Twin. Observe, Orient, Decide, Act. Context freshness. Current objectives. Priority signals. Suggested actions. Search and New Conversation. |
| AI-TWN-003 | `6-Agentic Home — Twin Home.html` (115187 bytes, aside about 1655px) | Agentic Home — Twin Home | Same home content as v2, with Act preceding Observe in the loop and a Global Proposals block. Keep as a layout variant. |
| AI-CNV-001 | `2-Agentic Home — AI Conversation.html` (95128 bytes) | Agentic Home — AI Conversation Workspace | Collections, today and yesterday threads, one open scoped thread, model and live-streaming status, a cited reply. |
| AI-CNV-003 | `3-Agentic Home — Conversation St.html` (41704 bytes) | Agentic Home — Conversation States | Specimen board, seven states: streaming, user interruption, retry or tool failure, provider error, context limitation, access limitation, execution mode (suggest, propose, execute under policy). |
| AI-AGT-001 | `4-Agentic Home — Agent Registry.html` (139993 bytes) | Agentic Home — Agent Registry | One governed registry. Search, register, filters. Seven specimen rows: Discovery, Schema, Triage, Reconciliation, Adaptive Autotuner, Coworker, and the shared Hermes execution runtime. |
| AI-AGT-002 | `5-Agentic Home — Agent Detail.html` (110842 bytes) | Agentic Home — Agent Detail | Reconciliation Agent detail. Pause, open runs, request version change. Tabs: overview, capabilities, context access, execution permissions, health, version history. Boundaries are specimen copy. |

Shared sidebar groups on the app frames: Home (Twin Home, Today, Objectives, Active Work, Pending Decisions), Conversations (New, Recent, Saved, Collections), Intelligence (Twin, Agents, Agent Registry, Models, Model Providers, Connected AI Hosts), Capabilities (Tools, MCP Capabilities, Skills, Plugins, Workflows, Accelerators), Context (Business Context, Entity360, Knowledge, Personal Memory, Organization Memory, Agentic Memory, Continuity), Execution (Proposals, Execution Plans, Approvals, Active Executions, Execution History, Readback, Results), Settings (Model Preferences, AI Host Connections, Context Preferences, Memory Preferences, Notifications, Usage, Permissions). A sidebar label is not a screen.

## Agentic Home navigation that still has no frame in this export

| Screen ID | Name | Template | Notes |
| --- | --- | --- | --- |
| AI-CNV-002 | Chat History | Registry list | Recent and Saved are sidebar links. No list frame. |
| AI-OBJ-001 | Objectives | Registry list | Objectives appear as cards on Twin Home. No list frame. |
| AI-MDL-001 | Models | Registry list | Sidebar only. |
| AI-MDL-002 | Model Providers | Registry list | Sidebar only. |
| AI-HST-001 | Connected AI Hosts | Registry list | Sidebar only. Customer host inventory remains `PLT-HST-001`. |
| AI-TOL-001 | Tools | Registry list | Sidebar only. |
| AI-MCP-001 | MCP Capabilities | Registry list | Sidebar only. Customer catalog remains `PLT-MCP-001`. |
| AI-PLG-001 | Plugins | Registry list | Sidebar only. Customer catalog remains `PLT-PLG-001`. |
| AI-SKL-001 | Skills | Registry list | Sidebar only. |
| AI-WFL-001 | Workflows | Workflow builder | Sidebar only. |
| AI-CTX-001 | Business Context | Entity detail | Sidebar only. |
| AI-KNW-001 | Knowledge | Registry list | Sidebar only. |
| AI-MEM-001 | Organization Memory | Registry list | Drawn inside `AI-MEM-010`. |
| AI-MEM-002 | Personal Memory | Registry list | Drawn inside `AI-MEM-010`. Private to the person. |
| AI-MEM-003 | Agentic Memory | Registry list | Drawn inside `AI-MEM-010`. Working state, not canonical. |
| AI-CON-001 | Continuity | Execution timeline | Sidebar only. |
| AI-PRP-001 | Proposals | Approval review | Sidebar only. A Global Proposals block sits on `AI-TWN-003`. |
| AI-APR-001 | Approvals | Approval review | Sidebar only. |
| AI-PLN-001 | Execution Plans | Approval review | Sidebar only. |
| AI-EXE-001 | Active Executions | Execution timeline | Sidebar only. |
| AI-EXE-002 | Execution History | Execution timeline | Sidebar only. |
| AI-RDB-001 | Readback and Results | Entity detail | Sidebar only. Readback and Results are two links. |
| AI-SET-001 | Settings | Settings | Six preference links. No settings frame. |

## Marketing pages without a frame in this set

Homepage is `MKT-HOME-001`. The corporate Spine InnovTech site stays outside this product estate. Remaining product pages:

- `MKT-002` — Product. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-003` — Platform. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-004` — Adaptive Spine. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-005` — Spine Fabric Store. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-006` — Platform Console. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-007` — Agentic Home. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-008` — Twin. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-009` — MCP and Connector Ecosystem. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-010` — Knowledge and Memory. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-011` — Governance. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-012` — Solutions. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-013` — Integrations. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-014` — Developers. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-015` — Pricing. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-016` — Security and Trust. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-017` — Resources. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-018` — Blog. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-019` — Contact. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.
- `MKT-020` — Get Started. Missing frame. Public layout. Screenshot source must be a frozen product frame, not a workbench.

## Documentation articles without a frame in this set

Beacon pairing is `DOC-BEC-001`. Remaining articles use the documentation template. API articles are generated from published contracts at implementation time. No operation ids are assigned here.

- `DOC-001` — Getting Started. Missing frame.
- `DOC-002` — Platform Concepts. Missing frame.
- `DOC-003` — Architecture. Missing frame.
- `DOC-004` — One Auth. Missing frame.
- `DOC-005` — One Access. Missing frame.
- `DOC-006` — Adaptive Spine. Missing frame.
- `DOC-007` — Spine Fabric Store. Missing frame.
- `DOC-008` — Integration Management. Missing frame.
- `DOC-009` — Connector Registry. Missing frame.
- `DOC-010` — MCP Registry. Missing frame.
- `DOC-011` — Tenant MCP Pool. Missing frame.
- `DOC-012` — Knowledge and Memory. Missing frame.
- `DOC-013` — Twin. Missing frame.
- `DOC-014` — Governance. Missing frame.
- `DOC-015` — Hermes. Missing frame.
- `DOC-016` — Connection Manifest. Missing frame.
- `DOC-017` — SDK Packages. Missing frame.
- `DOC-018` — REST API Reference. Missing frame.
- `DOC-019` — MCP Integration. Missing frame.
- `DOC-020` — Webhooks. Missing frame.
- `DOC-021` — External Frontend Integration. Missing frame.
- `DOC-022` — Security. Missing frame.
- `DOC-023` — Troubleshooting. Missing frame.
- `DOC-024` — Release Notes. Missing frame.

## Excluded Human Workbench frames

These 12 families are on the UX Pilot page twice. They are archived. They are not a sixth application. A marketplace card may name the workbench as a destination. The frame is not an app in this estate.

| Archive ID | Name | Requested design id | Second copy on the same page |
| --- | --- | --- | --- |
| WB-EXE | SpineWorkspace - Executive | 4e5adc3f-6450-4329-990f-96b09d3062ab | 7054f335-d219-46ac-8cf4-7c2997951dce |
| WB-ACS | SpineWorkspace - Account Success | c0a41673-7423-4aee-84b0-544e1371847f | 956345d5-96b4-4dcc-a73e-d6e3bd9b66cd |
| WB-ENG | SpineWorkspace - Engineering | 40b081e8-c5e5-4301-bc33-e48c2f351043 | 626a1927-ffa3-44f7-83b5-dc35cdd4e3a1 |
| WB-LEG | SpineWorkspace - Legal | 81aed599-2a08-42f5-91ab-4b84de7c2293 | de4cb8ed-4c67-448b-bfd0-4c89574d4a25 |
| WB-PRD | SpineWorkspace - Product | f1ab3375-bb18-466f-90ec-7cf5bddf7ffb | 586312c4-e041-43a6-b214-a577fd5669bc |
| WB-MKT | SpineWorkspace - Marketing | 2ab09cdf-9b0d-4fce-8508-6ef28f9ac377 | 603f9154-ee5c-4343-aff3-00ef93de14e1 |
| WB-PPL | SpineWorkspace - People | 52d42ce6-c08f-4d35-ba78-0fe3fd3e1597 | 197ab5f8-afd3-47ab-bd59-ac1d4d627b51 |
| WB-FIN | SpineWorkspace - Finance | 6626b6f3-bfba-4245-83f5-46c00bd808f6 | 127c5108-2872-4b52-be24-bb97cdeecb02 |
| WB-SAL | SpineWorkspace - Sales | 2fce6721-72c3-47d3-9be3-9173d99664c8 | 7b1a3909-190b-4988-a1c0-645583b570f4 |
| WB-REV | SpineWorkspace - RevOps | db1a105a-64d3-41c8-83a6-c1ad90886549 | 3c4cb7a4-98a0-4cfa-982a-452aebe3c9b0 |
| WB-OPS | SpineWorkspace - Operations | 0b224a23-d827-4106-b9f0-d3421386d8f2 | e29e306d-f735-4a10-bdaf-dd98204c3af2 |
| WB-SUP | SpineWorkspace - Support | 244d6521-2f58-43db-9bfc-03a050e9c515 | b9955f17-4cb9-4c36-8639-464072bb1bd2 |

Account Success and Business Operations workbenches from `SpinePlatform-main` (44 and 35 routes in the 15 Nov inventory) stay out of this estate for the same reason. `apps/web` remains in the repository. This freeze does not delete it and does not add its screens to the five applications.

## Marketplace-first entry screens

These screens were required on 2026-12-01. None of them is a separate UX Pilot frame in the 1 Dec fetch. They reuse `PLT-IDN-001` and `PLT-IDN-002` for One Auth and organization setup. They do not get a second sign-in screen.

Host identity handoff in `contracts/frontend-pairing/pairing-profile.v1.json` is `implemented-unconfigured`: no production issuer or binding. Workbench-audience OAuth PKCE is `proposed` and not served. A marketplace welcome may show Sign In and Create Account through One Auth. It may not claim that ChatGPT, Claude, Cursor, Gemini, or Devin sign-in is already a Spine session.

| Screen ID | Name | App | Reuses | Status |
| --- | --- | --- | --- | --- |
| MKT-ENT-001 | Connect Spine Network | marketing | Public layout | Missing frame. Listing links only where a verified marketplace manifest exists. |
| PLT-MKT-010 | Marketplace Welcome | platform | PLT-IDN-001 | Missing frame. Host name comes from verified metadata, not a browser query. |
| PLT-IDN-010 | Existing account resolution | platform | PLT-IDN-001 | Missing frame. Email match does not merge accounts. |
| PLT-IDN-011 | Host identity linking | platform | PLT-IDN-001 | Missing frame. Blocked until a production identity binding exists. |
| PLT-IDN-012 | Organization selection | platform | PLT-ORG-001 | Missing as its own frame. Multi-org selection is already a Gateway `403 TENANT_SELECTION_REQUIRED` behavior in the 30 Nov map. |
| PLT-IDN-013 | Create organization | platform | PLT-IDN-002 | Variant of onboarding. |
| PLT-IDN-014 | Join organization | platform | PLT-IDN-002 | Variant of onboarding. Invitation creation was absent from the v2 pin. |
| PLT-IDN-015 | Workspace selection | platform | PLT-ORG-001 | Variant. |
| PLT-HST-010 | Host permission review | platform | PLT-HST-001 | Missing detail state on the Connected AI Hosts frame. |
| PLT-ENT-001 | Marketplace entitlement confirmation | platform | PLT-PLG-001 | Missing. Do not treat install as permission. |
| PLT-IDN-016 | Adaptive Spine initialization | platform | PLT-IDN-002 | State, not a new app. Production schema init was dev/test only at `41ce4cf`. |
| PLT-IDN-017 | MCP Pool initialization | platform | PLT-CAP-001 | State. One pool per organization. A new host reuses it. |
| PLT-HST-011 | Host capability discovery | platform | PLT-HST-001 | Missing progress state. |
| PLT-DEV-010 | Connection manifest | platform | DOC-BEC-001 | Manifest fields stay inside `connection-manifest.schema.json`. |
| PLT-HST-012 | Connection successful / return to host | platform | PLT-HST-001 | Missing. Return URL must be an approved callback. |
| PLT-HST-013 | Connection failed / reauthorize / disconnect / revoke | platform | PLT-HST-001 | States on Connected AI Hosts. Disconnect does not delete Spine or the MCP Pool. |
| PLT-ENT-002 | Marketplace package activation | platform | PLT-PLG-001 | Missing. Entitlement, activation, and execution stay separate. |
| PLT-ENT-003 | Marketplace subscription status | platform | PLT-ORG-004 | Missing. Billing route was absent from the v2 pin. Unsupported until rediscovery. |
| ADM-MKT-001 | Marketplace operations dashboard | admin | ADM-EST-001 | Missing. Acquisition counts only. No customer content and no credentials. |

