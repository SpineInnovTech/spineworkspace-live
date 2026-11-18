# Weekly Canonical Documentation Maintenance — 2026-10-19

**Class:** EVIDENCE / MAINTENANCE REPORT (not architectural authority)  
**Lifecycle:** Draft — review required; no automatic approval  
**Owner:** Documentation Governance; review owners: Founder/Architecture, Platform, Security, Product  
**Repositories reviewed:** `SpineInnovTech/spineworkspace-live` main at `11bad1f2ca12154b9de18fdd3fa394b31a2613d6`; `SpineInnovTech/spinemarketing` main at `f64449a8a2b90fccf22c01e8d5dfe21f6196c744`  
**Register write:** Coda **NOT UPDATED** — connector returned `User input required but current turn is running in a non-interactive mode`. Proposed register deltas are recorded below; no Coda mutation is claimed.  
**Method:** read current Founder Canon, canonical README, implementation alignment register, MCP catalog, CI configuration and release policy, onboarding evidence, security/architecture search results, and marketing commit history. Code/commit evidence is not equivalent to live deployment verification.

## Changes detected since the 2026-10-12 maintenance baseline

1. **Corporate authority changed (2026-10-16).** ADR-2026-10-16-01 ratifies **Spine InnovTech Private Limited** (display **Spine InnovTech**) as parent; **SpineWorkspace** is product/platform; **Spine InnovLabs** is superseded for parent naming. Founder Canon `00` and `AGENTS.md` reflect this. Canonical document `36-SPINE-CONTINUITY-AND-MCP-FORENSIC-RECOVERY.md` still asserts "Parent = Spine InnovLabs" and must be corrected or explicitly marked as historical for that claim. Do not rename legacy resource IDs.
2. **Release pipeline materially changed (2026-10-18–19).** CircleCI config and candidate daily-production policy exist. Oct 19 main merges include cloud-runner/service mapping/JUnit evidence (`fb5678e`) and deployment receipt/rollback manifest (`bba7793`), promoted via PR #559 (`11bad1f`). The policy expressly says **NOT activated**. Code and merged receipts do not prove a CircleCI native schedule, restricted context, baseline tag, disabled competing Cloudflare push triggers, live rollout or rollback drill.
3. **Release time contradiction.** The current CircleCI policy specifies **00:00 Asia/Kolkata** (`30 18 * * *` UTC), while the founder's production-release directive was **02:30 Asia/Kolkata** during stabilization. Resolve with a decision/ADR and verify the actual scheduler before activation. Do not silently change the clock.
4. **Build/hosting source drift.** `docs/operations/cloudflare-native-ci-cutover.md` and ADR-2026-10-08-03 describe an earlier Workers Builds policy; the Oct 18 CircleCI policy supersedes its build-control direction, while Cloudflare remains runtime. `.circleci/config.yml` header still describes manual-only deployment even though the file also declares a daily release mode. The retired `circleci-deploy-environments.md` body says `.circleci/` was removed, while its Oct 18 warning correctly says CircleCI has returned. Clarify precedence and update legacy headers, not history.
5. **Onboarding evidence is mixed, not universally complete.** Oct 11 role-first profile evidence reports local/browser tests but expressly marks live Descope, provider-owned host discovery, original source ingestion, projection, governed action, and second-tenant proof unverified for that scenario. A separate Oct 14 Customer Zero evidence file reports 8/8 live acceptance gates. These are different scopes and should not be collapsed into one global "100% complete" claim.
6. **Marketplace public catalog is versioned.** `33-SPINE-NETWORK-MCP-CATALOG-MODEL.md` states 29 ratified public semantic tools and candidate expansion contracts; archived 19-tool descriptions are historical. `36` still carries local `file:///Users/...` paths unsuitable for shared docs.
7. **Marketing product narrative changed (Oct 16–17).** `spinemarketing` added interactive Workbench previews, storyboard frames and updated responsive framing. Public screenshot and "live" claims must remain traceable to authenticated real-data evidence rather than design assets.

## Canonical Document Register — proposed deltas (not applied to Coda)

