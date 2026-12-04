# Master frame set — UX Pilot page `tBykTs0T1H8rfLTkqb7y`

Fetched 2026-12-03. **54 design IDs, 54 completed, none missing.** Deduped by HTML byte size: **38 unique screens,
16 duplicate copies.**

This page is the superset. It carries the twelve domain solution pages, auth and onboarding (two generations each), the
marketplace quartet (two generations each), the platform management screens, and five low-fidelity stubs. Canvas is
1440 — unlike the console page `IIXHbMP5woZS4O0niwMh`, which is 1920.

## Duplicate groups (16 spare copies)

| Screen                         | Distinct generation | Copies     | Note                                         |
| ------------------------------ | ------------------- | ---------- | -------------------------------------------- |
| Sign In / Sign Up              | 23,418 · 22,251     | 3 × 22,251 | Two designs, then three copies of the second |
| Workspace Onboarding           | 21,968 · 17,506     | 3 × 17,506 | Same pattern                                 |
| Connector Marketplace          | 108,306 · 81,778    | 3 × 81,778 | Two designs, not copies of one idea          |
| MCP Marketplace                | 76,467 · 73,330     | 3 × 73,330 | "                                            |
| Plugins, Skills & Accelerators | 79,096 · 74,232     | 3 × 74,232 | "                                            |
| Connected AI Hosts             | 90,891 · 85,790     | 3 × 85,790 | "                                            |
| Overview                       | 77,701              | 3          | Onboarding checklist                         |
| Activity & Readiness           | 70,715              | 3          | Onboarding checklist                         |

Keep the first (larger, richer) generation of each pair. The three-copy sets are retries, not variants.

## Unique inventory — 38 screens

### Twelve domain solution pages (1440 × ~6,400, ~52 KB each)

Executive `4e5adc3f` · Account Success `c0a41673` · Engineering `40b081e8` · Legal `81aed599` · Product `f1ab3375` ·
Marketing `2ab09cdf` · People `52d42ce6` · Finance `6626b6f3` · Sales `2fce6721` · RevOps `db1a105a` ·
Operations `0b224a23` · Support `244d6521`

These are **marketing pages, not workbench screens** — verified by reading Account Success: hero ("Walk into the renewal
with the account already assembled"), a product screenshot, a "features" card grid, an approval-principle band, a
feature list, and a closing CTA. Platform Administration has no domain page; it exists only as `Platform Admin —
Overview` (13,721, stub).

So the 13-domain story has **12 marketing pages and 0 workbench screens** in this set.

### Auth and onboarding (two generations each)

Sign In / Sign Up `0Vi0PC8D` (23,418) · `Q54HZsMi` (22,251) — Workspace Onboarding `j08gsmVAGMk` (21,968) ·
`UbBlVg6h` (17,506)

### Onboarding checklist

Overview `nFOr6SBM` (77,701, 1440×1,277) · Activity & Readiness `CjDpVcYZ` (70,715, 1440×1,239)

### Platform management

| Screen                       | ID          | HTML    | Dim.       |
| ---------------------------- | ----------- | ------- | ---------- |
| Platform Overview            | `dUQyGrWH`  | 96,836  | 1440×1,572 |
| Organization and Workspaces  | `mkkt2t89`  | 68,039  | 1440×1,438 |
| Integration Manager          | `ku4NqSinc` | 103,944 | 1440×1,159 |
| Activation Manager           | `6uTBifU6`  | 92,817  | 1440×1,444 |
| Configuration Manager        | `WXP9silj`  | 78,451  | 1440×1,293 |
| Integration Routes & Mapping | `4duNjF7Hz` | 95,845  | 1440×1,540 |
| Capability Fabric & MCP Pool | `8Usm5lGK`  | 98,274  | 1440×1,643 |

### Marketplaces — keep the first generation

Connector `ijSuex2d` (108,306) · MCP `KIHXsSEd` (76,467) · Plugins `dKgc9BXa` (79,096) · Connected AI Hosts
`sdZOfFzK` (90,891)

### Five low-fidelity stubs

| Screen                         | ID         | HTML   | Dim.       |
| ------------------------------ | ---------- | ------ | ---------- |
| Platform Console — Overview    | `0bff10f3` | 26,114 | 1440×1,024 |
| Agentic Home — Twin Home       | `cc465444` | 16,757 | 1440×1,024 |
| Platform Admin — Overview      | `bd9f394c` | 13,721 | 1440×1,024 |
| Marketing — Homepage           | `7f60b889` | 12,200 | 1440×2,405 |
| Docs — Frontend Beacon Pairing | `d063b632` | 10,351 | 1440×1,439 |

Every other screen on this page is 70–108 KB. These five are 10–26 KB at a fixed 1,024 height — wireframe-level. The
marketing homepage here is **not** the approved homepage: the approved one is Frame 1 of `6xsuJ0X1vW5YNGzKwRk0`
(1440 × 5,424, 63 KB, corrected in `frame-01-home.corrected.html`). Treat `7f60b889` as an early sketch.

## What this page adds to what already exists

| Source                                       | Holds                                                                                                                                       | Relationship to this page                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `6xsuJ0X1vW5YNGzKwRk0` (11 frames)           | Marketing site: home, platform, how it works, schema, solutions, AI-that-can-act, app-sprawl, pricing, contact, product, mobile nav         | **Authoritative for marketing.** This page's twelve domain pages are the solution-page layer beneath it; `7f60b889` homepage is superseded. |
| `IIXHbMP5woZS4O0niwMh` (24 IDs → 14 screens) | Platform console at 1920: control plane, integration, API, MCP, AI platform, activation, governance, administration, Agentic Home ×3 themes | **Authoritative for the console.** This page's `dUQyGrWH`/`ku4NqSinc`/… are the same screens at 1440, one generation earlier.               |
| This page                                    | 12 domain marketing pages, auth ×2, onboarding ×2, marketplace ×2, config/routes/capability fabric, 5 stubs                                 | Net-new: **domain pages, Configuration Manager, Integration Routes & Mapping, Capability Fabric & MCP Pool, Organization & Workspaces**.    |

## Recommendation

1. **Marketing** builds from `6xsuJ0X1vW5YNGzKwRk0` + the corrected Frame 1. Domain solution pages come from this page's
   twelve — they are the only designs for `/solutions/<domain>`.
2. **Console** builds from `IIXHbMP5woZS4O0niwMh` at 1920. The 1440 copies here are older generations of the same
   screens; do not mix them.
3. **Net-new screens to adopt**: Configuration Manager `WXP9silj`, Integration Routes & Mapping `4duNjF7Hz`,
   Capability Fabric & MCP Pool `8Usm5lGK`, Organization & Workspaces `mkkt2t89`.
4. **Ignore the five stubs** except as intent notes; four of them are superseded by higher-fidelity designs elsewhere.
5. Still missing anywhere in the three pages: a **Workbench application screen** (the Human Workbench runtime), and a
   design for Platform Administration as a domain.
