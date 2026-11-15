# Domain access and Twin owner readiness

This is source and local fixture evidence. It does not establish production deployment, a live identity-provider sign-in, a live model response or provider execution.

## Domain access

`/intelligence/domains` reads and changes the existing Tenants membership authority. Twin Home displays the current user's same evidence in read-only mode. The operational domain catalog comes from `WORK_PROJECTIONS`; internal Brandstore and Personal Work are not assignable organization domains.

The owner stores explicit viewer, contributor and revoked decisions in `tenant_users.metadata.domain_roles` and records each change in `membership_audit`. It preserves unrelated metadata and the organization role. Decisions apply across that organization; the request is also fenced to the current verified workspace. Existing organization membership, active tenant and workspace, administrator hierarchy and current actor authority are checked before use. The SQL update and audit share a transaction with reviewed member revision and current administrator metadata predicates. A same-key retry reads the exact original decision and cannot overwrite its replacement.

The Console presents scope impact before confirmation, performs no write on cancel, checks the reviewed revision before submitting and independently reads the exact saved decision before success. Denied or unavailable reads hide previous evidence. Workspace/viewer changes clear drafts and abort stale requests.

The Gateway uses this authority in sign-in/work-profile responses and domain-filtered projections. Work-profile self-selection cannot regrant an explicitly revoked domain. Preparation controls are projected for the exact effective domain; one contributor domain cannot add write controls to another viewer domain. Inherited contributor domains retain their own preparation controls, and Personal Work retains its previous permissions independently.

The narrowing gate covers retained projection reads, canonical KPI/signal/Work reads, Context Fetch, workspace Twin operations and Workbench capability routes. Unscoped aggregate reads cannot bypass an explicit domain decision; contradictory explicit selectors are rejected. Canonical KPI/signal reads require the actual `domain` query and Work reads require `department`; header/projection-only hints are insufficient. `mine=true` and aggregate Workbench reads are unavailable under an explicit policy because those retained owners otherwise ignore the narrowed domain. The Workbench action wrapper rechecks its signed action context against current membership and active Work immediately before dispatch. A downgrade or context switch after that action claim prevents provider dispatch and records denial in the wrapper. This does not supply domain provenance to the separate central Govern execution plan. This is not an atomic lock spanning revocation and an external provider call.

Central Console approval and direct Hermes execution check the originating actor and reviewer against current active tenant, exact workspace, membership and domain policy at Govern. Supported Account updates carry a hash-bound `domainAuthority` stamp from the canonical Spine owner: exact Work owner/revision/write intent, related Account, business domain, current entity version and same-workspace intake event. Preparation first resolves the actual provider without persisting, reads owner attribution, then creates a fresh resolution and refuses any changed target, binding, metadata, effects or policy before persistence. Approval and execution re-read this evidence and current contributor roles; provider dispatch has another check after the irreversible execution claim.

Salesforce Account updates use the exact canonical/provider record relation. The personal HubSpot company lane additionally requires the current grant/intent version/portal/company, exact retained activation envelope, independently read Pipeline intake receipt, and corresponding canonical Work and Account attribution. It preserves the original Work ID and personal cache anchor. A raw company ID cannot establish portal authority. Existing personal D1-only Work or an Account with no authoritative business domain remains refused under explicit roles; the code does not invent that missing canonical data. Unsupported capability targets and legacy unstamped plans likewise fail closed under explicit domain policy. Inherited organization authority stays supported where no explicit policy applies.

If authority changes after the approval token and execution claim are consumed but before provider dispatch, Govern stores an immutable refusal receipt. Hermes independently reads that receipt; the public outcome and Console show a stop before dispatch with `complete=false`. The claim remains consumed and a new plan is required. Refusal and reconciliation receipts cannot coexist for one execution. A lost/unconfirmed receipt stays uncertain and never enables automatic replay. This is a point-in-time fence, not an atomic lock spanning a later external provider operation.

Source prerequisites include Govern migration `003_execution_refusals.sql`, existing canonical Work/intake schemas, and private Govern→Spine/Pipeline bindings. Read-only release guards reject missing or drifted refusal/Personal schemas. No migrations, connections or production versions were changed. See [the combined fixture evidence](../../../docs/evidence/2026-11-11/platform-authority-closure.md).

Existing canonical PostgreSQL reader grants remain an additional authorization intersection. A domain contributor decision does not create those grants, an approver role, an executable plan, provider consent or an integration grant. Other historical/background/MCP owner routes retain their own authorization; this change does not claim global coverage of every historical transport.

No new domain-role migration is needed. The retained Tenants membership/principal/workspace schema and `0013_membership_audit.sql` must already exist. Private owner access uses the existing Tenants Gateway assertion configuration; the browser cannot write the database or supply a trusted role.