| Concern | Proposed lifecycle | Evidence-supported note |
| --- | --- | --- |
| Parent-company identity / Founder Canon | Review; preserve existing explicit approval if present | Oct 16 ADR supersedes Spine InnovLabs parent naming; stale statement persists in doc 36. |
| Production Release Policy | Review | Oct 18 CircleCI policy is candidate/not activated; Oct 19 code receipts exist; actual schedule and rollback remain unverified; 00:00 vs 02:30 IST conflict. |
| One Auth / External Onboarding | Review | Oct 11 role-first local verification does not prove full external live journey; Oct 14 Customer Zero gates are a different scope. |
| Spine Network MCP catalog | Review | 29 ratified public semantic tools; expansion proposals remain unratified. |
| Canonical Glossary | Review unless already Approved | File 18 exists; remove stale "Missing" classifications. |
| Threat Model / Data Contracts / Artifact Fabric | Draft or Missing pending exact register lookup | Supporting fragments exist, but a current reviewed governing document was not established by this targeted audit. |
| Weekly Maintenance 2026-10-19 | Draft | This report is evidence only. |

**Coda reconciliation:** obtain exact table URI, row IDs and current cells; update only evidence-backed notes/status after review; read back changed rows. Never downgrade an already Approved row automatically.

## Unresolved contradictions and required actions

| Priority | Issue | Accountable owner | Required action |
| --- | --- | --- | --- |
| P0 | Founder/parent identity: Oct 16 ADR vs `36` and inherited marketing copy | Founder / Product / Legal | Propagate current name; stamp outdated assertions Superseded; preserve lineage. |
| P0 | Production schedule 00:00 vs founder 02:30; release policy candidate vs possible deployment receipt | Platform / DevOps | Decide release window; verify live CircleCI project, schedule, context, release tag, rollback and competing triggers. |
| P0 | Documentation register inaccessible for write | Documentation Owner / Coda Admin | Restore unattended connector authorization; apply reviewed register deltas by exact row ID, with readback. |
| P0 | Canonical vs implementation verification | Architecture / QA | Separate `Draft/Review/Approved` document lifecycle from `implemented/wired/deployed/live-verified` evidence. |
| P0 | Data/store and AI read authority across older docs | Data / Security | ADR for logical Spine, Neon canonical writer, D1 operational projection, governed AI context read; reconcile old direct-store diagrams. |
| P1 | Historical universal Triage, legacy auth and fixed MCP counts | Data / Identity / Marketplace | Mark obsolete claims Superseded; do not silently delete. |
| P1 | Canonical README 00–18 core numbering vs 19/20/33–36 downstream docs and 3 documentation roots | Documentation Owner | Publish concern IDs and document class mapping; retain downstream specs without parallel constitutional authority. |

## Missing or incomplete documents (do not conflate missing with unapproved)

**P0:** consolidated production Threat Model including host delegation/tenant isolation; Data Contracts + provenance/field authority; Artifact Fabric Architecture; current One Auth trust-boundary verification matrix; external-user signup→host→Fabric→Workbench→Twin→reconciliation acceptance matrix; release-activation/rollback evidence register.

**P1:** SRE and incident/queue/DLQ runbooks; testing/CI gate strategy (including hard vs soft checks); Marketplace host certification; Documentation Standards and Coda sync protocol; repository-to-canon traceability and failure-mode register.

**Present, not missing:** Canonical Glossary (`18`), Founder Canon (`00`), Oct 18 CircleCI policy, Oct 11 onboarding evidence, Oct 14 Customer Zero gate report, Spine Network catalog (`33`). Existence is not approval.

## Duplicate / stale consolidation candidates

- Founder Canon, `00`, numbered downstream architecture, `36` forensic synthesis, archived docs → **one constitutional authority** plus scoped downstream specifications and historical evidence.
- Oct 8 Cloudflare build ADR/runbooks and Oct 18 CircleCI policy → **one current release-control runbook** plus historical decision record.
- Host OAuth, One Access, Descope, tenant grants and host execution → **One Auth and Trust Boundary**.
- Workbench/domain/Canvas/projection materials → **Projection and View Architecture**.
- Memory/Triage/Artifact/operational ingest materials → **three separate authority contracts**.
- Public MCP 19/24/29 counts and proposed expansions → **versioned Spine Network MCP release manifest**.

## Next-week closure gates

1. Platform/DevOps: prove scheduled CircleCI release activation or retain explicit **Not activated**; reconcile 02:30 vs 00:00; collect immutable receipt, rollback version IDs, and missed-schedule alert.
2. Founder/Docs: correct the parent-name drift in active docs and update the Coda register with evidence-linked notes.
3. Security/QA: link authenticated external user, host installation, multi-tenant denial and end-to-end readback proof; avoid cross-scenario extrapolation.
4. Docs/Data: publish source-precedence/supersession table and close the high-risk data/AI authority contradictions.

**Lifecycle rule:** Draft = proposed/unreviewed; Review = evidence assessed but open; Approved = explicit authorized approval; Superseded = replaced with traceable successor; Archived = retained lineage only. **No new approval, supersession or archive action was performed in this report.**
