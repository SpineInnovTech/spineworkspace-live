# Repository State Snapshot — 18 September 2026, ~18:15 IST

> Supplied by the repo owner during the `capability-metadata-authority`
> consolidation session (Devin thread `2dd1b2e7ab584ce3`). Recorded verbatim
> intent: the repo is in **runtime convergence + integration hardening**, not
> architecture-definition mode.

## Current `main` (at snapshot time)

- HEAD: `bc23e6f` — latest merge: PR #174 (Devin MCP configuration)
- `main` branch protection: **disabled**
- Open PRs: #176 (Descope-protected MCP), #172 (app typecheck repairs)
- GitHub Actions on `main`: **startup_failure** before jobs start
- Vercel checks: many failed/blocked — several due to private-org deployment restrictions

## Architecture state: substantially converged

The repository now states the active architecture explicitly
(`docs/architecture/CAPABILITY_FIRST_ARCHITECTURE.md`):

```
Business → Business Context → Spine Fabric
→ Work / Context / Continuity / Evidence / Capability Knowledge
→ Human Workbench + AI Workbench
→ CapabilityIntent → Capability Resolution → Governance
→ Hermes / Execution → Source System → Observe → Reconcile → Updated Spine
```

Root README converged on: **SpineWorkspace = Human Workbench + AI Workbench +
Shared Business Context + Separate Human and AI Continuity + Governed Work and
Execution** — `Business → Context → Work → Action → Outcome → Context`.

## Capability architecture: production implementation exists

Commit `b78965e` introduced production source providers in
`packages/capability/src/source-providers.ts`:

- `HostCapabilitySourceProvider`
- `ManagedCapabilitySourceProvider` (Pipedream, Composio, Zapier)
- `IWNativeCapabilitySourceProvider`
- `ScopeBasedAuthorizationChecker`

`CapabilityFabric.fromSourceProviders(...)` is the production construction path
(concentrated in `services/govern`).

## Business Context runtime is real

`packages/context-contracts/src/active-context.ts` — `ActiveContextBundle`
carries Principal, Projection, Selection, EntityContext, Entity360, Knowledge,
Memory (session/user/work/entity/organization), Evidence, Capabilities, Policy,
Freshness, Uncertainty, ReturnState, and `BusinessContextAlignment`
(objective/goal/priorityRank/KPIs). `services/context-fetch` assembles it with
evidence-binding and redaction.

## Work is first-class storage

Migration `091_spine_work_continuity_run.sql`: `spine.work_records`,
`spine.decision_records`, `spine.commitment_records`, `spine.continuity_runs`.

## KPI → Signal → Work in schema

Migration `090_spine_kpi_signal_first_class.sql`: `spine.kpi_records`,
`spine.signal_records`, `spine.kpi_signal_links` (Signal → Recommended Work →
Created Work → Resolution). Caveat: repo migration ≠ verified live Neon schema.

## Remaining capability-resolution inconsistencies

1. **Host authorization hidden during discovery** — `discoverMatches()` filters
   `conn.grantedScopes` before `ScopeBasedAuthorizationChecker` runs, turning
   "host exists, insufficient authorization" (should be TERMINAL DENIAL) into
   "host not found → fall through to managed". Discovery should discover;
   authorization decides usability.
2. **`describeAvailableActions()` bypasses canonical resolution** — manually
   scans registry + connections instead of projecting the canonical resolver.
   The visible capability surface and the executable surface must be the same
   graph.

## Legacy path retained

`CapabilityFabric` keeps `legacy: FabricCapabilityResolver` alongside the
canonical resolver; production construction is concentrated in
`services/govern`. Next cleanup: canonical-only production, legacy → tests →
delete.

## CI is the biggest release-confidence blocker

`main` push `bc23e6f`: Actions run 35340844577 → startup_failure, zero job
execution — a repeating pattern since ~Sept 10. `code merged ≠ CI verified`.

## P0 secret-management problem

Root-tracked `run_migration.sh` contains a literal Postgres connection URL —
treat as compromised: rotate, remove the literal, read `DATABASE_URL` from
secret/env only, purge history, scan for siblings.

## Repo hygiene

`.mimosa/hook-state/**` snapshots remain committed and degrade code search,
dead-code detection, semantic indexing, and agent context. PR #173 added knip
automation (~1.4k findings); `.mimosa` should be removed/ignored before relying
on repo-wide static analysis.

## Open lifecycle gap

G-21 in `17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`: connector revocation
handles `authorization_status = revoked` + resolver stops selecting the binding;
live credential invalidation, sync-scheduler teardown, and revocation audit
events remain open — implementation closure, not architecture.

## Closure sequence (priority order)

- **P0** — CI startup_failure → committed DB credential rotation/removal →
  branch protection → canonical resolver auth-discovery fix
- **P1** — `describeAvailableActions` → canonical resolver → merge/verify app
  typecheck PR → live DB migration verification → one real managed-provider
  execution proof
- **P2** — Host / Managed / IW-native all prove the SAME `CapabilityIntent`
- **P3** — ONE end-to-end golden path: Business Context → Work → Twin proposal
  → human governance → execution → observe → reconciliation → Spine refresh →
  Workbench refresh

> Addendum from the same session: Neon = Fortress (canonical authority),
> Cloudflare = operational tier (D1/KV/queues); operational workers resolve
> credentials through the vault seam (Infisical `iw-providers` / AWS Secrets
> Manager) at execution time — never via client-exposed secret reads.
