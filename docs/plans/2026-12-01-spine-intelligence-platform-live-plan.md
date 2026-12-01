# Spine Intelligence Platform — Live Plan

**Status:** Working plan (2026-12-01)  
**Authority:** Subordinate to founder canon, ADRs, `docs/canon/E2E-FIRST-DELIVERY-DOCTRINE.md`, and `docs/plans/2026-11-03-v1-task-board.md`  
**Intent:** Turn the Platform E2E architecture narrative into an ordered path to **live-connected** proof — not “merged” or “CI green” alone.

## Live means

A capability is **live** only when an **authorized external organization** (not founder-bound demo credentials) can complete the journey with **reproducible evidence**: identity → tenant → optional connect → context → proposal → govern → execute → reconcile → return/resume — on the **declared environment** (dev or prod) with **rollback versions recorded**.

Seeded/Customer Zero fixture runs are **diagnostic**; label them separately in evidence.

## North-star acceptance (from Platform E2E §14)

| # | Criterion | Primary proof card |
|---|-----------|-------------------|
| L1 | Independent org onboarding + isolated MCP Pool | TENANT-01, BIND-01 |
| L2 | User-authorized integrations activate | BIND-01, SETUP-01 |
| L3 | Capabilities discoverable without manual wiring | BIND-01, Platform Console |
| L4 | Connected data → business context | HYDRATE-01, WORK-01 |
| L5 | Goals/objectives from real systems | MEASURE-01 |
| L6 | Any authorized Workbench consumes Platform | WORK-01 |
| L7 | Twin reasons, proposes, governed execution | TWIN-01, ACT-01 (fix P0 bypass) |
| L8 | External hosts via Spine Network MCP | HEADLESS-01 (below) |
| L9 | Continuity across sessions/hosts | CONT-01 |
| L10 | Governed actions traceable + reconciled | ACT-01 |
| L11 | No founder credentials / demo tenant defaults | E2E doctrine + TENANT-01 |

**Headless bar (your § closing):** Platform live proof must succeed with **zero** of the 13 Human Workbenches — via Gateway + `https://mcp.spineworkspace.com/mcp` + published SDK — before domain UX is treated as release-critical.

## Wave 0 — Source-of-truth line (now)

**Goal:** One canonical implementation branch for all agents and CI.

| Step | Action | Owner | Done when |
|------|--------|-------|-----------|
| 0.1 | Archive Origin `main` at `36ea4a876…` → `archive/origin-main-36ea4a876` | Release | Ref exists |
| 0.2 | Force `main` → current `bitbucket-main` tip (`9b4081df…` as of 2026-12-01) | Release | `list_branches` shows match |
| 0.3 | Sync GitHub `main` from Origin (or declare Origin canonical for agents) | Release | No parallel “ghost” mains |
| 0.4 | Monorepo `pnpm install` + `pnpm build` on new tip; fix route export regressions | Engineering | Build evidence artifact |
| 0.5 | Update `docs/TRACEABILITY.md` row for source consolidation | Agent | Trace row added |

**Blocker on cloud VM:** `CURSOR_AUTH_TOKEN` for `origin api` / push. Run `scripts/origin-replace-main-with-bitbucket-main.sh` when token is set.

## Wave 1 — Runtime substrate (P0 gates)

Execute **V1 board §A** without expanding scope.

| Card | Live outcome |
|------|----------------|
| SEC-01 | Exposed Neon credential closed **only if** still valid incident |
| AUTH-01 | Live issuer/audience/session rejection on target Gateway |
| ENV-01/02 | Named **dev** Gateway → isolated bindings → negative env tests fail closed |
| ENTRY-01 | Real signup/login on dev hosts, no silent domain default |

**Exit:** A real user obtains a session on the **approved dev slice** (not production until RELEASE-01).

## Wave 2 — Headless Platform (path A + MCP)

Prove **§14 L8** and “Platform without Workbenches.”