## Main Twin Home

The main panel now calls `/api/v1/workspace-twin/*` in the Console BFF. That boundary forwards verified session credentials and the captured expected workspace to the published Gateway `cognitive/twin/{ask,assign,signals,plans/:id}` owner. Strict published response schemas and exact tenant/workspace/principal checks run at the BFF and browser boundaries. Browser-supplied membership, model routing and arbitrary context authority are refused.

- **Ask:** displays only a completed owner answer. The page does not claim the answer is a saved Work item or an executed action.
- **Business context:** where workspace-wide evidence remains authorized, selects actual canonical-admission observations and rereads selected admission before model transport. An explicit domain-role policy disables this list and any entity-referencing request with `twin_domain_evidence_not_supported`: canonical admission does not yet provide authoritative domain attribution. The bounded governed-target join does not authorize this aggregate list. It never substitutes all workspace data. Plain user-text questions and proposals stay available, without workspace-wide memory recall/capture.
- **Prepare saved proposal:** retains a single request key, validates the deterministic proposal identity and independently reads the saved proposal before confirming success. A lost readback keeps the outcome uncertain. An explicit retry reads the same proposal first, then may reissue only the identical request; the owner claim prevents duplicate generation.
- **Reopen:** `twinProposalId` addresses the exact saved actor/workspace proposal and performs only reads. Existing governed `planId`, `workId`, HubSpot grant and personal activation return references remain intact. A proposal is not mapped to a fabricated Work item. Saved proposals can be reopened even if current admission browsing is unavailable; current authorization and the exact saved domain/Work context still apply. Gateway derives this private provenance from durable membership and active Work; callers cannot select it. Stored proposal results use an internal v2 envelope without changing public DTOs or requiring a new migration. Unbound historical proposals are unavailable under explicit role policy.
- **Access changes:** denied refreshes hide prior answers/proposals/context and disable submission. Workspace changes abort old requests and clear old drafts.

The historical process-local `/api/v1/twin`, `/runs/:id`, `/context-records` and unsupported catchall entry routes return `410` with `no-store` before any identity, credential or runtime read. Their old run IDs and counts are not imported as durable platform evidence. No proposal-list owner exists, so the page reopens an exact saved proposal link rather than displaying invented history.

Runtime prerequisites are unchanged: admitted model routing and, for proposals, planner enrollment; Intelligence migration `0005_workspace_intelligence_console.sql`; Pipeline admission evidence and the retained private service bindings. See [INTELLIGENCE-CONSOLE.md](INTELLIGENCE-CONSOLE.md). No provider has been activated by this work.

## Reproducible local proof

Use the repository's sanitized verification environment and Node 22.

```sh
pnpm --filter @spineworkspace/workbench-config exec vitest run domain-access
pnpm --filter @spineworkspace/tenants exec vitest run domain-roles
pnpm --filter @spineworkspace/gateway exec vitest run domain projections.test auth-work-profile
pnpm --filter @spineworkspace/platform exec vitest run domain-roles workspace-twin twin/route.test
node scripts/verification/platform-workflows/run.mjs /absolute/output/domain --domain-roles
node scripts/verification/platform-workflows/run.mjs /absolute/output/twin --twin-owner
```

At this pass: shared policy **11**, SQLite role owner **15**, focused Gateway/auth/projection **241**, domain UI/BFF **14**, Twin UI/BFF/retirement **24**, Intelligence owner **24**, private Twin contract **4** passed. The previous full Workbench/domain regression **131** also passed; whole-workspace checks are recorded separately. Tenant, Gateway and Platform scoped typechecks passed.

The domain browser ran **7 groups** with actual Console/BFF, Gateway adapter/enforcement and Tenants SQLite policy/audit. The Twin browser ran **8 groups** with actual Console/BFF, Gateway gate/adapter and Intelligence SQLite proposal owner. Both reported zero page errors and zero external browser requests. Twin model transport, canonical-admission responses and browser identity were explicit fixtures. They proved durable proposal reload, no duplicate generation after lost readback, refusal of removed admission/partial output, current domain revocation, and cross-context proposal isolation after Sales revocation with Finance/Personal switches. Full domain-filtered business evidence remains unimplemented until canonical admission supplies authoritative domain attribution. These checks do not prove real provider or production readiness.


The Personal panel now supports explicit save/reopen/resume/export/forget through the Pipeline owner. See [PERSONAL-CONTINUITY.md](PERSONAL-CONTINUITY.md). The earlier numeric proof above is retained as historical evidence; current combined checks are recorded in the closure evidence linked above.
