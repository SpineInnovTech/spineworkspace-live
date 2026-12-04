# Canonical registry page — UX Pilot `Pm8OPC1phTS2h0BRASEg`

Fetched 2026-12-03. **87 design IDs, 87 completed, none missing** (nine calls of ≤10). This is the registry page: every
screen carries a coded ID (`IDN-AUTH-001`, `PLT-SFS-004`, `AI-AGT-001`, `MKT-DOM-009`), which makes it the closest
thing to a canonical inventory the project has.

## The finding that decides which generation to build

Most screens exist twice — a current `PLT-*`/`MKT-DOM-*`/`IDN-*` design and an `ARC-*` ("archive") v1. For the
**marketing** pages the newer version is bigger and richer, as expected. For the **platform** screens it is the other
way round, every time:

| Screen                | Current                       | ARC v1                              | Delta                      |
| --------------------- | ----------------------------- | ----------------------------------- | -------------------------- |
| Platform Overview     | `PLT-HOME-001` 77,701         | `ARC-PLT-HOME-001` 96,836           | current is **20% smaller** |
| Connector Marketplace | `PLT-CON-001` 81,778          | `ARC-PLT-CON-001` 108,306           | **24% smaller**            |
| Connected AI Hosts    | `PLT-HST-001` 85,790          | `ARC-PLT-HST-001` 90,891            | 6% smaller                 |
| Plugins & Skills      | `PLT-PKG-001` 74,232          | `ARC-PLT-PKG-001` 79,096            | 6% smaller                 |
| MCP Marketplace       | `PLT-MCP-001` 73,330          | `ARC-PLT-MCP-001` 76,467            | 4% smaller                 |
| Sign In / Sign Up     | `IDN-AUTH-001` 22,251 / 997 h | `ARC-IDN-AUTH-001` 23,418 / 1,232 h | smaller + shorter          |
| Workspace Onboarding  | `IDN-ONB-001` 17,506 / 992 h  | `ARC-IDN-ONB-001` 21,968 / 1,120 h  | smaller + shorter          |

The only screen where v2 is genuinely larger is Twin Home (`AI-TWN-001` 121,630 vs `ARC-AI-TWN-001` 114,773, which its
own title marks "superseded by v2").

So the `PLT-*` set may be a **simplification** or a **regression** — 20–24% less markup on the two most complex screens
is too large to be coincidence. **Open decision for the owner:** adopt `PLT-*` as the leaner current design, or restore
`ARC-PLT-*` content into it. Do not assume "newer = better" here; the marketing pages behave in the opposite direction,
which is the tell that the platform set was regenerated more tersely.

## Net-new screens (absent from the previous two pages)

### Spine Fabric store — 15 screens, `PLT-SFS-*` (the biggest gap now closed)

| ID          | Screen                                      | HTML   | Dim.       |
| ----------- | ------------------------------------------- | ------ | ---------- |
| PLT-SFS-001 | Spine Fabric Store overview                 | 34,431 | 1440×1,190 |
| PLT-SFS-002 | JSONB Store — collection explorer           | 27,637 | 1440×1,024 |
| PLT-SFS-003 | JSONB Store — record inspector              | 23,548 | 1440×1,024 |
| PLT-SFS-004 | Entity Store — canonical entity explorer    | 23,379 | 1440×1,024 |
| PLT-SFS-005 | Relationship Store — relationship & lineage | 20,618 | 1440×1,024 |
| PLT-SFS-007 | Adaptive Schema Registry — overview         | 24,442 | 1440×1,024 |
| PLT-SFS-008 | Schema Evolution Review                     | 23,090 | 1440×1,024 |
| PLT-SFS-009 | Projection Store                            | 20,245 | 1440×1,024 |
| PLT-SFS-010 | Object Storage                              | 23,005 | 1440×1,024 |
| PLT-SFS-011 | Bucket Manager — bucket explorer            | 24,014 | 1440×1,024 |
| PLT-SFS-012 | Bucket Manager — object inspector           | 19,013 | 1440×1,234 |
| PLT-SFS-015 | Vector Indexes — registry                   | 22,290 | 1440×1,024 |
| PLT-SFS-016 | Semantic Search — retrieval playground      | 18,481 | 1440×1,024 |
| PLT-SFS-022 | Storage Policies                            | 20,153 | 1440×1,024 |
| PLT-SFS-023 | Usage & Health                              | 20,293 | 1440×1,024 |