| ID | Journey | Proof |
|----|---------|-------|
| HEADLESS-01 | New org tenant → Tenant MCP Pool empty state honest | API/MCP readback |
| HEADLESS-02 | Connect one provider (Flow D) → capability in L2 catalog | BIND-01 |
| HEADLESS-03 | Federated or ingested read → projection/API context package | Path A |
| HEADLESS-04 | External MCP client (`iw-spine`) semantic tool call under same tenant | MCP audit log |

**Consumers:** Cursor/ChatGPT with **Spine Network MCP** only — not duplicate registry in client.

## Wave 3 — Onboarding → hydration (paths A + data pipeline)

| Card | Live outcome |
|------|----------------|
| TENANT-01 | Tenant + owner + workspace persisted; idempotent |
| SETUP-01 | Schema/config/activation read back from authority |
| HYDRATE-01 | Readiness = completion receipts, not “connected” badge |

**Exit:** One **permitted source** produces account-linked entities in Spine with provenance; Workbench optional (API inspection sufficient).

## Wave 4 — Product loop (paths B + C)

Order per E2E doctrine — **one vertical slice**, any of 13 domains:

```text
WORK-01 → MEASURE-01 → TWIN-01 → ACT-01 → CONT-01
```

**P0 engineering debt before ACT-01 live claim:**

- Twin/Intelligence path must not bypass **Govern → Hermes** (catalog P0).
- Govern **approval token** required for consequential execution.

**ACT-01 live slice (suggested):** lowest-risk write (e.g. internal Work state or approved read-only-adjacent action) with **provider readback** and reconciliation record.

## Wave 5 — Dual client (headless + first-party)

Per ADR-2026-11-26-01: same tenant, two clients, **nothing private** between them.

| Client | Proof |
|--------|-------|
| MCP-only agent | HEADLESS-04 + proposal |
| Human Workbench (`apps/web`) | Same tenant, same Work context after ACT-01 |
| Platform Console | Connection + capability activation visible |

## Wave 6 — Acceptance and publication

| Card | Gate |
|------|------|
| QA-01 | Matrix + real journey on **current** CI, not stale runs |
| RELEASE-01 | Founder-approved bounded rollout; schema/binding preflight; rollback SHA |

Publication is **not** implied by merging `main`.

## Operating modes checklist (§11)

| Mode | Live proof priority |
|------|---------------------|
| Headless API/MCP | Wave 2 (first) |
| Platform Console | BIND + SETUP |
| Human Workbench | Wave 4 |
| AI Workbench / Twin | Wave 4 after WORK-01 |
| Automation / workflows | After ACT-01 template exists |

## What we do **not** do on the live path

- Routine secret rotation campaigns (E2E doctrine deferral)
- New TEST Worker fleet
- Recreating duplicate MCP registries in Workbenches
- Claiming Account 360 / Entity360 as day-one entry
- Treating merge or public health check as production proof

## Immediate next actions (this week)

1. **Finish Wave 0** — Origin `main` ← `bitbucket-main` (token or local `origin` auth).
2. **Re-validate AUTH-01** on target Gateway with current Neon Auth config (live dev).
3. **Pick one ACT-01 write target** (founder choice: CRM note, ticket, internal Work transition, etc.).
4. **Run HEADLESS-03** on dev: single connector → context API/MCP package with source labels.
5. **Record** each wave in `docs/evidence/2026-12-01/` + `docs/TRACEABILITY.md` with strict status vocabulary.

## Trace map entry (to append on first proof)

```text
## 2026-12-01 Platform live plan

**In progress:** Wave 0 source consolidation; Wave 2 headless MCP/API slice.
**Blocked:** Origin ref update without CURSOR_AUTH_TOKEN; ENV-02 live deploy until publication approval.
**Next proof artifact:** docs/evidence/2026-12-01/wave-0-origin-main.md (pending).
```