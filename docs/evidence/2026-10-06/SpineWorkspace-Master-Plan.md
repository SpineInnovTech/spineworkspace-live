# SpineWorkspace master plan

Status: working plan, 6 October 2026.
Pin: origin/main 58e3cb394. October assessment f23c7fd1 is historical.
Rule: context, not truth. YAML is read at boot, not filled in on screen. service is Services, not Support. Discovery does not block My Work.

## 0. Out of scope for every task

- No new architecture document.
- No setup wizard before My Work.
- No Nango-first connector wall.
- No copy of host files, credentials, or embeddings into Spine.
- No 987-file knip deletion.
- No marketing CSS in a canon commit.
- Do not merge assessment G22 (Neon write) with canonical G-22 (EffectiveConfig at boot).

## 1. Land the canon

Goal: one read order. Agents stop inventing a second map.

1.1 Commit only the 07 map, ADR-2026-10-06-03, ingestion stub, G-22 row, and read-order links.
1.2 Leave apps/marketing and other WIP unstaged.
1.3 Center column label is Shared Business Context.
1.4 Flow D binds before A, B, and C. Flow C is session, triage, govern, promote.
1.5 Link RUNTIME_FLOWS, FOUR-FLOWS map, STEP-BY-STEP map, and CONFIGURATION-PLACEMENT. Do not replace the product README diagram.

Done when a new agent can open AGENTS.md and reach the 07 map without a second source.

## 2. Gateway boot — canonical G-22

Goal: the platform refuses to route without the compiled contract.

2.1 Pin EffectiveConfig at build. env_config_sha is the contract. host_discovery_sha is a proposal.
2.2 services/gateway loads that pin before Descope handling and before any route.
2.3 Fail closed if the file is missing or the sha does not match. Do not fall open to Wrangler env.
2.4 services/workbench reads the loaded contract. It does not compile.
2.5 Secrets stay secretRef. config/ is the product contract. configs/ stays scaffolding.
2.6 App and service defaults.yaml are compile inputs only.

Done when gateway boot rejects a bad pin and My Work still does not show a setup form.

## 3. Release pin

Goal: the control doc matches main.

3.1 New RELEASE-CONTROL view named for 58e3cb394, or retitle the old f23c7fd1 file.
3.2 TRACEABILITY, pre-flight freeze release_sha, and the control view name the same commit.
3.3 Keep G01–G54 and G-01–G-22 in separate tables.

Done when no doc still calls f23c7fd1 the current pin.

## 4. Lens identity

Goal: doors and projections match the product, not an alias table.

4.1 service.spineworkspace.com resolves to Services, not Support.
4.2 ops and support keep their own hosts. No suppport. No Ops capitalisation.
4.3 Remove or stop using estateProjectionIdForLabel("service") → support.
4.4 Lens host, projection id, Descope flow ref, and return URL live in config/fabric/lenses/.
4.5 Marketing TypeScript lenses become readers of the compiled ids.

Done when the service door and the support door land on different Work lists.

## 5. Entry

Goal: sign-in, then work.

5.1 Lens door to Descope to One Access to My Work with ?projection=.
5.2 No readiness wizard, model picker, or complete-activation step.
5.3 Activation Hub stays under Platform. Continue setup must not send the person to onboarding first.
5.4 Discovery runs after first paint. Gaps stay labeled.

Done when a sales-door session opens My Work before discovery finishes.

## 6. Host plane

Goal: use connections the host already holds.

6.1 Host posts a signed host-estate-report. Spine stores a capability reference, not the credential.
6.2 Route order: current host, other authorized host, existing Spine capability, native connection last.
6.3 One Access confirms the binding. Eligible is not executable.
6.4 Freeze those binding ids into the pre-flight file. Do not invent vendor names.

Done when Customer Zero has at least one host-reported source and no new OAuth for that source.

## 7. One live account

Goal: the certification bar, one vertical.

7.1 Populate pre-flight from One Access after Descope confirm. 18 null fields must be real or explicitly not applicable.
7.2 C01: one account, Flow A entity plus Flow B evidence, gaps labeled.
7.3 One proposal, distinct approval id, Hermes, owning host executes.
7.4 Source read-back. Acknowledged is not reconciled.
7.5 Leave and return on the same work_id. No other team's context.
7.6 Staging memory does not appear in Twin, search, or Book of Records.

Done when that trace is in docs/evidence and TRACEABILITY can say demonstrated for this vertical only.

## 8. Shell and Work

Goal: one sidebar, role-specific Work. After the live trace, not before.

8.1 Home, My Work, Communications, Personal are stable.
8.2 Work is the projection. Account 360 renders only with binding, freshness, and reconciliation.
8.3 Platform and Administration come from apps/platform, by entitlement. Paywall is a state, not a page.
8.4 Brainstorming Sessions is the Twin Workspace. Triage is a mode.
8.5 Thin hosts (humanresources, legal, founderops) get a real Work list only after the sales or success trace exists.

Done when two lenses share the shell and do not share the Work list.

## 9. Parent site

Goal: InnovLabs and Workspace stay separate deploys.

9.1 spineinnovlabs.spineworkspace.com is the parent. spineworkspace.com is the apex. Lens hosts are doors. app.spineworkspace.com is My Work.
9.2 Parent Spine Workspace card links to the apex. Apex footer links to the parent.
9.3 Workspace marketing worker returns 404 for the parent host.

Done when the two hosts do not serve each other's pages.

## Order

1, then 2, then 3. 4 and 5 can follow 2. 6 then 7. 8 and 9 after the first live trace.

---

## Appendix — Runtime wiring (session order)

Platform boot (parallel track): Git YAML → config-fabric compile → `env_config_sha` pin → Gateway / Workbench workers ready. **Canonical G-22** — implementation on `feat/platform-config-yaml`; do not block UAT freeze on fabric authority switch ([CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md](../../canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md) Phase 0).

| Step | Wiring objective | Primary gaps / artifacts | Branch / owner |
| --- | --- | --- | --- |
| **Boot pin** | Gateway loads EffectiveConfig before routing; fail closed | **G-22** (canonical register); CONFIG-FABRIC F2 equivalence | `feat/platform-config-yaml` |
| **1 Auth** | Descope + One Access before tenant-scoped config | Assessment G06; One Access grant facet | `dev` / UAT gates |
| **2 Host** | Signed host-estate; capability refs | G21, G42; `p0-6-authorized-source-plane.mjs` | Gateway host-estate routes |
| **3 Discovery** | Background; optional `host_discovery_sha` reconcile | Discovery fabric D0/D1 | Non-blocking UI |
| **4 Config apply** | Lenses in `config/fabric/lenses/`; serve compiled ids | Master §4–5; F6 deferred for spreadsheet nav | `feat/estate-service-lens` + fabric |
| **5 Ingest** | Flow D → A/B/C → pipeline → Spine | Assessment G22 (Neon) ≠ G-22; live traces C01 | Pipeline / gateway |
| **6 Project** | context-fetch + projection-engine; no fabricated facts | G47–G53 closed; G08/G43 integrated | `apps/web` + `services/context-fetch` |

**Two gap namespaces (never merge):**

- Assessment **G01–G54** — [`SpineWorkspace_Gap_Register.csv`](../2026-10-02/SpineWorkspace_Gap_Register.csv)
- Canonical **G-01–G-22** — [`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../../canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md)

Certification proof layer: P0.6 C00–C14, [`GAP-CLOSURE-MATRIX.md`](../2026-10-02/GAP-CLOSURE-MATRIX.md).