`PLT-SFS-007` exists **twice** with identical bytes (`4YDqIi9r…` and `Iq98K3G0…`) — one duplicate pair in the whole page.

Mid-fidelity (18–34 KB against 77–108 KB for the console screens), so treat as structure + copy, not pixel truth.

### Agentic Home — 6 screens

`AI-TWN-001` Twin Home v2 121,630 (1440×1,841) · `AI-TWN-002` Twin Home app overview 16,757 (stub) ·
`AI-CNV-001` conversation workspace 94,730 (1440×1,496) · `AI-CNV-002` interaction states 41,318 (**1200×1,450** — the
only screen on a different canvas) · `AI-AGT-001` agent registry 139,601 (1440×2,136 — largest in the set) ·
`AI-AGT-002` agent detail 110,422 (1440×2,065)

### Memory and data stores — 6 screens, all stubs

Memory Stores 11,929 · Event Store 10,876 · Data Lineage 11,255 · Data Quality & Reconciliation 11,577 ·
Storage Policies 8,850 · Usage & Health 12,808 — every one 1440×900, 8–13 KB. Intent only.

## The Workbench shell: it exists, and it is empty

| ID           | Screen                     | HTML      | Dim.       |
| ------------ | -------------------------- | --------- | ---------- |
| WB-SHELL-001 | Shared Workbench Shell     | **6,259** | 1440×900   |
| WB-WRK-007   | Approval Inbox             | **2,053** | 1440×980   |
| WB-TWN-005   | Twin Proposal              | **2,407** | 1440×960   |
| CS-004       | Account360                 | 3,677     | 1440×1,100 |
| CS-027       | Technical Account Overview | 1,994     | 1440×900   |
| CS-001       | Customer Success Today     | 4,998     | 1440×1,100 |
| CS-003       | Account Portfolio          | 3,106     | 1440×980   |
| OPS-001      | Operations Today           | 3,000     | 1440×1,000 |
| OPS-002      | Operations Command Center  | 2,211     | 1440×980   |

All nine are titled "Copy of …" and all are 2–6 KB — placeholder canvases, not designs. **The Workbench shell is still
not designed**, which is the same conclusion as before, now with a frame ID to prove it rather than an absence.

## Authority map across all four pages

| Page                          | Owns                                                                                                              |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `6xsuJ0X1vW5YNGzKwRk0`        | Marketing site (home, platform, how it works, schema, solutions, pricing, contact, product)                       |
| `IIXHbMP5woZS4O0niwMh`        | Console at 1920 — control plane, integration, API, MCP, AI platform, activation, governance, administration       |
| `tBykTs0T1H8rfLTkqb7y`        | 12 domain solution pages (current) + Configuration Manager, Routes & Mapping, Capability Fabric, Org & Workspaces |
| `Pm8OPC1phTS2h0BRASEg` (this) | **Coded registry**: 15 Spine Fabric screens, 6 Agentic Home screens, ARC v1 archive, Workbench stubs              |

## Recommendation

1. **Resolve the PLT vs ARC question before building any console screen.** It affects every platform page.
2. **Adopt the 15 `PLT-SFS-*` screens** — this is the first time the Fabric store has had any design at all, and it
   matches the store/service inventory in the repo (`services/spine`, `store`, `schema-ai`, `projection`).
3. **Build Agentic Home from `AI-TWN-001` + `AI-CNV-001` + `AI-AGT-001`**, not the 1920 dark/light pair from the other
   page: these are newer, coded, and larger. `AI-CNV-002` needs its canvas normalised from 1200 to 1440.
4. **Design the Workbench shell properly** — `WB-SHELL-001` is a 6 KB placeholder. This remains the one genuinely
   missing product surface.
